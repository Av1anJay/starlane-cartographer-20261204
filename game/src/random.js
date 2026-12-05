// Deterministic random number generator so every voyage chart is reproducible.
export function makeRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
export function range(rng, lo, hi) { return lo + rng() * (hi - lo); }
export function pick(rng, items) { return items[Math.floor(rng() * items.length) % items.length]; }
