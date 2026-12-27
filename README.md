# Common Ground

Design a community grant round and rerun the allocation under competing rules.

**In development.** This initial commit contains the product brief and an executable [Tevm](https://github.com/evmts/tevm) smoke test. The experience described below is the build target.

## The first minute

An arts collective has a fixed matching pot. Invite local profiles to fund projects, switch the matching formula, and see why a tiny neighborhood workshop moves ahead of a large venue.

## Run the engine check

Use Node.js 24 and npm 11 in a fresh checkout. Installing dependencies requires network access. The test runs locally without a wallet, RPC endpoint, login or API key.

```sh
npm ci --ignore-scripts
npm test
```

Expect one passing test. In one Tevm client a contract returns 42. A second client has no contract at that address. Replacing the first contract with reverting bytecode must make the call reject. See [the runnable example](test/baseline.test.mjs).

Keep the lockfile and the pinned Tevm, EthereumJS and viem versions together. If an import fails after dependencies change, restore the committed manifests and run a clean `npm ci --ignore-scripts`. Removing `node_modules` cleans up the install. This initial check saves no user state.

## Product scope

Build a local contribution contract, at least two transparent allocation policies, matching caps, eligibility windows, withdrawal and payout. Execute settlement with Tevm and independently calculate the reference allocation. Add multi-role round management, receipts, donor journeys, a scenario library and an exportable public ledger of synthetic data.

## Interaction design

A participatory public exhibition with flowing ribbons from contributors to projects. Make the arithmetic explorable with a keyboard and plain-language breakdowns.

## Acceptance scenarios

Verify exact conservation of the pot including remainder units, zero contributors, a capped project, late donations, ties and canceled projects. Reconcile every payout to a receipt. Replay a 100-project round with measured performance.

Read the [engineering brief](BUILD.md) for milestones and release criteria. This is a simulated environment for local fixtures. Never supply keys, personal data or funds.
