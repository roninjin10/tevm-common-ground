// All amounts are indivisible synthetic credits. Every comparison is exact.
export function floorRoot(n) {
  if (n < 0n) throw new RangeError('Negative support')
  if (n < 2n) return n
  let x = n, next = (x + 1n) / 2n
  while (next < x) { x = next; next = (x + n / x) / 2n }
  return x
}

export function allocate(projects, pot, policy) {
  const rows = projects.map(({gifts, cap, canceled}, id) => {
    const amounts = gifts.map(BigInt)
    const donated = amounts.reduce((a, b) => a + b, 0n)
    const roots = amounts.map(floorRoot)
    const total = roots.reduce((a, b) => a + b, 0n)
    const pairs = total ** 2n - roots.reduce((a, b) => a + b*b, 0n)
    const score = canceled ? 0n : policy === 'linear' ? donated : pairs
    return { id, donated, roots, score, cap: BigInt(cap), match: 0n, canceled: !!canceled }
  })
  let left = BigInt(pot)
  let active = rows.filter(row => row.score > 0n && row.cap > 0n)
  while (active.length && left) {
    const weight = active.reduce((sum, row) => sum + row.score, 0n)
    const capped = active.filter(row => row.score * left >= row.cap * weight)
    if (capped.length) {
      for (const row of capped) { row.match = row.cap; left -= row.match }
      active = active.filter(row => !capped.includes(row))
      continue
    }
    const pool = left
    for (const row of active) {
      row.match = pool * row.score / weight
      row.remainder = pool * row.score % weight
      left -= row.match
    }
    active.sort((a,b) => a.remainder === b.remainder ? a.id - b.id : a.remainder > b.remainder ? -1 : 1)
    for (const row of active) {
      if (!left) break
      row.match++; row.extra = true; left--
    }
  }
  return { rows, left }
}
