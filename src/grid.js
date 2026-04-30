import * as THREE from "three";
import { GRID_RADIUS } from "./constants.js";
import { noise2 } from "./prng.js";

// Axial-coord neighbors, ordered to match the angles around a hex.
export const directions = [
  { angle: 0, q: 1, r: 0 },
  { angle: Math.PI / 3, q: 1, r: -1 },
  { angle: (Math.PI * 2) / 3, q: 0, r: -1 },
  { angle: Math.PI, q: -1, r: 0 },
  { angle: (Math.PI * 4) / 3, q: -1, r: 1 },
  { angle: (Math.PI * 5) / 3, q: 0, r: 1 },
];

export function createGrid(radius = GRID_RADIUS) {
  const cells = [];
  for (let q = -radius; q <= radius; q += 1) {
    const r1 = Math.max(-radius, -q - radius);
    const r2 = Math.min(radius, -q + radius);
    for (let r = r1; r <= r2; r += 1) {
      const key = `${q},${r}`;
      const jitter = noise2(q, r) * 0.18;
      const x = Math.sqrt(3) * (q + r / 2) + Math.sin((q * 17 + r * 9) * 0.7) * jitter;
      const z = 1.5 * r + Math.cos((q * 13 - r * 11) * 0.6) * jitter;
      const scale = 0.88 + noise2(q + 9, r - 4) * 0.12;
      cells.push({ q, r, key, position: new THREE.Vector3(x, 0, z), scale });
    }
  }
  return cells;
}

export function neighborEntries(cell, cells) {
  const offsets = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  let lowest = Infinity;
  offsets.forEach(([q, r]) => {
    const neighbor = cells.get(`${cell.q + q},${cell.r + r}`);
    lowest = Math.min(lowest, neighbor?.height ?? 0);
  });
  return { lowest };
}
