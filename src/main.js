import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import { LAGOON_CENTER, MAX_HEIGHT } from "./constants.js";
import { setSeed, rand, randInt, noise2 } from "./prng.js";
import { createGrid } from "./grid.js";
import {
  state,
  snapshot,
  restore,
  pushHistory,
  saveStateToStorage,
  loadStateFromStorage,
} from "./state.js";
import { buildEnvironment, applyTimeOfDay } from "./environment.js";
import { buildLandscape, buildHitGrid, createOcean } from "./landscape.js";
import { buildAmbient, updateAmbientLife, updateClouds } from "./ambient.js";
import { initTown, renderTown, setHover, updateTownDetails } from "./town.js";

const canvas = document.querySelector("#scene");
const statusText = document.querySelector("#status");
const buildButton = document.querySelector("#build-tool");
const eraseButton = document.querySelector("#erase-tool");
const undoButton = document.querySelector("#undo-tool");
const clearButton = document.querySelector("#clear-tool");
const saveButton = document.querySelector("#save-tool");
const shuffleButton = document.querySelector("#shuffle-tool");
const swatches = [...document.querySelectorAll(".swatch")];
const timeButtons = [...document.querySelectorAll(".time-button")];

const palette = swatches.map((button) => button.dataset.color);
state.color = palette[0];

setSeed((Math.random() * 0xffffffff) >>> 0);

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120);
camera.position.set(8, 9, 12);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 7;
controls.maxDistance = 28;
controls.maxPolarAngle = Math.PI * 0.46;
controls.target.set(0, 0, 0);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const hover = { key: null };
const press = { x: 0, y: 0, button: 0, active: false };

const world = new THREE.Group();
scene.add(world);

const cellGroup = new THREE.Group();
const townGroup = new THREE.Group();
const previewGroup = new THREE.Group();
const cloudGroup = new THREE.Group();
const ambientGroup = new THREE.Group();
const landscapeGroup = new THREE.Group();
world.add(landscapeGroup, cellGroup, townGroup, previewGroup, cloudGroup, ambientGroup);

const { ocean, oceanUniforms } = createOcean();
scene.add(ocean);

buildEnvironment({ scene, oceanUniforms });

// Cells whose center falls within this radius of the lagoon are non-buildable.
// Lake visual radius is ~11.5. Buildings can extend up to ~0.82 toward the
// lagoon (balcony deck on the +x side), so 13.5 leaves a clean strip of land.
const LAGOON_BUILDABLE_MARGIN = 13.5;

const gridCells = createGrid().filter((cell) => {
  const dx = cell.position.x - LAGOON_CENTER.x;
  const dz = cell.position.z - LAGOON_CENTER.z;
  return Math.hypot(dx, dz) >= LAGOON_BUILDABLE_MARGIN;
});
const gridByKey = new Map(gridCells.map((cell) => [cell.key, cell]));
const hitMeshes = [];

buildLandscape(landscapeGroup);
buildHitGrid(cellGroup, gridCells, hitMeshes);
buildAmbient({ cloudGroup, ambientGroup });
initTown({ townGroup, previewGroup, gridCells, gridByKey, onStatus: () => updateStatus() });

const clock = new THREE.Clock();

if (!loadStateFromStorage()) {
  seedTown({ pushUndo: false });
}
// Drop any saved cells that no longer exist on the grid (e.g. lagoon exclusion
// changed since they were saved). Keeps the next save clean.
for (const key of [...state.cells.keys()]) {
  if (!gridByKey.has(key)) state.cells.delete(key);
}
applyTimeOfDay(state.timeOfDay);
renderTown();
resize();
animate();

window.addEventListener("resize", resize);
canvas.addEventListener("pointermove", onPointerMove);
canvas.addEventListener("pointerdown", onPointerDown);
canvas.addEventListener("pointerup", onPointerUp);
canvas.addEventListener("contextmenu", (event) => event.preventDefault());

buildButton.addEventListener("click", () => setTool("build"));
eraseButton.addEventListener("click", () => setTool("erase"));
undoButton.addEventListener("click", undo);
clearButton.addEventListener("click", clearTown);
saveButton.addEventListener("click", () => {
  saveStateToStorage();
  updateStatus("saved");
});
shuffleButton.addEventListener("click", () => seedTown());
timeButtons.forEach((button) => {
  button.addEventListener("click", () => setTimeOfDay(button.dataset.time));
});
swatches.forEach((button) => {
  button.addEventListener("click", () => {
    state.color = button.dataset.color;
    swatches.forEach((item) => item.classList.toggle("active", item === button));
    setTool("build");
  });
});

window.addEventListener("keydown", (event) => {
  if (event.key === "z" && (event.metaKey || event.ctrlKey)) undo();
  if (event.key === "Backspace" || event.key === "Delete") setTool("erase");
  if (event.key === "b") setTool("build");
  if (event.key === "t") cycleTimeOfDay();
});

function onPointerMove(event) {
  updatePointer(event);
  const hit = raycaster.intersectObjects(hitMeshes, false)[0];
  hover.key = hit?.object.userData.key ?? null;
  setHover(hover.key);
}

function onPointerDown(event) {
  if (event.button === 1) return;
  press.x = event.clientX;
  press.y = event.clientY;
  press.button = event.button;
  press.active = true;
}

function onPointerUp(event) {
  if (!press.active) return;
  press.active = false;
  const moved = Math.hypot(event.clientX - press.x, event.clientY - press.y);
  if (moved > 6) return;
  updatePointer(event);
  const hit = raycaster.intersectObjects(hitMeshes, false)[0];
  if (!hit) return;
  const key = hit.object.userData.key;
  if (press.button === 2 || event.shiftKey || state.tool === "erase") {
    changeHeight(key, -1);
  } else {
    changeHeight(key, 1);
  }
}

function updatePointer(event) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
}

function changeHeight(key, delta) {
  const previous = snapshot();
  const cell = state.cells.get(key) ?? { height: 0, color: state.color };
  const nextHeight = THREE.MathUtils.clamp(cell.height + delta, 0, MAX_HEIGHT);
  if (nextHeight === cell.height) return;
  pushHistory(previous);
  if (nextHeight === 0) {
    state.cells.delete(key);
  } else {
    state.cells.set(key, { height: nextHeight, color: delta > 0 ? state.color : cell.color });
  }
  renderTown();
}

function setTool(tool) {
  state.tool = tool;
  buildButton.classList.toggle("active", tool === "build");
  eraseButton.classList.toggle("active", tool === "erase");
}

function setTimeOfDay(timeOfDay) {
  state.timeOfDay = timeOfDay;
  timeButtons.forEach((button) => button.classList.toggle("active", button.dataset.time === timeOfDay));
  applyTimeOfDay(timeOfDay);
}

function cycleTimeOfDay() {
  const order = ["day", "dusk", "night"];
  const next = order[(order.indexOf(state.timeOfDay) + 1) % order.length];
  setTimeOfDay(next);
}

function seedTown({ pushUndo = true } = {}) {
  if (pushUndo) pushHistory(snapshot());
  state.cells.clear();
  const newSeed = (Math.random() * 0xffffffff) >>> 0;
  setSeed(newSeed);
  state.seed = newSeed;
  gridCells.forEach((cell) => {
    const d = Math.hypot(cell.q, cell.r);
    const chance = 0.62 - d * 0.075 + noise2(cell.q * 3, cell.r * 4) * 0.18;
    if (rand() < chance) {
      const height = 1 + randInt(d < 2 ? 5 : 3);
      state.cells.set(cell.key, {
        height,
        color: palette[randInt(palette.length)],
      });
    }
  });
  renderTown();
}

function clearTown() {
  if (!state.cells.size) return;
  pushHistory(snapshot());
  state.cells.clear();
  renderTown();
}

function undo() {
  const previous = state.history.pop();
  if (!previous) return;
  restore(previous);
  renderTown();
}

function updateStatus(suffix = "") {
  const blocks = [...state.cells.values()].reduce((sum, cell) => sum + cell.height, 0);
  statusText.textContent = suffix ? `${blocks} blocks · ${suffix}` : `${blocks} blocks`;
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function animate() {
  const elapsed = clock.getElapsedTime();
  updateClouds(elapsed, camera);
  oceanUniforms.time.value = elapsed;
  updateAmbientLife(elapsed);
  updateTownDetails(elapsed, camera);
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

