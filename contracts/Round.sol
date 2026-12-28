// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

// A local, closed credit ledger. No ether, tokens, signatures or time oracle.
// Sender 1 is the curator. Senders 100..111 are fictional residents.
contract Round {
    address constant curator = address(0x10001);
    uint constant residents = 12;
    uint constant allowance = 100000;
    uint public pot;
    uint public day;
    uint public end;
    bool public settled;
    uint public returned;
    uint[] public caps;
    mapping(uint => bool) public canceled;
    mapping(uint => uint[12]) public gifts;
    mapping(uint => uint) public spent;
    mapping(uint => uint) public paid;
    mapping(uint => uint) public direct;
    mapping(uint => uint) public matched;
    event Open(uint pot, uint end, uint[] caps);
    event Gift(uint person, uint project, uint amount);
    event Refund(uint person, uint project, uint amount);
    event Cancel(uint project);
    event Advance(uint day);
    event Payout(uint project, uint donations, uint award);
    event Settled(bool quadratic, uint returned);

    modifier manager() { require(msg.sender == curator, "Curator only"); _; }
    modifier active() { require(day > 0 && day <= end && !settled, "Round closed"); _; }
    function resident() private view returns (uint) {
        uint sender = uint160(msg.sender);
        require(sender >= 0x10064 && sender < 0x10064 + residents, "Resident only");
        return sender - 0x10064;
    }
    function open(uint fund, uint daysOpen, uint[] calldata limits) external manager {
        require(day == 0 && fund <= 1000000 && daysOpen > 0 && daysOpen <= 365 && limits.length <= 100, "Invalid setup");
        for (uint i; i < limits.length; i++) require(limits[i] <= 1000000, "Cap too high");
        pot = fund;
        day = 1;
        end = daysOpen;
        caps = limits;
        emit Open(fund, daysOpen, limits);
    }
    function advance(uint next) external manager {
        require(day != 0 && next > day && next <= end+1 && !settled, "Invalid day");
        day = next;
        emit Advance(next);
    }
    function give(uint[] calldata ids, uint[] calldata amounts) external active {
        uint who = resident();
        require(ids.length > 0 && ids.length == amounts.length && ids.length <= 100, "Invalid batch");
        for (uint i; i < ids.length; i++) {
            uint id = ids[i];
            uint amount = amounts[i];
            require(id < caps.length && !canceled[id] && amount > 0, "Invalid gift");
            spent[who] += amount;
            require(spent[who] <= allowance, "Budget exceeded");
            gifts[id][who] += amount;
            direct[id] += amount;
            emit Gift(who, id, amount);
        }
    }
    function refund(uint id, uint who, uint amount) private {
        gifts[id][who] -= amount;
        direct[id] -= amount;
        spent[who] -= amount;
        emit Refund(who, id, amount);
    }
    function withdraw(uint id, uint amount) external active {
        uint who = resident();
        require(amount > 0 && amount <= gifts[id][who], "Insufficient contribution");
        refund(id, who, amount);
    }
    function cancel(uint id) external active manager {
        require(id < caps.length && !canceled[id], "Invalid project");
        canceled[id] = true;
        for (uint i; i < residents; i++) {
            uint amount = gifts[id][i];
            if (amount > 0) refund(id, i, amount);
        }
        emit Cancel(id);
    }
    function score(uint id) private view returns (uint result) {
        uint sum;
        for (uint i; i < residents; i++) {
            uint a = gifts[id][i];
            if (a == 0) continue;
            // Binary search for the largest integer whose square fits.
            uint lo = 1;
            uint hi = 317;
            while (lo + 1 < hi) {
                uint mid = (hi + lo) / 2;
                if (mid * mid <= a) lo = mid;
                else hi = mid;
            }
            result += 2 * sum * lo;
            sum += lo;
        }
    }
    function settle(bool quadratic) external manager {
        require(day > end && !settled, "Cannot settle");
        settled = true;
        uint n = caps.length;
        uint[] memory weights = new uint[](n);
        uint[] memory awards = new uint[](n);
        uint[] memory fractions = new uint[](n);
        uint total;
        uint pool = pot;
        for (uint i; i<n; i++) {
            if (canceled[i] || caps[i]==0) continue;
            weights[i] = quadratic ? score(i) : direct[i];
            total += weights[i];
        }
        // Remove one saturated project per pass, then apportion whole units.
        while (total > 0 && pool > 0) {
            bool saturated;
            for (uint i; i<n; i++) {
                if (weights[i]==0 || weights[i]*pool < total*caps[i]) continue;
                awards[i] = caps[i];
                pool -= awards[i];
                total -= weights[i];
                weights[i] = 0;
                saturated = true;
                break;
            }
            if (saturated) continue;
            uint unassigned = pool;
            for (uint i; i<n; i++) {
                if (weights[i]==0) continue;
                awards[i] = weights[i]*pool / total;
                fractions[i] = weights[i]*pool % total;
                unassigned -= awards[i];
            }
            while (unassigned>0) {
                uint best;
                for (uint i=1; i<n; i++) if (fractions[i] > fractions[best]) best = i;
                awards[best]++;
                fractions[best] = 0;
                unassigned--;
            }
            pool = 0;
        }
        returned = pool;
        for (uint i; i<n; i++) {
            if (canceled[i]) continue;
            matched[i] = awards[i];
            paid[i] = direct[i] + awards[i];
            emit Payout(i, direct[i], awards[i]);
        }
        emit Settled(quadratic, pool);
    }
    function snapshot() external view returns (uint, bool, uint, uint[] memory, uint[] memory, uint[] memory, bool[] memory) {
        uint n = caps.length;
        uint[] memory a = new uint[](n);
        uint[] memory b = new uint[](n);
        uint[] memory c = new uint[](n);
        bool[] memory d = new bool[](n);
        for (uint i; i < n; i++) {
            a[i] = direct[i]; b[i] = matched[i]; c[i] = paid[i]; d[i] = canceled[i];
        }
        return (day, settled, returned, a, b, c, d);
    }
}
