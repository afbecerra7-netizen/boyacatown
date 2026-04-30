import * as THREE from "three";
import {
  createAdobeTexture,
  createGroundTexture,
  createSmokeTexture,
  createTileTexture,
} from "./textures.js";

export const groundMaterial = new THREE.MeshStandardMaterial({
  color: "#9fb06a",
  roughness: 0.92,
  metalness: 0,
});

export const terrainMaterial = new THREE.MeshStandardMaterial({
  map: createGroundTexture(),
  color: "#8fa35d",
  roughness: 0.96,
  metalness: 0,
});

export const pathMaterial = new THREE.MeshStandardMaterial({ color: "#b9915a", roughness: 0.95 });
export const fieldMaterial = new THREE.MeshStandardMaterial({ color: "#8aa653", roughness: 0.94 });
export const tilledFieldMaterial = new THREE.MeshStandardMaterial({ color: "#8b6742", roughness: 0.96 });
export const mountainMaterial = new THREE.MeshStandardMaterial({ color: "#6e7b59", roughness: 0.94 });
export const distantMountainMaterial = new THREE.MeshStandardMaterial({ color: "#889071", roughness: 0.96 });

export const hoverMaterial = new THREE.MeshBasicMaterial({
  color: "#ffffff",
  transparent: true,
  opacity: 0.2,
  depthWrite: false,
});

export const roofMaterial = new THREE.MeshStandardMaterial({ map: createTileTexture(), color: "#b65f35", roughness: 0.9 });
export const windowMaterial = new THREE.MeshStandardMaterial({ color: "#f2d99d", emissive: "#d78c43", emissiveIntensity: 0.2 });
export const doorMaterial = new THREE.MeshStandardMaterial({ color: "#5b3525", roughness: 0.82 });
export const trimMaterial = new THREE.MeshStandardMaterial({ color: "#efe0bf", roughness: 0.86 });
export const stoneMaterial = new THREE.MeshStandardMaterial({ color: "#978b73", roughness: 0.95 });
export const gardenMaterial = new THREE.MeshStandardMaterial({ color: "#587b45", roughness: 0.9 });
export const leafMaterial = new THREE.MeshStandardMaterial({ color: "#3f7445", roughness: 0.88 });
export const flowerMaterial = new THREE.MeshStandardMaterial({ color: "#e9c64f", roughness: 0.8 });
export const bridgeMaterial = new THREE.MeshStandardMaterial({ color: "#6b442e", roughness: 0.84 });
export const chimneyMaterial = new THREE.MeshStandardMaterial({ color: "#9a6a4c", roughness: 0.9 });
export const planterMaterial = new THREE.MeshStandardMaterial({ color: "#8d5b3f", roughness: 0.82 });

export const smokeMaterial = new THREE.MeshBasicMaterial({
  map: createSmokeTexture(),
  color: "#f7f1e5",
  transparent: true,
  opacity: 0.46,
  alphaTest: 0.01,
  depthWrite: false,
});

export const hummingbirdBodyMaterial = new THREE.MeshStandardMaterial({
  color: "#23745f",
  emissive: "#0b4a3d",
  emissiveIntensity: 0.12,
  roughness: 0.55,
});

export const hummingbirdWingMaterial = new THREE.MeshBasicMaterial({
  color: "#dff7ee",
  side: THREE.DoubleSide,
  transparent: true,
  opacity: 0.58,
  depthWrite: false,
});

export const hummingbirdThroatMaterial = new THREE.MeshStandardMaterial({
  color: "#d94877",
  roughness: 0.45,
  emissive: "#7b1738",
  emissiveIntensity: 0.15,
});

export const waterParticleMaterial = new THREE.MeshBasicMaterial({
  color: "#f6fbff",
  transparent: true,
  opacity: 0.48,
  depthWrite: false,
});

const adobeMaterials = new Map();

export function materialFor(color) {
  if (!adobeMaterials.has(color)) {
    adobeMaterials.set(color, new THREE.MeshStandardMaterial({
      map: createAdobeTexture(color),
      color: "#f2ead5",
      roughness: 0.96,
      metalness: 0,
    }));
  }
  return adobeMaterials.get(color);
}
