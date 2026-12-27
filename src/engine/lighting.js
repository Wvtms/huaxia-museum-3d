import * as THREE from 'three';

/**
 * V20.0 Physically-Based Dynamic IBL (PMREM) Environment Generator
 * Bakes per-atmosphere sky/horizon/sun/ground-bounce cubemaps so metallic gold,
 * bronze, glazed roof tiles, crimson lacquer, and wet stone reflect realistic
 * architectural lighting instead of flat ambient fills.
 */
export function createEnvironmentManager(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const cache = new Map();

  function buildEnvForPreset(key, p) {
    if (cache.has(key)) return cache.get(key);

    const envScene = new THREE.Scene();

    // 1. Gradient Sky Dome inside PMREM rig
    const skyGeo = new THREE.SphereGeometry(50, 24, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uTop: { value: new THREE.Color(p.topColor) },
        uHorizon: { value: new THREE.Color(p.horizonColor) },
        uBottom: { value: new THREE.Color(p.bottomColor) },
        uSunCol: { value: new THREE.Color(p.sunColor) },
        uSunDir: { value: new THREE.Vector3(p.sunPos[0], p.sunPos[1], p.sunPos[2]).normalize() },
        uSunBoost: { value: Math.max(1.2, p.sunIntensity * 2.8) }
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTop, uHorizon, uBottom, uSunCol, uSunDir;
        uniform float uSunBoost;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col = h >= 0.0
            ? mix(uHorizon, uTop, pow(clamp(h, 0.0, 1.0), 0.55))
            : mix(uHorizon, uBottom, pow(clamp(-h, 0.0, 1.0), 0.65));
          float sunDot = max(dot(d, uSunDir), 0.0);
          col += uSunCol * (pow(sunDot, 48.0) * uSunBoost * 2.4 + pow(sunDot, 6.0) * 0.45);
          // Warm palace-courtyard lantern bounce near horizon
          float warmBand = exp(-abs(h - 0.04) * 9.0) * 0.35;
          col += vec3(1.0, 0.62, 0.28) * warmBand * (0.4 + 0.6 * clamp(uSunBoost * 0.25, 0.2, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    envScene.add(new THREE.Mesh(skyGeo, skyMat));

    // 2. High-intensity HDR softbox light cards for crisp metallic & clearcoat specular highlights
    const addLightCard = (colorHex, intensity, pos, scale) => {
      const m = new THREE.MeshBasicMaterial({
        color: new THREE.Color(colorHex).multiplyScalar(intensity),
        side: THREE.DoubleSide
      });
      const card = new THREE.Mesh(new THREE.PlaneGeometry(scale[0], scale[1]), m);
      card.position.set(pos[0], pos[1], pos[2]);
      card.lookAt(0, 0, 0);
      envScene.add(card);
    };

    const sunV = new THREE.Vector3(p.sunPos[0], p.sunPos[1], p.sunPos[2]).normalize().multiplyScalar(22);
    addLightCard(p.sunColor, 2.2 + p.sunIntensity * 2.2, [sunV.x, sunV.y, sunV.z], [14, 14]);
    addLightCard(p.rimColor, 1.4 + p.rimIntensity * 1.4, [-sunV.x * 0.9, 14, -sunV.z * 0.9], [18, 10]);
    // Warm architectural lantern bounce ring
    const warmStrength = Math.min(2.6, 0.75 + (p.lanternBoost || 1.0) * 0.85);
    addLightCard(0xffa44c, warmStrength, [16, 3.5, 14], [12, 5]);
    addLightCard(0xff9238, warmStrength * 0.85, [-16, 3.5, 14], [12, 5]);
    // Soft zenith sky fill
    addLightCard(p.hemiSky, 1.15, [0, 24, 0], [26, 26]);

    const rt = pmrem.fromScene(envScene, 0.035);
    // Clean up temporary geometry/materials
    envScene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });

    cache.set(key, rt.texture);
    return rt.texture;
  }

  function detectCapabilities() {
    const hasWebGPU = typeof navigator !== 'undefined' && 'gpu' in navigator;
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);
    return { hasWebGPU, maxAnisotropy };
  }

  function dispose() {
    cache.forEach((tex) => tex.dispose());
    cache.clear();
    pmrem.dispose();
  }

  return { buildEnvForPreset, detectCapabilities, dispose };
}
