import * as THREE from "three";

export function createAdobeTexture(baseColor) {
  const size = 128;
  const textureCanvas = document.createElement("canvas");
  textureCanvas.width = size;
  textureCanvas.height = size;
  const ctx = textureCanvas.getContext("2d");
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const alpha = Math.random() * 0.12;
    ctx.fillStyle = Math.random() > 0.45 ? `rgba(255,245,220,${alpha})` : `rgba(74,45,25,${alpha})`;
    ctx.fillRect(x, y, 1 + Math.random() * 2.5, 1 + Math.random() * 2.5);
  }

  for (let y = 18; y < size; y += 26) {
    ctx.strokeStyle = "rgba(90,55,32,0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y + Math.sin(y) * 2);
    ctx.lineTo(size, y + Math.cos(y) * 2);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.3, 1.8);
  texture.needsUpdate = true;
  return texture;
}

export function createGroundTexture() {
  const size = 192;
  const textureCanvas = document.createElement("canvas");
  textureCanvas.width = size;
  textureCanvas.height = size;
  const ctx = textureCanvas.getContext("2d");
  ctx.fillStyle = "#92a35f";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i += 1) {
    ctx.fillStyle = Math.random() > 0.5 ? "rgba(73,103,50,0.2)" : "rgba(184,155,86,0.18)";
    ctx.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 3, 1 + Math.random() * 3);
  }
  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  return texture;
}

export function createTileTexture() {
  const size = 128;
  const textureCanvas = document.createElement("canvas");
  textureCanvas.width = size;
  textureCanvas.height = size;
  const ctx = textureCanvas.getContext("2d");
  ctx.fillStyle = "#b65f35";
  ctx.fillRect(0, 0, size, size);
  for (let x = -8; x < size; x += 18) {
    const gradient = ctx.createLinearGradient(x, 0, x + 14, 0);
    gradient.addColorStop(0, "rgba(88,39,23,0.28)");
    gradient.addColorStop(0.45, "rgba(230,126,70,0.2)");
    gradient.addColorStop(1, "rgba(83,35,20,0.2)");
    ctx.fillStyle = gradient;
    ctx.fillRect(x, 0, 14, size);
  }
  for (let y = 12; y < size; y += 22) {
    ctx.strokeStyle = "rgba(85,37,20,0.22)";
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y + 4);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.5, 1.4);
  return texture;
}

export function createSmokeTexture() {
  const size = 128;
  const smokeCanvas = document.createElement("canvas");
  smokeCanvas.width = size;
  smokeCanvas.height = size;
  const ctx = smokeCanvas.getContext("2d");
  ctx.clearRect(0, 0, size, size);

  const puffs = [
    [56, 62, 34, 0.46],
    [72, 55, 28, 0.34],
    [62, 76, 30, 0.28],
  ];

  puffs.forEach(([x, y, radius, opacity]) => {
    const gradient = ctx.createRadialGradient(x, y, radius * 0.06, x, y, radius);
    gradient.addColorStop(0, `rgba(255,255,255,${opacity})`);
    gradient.addColorStop(0.55, `rgba(230,226,218,${opacity * 0.42})`);
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(smokeCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createCloudTexture(blur = 1) {
  const size = 256;
  const cloudCanvas = document.createElement("canvas");
  cloudCanvas.width = size;
  cloudCanvas.height = size;
  const ctx = cloudCanvas.getContext("2d");
  ctx.clearRect(0, 0, size, size);

  const lobes = [
    [82, 142, 58],
    [125, 116, 72],
    [174, 142, 56],
    [132, 158, 82],
  ];

  lobes.forEach(([x, y, radius]) => {
    const softRadius = radius * blur;
    const gradient = ctx.createRadialGradient(x, y, softRadius * 0.08, x, y, softRadius);
    gradient.addColorStop(0, "rgba(255,255,255,0.86)");
    gradient.addColorStop(0.48, "rgba(255,255,255,0.58)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, softRadius, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createLinearGradient(0, 36, 0, size - 18);
  fade.addColorStop(0, "rgba(255,255,255,0)");
  fade.addColorStop(0.25, "rgba(255,255,255,1)");
  fade.addColorStop(0.8, "rgba(255,255,255,0.9)");
  fade.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(cloudCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

// Mutates fallbackTexture in-place once the URL load resolves so callers can
// build materials synchronously and have them swap to the loaded image when ready.
export function loadCloudTexture(url, fallbackTexture) {
  const texture = fallbackTexture;
  new THREE.TextureLoader().load(
    url,
    (loadedTexture) => {
      texture.image = loadedTexture.image;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;
    }
  );
  return texture;
}
