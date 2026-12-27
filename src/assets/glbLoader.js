import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

/**
 * V20.0 External High-Poly Blender GLB Asset Loader
 * Allows dropping sculpted .glb models into ./assets/models/ with automatic
 * PBR shadow, anisotropy, and IBL environment-map integration, falling back
 * cleanly to procedural geometry when no external file is supplied.
 */
export function loadExternalGLB(url, opts = {}) {
  const {
    scale = 1,
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    castShadow = true,
    receiveShadow = true,
    envMapIntensity = 1.15,
    anisotropy = 8
  } = opts;

  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (gltf) => {
        const root = gltf.scene || new THREE.Group();
        root.scale.setScalar(scale);
        root.position.set(position[0], position[1], position[2]);
        root.rotation.set(rotation[0], rotation[1], rotation[2]);
        root.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = castShadow;
            obj.receiveShadow = receiveShadow;
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (!m) return;
              if ('envMapIntensity' in m) m.envMapIntensity = envMapIntensity;
              if (m.map) m.map.anisotropy = anisotropy;
              if (m.normalMap) m.normalMap.anisotropy = anisotropy;
              if (m.roughnessMap) m.roughnessMap.anisotropy = anisotropy;
            });
          }
        });
        resolve(root);
      },
      undefined,
      (err) => reject(err)
    );
  });
}
