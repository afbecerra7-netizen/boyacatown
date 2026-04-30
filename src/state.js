import { HISTORY_LIMIT, STORAGE_KEY } from "./constants.js";

export const state = {
  cells: new Map(),
  tool: "build",
  color: "#b56f45",
  timeOfDay: "day",
  history: [],
  seed: 0,
};

export function snapshot() {
  return [...state.cells.entries()].map(([key, value]) => [key, { ...value }]);
}

export function restore(snap) {
  state.cells = new Map(snap.map(([key, value]) => [key, { ...value }]));
}

export function pushHistory(snap) {
  state.history.push(snap);
  if (state.history.length > HISTORY_LIMIT) state.history.shift();
}

export function saveStateToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot()));
}

export function loadStateFromStorage() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return false;
  try {
    restore(JSON.parse(saved));
    return true;
  } catch {
    state.cells.clear();
    return false;
  }
}
