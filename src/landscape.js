import * as THREE from "three";
import { LAGOON_CENTER } from "./constants.js";
import { noise2 } from "./prng.js";
import {
  distantMountainMaterial,
  fieldMaterial,
  groundMaterial,
  leafMaterial,
  mountainMaterial,
  pathMaterial,
  stoneMaterial,
  terrainMaterial,
  tilledFieldMaterial,
} from "./materials.js";

export function createOcean() {
  const oceanUniforms = {
    time: { value: 0 },
    deepColor: { value: new THREE.Color("#3c8798") },
    lightColor: { value: new THREE.Color("#77c0c5") },
    foamColor: { value: new THREE.Color("#d8f0e8") },
  };
  const ocean = new THREE.Mesh(
    new THREE.CircleGeometry(11.5, 160),
    new THREE.ShaderMaterial({
      uniforms: oceanUniforms,
      vertexShader: `
        uniform float time;
        varying vec2 vUv;

        void main() {
          vUv = uv;
          vec3 p = position;
          float waveA = sin((p.x * 0.26) + time * 0.8) * 0.045;
          float waveB = sin((p.y * 0.33) - time * 0.55) * 0.03;
          p.z += waveA + waveB;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform vec3 deepColor;
        uniform vec3 lightColor;
        uniform vec3 foamColor;
        varying vec2 vUv;

        void main() {
          vec2 centered = vUv - vec2(0.5);
          float distanceFromCenter = length(centered);
          float rings = sin(distanceFromCenter * 62.0 - time * 1.4) * 0.5 + 0.5;
          float shimmer = sin((vUv.x + vUv.y) * 36.0 + time * 1.8) * 0.5 + 0.5;
          float foam = smoothstep(0.085, 0.12, distanceFromCenter) * (1.0 - smoothstep(0.13, 0.19, distanceFromCenter));
          vec3 water = mix(lightColor, deepColor, smoothstep(0.1, 0.58, distanceFromCenter));
          water += shimmer * 0.035;
          water = mix(water, foamColor, foam * rings * 0.48);
          gl_FragColor = vec4(water, 1.0);
        }
      `,
    })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.copy(LAGOON_CENTER);
  ocean.receiveShadow = true;
  return { ocean, oceanUniforms };
}

export function buildLandscape(landscapeGroup) {
  const terrain = new THREE.Mesh(new THREE.CircleGeometry(38, 128), terrainMaterial);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.set(0, -0.16, -4);
  terrain.receiveShadow = true;
  landscapeGroup.add(terrain);

  addLagoonShore(landscapeGroup);
  addDirtPath(landscapeGroup, [[-11, 0.02, 4.5], [-6, 0.02, 2.4], [-1.5, 0.02, 0.8], [4, 0.02, -1.6], [10, 0.02, -5.2]], 0.16);
  addDirtPath(landscapeGroup, [[-4, 0.025, 7], [-2, 0.025, 3.5], [0.5, 0.025, 0], [2.3, 0.025, -4.8], [4.2, 0.025, -8.2]], 0.12);
  addDirtPath(landscapeGroup, [[7, 0.03, 4.2], [4.8, 0.03, 1.2], [2.2, 0.03, -1.3], [-1.2, 0.03, -3.7], [-5.8, 0.03, -4.8]], 0.13);

  const fieldPlans = [
    { x: -10, z: -5.5, sx: 3.6, sz: 1.8, ry: 0.25, rows: 5 },
    { x: -8.2, z: 6.4, sx: 3.2, sz: 1.6, ry: -0.3, rows: 4 },
    { x: 10.5, z: 2.8, sx: 3.8, sz: 1.9, ry: 0.55, rows: 5 },
    { x: 11.7, z: -2.2, sx: 3.1, sz: 1.5, ry: -0.4, rows: 4 },
    { x: 0.8, z: 7.7, sx: 3.5, sz: 1.7, ry: 0.08, rows: 5 },
    { x: -12.5, z: 1.8, sx: 2.9, sz: 1.5, ry: 0.75, rows: 4 },
  ];
  fieldPlans.forEach((plan) => addFarmPlot(landscapeGroup, plan));

  const mountainPlans = [
    { x: -24, z: -31, h: 4.8, r: 11.5, material: distantMountainMaterial, squash: 0.42 },
    { x: -14, z: -33, h: 6.4, r: 12.5, material: mountainMaterial, squash: 0.48 },
    { x: -3, z: -36, h: 5.3, r: 11.2, material: distantMountainMaterial, squash: 0.43 },
    { x: 8, z: -34, h: 6.9, r: 13.2, material: mountainMaterial, squash: 0.46 },
    { x: 20, z: -31, h: 5.7, r: 11.8, material: distantMountainMaterial, squash: 0.44 },
    { x: 29, z: -25, h: 4.6, r: 10.6, material: mountainMaterial, squash: 0.4 },
  ];
  mountainPlans.forEach((plan) => {
    const mountain = new THREE.Mesh(new THREE.ConeGeometry(plan.r, plan.h, 6), plan.material);
    mountain.position.set(plan.x, plan.h * 0.42 - 0.4, plan.z);
    mountain.rotation.y = noise2(plan.x, plan.z) * Math.PI;
    mountain.scale.z = plan.squash;
    mountain.castShadow = true;
    mountain.receiveShadow = true;
    landscapeGroup.add(mountain);
  });

  for (let i = 0; i < 60; i += 1) {
    const angle = noise2(i, i * 2) * Math.PI * 2;
    const radius = 8 + noise2(i * 3, i) * 21;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius - 3;
    if (Math.hypot(x - LAGOON_CENTER.x, z - LAGOON_CENTER.z) < 8.5) continue;
    if (i % 5 === 0) {
      addFiquePlant(landscapeGroup, x, z, 0.9 + noise2(i, i + 8) * 0.5);
    } else {
      const shrub = new THREE.Mesh(new THREE.ConeGeometry(0.18 + noise2(i, 2) * 0.16, 0.45 + noise2(i, 3) * 0.4, 6), leafMaterial);
      shrub.position.set(x, 0.16, z);
      shrub.castShadow = true;
      landscapeGroup.add(shrub);
    }
  }

  for (let i = 0; i < 44; i += 1) {
    const x = -17 + noise2(i, i * 9) * 34;
    const z = -10 + noise2(i * 5, i) * 22;
    if (Math.hypot(x - LAGOON_CENTER.x, z - LAGOON_CENTER.z) < 7.5) continue;
    addRockCluster(landscapeGroup, x, z, 0.55 + noise2(i, 12) * 0.7);
  }
}

function addLagoonShore(landscapeGroup) {
  const shore = new THREE.Mesh(
    new THREE.TorusGeometry(11.65, 0.18, 8, 128),
    new THREE.MeshStandardMaterial({ color: "#c4b57a", roughness: 0.94 })
  );
  shore.position.set(LAGOON_CENTER.x, -0.045, LAGOON_CENTER.z);
  shore.rotation.x = -Math.PI / 2;
  shore.scale.set(1.08, 0.76, 1);
  shore.receiveShadow = true;
  landscapeGroup.add(shore);

  for (let i = 0; i < 18; i += 1) {
    const angle = (i / 18) * Math.PI * 2 + noise2(i, 20) * 0.2;
    const radius = 8.3 + noise2(i, 21) * 3.1;
    addRockCluster(
      landscapeGroup,
      LAGOON_CENTER.x + Math.cos(angle) * radius,
      LAGOON_CENTER.z + Math.sin(angle) * radius * 0.74,
      0.45 + noise2(i, 22) * 0.55
    );
  }
}

function addDirtPath(landscapeGroup, points, radius) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const geometry = new THREE.TubeGeometry(curve, 36, radius, 8, false);
  const path = new THREE.Mesh(geometry, pathMaterial);
  path.receiveShadow = true;
  landscapeGroup.add(path);
}

function addFarmPlot(landscapeGroup, plan) {
  const group = new THREE.Group();
  group.position.set(plan.x, 0.035, plan.z);
  group.rotation.y = plan.ry;

  const base = new THREE.Mesh(new THREE.BoxGeometry(plan.sx, 0.045, plan.sz), tilledFieldMaterial);
  base.receiveShadow = true;
  group.add(base);

  for (let i = 0; i < plan.rows; i += 1) {
    const rowZ = -plan.sz * 0.38 + (i / Math.max(1, plan.rows - 1)) * plan.sz * 0.76;
    const row = new THREE.Mesh(new THREE.BoxGeometry(plan.sx * 0.78, 0.035, 0.055), fieldMaterial);
    row.position.set(0, 0.045, rowZ);
    row.receiveShadow = true;
    group.add(row);
  }

  const wallPieces = [
    { x: 0, z: -plan.sz / 2, sx: plan.sx + 0.25, sz: 0.12 },
    { x: 0, z: plan.sz / 2, sx: plan.sx + 0.25, sz: 0.12 },
    { x: -plan.sx / 2, z: 0, sx: 0.12, sz: plan.sz + 0.25 },
    { x: plan.sx / 2, z: 0, sx: 0.12, sz: plan.sz + 0.25 },
  ];
  wallPieces.forEach((piece) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(piece.sx, 0.16, piece.sz), stoneMaterial);
    wall.position.set(piece.x, 0.12, piece.z);
    wall.castShadow = true;
    group.add(wall);
  });

  landscapeGroup.add(group);
}

function addFiquePlant(landscapeGroup, x, z, scale) {
  const plant = new THREE.Group();
  plant.position.set(x, 0.08, z);
  plant.scale.setScalar(scale);
  for (let i = 0; i < 9; i += 1) {
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.9, 4), leafMaterial);
    const angle = (i / 9) * Math.PI * 2;
    blade.position.set(Math.cos(angle) * 0.08, 0.28, Math.sin(angle) * 0.08);
    blade.rotation.z = Math.sin(angle) * 0.7;
    blade.rotation.x = Math.cos(angle) * 0.7;
    blade.castShadow = true;
    plant.add(blade);
  }
  landscapeGroup.add(plant);
}

function addRockCluster(landscapeGroup, x, z, scale) {
  const count = 2 + Math.floor(noise2(x, z) * 3);
  for (let i = 0; i < count; i += 1) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 + noise2(x + i, z) * 0.18, 0), stoneMaterial);
    rock.position.set(
      x + (noise2(i, x) - 0.5) * scale,
      0.05 + i * 0.01,
      z + (noise2(z, i) - 0.5) * scale
    );
    rock.scale.set(1.3, 0.55 + noise2(i, z) * 0.35, 1);
    rock.rotation.set(noise2(i, 1) * Math.PI, noise2(i, 2) * Math.PI, noise2(i, 3) * Math.PI);
    rock.castShadow = true;
    rock.receiveShadow = true;
    landscapeGroup.add(rock);
  }
}

export function buildHitGrid(cellGroup, gridCells, hitMeshes) {
  const geometry = new THREE.CylinderGeometry(0.58, 0.64, 0.16, 6, 1);
  gridCells.forEach((cell) => {
    const tile = new THREE.Mesh(geometry, groundMaterial);
    tile.position.copy(cell.position);
    tile.scale.setScalar(cell.scale);
    tile.receiveShadow = true;
    tile.userData.key = cell.key;
    cellGroup.add(tile);
    hitMeshes.push(tile);
  });
}
