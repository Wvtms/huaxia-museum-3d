import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';

import { createMaterials, loadRealPBRTextures } from './engine/textures.js';
import { createEnvironmentManager } from './engine/lighting.js';
import { createGongbiInkPass } from './engine/gongbiPass.js';
import { createSkyDome } from './engine/shaders.js';
import { ATMOSPHERE, createRainSystem } from './engine/atmosphere.js';
import { createAudioEngine } from './engine/audio.js';
import { HALL_CATALOG } from './data/curation.js';
import { HALL_BUILDERS } from './halls/index.js';
import { createHUDController } from './ui/hud.js';
import { createCoverController } from './ui/cover.js';
import { spawnHallRelics } from './engine/relics3d.js';
import { createGameplayUI } from './ui/gameplayUI.js';
import { createArchExplodeController } from './engine/archExplode.js';
import { createCelebrationSystem } from './engine/celebration3d.js';
import { createBianzhongUI } from './ui/bianzhongUI.js';
import { createBlessingUI } from './ui/blessingUI.js';
import { createPostcardUI } from './ui/postcardUI.js';
import { createMiniStage3D } from './engine/miniStage3d.js';
import { createRelicStudio } from './ui/relicStudio.js';
import { createDougongLabUI } from './ui/dougongLabUI.js';
import { createNightWalkController } from './engine/nightWalk3d.js';
import { createThirdPersonController } from './engine/thirdPerson3d.js';
import { createMobileControls } from './ui/mobileControls.js';
import { createQinggongTrialController } from './engine/qinggongTrial3d.js';
import { createPrintingPressUI } from './ui/printingPressUI.js';
import { createWorldPortalsController } from './engine/worldPortals3d.js';
import { createRiverSailController } from './engine/riverSail3d.js';
import { createModeManager } from './engine/modeManager.js';

// ============================================================
// RENDERER, SCENE, COMPOSER & V34.0 DUAL-STYLE PBR PIPELINE
// (Route B: Gongbi 3D-to-2D Ink | Route A: Pure 3D Museum Sculpture PBR)
// ============================================================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
const isCompactOrTouchDevice = ((navigator.maxTouchPoints || 0) > 0)
  || !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)
  || window.innerWidth <= 1024;
const maxDeviceDpr = isCompactOrTouchDevice ? 1.5 : 2.0;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDeviceDpr));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.25, 760);

// V34.0 Dual-Style Post-Processing Pipeline (Zero per-frame scene-tree traversal in GTAO):
// Render -> GTAO -> Bloom -> ACES Output -> GongbiInkPass (Route B) -> SMAA
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const gtaoPass = new GTAOPass(scene, camera, window.innerWidth, window.innerHeight);
gtaoPass.output = GTAOPass.OUTPUT.Default;
gtaoPass.blendIntensity = 0.75;
gtaoPass.updateGtaoMaterial({
  radius: 0.75,
  distanceExponent: 1.5,
  thickness: 1.35,
  scale: 1.15,
  samples: 6,
  distanceFallOff: 0.9
});
gtaoPass.updatePdMaterial({
  lumaPhi: 10,
  depthPhi: 2,
  normalPhi: 3,
  radius: 6,
  radiusExponent: 1.5,
  rings: 2,
  samples: 8
});
// Exclude pre-indexed transparent sprites, sky dome, particles, sun-shafts & HD-2D cards from GTAO depth pass
const _origGtaoRender = gtaoPass.render.bind(gtaoPass);
gtaoPass.render = function (...args) {
  const hidden = [];
  const hideObj = (obj) => {
    if (obj && obj.visible) { obj.visible = false; hidden.push(obj); }
  };
  hideObj(skyMesh);
  hideObj(rainSystem.mesh);
  if (typeof celebration !== 'undefined' && celebration) hideObj(celebration.group);
  if (typeof qinggongTrial !== 'undefined' && qinggongTrial) hideObj(qinggongTrial.group);
  if (typeof nightWalk !== 'undefined' && nightWalk && nightWalk.handGroup) hideObj(nightWalk.handGroup);
  if (typeof worldPortals !== 'undefined' && worldPortals && worldPortals.group && worldPortals.group.visible) {
    const wpEx = worldPortals.getGtaoExcludes ? worldPortals.getGtaoExcludes() : null;
    if (wpEx) {
      for (let i = 0; i < wpEx.length; i++) hideObj(wpEx[i]);
    }
  }
  if (typeof thirdPerson !== 'undefined' && thirdPerson && thirdPerson.group && thirdPerson.group.visible) {
    const tpEx = thirdPerson.getGtaoExcludes ? thirdPerson.getGtaoExcludes() : null;
    if (tpEx) {
      for (let i = 0; i < tpEx.length; i++) hideObj(tpEx[i]);
    }
  }
  if (typeof riverSail !== 'undefined' && riverSail && riverSail.isActive && riverSail.isActive()) {
    const rsEx = riverSail.getGtaoExcludes ? riverSail.getGtaoExcludes() : null;
    if (rsEx) {
      for (let i = 0; i < rsEx.length; i++) hideObj(rsEx[i]);
    }
  }
  const exList = ctx.gtaoExcludeMeshes;
  for (let i = 0; i < exList.length; i++) hideObj(exList[i]);
  for (let i = 0; i < ctx.sunShaftMeshes.length; i++) hideObj(ctx.sunShaftMeshes[i]);
  for (let i = 0; i < ctx.activeMistSprites.length; i++) hideObj(ctx.activeMistSprites[i].sprite);
  for (let i = 0; i < ctx.activeGlowSprites.length; i++) hideObj(ctx.activeGlowSprites[i].sprite);
  for (let i = 0; i < ctx.activeHD2DCards.length; i++) hideObj(ctx.activeHD2DCards[i]);
  try {
    return _origGtaoRender(...args);
  } finally {
    for (let i = 0; i < hidden.length; i++) hidden[i].visible = true;
  }
};
composer.addPass(gtaoPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.42,
  0.50,
  0.78
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

const gongbiPass = createGongbiInkPass(
  Math.floor(window.innerWidth * renderer.getPixelRatio()),
  Math.floor(window.innerHeight * renderer.getPixelRatio())
);
composer.addPass(gongbiPass);

const smaaPass = new SMAAPass(
  Math.floor(window.innerWidth * renderer.getPixelRatio()),
  Math.floor(window.innerHeight * renderer.getPixelRatio())
);
composer.addPass(smaaPass);

// 3-Point + Hemisphere Cinema Lighting Rig (Device-adaptive 4096 desktop / 2048 mobile-tablet shadow map)
const ambientLight = new THREE.AmbientLight(0x3b5278, 0.42);
scene.add(ambientLight);
const hemiLight = new THREE.HemisphereLight(0x486996, 0x3a2518, 0.56);
scene.add(hemiLight);
const sunLight = new THREE.DirectionalLight(0xffdfba, 1.35);
sunLight.position.set(42, 54, 44);
sunLight.castShadow = true;
const shadowMapRes = isCompactOrTouchDevice ? 2048 : 4096;
sunLight.shadow.mapSize.set(shadowMapRes, shadowMapRes);
sunLight.shadow.camera.left = -78; sunLight.shadow.camera.right = 78;
sunLight.shadow.camera.top = 78; sunLight.shadow.camera.bottom = -78;
sunLight.shadow.near = 4; sunLight.shadow.camera.far = 260;
sunLight.shadow.bias = -0.00025;
sunLight.shadow.normalBias = 0.035;
scene.add(sunLight);
const rimLight = new THREE.DirectionalLight(0x6c96d6, 0.62);
rimLight.position.set(-48, 36, -58);
scene.add(rimLight);

const { mesh: skyMesh, mat: skyMat } = createSkyDome();
scene.add(skyMesh);
const rainSystem = createRainSystem(scene);
const envManager = createEnvironmentManager(renderer);
const gpuCaps = envManager.detectCapabilities();
const MAT = createMaterials(gpuCaps.maxAnisotropy);
const audio = createAudioEngine();

// V27.0 Preload 4 Painted 2K Chinese Landscape Skyboxes & 21 Photorealistic PBR Maps
const skyLoader = new THREE.TextureLoader();
const SKYBOX_FILES = {
  dusk: './assets/skyboxes/sky_dusk_2k.jpg',
  rain_night: './assets/skyboxes/sky_rain_night_2k.jpg',
  mist: './assets/skyboxes/sky_mist_2k.jpg',
  noon: './assets/skyboxes/sky_noon_2k.jpg'
};
const skyTextures = {};
let skyLoadedCount = 0;
let pbrLoadedCount = 0;
let assetsAllReady = false;
const skyReadyPromise = Promise.all(
  Object.entries(SKYBOX_FILES).map(([key, url]) => new Promise((resolve) => {
    skyLoader.load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = Math.min(gpuCaps.maxAnisotropy, 8);
        tex.needsUpdate = true;
        skyTextures[key] = tex;
        skyLoadedCount++;
        if (currentTimeKey === key || (currentTimeKey === 'night' && key === 'rain_night')) {
          skyMat.uniforms.uSkyTex.value = tex;
          skyMat.uniforms.uHasSkyTex.value = 1.0;
          skyMat.uniforms.uSkyExposure.value = currentTimeKey === 'night' ? 0.88 : 1.0;
        }
        resolve(tex);
      },
      undefined,
      () => resolve(null)
    );
  }))
);
const pbrReadyPromise = loadRealPBRTextures(MAT, gpuCaps.maxAnisotropy, (done, total) => {
  pbrLoadedCount = done;
  if (typeof cover !== 'undefined' && cover && !assetsAllReady) {
    cover.markReady(`典藏贴图 ${done}/${total} · V34.0`);
  }
});
const assetsReadyPromise = Promise.all([skyReadyPromise, pbrReadyPromise]).then(() => {
  assetsAllReady = true;
  if (typeof cover !== 'undefined' && cover) {
    cover.markReady('实时三维引擎就绪 · 云水破镜与灵犀踏浪 · V34.0');
  }
  return { skyLoadedCount, pbrLoadedCount };
});

// Shared Per-Hall Render Context
const MAX_REFLECT_LIGHTS = 16;
const reflectLightPos = Array.from({ length: MAX_REFLECT_LIGHTS }, () => new THREE.Vector4(0, -999, 0, 1));
const reflectLightCol = Array.from({ length: MAX_REFLECT_LIGHTS }, () => new THREE.Vector4(1, 0.65, 0.25, 0));

const ctx = {
  MAT,
  waterShaders: [],
  wetStreetShaders: [],
  sunShaftMeshes: [],
  activeLanternLights: [],
  activeUpdaters: [],
  activeMistSprites: [],
  activeGlowSprites: [],
  activeHD2DCards: [],
  activeSculpture3Ds: [],
  gtaoExcludeMeshes: [],
  reflectLightPos,
  reflectLightCol,
  reflectLightCount: 0,
  lanternUserScale: 1.0,
  registerLantern(parent, x, y, z, intensity, distance, colorHex) {
    const col = colorHex || 0xff9438;
    const pl = new THREE.PointLight(col, intensity * 1.35, distance * 1.25, 1.35);
    pl.position.set(x, y, z); parent.add(pl);
    ctx.activeLanternLights.push({ light: pl, base: intensity * 1.35 });
    if (ctx.reflectLightCount < MAX_REFLECT_LIGHTS) {
      const idx = ctx.reflectLightCount;
      pl.userData.reflectIdx = idx;
      const c = new THREE.Color(col);
      reflectLightPos[idx].set(x, y, z, 1.0);
      reflectLightCol[idx].set(c.r, c.g, c.b, Math.min(2.2, 0.85 + intensity * 0.35));
      ctx.reflectLightCount++;
    }
    return pl;
  }
};

// State
let activeWorldGroup = null, currentHallIndex = 0, currentTimeKey = 'rain_night';
let currentStyleMode = 'gongbi'; // 'gongbi' (Route B: 3D-to-2D Ink) | 'sculpture' (Route A: Pure 3D Sculpture PBR)
let paused = false;
let fogScale = 1.0, flowSpeed = 1.0, bloomUserScale = 0.65, aoUserScale = 0.75, inkUserScale = 1.0, scrollFlyActive = false;
let pinElements = [];
scene.fog = new THREE.FogExp2(ATMOSPHERE.rain_night.fogColor, ATMOSPHERE.rain_night.fogDensity);

const orbit = {
  target: new THREE.Vector3(0, 4.8, -2), desiredTarget: new THREE.Vector3(0, 4.8, -2),
  radius: 30, desiredRadius: 30, theta: 0.06, desiredTheta: 0.06, phi: 1.45, desiredPhi: 1.45,
  autoTour: false
};

// Hitchcock / Dolly Zoom Engine
const dolly = { active: false, t: 0, duration: 7.5, baseFov: 44, baseRadius: 30 };
const dollyBtn = document.getElementById('btn-dolly');
const dollyHud = document.getElementById('dolly-hud');
function triggerDollyZoom(forceOff) {
  if (forceOff || dolly.active) {
    dolly.active = false;
    camera.fov = 44; camera.updateProjectionMatrix();
    if (dollyBtn) dollyBtn.classList.remove('dolly-active');
    if (dollyHud) dollyHud.classList.remove('visible');
    return;
  }
  dolly.active = true; dolly.t = 0;
  dolly.baseFov = camera.fov || 44;
  dolly.baseRadius = orbit.radius;
  if (dollyBtn) dollyBtn.classList.add('dolly-active');
  if (dollyHud) dollyHud.classList.add('visible');
}

function flyToCam(camCfg, immediate) {
  if (dolly.active) triggerDollyZoom(true);
  orbit.desiredTarget.set(camCfg.target[0], camCfg.target[1], camCfg.target[2]);
  orbit.desiredRadius = camCfg.radius; orbit.desiredTheta = camCfg.theta; orbit.desiredPhi = camCfg.phi;
  if (immediate) {
    orbit.target.copy(orbit.desiredTarget); orbit.radius = orbit.desiredRadius;
    orbit.theta = orbit.desiredTheta; orbit.phi = orbit.desiredPhi;
  }
}

function updateCamera() {
  if (typeof riverSail !== 'undefined' && riverSail && riverSail.applyCameraOverride()) return;
  if (typeof thirdPerson !== 'undefined' && thirdPerson && thirdPerson.applyCameraOverride()) return;
  if (typeof nightWalk !== 'undefined' && nightWalk && nightWalk.applyCameraOverride()) return;
  const sinPhi = Math.sin(orbit.phi);
  camera.position.set(
    orbit.target.x + orbit.radius * sinPhi * Math.sin(orbit.theta),
    orbit.target.y + orbit.radius * Math.cos(orbit.phi),
    orbit.target.z + orbit.radius * sinPhi * Math.cos(orbit.theta)
  );
  camera.lookAt(orbit.target);
}

function updateLanterns() {
  const mult = ATMOSPHERE[currentTimeKey].lanternBoost * ctx.lanternUserScale;
  MAT.lantern.emissiveIntensity = 1.1 + mult * 1.15;
  MAT.windowGlow.emissiveIntensity = 0.55 + mult * 0.85;
  ctx.activeLanternLights.forEach((e) => { e.light.intensity = e.base * mult; });
  ctx.activeGlowSprites.forEach((g) => { g.sprite.material.opacity = Math.min(0.96, g.baseOpacity * (0.35 + mult * 0.4)); });
  ctx.waterShaders.forEach((ws) => { ws.uniforms.uLanternBoost.value = mult; });
  ctx.wetStreetShaders.forEach((ss) => { ss.uniforms.uLanternBoost.value = mult; });
}

function applyStyleMode(mode) {
  currentStyleMode = (mode === 'sculpture') ? 'sculpture' : 'gongbi';
  const isGongbi = currentStyleMode === 'gongbi';

  gongbiPass.enabled = isGongbi && inkUserScale > 0.01;
  gongbiPass.setStrength(isGongbi ? inkUserScale : 0.0);

  // Boost GTAO slightly in pure 3D sculpture mode for crisp museum contact shadows
  gtaoPass.enabled = aoUserScale > 0.01;
  gtaoPass.blendIntensity = Math.min(1.5, isGongbi ? aoUserScale : aoUserScale * 1.18);

  for (let i = 0; i < ctx.activeHD2DCards.length; i++) {
    ctx.activeHD2DCards[i].visible = isGongbi;
  }
  for (let i = 0; i < ctx.activeSculpture3Ds.length; i++) {
    ctx.activeSculpture3Ds[i].visible = !isGongbi;
  }

  // Sync HUD buttons
  const styleBtn = document.getElementById('btn-style-mode');
  if (styleBtn) {
    styleBtn.textContent = isGongbi ? '工笔三渲二' : '纯3D雕塑';
    styleBtn.classList.toggle('active', isGongbi);
  }
  document.querySelectorAll('#style-group .pill-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.style === currentStyleMode);
  });
}

function applyAtmosphere(key) {
  currentTimeKey = ATMOSPHERE[key] ? key : 'rain_night';
  const p = ATMOSPHERE[currentTimeKey];
  scene.fog.color.setHex(p.fogColor);
  scene.fog.density = p.fogDensity * fogScale;
  skyMat.uniforms.topColor.value.setHex(p.topColor);
  skyMat.uniforms.horizonColor.value.setHex(p.horizonColor);
  skyMat.uniforms.bottomColor.value.setHex(p.bottomColor);
  skyMat.uniforms.sunColor.value.setHex(p.sunColor);
  skyMat.uniforms.sunDir.value.set(p.sunPos[0], p.sunPos[1], -Math.abs(p.sunPos[2])).normalize();
  const skyKey = currentTimeKey === 'night' ? 'rain_night' : currentTimeKey;
  if (skyTextures[skyKey]) {
    skyMat.uniforms.uSkyTex.value = skyTextures[skyKey];
    skyMat.uniforms.uHasSkyTex.value = 1.0;
    skyMat.uniforms.uSkyExposure.value = currentTimeKey === 'night' ? 0.86 : (currentTimeKey === 'dusk' ? 0.96 : 1.0);
  } else {
    skyMat.uniforms.uHasSkyTex.value = 0.0;
  }
  if (audio && audio.setAtmosphere) audio.setAtmosphere(currentTimeKey);

  ambientLight.color.setHex(p.ambientColor); ambientLight.intensity = p.ambientIntensity;
  sunLight.color.setHex(p.sunColor); sunLight.intensity = p.sunIntensity;
  sunLight.position.set(p.sunPos[0], p.sunPos[1], p.sunPos[2]);
  rimLight.color.setHex(p.rimColor); rimLight.intensity = p.rimIntensity;
  hemiLight.color.setHex(p.hemiSky); hemiLight.groundColor.setHex(p.hemiGround); hemiLight.intensity = p.hemiIntensity;
  scene.environment = envManager.buildEnvForPreset(currentTimeKey, p);
  renderer.toneMappingExposure = p.exposure;
  bloomPass.strength = p.bloomStrength * bloomUserScale;

  rainSystem.mesh.visible = p.rain > 0.1;
  ctx.waterShaders.forEach((ws) => {
    ws.uniforms.uSkyColor.value.setHex(p.horizonColor);
    ws.uniforms.uSunColor.value.setHex(p.sunColor);
    ws.uniforms.uSunDir.value.set(p.sunPos[0], p.sunPos[1], -Math.abs(p.sunPos[2])).normalize();
    ws.uniforms.uFogColor.value.setHex(p.fogColor);
    ws.uniforms.uFogDensity.value = p.fogDensity * fogScale;
    ws.uniforms.uRain.value = p.rain;
    ws.uniforms.uLightCount.value = ctx.reflectLightCount;
  });
  ctx.wetStreetShaders.forEach((ss) => {
    ss.uniforms.uSkyColor.value.setHex(p.horizonColor);
    ss.uniforms.uFogColor.value.setHex(p.fogColor);
    ss.uniforms.uFogDensity.value = p.fogDensity * fogScale;
    ss.uniforms.uRain.value = p.rain;
    ss.uniforms.uWetness.value = p.wetness;
    ss.uniforms.uLightCount.value = ctx.reflectLightCount;
  });
  ctx.activeMistSprites.forEach((m) => { m.sprite.material.opacity = Math.min(0.65, p.mistOpacity * fogScale); });
  ctx.sunShaftMeshes.forEach((sh) => { if (sh.material.uniforms) sh.material.uniforms.uOpacity.value = p.shaftOpacity; });
  updateLanterns();
  document.querySelectorAll('#time-group .pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.time === currentTimeKey));
}

let activeRelicEntries = [];
let activeRelicBadges = [];
let boatFollowActive = false;
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();
const projVec = new THREE.Vector3();
const hd2dWorldPos = new THREE.Vector3();

function isGtaoExcludedObject(o) {
  if (!o) return false;
  if (o.isSprite || o.isPoints) return true;
  if (o.isMesh && o.material) {
    if (Array.isArray(o.material)) {
      return o.material.some((m) => m && m.transparent && m.depthWrite === false);
    }
    return !!(o.material.transparent && o.material.depthWrite === false);
  }
  return false;
}

function projectOverlays() {
  const w = window.innerWidth, h = window.innerHeight;
  const isExplore = !!(typeof modeManager !== 'undefined' && modeManager && modeManager.isExplore());
  const curHall = HALL_CATALOG[currentHallIndex];
  const isRiver = !curHall || curHall.id === 'timeriver';
  const refPos = (isExplore && typeof thirdPerson !== 'undefined' && thirdPerson && thirdPerson.isActive())
    ? thirdPerson.getVectorPos()
    : camera.position;
  const portalPos = (isExplore && !isRiver && typeof worldPortals !== 'undefined' && worldPortals && worldPortals.getPortalPosition)
    ? worldPortals.getPortalPosition()
    : null;

  for (let i = 0; i < pinElements.length; i++) {
    const p = pinElements[i];
    projVec.copy(p.pos).project(camera);
    let vis = projVec.z > -1 && projVec.z < 1 && projVec.x > -1.04 && projVec.x < 1.04 && projVec.y > -1.04 && projVec.y < 1.04;
    let sx = 0, sy = 0, op = 1;
    if (vis) {
      sx = Math.round((projVec.x * 0.5 + 0.5) * w * 2) * 0.5;
      sy = Math.round((-projVec.y * 0.5 + 0.5) * h * 2) * 0.5;
      if (isExplore) {
        const d = refPos.distanceTo(p.pos);
        const maxD = isRiver ? 92 : 20.5;
        const fadeD = isRiver ? 62 : 12.5;
        // Keep top-right FAB, top-left radar, and GLSL return portal water-mirror completely clear of floating tags
        const nearPortal = !!(portalPos && Math.hypot(p.pos.x - portalPos.x, p.pos.z - portalPos.z) < 5.6);
        const hitsHudCorner = (sx > w - 180 && sy < 74) || (!isRiver && sx < 292 && sy < 116);
        if (d > maxD || nearPortal || hitsHudCorner) {
          vis = false;
        } else if (d > fadeD) {
          op = Math.max(0.08, Math.round(((maxD - d) / (maxD - fadeD)) * 20) / 20);
        }
      }
    }
    if (p._vis !== vis) {
      p._vis = vis;
      p.el.style.display = vis ? 'inline-flex' : 'none';
    }
    if (vis) {
      if (p._lx !== sx) { p._lx = sx; p.el.style.left = `${sx}px`; }
      if (p._ly !== sy) { p._ly = sy; p.el.style.top = `${sy}px`; }
      if (p._op !== op) { p._op = op; p.el.style.opacity = String(op); }
    }
  }

  for (let i = 0; i < activeRelicBadges.length; i++) {
    const b = activeRelicBadges[i];
    projVec.copy(b.entry.worldAnchor).project(camera);
    let vis = projVec.z > -1 && projVec.z < 1 && projVec.x > -1.05 && projVec.x < 1.05 && projVec.y > -1.05 && projVec.y < 1.05;
    let sx = 0, sy = 0, op = 1;
    if (vis) {
      sx = Math.round((projVec.x * 0.5 + 0.5) * w * 2) * 0.5;
      sy = Math.round((-projVec.y * 0.5 + 0.5) * h * 2) * 0.5;
      if (isExplore) {
        const d = refPos.distanceTo(b.entry.worldAnchor);
        const hitsHudCorner = (sx > w - 180 && sy < 74) || (sx < 292 && sy < 116);
        if (d > 28 || hitsHudCorner) {
          vis = false;
        } else if (d > 18) {
          op = Math.max(0.12, Math.round(((28 - d) / 10) * 20) / 20);
        }
      }
    }
    if (b._vis !== vis) {
      b._vis = vis;
      b.el.style.display = vis ? 'inline-flex' : 'none';
    }
    if (vis) {
      if (b._lx !== sx) { b._lx = sx; b.el.style.left = `${sx}px`; }
      if (b._ly !== sy) { b._ly = sy; b.el.style.top = `${sy}px`; }
      if (b._op !== op) { b._op = op; b.el.style.opacity = String(op); }
    }
  }

  if (!isExplore && typeof gameplay !== 'undefined' && gameplay) {
    gameplay.updateCompassDistances(orbit.target);
  }
  if (typeof explode !== 'undefined' && explode) {
    explode.projectTags(camera);
  }
  if (typeof nightWalk !== 'undefined' && nightWalk) {
    nightWalk.projectBadges(camera);
  }
  if (typeof mobileControls !== 'undefined' && mobileControls) {
    mobileControls.syncUI();
  }
}

const app = {
  halls: HALL_CATALOG,
  orbit,
  audio,
  scene,
  camera,
  getWorldGroup: () => activeWorldGroup,
  getRelicEntries: () => activeRelicEntries,
  getCurrentHall: () => HALL_CATALOG[currentHallIndex],
  getCurrentHallIndex: () => currentHallIndex,
  getStyleMode: () => currentStyleMode,
  getTimeRiverController: () => ctx.timeRiverController || null,
  setBoatFollow: (v) => { boatFollowActive = !!v; },
  setStyleMode: (mode) => applyStyleMode(mode),
  toggleStyleMode: () => applyStyleMode(currentStyleMode === 'gongbi' ? 'sculpture' : 'gongbi'),
  setPaused: (v) => { paused = !!v; },
  waitAssetsReady: () => assetsReadyPromise,
  getAssetStatus: () => ({ ready: assetsAllReady, skyLoaded: skyLoadedCount, pbrLoaded: pbrLoadedCount }),
  getPerfProfile: () => ({
    dpr: renderer.getPixelRatio(),
    shadowMapSize: sunLight.shadow.mapSize.x,
    gtaoExcludedCount: ctx.gtaoExcludeMeshes.length
  }),
  renderFrame: () => {
    updateCamera();
    if (currentStyleMode === 'gongbi') {
      for (let i = 0; i < ctx.activeHD2DCards.length; i++) {
        const c = ctx.activeHD2DCards[i];
        c.getWorldPosition(hd2dWorldPos);
        c.lookAt(camera.position.x, hd2dWorldPos.y, camera.position.z);
      }
    }
    projectOverlays();
    composer.render();
  },
  flyToCam,
  applyAtmosphere,
  triggerDollyZoom,
  setScrollFly: (v) => { scrollFlyActive = v; },
  setBloomScale: (s) => { bloomUserScale = s; bloomPass.strength = ATMOSPHERE[currentTimeKey].bloomStrength * s; },
  setAOScale: (s) => { aoUserScale = s; applyStyleMode(currentStyleMode); },
  setInkScale: (s) => { inkUserScale = s; applyStyleMode(currentStyleMode); },
  setFogScale: (s) => { fogScale = s; applyAtmosphere(currentTimeKey); },
  setFlowSpeed: (s) => { flowSpeed = s; },
  setLanternScale: (s) => { ctx.lanternUserScale = s; updateLanterns(); },
  closeFloatingPanels(except = '') {
    if (except !== 'explode' && typeof explode !== 'undefined' && explode) explode.closePanel();
    if (except !== 'blessing' && typeof blessing !== 'undefined' && blessing) blessing.close();
    if (except !== 'bianzhong' && typeof bianzhong !== 'undefined' && bianzhong) bianzhong.close();
    if (except !== 'postcard' && typeof postcard !== 'undefined' && postcard) postcard.close();
    if (except !== 'dougong' && typeof dougongLab !== 'undefined' && dougongLab) dougongLab.close();
    if (except !== 'printing' && typeof printingPress !== 'undefined' && printingPress) printingPress.close();
    if (except !== 'exploreMenu' && typeof modeManager !== 'undefined' && modeManager) modeManager.closeExploreMenu();
    if (except !== 'nightwalk' && typeof nightWalk !== 'undefined' && nightWalk && nightWalk.closeSageModal) nightWalk.closeSageModal();
  },
  enterHallById(hallId) {
    const idx = HALL_CATALOG.findIndex((h) => h.id === hallId);
    if (idx >= 0) app.loadHall(idx);
  },
  returnToTimeRiver(fromHallId) {
    const idx = HALL_CATALOG.findIndex((h) => h.id === 'timeriver');
    if (idx < 0) return;
    app.loadHall(idx);
    if (fromHallId && ctx.timeRiverController) {
      ctx.timeRiverController.jumpToHallStop(fromHallId, true);
      boatFollowActive = true;
      orbit.desiredTarget.set(ctx.timeRiverController.boatPos.x, 4.2, ctx.timeRiverController.boatPos.z);
      orbit.target.copy(orbit.desiredTarget);
      updateCamera();
    }
  },
  loadHall(idx) {
    const hall = HALL_CATALOG[idx]; if (!hall) return;
    currentHallIndex = idx; scrollFlyActive = false;
    boatFollowActive = !!(hall.cameras[0] && hall.cameras[0].boatFollow);
    if (activeWorldGroup) {
      activeWorldGroup.traverse((o) => { if (o.geometry && (!o.geometry.userData || !o.geometry.userData.shared)) o.geometry.dispose(); });
      scene.remove(activeWorldGroup);
    }
    if (typeof celebration !== 'undefined' && celebration) celebration.clear();
    ctx.waterShaders.length = 0; ctx.wetStreetShaders.length = 0; ctx.sunShaftMeshes.length = 0;
    ctx.activeLanternLights.length = 0; ctx.activeUpdaters.length = 0; ctx.activeMistSprites.length = 0;
    ctx.activeGlowSprites.length = 0; ctx.activeHD2DCards.length = 0; ctx.activeSculpture3Ds.length = 0;
    ctx.gtaoExcludeMeshes.length = 0;
    ctx.timeRiverController = null;
    ctx.reflectLightCount = 0;
    for (let i = 0; i < MAX_REFLECT_LIGHTS; i++) {
      reflectLightPos[i].set(0, -999, 0, 1); reflectLightCol[i].set(1, 0.65, 0.25, 0);
    }
    if (dolly.active) triggerDollyZoom(true);

    activeWorldGroup = new THREE.Group();
    const builder = HALL_BUILDERS[hall.id];
    if (builder) builder(ctx, activeWorldGroup);
    activeRelicEntries = spawnHallRelics(ctx, activeWorldGroup, hall.id, (id) => (typeof gameplay !== 'undefined' && gameplay ? gameplay.isSolved(id) : false));
    if (typeof nightWalk !== 'undefined' && nightWalk) {
      nightWalk.onHallLoaded(activeWorldGroup, hall);
    }
    if (typeof thirdPerson !== 'undefined' && thirdPerson) {
      thirdPerson.onHallLoaded(activeWorldGroup, hall);
    }
    if (typeof qinggongTrial !== 'undefined' && qinggongTrial) {
      qinggongTrial.onHallLoaded(hall);
    }
    if (typeof riverSail !== 'undefined' && riverSail) {
      riverSail.onHallLoaded(hall);
    }
    if (typeof worldPortals !== 'undefined' && worldPortals) {
      const bakedCol = (thirdPerson && thirdPerson.getCollision) ? thirdPerson.getCollision() : null;
      if (hall.id === 'timeriver') {
        worldPortals.onHallLoaded(hall, null, 0);
      } else if (bakedCol) {
        const spY = (thirdPerson && thirdPerson.getPose) ? thirdPerson.getPose().feetY : 0;
        worldPortals.onHallLoaded(hall, bakedCol, spY);
      } else if (worldPortals.clear) {
        worldPortals.clear();
        worldPortals.syncVisibility();
      }
    }
    if (typeof modeManager !== 'undefined' && modeManager) {
      modeManager.syncBodyClasses();
    }
    scene.add(activeWorldGroup);
    const seenExclude = new Set([
      ...ctx.sunShaftMeshes,
      ...ctx.activeMistSprites.map((m) => m.sprite),
      ...ctx.activeGlowSprites.map((g) => g.sprite)
    ]);
    activeWorldGroup.traverse((o) => {
      if (o.userData && o.userData.isHD2DCard) {
        ctx.activeHD2DCards.push(o);
        seenExclude.add(o);
        return;
      }
      if (o.userData && o.userData.isSculpture3D) ctx.activeSculpture3Ds.push(o);
      if (isGtaoExcludedObject(o) && !seenExclude.has(o)) {
        seenExclude.add(o);
        ctx.gtaoExcludeMeshes.push(o);
      }
    });
    if (typeof explode !== 'undefined' && explode) {
      explode.onHallLoaded(activeWorldGroup, hall);
    }

    const rawPins = hud.onHallLoaded(hall, idx);
    pinElements = rawPins.map((p) => ({ pos: new THREE.Vector3(p.pos[0], p.pos[1], p.pos[2]), el: p.el }));
    if (typeof gameplay !== 'undefined' && gameplay) {
      activeRelicBadges = gameplay.onHallLoaded(hall, idx, activeRelicEntries);
    }
    applyAtmosphere(hall.defaultTime || 'rain_night');
    applyStyleMode(currentStyleMode);
    flyToCam(hall.cameras[0], true);
    if (boatFollowActive && ctx.timeRiverController) {
      orbit.desiredTarget.set(ctx.timeRiverController.boatPos.x, 4.2, ctx.timeRiverController.boatPos.z);
      orbit.target.copy(orbit.desiredTarget);
    }
    updateCamera();
    projectOverlays();
  }
};

window.__MUSEUM_APP__ = app;
const hud = createHUDController(app);
app.hud = hud;
const gameplay = createGameplayUI(app);
app.gameplay = gameplay;
const celebration = createCelebrationSystem(Object.assign(ctx, { playFireworkSound: () => audio.playFireworkSound && audio.playFireworkSound() }), scene);
app.celebration = celebration;
function getCelebrationOrigin() {
  if (typeof thirdPerson !== 'undefined' && thirdPerson && thirdPerson.isActive()) {
    const p = thirdPerson.getPose();
    return new THREE.Vector3(p.x - Math.sin(p.yaw) * 30, p.feetY + 3.5, p.z - Math.cos(p.yaw) * 30 + 18);
  }
  if (typeof nightWalk !== 'undefined' && nightWalk && nightWalk.isActive()) {
    const p = nightWalk.getPose();
    return new THREE.Vector3(p.x - Math.sin(p.yaw) * 30, p.feetY + 3.5, p.z - Math.cos(p.yaw) * 30 + 18);
  }
  return orbit.target;
}
app.releaseSkyLanterns = (wish, n) => celebration.releaseSkyLanterns(wish, n, getCelebrationOrigin());
app.launchPalaceFireworks = (n) => celebration.launchPalaceFireworks(n, getCelebrationOrigin());
app.advanceCelebration = (sec, steps) => celebration.advance(sec, steps);

const explode = createArchExplodeController(app, ctx);
app.explode = explode;
app.setExplodeFactor = (v, imm) => explode.setFactor(v, imm);
app.toggleExplodePanel = (open) => explode.openPanel(open);

const bianzhong = createBianzhongUI(app);
app.bianzhong = bianzhong;
app.toggleBianzhong = (open) => bianzhong.open(open);
app.strikeBell = (idx) => bianzhong.strikeBell(idx);

const blessing = createBlessingUI(app);
app.blessing = blessing;
app.toggleBlessing = (open) => blessing.open(open);

const postcard = createPostcardUI(app, renderer);
app.postcard = postcard;
app.openPostcard = (show) => postcard.open(show);

const miniStage = createMiniStage3D();
app.miniStage = miniStage;
const relicStudio = createRelicStudio(app, MAT, miniStage);
app.relicStudio = relicStudio;
const dougongLab = createDougongLabUI(app, MAT, miniStage);
app.dougongLab = dougongLab;
const printingPress = createPrintingPressUI(app, MAT, miniStage);
app.printingPress = printingPress;
const nightWalk = createNightWalkController(app, ctx, scene, camera);
app.nightWalk = nightWalk;
const thirdPerson = createThirdPersonController(app, ctx, scene, camera);
app.thirdPerson = thirdPerson;
const qinggongTrial = createQinggongTrialController(app, ctx, scene);
app.qinggongTrial = qinggongTrial;
const mobileControls = createMobileControls(app);
app.mobileControls = mobileControls;

const modeManager = createModeManager(app);
app.modeManager = modeManager;
app.getAppMode = () => modeManager.getMode();
app.enterExploreMode = (hid) => modeManager.enterExploreMode(hid);
app.enterMuseumMode = (hid) => modeManager.enterMuseumMode(hid);
app.enterHallFromRiver = (hid) => modeManager.enterHallFromRiver(hid);
app.returnToExploreRiver = (hid) => modeManager.returnToExploreRiver(hid);
app.toggleExploreMenu = (f) => modeManager.toggleExploreMenu(f);
app.dismissTransitions = () => modeManager.dismissTransitions();

const worldPortals = createWorldPortalsController(app, ctx, scene);
app.worldPortals = worldPortals;
const riverSail = createRiverSailController(app, ctx, scene, camera);
app.riverSail = riverSail;

ctx.onTimeRiverStopChange = (stop, u, idx) => gameplay.onTimeRiverStopChange(stop, u, idx);
const cover = createCoverController(app);
app.showCover = () => cover.show();
app.enterMuseum = () => cover.hide('museum');
app.enterExplore = () => cover.hide('explore');
app.toggleCoverPopover = (which) => cover.togglePopover && cover.togglePopover(which);

// Multi-Touch Pointer Orbit + Pinch-to-Zoom + 3D Raycast Tap + Wheel + WASD
let dragging = false, lastX = 0, lastY = 0;
let downX = 0, downY = 0, downTime = 0;
const activePointers = new Map();
let lastPinchDist = null;

function getPinchDist() {
  if (activePointers.size < 2) return null;
  const pts = Array.from(activePointers.values());
  return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
}

container.addEventListener('pointerdown', (e) => {
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (activePointers.size === 1) {
    dragging = true;
    lastX = e.clientX; lastY = e.clientY;
    downX = e.clientX; downY = e.clientY;
    downTime = performance.now();
    lastPinchDist = null;
  } else {
    dragging = false;
    lastPinchDist = getPinchDist();
  }
});

function handlePointerEnd(e) {
  const wasSingle = activePointers.size === 1 && activePointers.has(e.pointerId);
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) lastPinchDist = null;
  const wasDragging = dragging;
  if (activePointers.size === 0) dragging = false;
  else if (activePointers.size === 1) {
    const rem = Array.from(activePointers.values())[0];
    lastX = rem.x; lastY = rem.y;
    dragging = true;
  }
  if (!wasSingle || !wasDragging) return;
  const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
  const dtMs = performance.now() - downTime;
  if (dist < 8 && dtMs < 450 && !(cover && cover.isVisible())) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const inWalk = !!((thirdPerson && thirdPerson.isActive()) || (nightWalk && nightWalk.isActive()));

    // 1. Check 3D Relics in Dynasty Halls
    if (activeRelicEntries.length > 0) {
      const hits = raycaster.intersectObjects(activeRelicEntries.map((en) => en.hitMesh), false);
      if (hits.length > 0 && hits[0].object.userData.isRelicHit) {
        gameplay.openRelic(hits[0].object.userData.relicId, !inWalk);
        return;
      }
    }
    // 1B. Check Ten Dynasty Sages & First-Person / Third-Person ground click-to-walk
    if (nightWalk && nightWalk.handlePointerClick(raycaster)) {
      return;
    }
    if (thirdPerson && thirdPerson.handlePointerClick(raycaster)) {
      return;
    }
    // 2. Check Time River Dynasty Beacon Islands
    if (ctx.timeRiverController && ctx.timeRiverController.portalHits) {
      const pHits = raycaster.intersectObjects(ctx.timeRiverController.portalHits, false);
      if (pHits.length > 0 && pHits[0].object.userData.isPortalHit) {
        const ud = pHits[0].object.userData;
        const nearDist = Math.abs(ctx.timeRiverController.getU() - ud.stopU);
        if (modeManager && modeManager.isExplore()) {
          if (nearDist < 0.08) {
            app.enterHallFromRiver(ud.hallId);
          } else {
            ctx.timeRiverController.setAutoSail(false);
            ctx.timeRiverController.setU(ud.stopU, false);
            if (audio && audio.playChime) audio.playChime('dock');
          }
        } else if (nearDist < 0.06) {
          app.enterHallById(ud.hallId);
        } else {
          ctx.timeRiverController.setAutoSail(false);
          ctx.timeRiverController.setU(ud.stopU, false);
          if (audio && audio.playChime) audio.playChime('dock');
        }
      }
    }
  }
}
window.addEventListener('pointerup', handlePointerEnd);
window.addEventListener('pointercancel', handlePointerEnd);

window.addEventListener('pointermove', (e) => {
  if (!activePointers.has(e.pointerId)) return;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (activePointers.size >= 2) {
    const curPinch = getPinchDist();
    if (lastPinchDist !== null && curPinch !== null) {
      const delta = lastPinchDist - curPinch;
      if (Math.abs(delta) > 0.5) {
        if (riverSail && riverSail.isActive()) {
          riverSail.handleWheel(delta * 4.5);
        } else if (thirdPerson && thirdPerson.isActive()) {
          thirdPerson.handleWheel(delta * 4.5);
        } else if (ctx.timeRiverController && boatFollowActive && !(cover && cover.isVisible())) {
          ctx.timeRiverController.nudgeU(delta * 0.0005);
        } else {
          orbit.desiredRadius = THREE.MathUtils.clamp(orbit.desiredRadius + delta * 0.16, 8, 165);
        }
      }
    }
    lastPinchDist = curPinch;
    return;
  }

  if (!dragging) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  if (riverSail && riverSail.handleLookDrag(dx, dy)) return;
  if (thirdPerson && thirdPerson.handleLookDrag(dx, dy)) return;
  if (nightWalk && nightWalk.handleLookDrag(dx, dy)) return;
  orbit.desiredTheta -= dx * 0.0052;
  orbit.desiredPhi = THREE.MathUtils.clamp(orbit.desiredPhi - dy * 0.0046, 0.22, 1.54);
});
container.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (riverSail && riverSail.handleWheel(e.deltaY)) return;
  if (thirdPerson && thirdPerson.handleWheel(e.deltaY)) return;
  if (nightWalk && nightWalk.isActive()) return;
  if (ctx.timeRiverController && boatFollowActive && !(cover && cover.isVisible()) && !e.shiftKey) {
    ctx.timeRiverController.nudgeU(e.deltaY * 0.00028);
    return;
  }
  orbit.desiredRadius = THREE.MathUtils.clamp(orbit.desiredRadius + e.deltaY * 0.035, 8, 165);
}, { passive: false });

const keysDown = {};
window.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  const k = e.key.toLowerCase();
  keysDown['shift'] = !!e.shiftKey;
  if (k === 'escape') {
    if (modeManager) modeManager.closeExploreMenu();
    if (hud && hud.closeDropdowns) hud.closeDropdowns();
  }
  if (bianzhong && bianzhong.handleKey(k)) return;
  const modalOpen = !!document.querySelector('.museum-modal:not(.hidden)');
  if (riverSail && riverSail.isActive() && !modalOpen && !(cover && cover.isVisible())) {
    if (k === 'e' && !e.repeat) {
      if (riverSail.dockNearest()) return;
    }
  }
  if (thirdPerson && thirdPerson.isActive() && !modalOpen && !(cover && cover.isVisible())) {
    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      thirdPerson.jump();
      return;
    }
    if (k === 'q' && !e.repeat) {
      thirdPerson.dash();
      return;
    }
    if (k === 'e' && !e.repeat) {
      if (thirdPerson.interactNearest()) return;
    }
  }
  if (k === 'r' && !e.repeat && !modalOpen && !(cover && cover.isVisible())) {
    const h = HALL_CATALOG[currentHallIndex];
    if (h && h.id !== 'timeriver') {
      qinggongTrial.toggleTrial();
      return;
    }
  }
  if (k === 'h') { document.body.classList.toggle('cinema-mode'); return; }
  if (k === 'c') { triggerDollyZoom(false); return; }
  if (k === 'v') { app.toggleStyleMode(); return; }
  if (k === 't') {
    const h = HALL_CATALOG[currentHallIndex];
    if (modeManager && modeManager.isExplore()) {
      modeManager.enterMuseumMode();
    } else {
      modeManager.enterExploreMode((h && h.id !== 'timeriver') ? h.id : 'timeriver');
    }
    return;
  }
  if (k === 'g') { nightWalk.setActive(undefined, { userExit: true }); return; }
  if (k === 'm') { dougongLab.open(); return; }
  if (k === 'k') { printingPress.open(); return; }
  if (k === 'x') { explode.openPanel(); return; }
  if (k === 'b') { bianzhong.open(); return; }
  if (k === 'f') { blessing.open(); return; }
  if (k === 'p') { postcard.open(true); return; }
  keysDown[k] = true;
});
window.addEventListener('keyup', (e) => {
  keysDown[e.key.toLowerCase()] = false;
  keysDown['shift'] = !!e.shiftKey;
});
window.addEventListener('blur', () => {
  Object.keys(keysDown).forEach((key) => { keysDown[key] = false; });
});

window.addEventListener('resize', () => {
  const w = window.innerWidth, h = window.innerHeight;
  const pw = Math.floor(w * renderer.getPixelRatio());
  const ph = Math.floor(h * renderer.getPixelRatio());
  camera.aspect = w / h; camera.updateProjectionMatrix();
  renderer.setSize(w, h); composer.setSize(w, h); gtaoPass.setSize(w, h);
  gongbiPass.setResolution(pw, ph);
  smaaPass.setSize(pw, ph);
});

// Boot First Hall: V34.0 Playable 3D River of Time 2.0 Prologue in warm luminous Dusk
app.loadHall(0);
applyAtmosphere('dusk');
if (assetsAllReady) cover.markReady('实时三维引擎就绪 · 云水破镜与灵犀踏浪 · V34.0');

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  if (paused) return;
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime * flowSpeed;

  if (cover && cover.isVisible() && !dragging) {
    const pxy = cover.getParallax ? cover.getParallax() : { x: 0, y: 0 };
    orbit.desiredTheta += dt * 0.115 + pxy.x * dt * 0.18;
    const baseCam = HALL_CATALOG[currentHallIndex]?.cameras?.[0];
    if (baseCam) {
      orbit.desiredPhi = THREE.MathUtils.clamp(baseCam.phi + Math.sin(elapsed * 0.34) * 0.065 + pxy.y * 0.08, 0.35, 1.46);
      orbit.desiredRadius = THREE.MathUtils.clamp(baseCam.radius * (0.94 + Math.sin(elapsed * 0.26) * 0.07), 14, 150);
    }
  }
  skyMat.uniforms.uTime.value = elapsed;
  ctx.waterShaders.forEach((ws) => { ws.uniforms.uTime.value = elapsed; });
  ctx.wetStreetShaders.forEach((ss) => { ss.uniforms.uTime.value = elapsed; });
  rainSystem.update(dt, camera.position);
  ctx.activeUpdaters.forEach((fn) => fn(elapsed, dt * flowSpeed));
  ctx.activeMistSprites.forEach((m) => { m.sprite.position.x = m.baseX + Math.sin(elapsed * 0.14 * m.speed) * 4.5; });
  explode.update(dt);
  celebration.step(dt);
  riverSail.update(dt, keysDown);
  worldPortals.update(dt);
  thirdPerson.update(dt, keysDown);
  qinggongTrial.update(dt, thirdPerson.isActive() ? thirdPerson.getVectorPos() : null);
  nightWalk.update(dt, keysDown);

  if (thirdPerson.isActive() || nightWalk.isActive() || riverSail.isActive()) {
    projectOverlays();
    if (currentStyleMode === 'gongbi') {
      for (let i = 0; i < ctx.activeHD2DCards.length; i++) {
        const card = ctx.activeHD2DCards[i];
        card.getWorldPosition(hd2dWorldPos);
        card.lookAt(camera.position.x, hd2dWorldPos.y, camera.position.z);
      }
    }
    composer.render();
    return;
  }

  // Time-River Boat Navigation vs Free Roam WASD
  if (ctx.timeRiverController && boatFollowActive && !(cover && cover.isVisible())) {
    if (keysDown['w'] || keysDown['arrowup']) ctx.timeRiverController.nudgeU(dt * 0.09);
    if (keysDown['s'] || keysDown['arrowdown']) ctx.timeRiverController.nudgeU(-dt * 0.09);
    const bp = ctx.timeRiverController.boatPos;
    orbit.desiredTarget.set(bp.x, 4.2, bp.z);
  } else {
    const moveSpeed = dt * 22;
    const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    if (keysDown['w']) orbit.desiredTarget.addScaledVector(fwd, moveSpeed);
    if (keysDown['s']) orbit.desiredTarget.addScaledVector(fwd, -moveSpeed);
    if (keysDown['a']) orbit.desiredTarget.addScaledVector(right, -moveSpeed);
    if (keysDown['d']) orbit.desiredTarget.addScaledVector(right, moveSpeed);
    if (keysDown['q']) orbit.desiredTarget.y = Math.max(0.5, orbit.desiredTarget.y - moveSpeed * 0.6);
    if (keysDown['e']) orbit.desiredTarget.y = Math.min(48, orbit.desiredTarget.y + moveSpeed * 0.6);
  }

  if (orbit.autoTour) orbit.desiredTheta += dt * 0.14;
  if (scrollFlyActive) {
    orbit.desiredTarget.z -= dt * 5.2;
    if (orbit.desiredTarget.z < -95) orbit.desiredTarget.z = 75;
  }

  if (dolly.active) {
    dolly.t += dt;
    const phase = Math.sin((dolly.t / dolly.duration) * Math.PI * 2.0);
    const curFov = THREE.MathUtils.clamp(44 - phase * 18.5, 25, 64);
    camera.fov = curFov; camera.updateProjectionMatrix();
    const baseTan = Math.tan(THREE.MathUtils.degToRad(dolly.baseFov * 0.5));
    const curTan = Math.tan(THREE.MathUtils.degToRad(curFov * 0.5));
    orbit.desiredRadius = THREE.MathUtils.clamp(dolly.baseRadius * (baseTan / curTan), 10, 140);
    orbit.radius = orbit.desiredRadius;
    if (dollyHud) dollyHud.textContent = `滑动变焦 Dolly Zoom · FOV ${curFov.toFixed(1)}° · 距 ${orbit.radius.toFixed(0)}m`;
  }

  orbit.target.lerp(orbit.desiredTarget, 0.08);
  orbit.radius = THREE.MathUtils.lerp(orbit.radius, orbit.desiredRadius, 0.08);
  orbit.theta = THREE.MathUtils.lerp(orbit.theta, orbit.desiredTheta, 0.08);
  orbit.phi = THREE.MathUtils.lerp(orbit.phi, orbit.desiredPhi, 0.08);
  updateCamera();
  projectOverlays();

  // Cylindrical Y-axis billboarding for active HD-2D Gongbi museum figures
  if (currentStyleMode === 'gongbi') {
    for (let i = 0; i < ctx.activeHD2DCards.length; i++) {
      const card = ctx.activeHD2DCards[i];
      card.getWorldPosition(hd2dWorldPos);
      card.lookAt(camera.position.x, hd2dWorldPos.y, camera.position.z);
    }
  }

  composer.render();
}
animate();
