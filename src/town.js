import * as THREE from "three";
import { BLOCK_HEIGHT } from "./constants.js";
import { directions, neighborEntries } from "./grid.js";
import { noise2 } from "./prng.js";
import { state } from "./state.js";
import { disposeGroup } from "./utils.js";
import {
  bridgeMaterial,
  chimneyMaterial,
  doorMaterial,
  fieldMaterial,
  flowerMaterial,
  gardenMaterial,
  hoverMaterial,
  leafMaterial,
  materialFor,
  pathMaterial,
  planterMaterial,
  roofMaterial,
  smokeMaterial,
  stoneMaterial,
  tilledFieldMaterial,
  trimMaterial,
  windowMaterial,
} from "./materials.js";

let _townGroup;
let _previewGroup;
let _gridCells;
let _gridByKey;
let _onStatus;

export function initTown({ townGroup, previewGroup, gridCells, gridByKey, onStatus }) {
  _townGroup = townGroup;
  _previewGroup = previewGroup;
  _gridCells = gridCells;
  _gridByKey = gridByKey;
  _onStatus = onStatus;
}

export function renderTown() {
  disposeGroup(_townGroup);
  for (const cell of _gridCells) {
    const entry = state.cells.get(cell.key);
    if (!entry) continue;
    buildStack(cell, entry);
  }
  addNeighborFeatures();
  setHover(null);
  _onStatus?.();
}

export function setHover(hoverKey) {
  disposeGroup(_previewGroup);
  if (!hoverKey) return;
  const cell = _gridByKey.get(hoverKey);
  if (!cell) return;
  const entry = state.cells.get(hoverKey);
  const y = entry ? 0.4 + entry.height * BLOCK_HEIGHT : 0.22;
  const preview = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.08, 6, 1), hoverMaterial);
  preview.position.set(cell.position.x, y, cell.position.z);
  preview.scale.setScalar(cell.scale);
  _previewGroup.add(preview);
}

export function updateTownDetails(elapsed, camera) {
  _townGroup.traverse((object) => {
    if (object.userData.kind !== "smoke") return;
    const lift = (Math.sin(elapsed * 0.8 + object.userData.phase) + 1) * 0.08;
    object.position.x = object.userData.baseX + Math.sin(elapsed * 0.45 + object.userData.phase) * 0.08;
    object.position.y = object.userData.baseY + lift + object.userData.index * 0.05;
    object.position.z = object.userData.baseZ + Math.cos(elapsed * 0.38 + object.userData.phase) * 0.04;
    const scale = 0.8 + object.userData.index * 0.18 + Math.sin(elapsed * 0.7 + object.userData.phase) * 0.1;
    object.scale.setScalar(scale);
    object.lookAt(camera.position);
    object.rotateZ(Math.sin(elapsed * 0.35 + object.userData.phase) * 0.35);
  });
}

function buildStack(cell, entry) {
  const bodyMaterial = materialFor(entry.color);
  const neighbors = neighborEntries(cell, state.cells);
  const bodyGeometry = new THREE.BoxGeometry(0.82, 0.82, 0.72);
  const blockRotation = ((cell.q - cell.r) % 3) * 0.06;

  for (let level = 0; level < entry.height; level += 1) {
    const block = new THREE.Mesh(bodyGeometry, bodyMaterial);
    block.position.set(cell.position.x, 0.32 + level * BLOCK_HEIGHT, cell.position.z);
    block.rotation.y = blockRotation;
    block.scale.set(cell.scale * 0.96, 1, cell.scale * 0.9);
    block.castShadow = true;
    block.receiveShadow = true;
    _townGroup.add(block);

    if (level === 0) {
      addStoneBase(cell, blockRotation);
    }

    addWallDetails(cell, level, entry.height, neighbors);
  }

  addGabledRoof(cell, entry.height, blockRotation);

  if (entry.height >= 5) {
    addTowerCrown(cell, entry.height);
  }

  if (entry.height >= 2 && noise2(cell.q * 4.7, cell.r * 6.1) > 0.58) {
    addChimney(cell, entry.height);
  }

  if (entry.height > 2 && neighbors.lowest < entry.height - 1) {
    addBalcony(cell, entry.height);
  }
}

function addWallDetails(cell, level, height, neighbors) {
  directions.forEach((dir, index) => {
    const neighbor = state.cells.get(`${cell.q + dir.q},${cell.r + dir.r}`);
    if (neighbor && neighbor.height > level) return;

    if (level === 0 && index === 0 && height <= neighbors.lowest + 2) {
      addDoor(cell, level, dir.angle);
      return;
    }

    if ((level + index) % 2 === 0) {
      addWindow(cell, level, dir.angle);
    }
  });
}

function addWindow(cell, level, angle) {
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.32, 0.04), doorMaterial);
  placeOnSide(frame, cell, level, angle, 0.6);
  frame.castShadow = true;
  _townGroup.add(frame);

  const pane = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 0.045), windowMaterial);
  placeOnSide(pane, cell, level, angle, 0.6);
  pane.castShadow = false;
  _townGroup.add(pane);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.055, 0.055), trimMaterial);
  placeOnSide(trim, cell, level, angle, 0.46);
  _townGroup.add(trim);
}

function addDoor(cell, level, angle) {
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.48, 0.05), doorMaterial);
  placeOnSide(door, cell, level, angle, 0.48);
  _townGroup.add(door);

  const left = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.32, 0.05), trimMaterial);
  const right = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.32, 0.05), trimMaterial);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.05, 0.055), trimMaterial);
  placeOnSide(left, cell, level, angle, 0.55);
  placeOnSide(right, cell, level, angle, 0.55);
  placeOnSide(cap, cell, level, angle, 0.72);
  const tangent = new THREE.Vector3(-Math.sin(angle), 0, Math.cos(angle));
  left.position.addScaledVector(tangent, -0.14);
  right.position.addScaledVector(tangent, 0.14);
  _townGroup.add(left, right, cap);
}

function addStoneBase(cell, rotationY) {
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.78), stoneMaterial);
  base.position.set(cell.position.x, 0.02, cell.position.z);
  base.rotation.y = rotationY;
  base.scale.set(cell.scale, 1, cell.scale * 0.94);
  base.castShadow = true;
  base.receiveShadow = true;
  _townGroup.add(base);

  for (let i = 0; i < 5; i += 1) {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.06), stoneMaterial);
    const offset = -0.3 + i * 0.15;
    stone.position.set(cell.position.x + offset, 0.14, cell.position.z + 0.39 * cell.scale);
    stone.rotation.y = rotationY + noise2(cell.q + i, cell.r) * 0.25;
    stone.castShadow = true;
    _townGroup.add(stone);
  }
}

function addGabledRoof(cell, height, rotationY) {
  const y = 0.91 + (height - 1) * BLOCK_HEIGHT;
  const roofGroup = new THREE.Group();
  roofGroup.position.set(cell.position.x, y, cell.position.z);
  roofGroup.rotation.y = rotationY;
  roofGroup.scale.set(cell.scale, cell.scale, cell.scale);

  const left = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.56), roofMaterial);
  const right = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.56), roofMaterial);
  left.position.set(0, 0.08, -0.18);
  right.position.set(0, 0.08, 0.18);
  left.rotation.x = -0.58;
  right.rotation.x = 0.58;
  left.castShadow = true;
  right.castShadow = true;
  roofGroup.add(left, right);

  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.96, 10), roofMaterial);
  ridge.rotation.z = Math.PI / 2;
  ridge.position.y = 0.24;
  ridge.castShadow = true;
  roofGroup.add(ridge);

  for (let i = 0; i < 6; i += 1) {
    const z = -0.38 + i * 0.15;
    const tile = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.9, 8), roofMaterial);
    tile.rotation.z = Math.PI / 2;
    tile.rotation.x = z < 0 ? -0.58 : 0.58;
    tile.position.set(0, 0.15, z);
    roofGroup.add(tile);
  }

  _townGroup.add(roofGroup);
}

function addBalcony(cell, height) {
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.07, 0.26), bridgeMaterial);
  deck.position.set(cell.position.x + 0.45, 0.14 + (height - 1) * BLOCK_HEIGHT, cell.position.z);
  deck.castShadow = true;
  _townGroup.add(deck);

  const planter = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.12), planterMaterial);
  planter.position.set(cell.position.x + 0.46, 0.24 + (height - 1) * BLOCK_HEIGHT, cell.position.z + 0.1);
  planter.castShadow = true;
  _townGroup.add(planter);

  for (let i = 0; i < 3; i += 1) {
    const sprig = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 5), leafMaterial);
    sprig.position.set(
      planter.position.x - 0.13 + i * 0.13,
      planter.position.y + 0.11,
      planter.position.z
    );
    sprig.rotation.z = (i - 1) * 0.28;
    sprig.castShadow = true;
    _townGroup.add(sprig);
  }
}

function addChimney(cell, height) {
  const baseY = 1.02 + (height - 1) * BLOCK_HEIGHT;
  const offsetAngle = Math.PI / 4 + noise2(cell.q, cell.r) * Math.PI * 0.5;
  const radius = 0.22 * cell.scale;
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.16), chimneyMaterial);
  chimney.position.set(
    cell.position.x + Math.cos(offsetAngle) * radius,
    baseY + 0.16,
    cell.position.z + Math.sin(offsetAngle) * radius
  );
  chimney.rotation.y = Math.PI / 6;
  chimney.castShadow = true;
  _townGroup.add(chimney);

  for (let i = 0; i < 3; i += 1) {
    const puff = new THREE.Mesh(new THREE.PlaneGeometry(0.36 + i * 0.1, 0.36 + i * 0.1), smokeMaterial);
    puff.position.set(chimney.position.x, chimney.position.y + 0.22 + i * 0.16, chimney.position.z);
    puff.userData.kind = "smoke";
    puff.userData.baseX = puff.position.x;
    puff.userData.baseY = puff.position.y;
    puff.userData.baseZ = puff.position.z;
    puff.userData.phase = noise2(cell.q + i * 2, cell.r - i) * Math.PI * 2;
    puff.userData.index = i;
    _townGroup.add(puff);
  }
}

function addTowerCrown(cell, height) {
  const y = 1.12 + (height - 1) * BLOCK_HEIGHT;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 6), roofMaterial);
  spire.position.set(cell.position.x, y + 0.38, cell.position.z);
  spire.scale.setScalar(cell.scale);
  spire.castShadow = true;

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.18, 6), trimMaterial);
  base.position.set(cell.position.x, y + 0.1, cell.position.z);
  base.scale.setScalar(cell.scale);
  base.castShadow = true;
  _townGroup.add(base, spire);
}

function addNeighborFeatures() {
  addAdaptiveGroundDetails();
  addRoofBridges();
  addPocketGardens();
}

function addAdaptiveGroundDetails() {
  for (const cell of _gridCells) {
    if (state.cells.has(cell.key)) continue;
    const neighborCells = directions
      .map((dir) => ({
        dir,
        key: `${cell.q + dir.q},${cell.r + dir.r}`,
      }))
      .filter((item) => state.cells.has(item.key));

    if (neighborCells.length >= 2) {
      addVillagePathCell(cell, neighborCells);
    } else if (neighborCells.length === 1 && shouldGrowFarmAt(cell)) {
      addDynamicFarmCell(cell, neighborCells[0].dir.angle);
    }
  }
}

function addVillagePathCell(cell, neighborCells) {
  const path = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.035, 6, 1), pathMaterial);
  path.position.set(cell.position.x, 0.03, cell.position.z);
  path.scale.set(cell.scale * 0.9, 1, cell.scale * 0.82);
  path.rotation.y = noise2(cell.q, cell.r) * 0.35;
  path.receiveShadow = true;
  _townGroup.add(path);

  neighborCells.forEach(({ dir }) => {
    const segment = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.028, 0.14), pathMaterial);
    const angle = dir.angle;
    segment.position.set(
      cell.position.x + Math.cos(angle) * 0.33 * cell.scale,
      0.045,
      cell.position.z + Math.sin(angle) * 0.33 * cell.scale
    );
    segment.rotation.y = -angle;
    segment.receiveShadow = true;
    _townGroup.add(segment);
  });

  if (neighborCells.length >= 4) {
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.045, 7), stoneMaterial);
    plaza.position.set(cell.position.x, 0.07, cell.position.z);
    plaza.receiveShadow = true;
    _townGroup.add(plaza);
  }
}

function shouldGrowFarmAt(cell) {
  const distance = Math.hypot(cell.q, cell.r);
  return distance > 2.2 && noise2(cell.q * 5.1, cell.r * 7.3) > 0.46;
}

function addDynamicFarmCell(cell, facingAngle) {
  const group = new THREE.Group();
  group.position.set(cell.position.x, 0.06, cell.position.z);
  group.rotation.y = facingAngle + Math.PI / 2 + noise2(cell.q, cell.r) * 0.22;
  group.scale.setScalar(cell.scale * 0.82);

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.045, 0.5), tilledFieldMaterial);
  base.receiveShadow = true;
  group.add(base);

  for (let i = 0; i < 3; i += 1) {
    const row = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.035, 0.045), fieldMaterial);
    row.position.set(0, 0.05, -0.16 + i * 0.16);
    row.receiveShadow = true;
    group.add(row);
  }

  const wallA = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.11, 0.055), stoneMaterial);
  const wallB = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.11, 0.055), stoneMaterial);
  wallA.position.set(0, 0.08, -0.3);
  wallB.position.set(0, 0.08, 0.3);
  wallA.castShadow = true;
  wallB.castShadow = true;
  group.add(wallA, wallB);

  _townGroup.add(group);
}

// Use only the first half of `directions` to avoid generating each bridge twice
// (once from each end).
const bridgeDirections = directions.slice(0, 3);

function addRoofBridges() {
  for (const cell of _gridCells) {
    const entry = state.cells.get(cell.key);
    if (!entry || entry.height < 3) continue;

    bridgeDirections.forEach((dir) => {
      const gapKey = `${cell.q + dir.q},${cell.r + dir.r}`;
      const farKey = `${cell.q + dir.q * 2},${cell.r + dir.r * 2}`;
      const gapCell = _gridByKey.get(gapKey);
      const farCell = _gridByKey.get(farKey);
      const farEntry = state.cells.get(farKey);
      if (!gapCell || !farCell || state.cells.has(gapKey) || !farEntry || farEntry.height < 3) return;

      const heightGap = Math.abs(entry.height - farEntry.height);
      if (heightGap > 1) return;
      addBridge(cell, gapCell, farCell, Math.min(entry.height, farEntry.height));
    });
  }
}

function addBridge(cell, gapCell, farCell, level) {
  const start = cell.position;
  const end = farCell.position;
  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const length = Math.hypot(dx, dz) * 0.56;
  const angle = Math.atan2(dz, dx);
  const y = 0.36 + (level - 1) * BLOCK_HEIGHT;

  const deck = new THREE.Mesh(new THREE.BoxGeometry(length, 0.08, 0.3), bridgeMaterial);
  deck.position.set(mid.x, y, mid.z);
  deck.rotation.y = -angle;
  deck.castShadow = true;
  _townGroup.add(deck);

  const railA = new THREE.Mesh(new THREE.BoxGeometry(length, 0.06, 0.04), trimMaterial);
  const railB = new THREE.Mesh(new THREE.BoxGeometry(length, 0.06, 0.04), trimMaterial);
  railA.position.copy(deck.position);
  railB.position.copy(deck.position);
  railA.position.y += 0.1;
  railB.position.y += 0.1;
  railA.rotation.y = -angle;
  railB.rotation.y = -angle;
  const side = new THREE.Vector3(-Math.sin(angle), 0, Math.cos(angle));
  railA.position.addScaledVector(side, 0.16);
  railB.position.addScaledVector(side, -0.16);
  const support = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, Math.max(y, 0.3), 6), trimMaterial);
  support.position.set(gapCell.position.x, y * 0.5 - 0.03, gapCell.position.z);
  support.castShadow = true;
  _townGroup.add(railA, railB, support);
}

function addPocketGardens() {
  for (const cell of _gridCells) {
    if (state.cells.has(cell.key)) continue;
    const occupiedNeighbors = directions
      .map((dir) => state.cells.get(`${cell.q + dir.q},${cell.r + dir.r}`))
      .filter(Boolean);
    if (occupiedNeighbors.length < 4) continue;

    const garden = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.06, 6), gardenMaterial);
    garden.position.set(cell.position.x, 0.07, cell.position.z);
    garden.scale.setScalar(cell.scale);
    garden.receiveShadow = true;
    _townGroup.add(garden);

    const tree = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 7), leafMaterial);
    tree.position.set(cell.position.x - 0.11, 0.34, cell.position.z + 0.06);
    tree.castShadow = true;
    _townGroup.add(tree);

    for (let i = 0; i < 4; i += 1) {
      const angle = i * Math.PI * 0.5 + noise2(cell.q + i, cell.r - i);
      const flower = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), flowerMaterial);
      flower.position.set(
        cell.position.x + Math.cos(angle) * 0.22,
        0.14,
        cell.position.z + Math.sin(angle) * 0.22
      );
      _townGroup.add(flower);
    }
  }
}

function placeOnSide(mesh, cell, level, angle, y) {
  const radius = 0.54 * cell.scale;
  mesh.position.set(
    cell.position.x + Math.cos(angle) * radius,
    y + level * BLOCK_HEIGHT,
    cell.position.z + Math.sin(angle) * radius
  );
  mesh.rotation.y = -angle + Math.PI / 2;
}
