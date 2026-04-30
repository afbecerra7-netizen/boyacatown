import * as THREE from "three";
import { LAGOON_CENTER } from "./constants.js";
import { noise2 } from "./prng.js";
import { createCloudTexture, loadCloudTexture } from "./textures.js";
import {
  doorMaterial,
  hummingbirdBodyMaterial,
  hummingbirdThroatMaterial,
  hummingbirdWingMaterial,
  waterParticleMaterial,
} from "./materials.js";

let _cloudGroup;
let _ambientGroup;

export function buildAmbient({ cloudGroup, ambientGroup }) {
  _cloudGroup = cloudGroup;
  _ambientGroup = ambientGroup;
  buildClouds();
  buildHummingbirds();
  buildWaterParticles();
}

function buildClouds() {
  const softTexture = loadCloudTexture("./src/images/nube-alpha.png", createCloudTexture(1));
  const blurTexture = softTexture;
  const softMaterial = new THREE.MeshBasicMaterial({
    map: softTexture,
    color: "#fff8ee",
    transparent: true,
    opacity: 0.96,
    alphaTest: 0.01,
    depthWrite: false,
  });
  const blurMaterial = new THREE.MeshBasicMaterial({
    map: blurTexture,
    color: "#f1f7ff",
    transparent: true,
    opacity: 0.68,
    alphaTest: 0.008,
    depthWrite: false,
  });

  const cloudPlans = [
    { x: -14, y: 10.8, z: -18, scale: 6.4, speed: 0.022, blurred: true },
    { x: -4, y: 12.2, z: -22, scale: 7.2, speed: 0.018, blurred: true },
    { x: 11, y: 11.4, z: -20, scale: 6.7, speed: 0.02, blurred: true },
    { x: 18, y: 9.8, z: -16, scale: 5.6, speed: 0.026, blurred: true },
    { x: -18, y: 8.8, z: -9, scale: 4.2, speed: 0.044 },
    { x: -9, y: 8.2, z: -8, scale: 3.4, speed: 0.07 },
    { x: 1.5, y: 9.6, z: -12, scale: 4.0, speed: 0.045 },
    { x: 7, y: 12.1, z: -16, scale: 5.1, speed: 0.032, blurred: true },
    { x: 10, y: 7.6, z: -7, scale: 2.8, speed: 0.06 },
    { x: -13, y: 6.9, z: 1, scale: 2.4, speed: 0.05 },
    { x: 14, y: 10.4, z: 4, scale: 3.6, speed: 0.035 },
    { x: 3, y: 7.4, z: 7, scale: 2.2, speed: 0.052 },
  ];

  cloudPlans.forEach((plan, index) => {
    const cloud = new THREE.Group();
    cloud.userData.baseX = plan.x;
    cloud.userData.baseY = plan.y;
    cloud.userData.speed = plan.speed;
    cloud.userData.phase = index * 1.7;
    cloud.position.set(plan.x, plan.y, plan.z);
    cloud.scale.setScalar(plan.scale);

    const cloudCard = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.25), plan.blurred ? blurMaterial : softMaterial);
    cloudCard.position.set(0, 0, 0);
    cloudCard.userData.baseX = 0;
    cloudCard.userData.baseY = 0;
    cloudCard.userData.phase = index * 1.9;
    cloudCard.userData.flip = index % 2 ? -1 : 1;
    cloudCard.renderOrder = -1;
    cloud.add(cloudCard);

    _cloudGroup.add(cloud);
  });
}

function buildHummingbirds() {
  const wingLeft = createWingGeometry(-1);
  const wingRight = createWingGeometry(1);
  const plans = [
    { center: [-7.8, 2.7], radius: 1.5, height: 1.8, speed: 2.6, phase: 0.3, scale: 0.46 },
    { center: [0.8, 7.4], radius: 1.2, height: 2.2, speed: 3.1, phase: 2.4, scale: 0.4 },
    { center: [9.8, 2.5], radius: 1.6, height: 1.9, speed: 2.7, phase: 4.1, scale: 0.43 },
    { center: [-12.1, 1.7], radius: 1.1, height: 1.6, speed: 3.4, phase: 5.5, scale: 0.34 },
    { center: [2.2, -1.8], radius: 1.4, height: 2.5, speed: 2.9, phase: 1.6, scale: 0.38 },
  ];

  plans.forEach((plan) => {
    const hummingbird = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), hummingbirdBodyMaterial);
    body.scale.set(1, 0.72, 1.45);
    const throat = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 6), hummingbirdThroatMaterial);
    throat.position.set(0, -0.01, 0.13);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.28, 8), doorMaterial);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.01, 0.34);
    const left = new THREE.Mesh(wingLeft, hummingbirdWingMaterial);
    const right = new THREE.Mesh(wingRight, hummingbirdWingMaterial);
    left.position.set(-0.06, 0.02, 0);
    right.position.set(0.06, 0.02, 0);
    hummingbird.add(body, throat, beak, left, right);
    hummingbird.scale.setScalar(plan.scale);
    hummingbird.userData.kind = "hummingbird";
    hummingbird.userData.plan = plan;
    _ambientGroup.add(hummingbird);
  });
}

function createWingGeometry(sign) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute([
      0, 0, 0,
      sign * 0.34, 0.16, 0,
      sign * 0.09, -0.05, 0,
    ], 3)
  );
  geometry.computeVertexNormals();
  return geometry;
}

function buildWaterParticles() {
  const geometry = new THREE.CircleGeometry(0.055, 10);
  for (let i = 0; i < 36; i += 1) {
    const particle = new THREE.Mesh(geometry, waterParticleMaterial);
    const angle = (i / 36) * Math.PI * 2;
    const radius = 3.8 + noise2(i, i * 3) * 5.2;
    particle.position.set(LAGOON_CENTER.x + Math.cos(angle) * radius, 0.04, LAGOON_CENTER.z + Math.sin(angle) * radius);
    particle.rotation.x = -Math.PI / 2;
    particle.userData.kind = "waterParticle";
    particle.userData.angle = angle;
    particle.userData.radius = radius;
    particle.userData.phase = noise2(i * 4, i) * Math.PI * 2;
    _ambientGroup.add(particle);
  }
}

export function updateClouds(elapsed, camera) {
  _cloudGroup.children.forEach((cloud) => {
    const drift = elapsed * cloud.userData.speed;
    const wrapped = ((cloud.userData.baseX + drift + 18) % 36) - 18;
    cloud.position.x = wrapped;
    cloud.position.y = cloud.userData.baseY + Math.sin(elapsed * 0.35 + cloud.userData.phase) * 0.16;
    cloud.lookAt(camera.position);
    cloud.rotateZ(Math.sin(elapsed * 0.12 + cloud.userData.phase) * 0.035);

    cloud.children.forEach((puff, index) => {
      const breath = 1 + Math.sin(elapsed * 0.55 + puff.userData.phase) * 0.055;
      const slide = Math.sin(elapsed * 0.28 + puff.userData.phase) * 0.045;
      puff.position.x = puff.userData.baseX + slide;
      puff.position.y = puff.userData.baseY + Math.cos(elapsed * 0.22 + puff.userData.phase) * 0.025;
      puff.scale.set(
        puff.userData.flip * breath * (1 + index * 0.015),
        1 + Math.cos(elapsed * 0.45 + puff.userData.phase) * 0.04,
        1
      );
    });
  });
}

export function updateAmbientLife(elapsed) {
  _ambientGroup.children.forEach((object) => {
    if (object.userData.kind === "hummingbird") {
      const { center, radius, height, speed, phase } = object.userData.plan;
      const t = elapsed * speed + phase;
      const jitter = Math.sin(elapsed * 8.5 + phase) * 0.14;
      object.position.set(
        center[0] + Math.cos(t) * radius + Math.sin(elapsed * 5.7 + phase) * 0.18,
        height + Math.sin(t * 2.1) * 0.32 + jitter,
        center[1] + Math.sin(t * 1.35) * radius * 0.72
      );
      object.rotation.y = -t * 1.35 + Math.PI / 2;
      object.rotation.z = Math.sin(elapsed * 4 + phase) * 0.2;
      const flap = Math.sin(elapsed * 34 + phase) * 0.9;
      object.children[3].rotation.z = flap;
      object.children[4].rotation.z = -flap;
    }

    if (object.userData.kind === "waterParticle") {
      const drift = elapsed * 0.08 + object.userData.phase;
      object.position.x = LAGOON_CENTER.x + Math.cos(object.userData.angle + drift * 0.12) * object.userData.radius;
      object.position.z = LAGOON_CENTER.z + Math.sin(object.userData.angle + drift * 0.12) * object.userData.radius;
      const pulse = 0.65 + Math.sin(elapsed * 1.8 + object.userData.phase) * 0.35;
      object.scale.setScalar(0.55 + pulse * 0.8);
    }
  });
}
