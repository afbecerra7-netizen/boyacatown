// xorshift32 seeded PRNG. Use for any simulation randomness that should be
// reproducible from a seed (notably seedTown). Cosmetic per-pixel noise inside
// texture generators stays on Math.random — those are init-time only.

let seed = 1;

export function setSeed(s) {
  seed = (s >>> 0) || 1;
}

export function getSeed() {
  return seed;
}

export function rand() {
  let x = seed;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  seed = x >>> 0;
  return seed / 4294967296;
}

export function randInt(max) {
  return Math.floor(rand() * max);
}

// Deterministic 2D hash. Independent of the seeded PRNG state above.
export function noise2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}
