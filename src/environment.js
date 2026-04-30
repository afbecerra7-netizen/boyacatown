import * as THREE from "three";
import { windowMaterial } from "./materials.js";

let _scene;
let _sun;
let _hemi;
let _oceanUniforms;

export function buildEnvironment({ scene, oceanUniforms }) {
  _scene = scene;
  _oceanUniforms = oceanUniforms;

  scene.background = new THREE.Color("#91c4c9");
  scene.fog = new THREE.Fog("#91c4c9", 18, 42);

  _sun = new THREE.DirectionalLight("#fff3da", 2.4);
  _sun.position.set(8, 14, 5);
  _sun.castShadow = true;
  _sun.shadow.camera.left = -20;
  _sun.shadow.camera.right = 20;
  _sun.shadow.camera.top = 20;
  _sun.shadow.camera.bottom = -20;
  _sun.shadow.mapSize.set(2048, 2048);
  scene.add(_sun);

  _hemi = new THREE.HemisphereLight("#d7f7ff", "#5a645c", 1.5);
  scene.add(_hemi);
}

const themes = {
  day: {
    sky: "#8db7c8",
    fog: "#a4b7aa",
    sun: "#fff3da",
    sunIntensity: 2.4,
    sunPosition: [8, 14, 5],
    hemiSky: "#d7f7ff",
    hemiGround: "#6e7354",
    hemiIntensity: 1.5,
    waterDeep: "#477f84",
    waterLight: "#86b8ac",
    foam: "#dbe8d6",
    windowIntensity: 0.2,
  },
  dusk: {
    sky: "#c88765",
    fog: "#b68f72",
    sun: "#ffbf79",
    sunIntensity: 2.0,
    sunPosition: [-9, 8, 4],
    hemiSky: "#f2b17f",
    hemiGround: "#665943",
    hemiIntensity: 1.25,
    waterDeep: "#3e6875",
    waterLight: "#9ab0a4",
    foam: "#f2d1aa",
    windowIntensity: 0.75,
  },
  night: {
    sky: "#1c273b",
    fog: "#26334a",
    sun: "#9fb8ff",
    sunIntensity: 0.75,
    sunPosition: [-6, 10, -8],
    hemiSky: "#41527d",
    hemiGround: "#111827",
    hemiIntensity: 0.8,
    waterDeep: "#16324c",
    waterLight: "#355d78",
    foam: "#95b8c8",
    windowIntensity: 1.65,
  },
};

export function applyTimeOfDay(timeOfDay) {
  const theme = themes[timeOfDay] ?? themes.day;
  _scene.background = new THREE.Color(theme.sky);
  _scene.fog.color.set(theme.fog);
  _sun.color.set(theme.sun);
  _sun.intensity = theme.sunIntensity;
  _sun.position.set(...theme.sunPosition);
  _hemi.color.set(theme.hemiSky);
  _hemi.groundColor.set(theme.hemiGround);
  _hemi.intensity = theme.hemiIntensity;
  _oceanUniforms.deepColor.value.set(theme.waterDeep);
  _oceanUniforms.lightColor.value.set(theme.waterLight);
  _oceanUniforms.foamColor.value.set(theme.foam);
  windowMaterial.emissiveIntensity = theme.windowIntensity;
}
