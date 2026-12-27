import * as THREE from 'three';

export const ATMOSPHERE = {
  rain_night: {
    fogColor: 0x0a1220, fogDensity: 0.0068,
    topColor: 0x050914, horizonColor: 0x16243b, bottomColor: 0x080e1a,
    sunColor: 0x7ba8e0, sunIntensity: 0.58, sunPos: [-36, 46, 38],
    rimColor: 0x4c7ac8, rimIntensity: 0.62,
    ambientColor: 0x263856, ambientIntensity: 0.38,
    hemiSky: 0x344f7a, hemiGround: 0x2a1a10, hemiIntensity: 0.46,
    lanternBoost: 2.45, mistOpacity: 0.16, shaftOpacity: 0.0, exposure: 1.08,
    rain: 1.0, wetness: 0.92, bloomStrength: 0.52
  },
  mist: {
    fogColor: 0xbcc9c9, fogDensity: 0.0056,
    topColor: 0x6f94ab, horizonColor: 0xd4dfdf, bottomColor: 0x9eb0b0,
    sunColor: 0xfff0d4, sunIntensity: 1.52, sunPos: [44, 54, 42],
    rimColor: 0xaad0e6, rimIntensity: 0.50,
    ambientColor: 0x9cb2bc, ambientIntensity: 0.58,
    hemiSky: 0xdcebf0, hemiGround: 0x6e604e, hemiIntensity: 0.80,
    lanternBoost: 0.9, mistOpacity: 0.28, shaftOpacity: 0.055, exposure: 1.02,
    rain: 0.0, wetness: 0.35, bloomStrength: 0.22
  },
  noon: {
    fogColor: 0xc2dceb, fogDensity: 0.003,
    topColor: 0x3674ad, horizonColor: 0xd2e7f4, bottomColor: 0x94b2c2,
    sunColor: 0xfff8eb, sunIntensity: 1.78, sunPos: [36, 72, 34],
    rimColor: 0x98c4e8, rimIntensity: 0.42,
    ambientColor: 0xa8c2d4, ambientIntensity: 0.60,
    hemiSky: 0xe6f4ff, hemiGround: 0x806f58, hemiIntensity: 0.86,
    lanternBoost: 0.35, mistOpacity: 0.08, shaftOpacity: 0.04, exposure: 0.96,
    rain: 0.0, wetness: 0.12, bloomStrength: 0.16
  },
  dusk: {
    fogColor: 0x4b3338, fogDensity: 0.0054,
    topColor: 0x18213d, horizonColor: 0xe48448, bottomColor: 0x3a2422,
    sunColor: 0xff9f4e, sunIntensity: 1.18, sunPos: [48, 28, 46],
    rimColor: 0xff7e3e, rimIntensity: 0.64,
    ambientColor: 0x5c4242, ambientIntensity: 0.38,
    hemiSky: 0xd98f64, hemiGround: 0x34211a, hemiIntensity: 0.50,
    lanternBoost: 1.75, mistOpacity: 0.18, shaftOpacity: 0.055, exposure: 0.94,
    rain: 0.0, wetness: 0.48, bloomStrength: 0.40
  },
  night: {
    fogColor: 0x0c1626, fogDensity: 0.0066,
    topColor: 0x050a14, horizonColor: 0x162640, bottomColor: 0x0a1220,
    sunColor: 0x89b0e0, sunIntensity: 0.58, sunPos: [-32, 52, 40],
    rimColor: 0x527cc4, rimIntensity: 0.55,
    ambientColor: 0x263a5c, ambientIntensity: 0.36,
    hemiSky: 0x36527e, hemiGround: 0x281a12, hemiIntensity: 0.45,
    lanternBoost: 2.35, mistOpacity: 0.12, shaftOpacity: 0.0, exposure: 1.06,
    rain: 0.0, wetness: 0.58, bloomStrength: 0.50
  }
};

export function createRainSystem(scene) {
  const count = 2800;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 6);
  const vel = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const rx = (Math.random() - 0.5) * 140, ry = Math.random() * 56, rz = (Math.random() - 0.5) * 140;
    pos[i * 6] = rx; pos[i * 6 + 1] = ry; pos[i * 6 + 2] = rz;
    pos[i * 6 + 3] = rx - 0.22; pos[i * 6 + 4] = ry - 1.55; pos[i * 6 + 5] = rz - 0.08;
    vel[i] = 28 + Math.random() * 14;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color: 0xb9d2f2, transparent: true, opacity: 0.20, depthWrite: false, blending: THREE.AdditiveBlending });
  const mesh = new THREE.LineSegments(geo, mat);
  mesh.visible = false;
  scene.add(mesh);

  return {
    mesh,
    update(dt, cameraPos) {
      if (!mesh.visible) return;
      const arr = geo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        const drop = vel[i] * dt;
        arr[i * 6 + 1] -= drop; arr[i * 6 + 4] -= drop;
        arr[i * 6] -= drop * 0.14; arr[i * 6 + 3] -= drop * 0.14;
        if (arr[i * 6 + 1] < -1.0) {
          const rx = cameraPos.x + (Math.random() - 0.5) * 120;
          const ry = 42 + Math.random() * 18;
          const rz = cameraPos.z + (Math.random() - 0.5) * 120;
          arr[i * 6] = rx; arr[i * 6 + 1] = ry; arr[i * 6 + 2] = rz;
          arr[i * 6 + 3] = rx - 0.22; arr[i * 6 + 4] = ry - 1.55; arr[i * 6 + 5] = rz - 0.08;
        }
      }
      geo.attributes.position.needsUpdate = true;
    }
  };
}
