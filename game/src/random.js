// Deterministic seeded random numbers for Thistlebrook Garden.
// A mulberry32 generator: the same seed always gives the same weather,
// the same sparkle, and the same screenshot staging.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngRange(next, low, high) {
  return low + next() * (high - low);
}

export function rngInt(next, low, high) {
  return Math.floor(rngRange(next, low, high + 1));
}

export function rngPick(next, list) {
  return list[Math.floor(next() * list.length)];
}

export function rngChance(next, probability) {
  return next() < probability;
}
