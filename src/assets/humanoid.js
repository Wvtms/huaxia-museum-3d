import * as THREE from 'three';

// ============================================================
// V21.0 DUAL-STYLE MUSEUM FIGURE ENGINE
// - Route B (gongbi): HD-2D Gongbi Painted Cutouts + GLSL 3D-to-2D Ink World
// - Route A (sculpture): Pure 3D Museum Architectural Sculptures
//   (素陶 / 青玉 / 古青铜 / 砂岩 哑光无面雕塑，零恐怖谷彩绘五官)
// ============================================================

const _sculptureMatCache = new Map();
const _clayTexCache = new Map();

/**
 * Generates a subtle procedural mineral-clay / carved-stone micro-grain
 * CanvasTexture + tangent-space normalMap for museum sculptures.
 */
function getMineralGrainMaps(baseHex, grainStrength = 0.08) {
  const key = `${baseHex}_${grainStrength}`;
  if (_clayTexCache.has(key)) return _clayTexCache.get(key);

  const W = 128, H = 128;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const b = document.createElement('canvas'); b.width = W; b.height = H;
  const ctx = c.getContext('2d'), bctx = b.getContext('2d');

  const col = new THREE.Color(baseHex);
  const r0 = Math.round(col.r * 255);
  const g0 = Math.round(col.g * 255);
  const b0 = Math.round(col.b * 255);

  const img = ctx.createImageData(W, H);
  const bImg = bctx.createImageData(W, H);
  const d = img.data, bd = bImg.data;

  // Deterministic pseudo-random stone/terracotta mineral speckle
  let seed = (r0 * 73856093 ^ g0 * 19349663 ^ b0 * 83492791) >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed & 0xffff) / 65535;
  };

  for (let i = 0; i < W * H; i++) {
    const n = (rand() - 0.5) * 2.0;
    const delta = n * 255 * grainStrength;
    const idx = i << 2;
    d[idx] = Math.max(0, Math.min(255, r0 + delta));
    d[idx + 1] = Math.max(0, Math.min(255, g0 + delta * 0.92));
    d[idx + 2] = Math.max(0, Math.min(255, b0 + delta * 0.85));
    d[idx + 3] = 255;

    const hVal = Math.max(0, Math.min(255, 128 + n * 42));
    bd[idx] = bd[idx + 1] = bd[idx + 2] = hVal;
    bd[idx + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  bctx.putImageData(bImg, 0, 0);

  // Fast Sobel normal map
  const nc = document.createElement('canvas'); nc.width = W; nc.height = H;
  const nctx = nc.getContext('2d');
  const nImg = nctx.createImageData(W, H);
  const nd = nImg.data;
  for (let y = 0; y < H; y++) {
    const ym = ((y - 1 + H) % H) * W, y0 = y * W, yp = ((y + 1) % H) * W;
    for (let x = 0; x < W; x++) {
      const xm = (x - 1 + W) % W, xp = (x + 1) % W;
      const dx = (bd[(y0 + xm) << 2] - bd[(y0 + xp) << 2]) * 0.010;
      const dy = (bd[(ym + x) << 2] - bd[(yp + x) << 2]) * 0.010;
      const inv = 1.0 / Math.sqrt(dx * dx + dy * dy + 1.0);
      const idx = (y0 + x) << 2;
      nd[idx] = ((dx * inv * 0.5 + 0.5) * 255) | 0;
      nd[idx + 1] = ((dy * inv * 0.5 + 0.5) * 255) | 0;
      nd[idx + 2] = ((inv * 0.5 + 0.5) * 255) | 0;
      nd[idx + 3] = 255;
    }
  }
  nctx.putImageData(nImg, 0, 0);

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.colorSpace = THREE.SRGBColorSpace;

  const normalMap = new THREE.CanvasTexture(nc);
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(3, 3);

  const res = { map, normalMap };
  _clayTexCache.set(key, res);
  return res;
}

/**
 * Cached Museum Architectural Sculpture Materials (Route A):
 * - terracotta: warm unglazed matte terracotta clay (素陶)
 * - celadon: pale satin celadon jade glaze (青玉)
 * - bronze: patinated antique museum bronze (古青铜)
 * - sandstone: warm carved Dunhuang sandstone (古砂岩)
 */
function getMuseumSculptureMaterial(materialType = 'terracotta') {
  if (_sculptureMatCache.has(materialType)) return _sculptureMatCache.get(materialType);

  let mat;
  if (materialType === 'celadon') {
    const { map, normalMap } = getMineralGrainMaps('#9cb8a8', 0.035);
    mat = new THREE.MeshPhysicalMaterial({
      map,
      normalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.42,
      clearcoatRoughness: 0.26,
      envMapIntensity: 0.95
    });
  } else if (materialType === 'bronze') {
    const { map, normalMap } = getMineralGrainMaps('#4a5d52', 0.07);
    mat = new THREE.MeshPhysicalMaterial({
      map,
      normalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.42,
      metalness: 0.78,
      clearcoat: 0.14,
      clearcoatRoughness: 0.45,
      envMapIntensity: 1.1
    });
  } else if (materialType === 'sandstone') {
    const { map, normalMap } = getMineralGrainMaps('#bfa078', 0.09);
    mat = new THREE.MeshPhysicalMaterial({
      map,
      normalMap,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.65
    });
  } else {
    // Warm unglazed museum terracotta (素陶)
    const { map, normalMap } = getMineralGrainMaps('#be8a68', 0.085);
    mat = new THREE.MeshPhysicalMaterial({
      map,
      normalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.62
    });
  }

  _sculptureMatCache.set(materialType, mat);
  return mat;
}

/**
 * High-Res Anatomically Sculpted Head Mesh (32x24):
 * Sculpted brow ridge, orbital recesses, nose bridge, cheekbones, and jawline
 * directly in geometry — reads cleanly as museum sculpture with zero painted eyes.
 */
let _sculptedHeadGeo = null;
function getSculptedHeadGeometry() {
  if (_sculptedHeadGeo) return _sculptedHeadGeo;
  const geo = new THREE.SphereGeometry(1, 32, 24);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i), uy = pos.getY(i), uz = pos.getZ(i);
    let x = ux * 0.092;
    let y = uy * 0.118;
    let z = uz * 0.104;

    if (y < 0) {
      const t = Math.min(1, -y / 0.118);
      x *= 1.0 - 0.36 * t * t;
      if (z > 0) {
        z *= 1.0 - 0.08 * t + 0.075 * Math.exp(-Math.pow(t - 0.74, 2) * 16);
      } else {
        z *= 1.0 - 0.34 * t;
      }
    } else {
      const t = y / 0.118;
      if (z < 0) z *= 1.0 + 0.09 * Math.sin(t * Math.PI);
      if (z > 0.02 && t > 0.15 && t < 0.65) x *= 0.955;
    }

    if (uz > 0.35) {
      const brow = Math.exp(-Math.pow((uy - 0.22) / 0.09, 2)) * Math.exp(-Math.pow(ux / 0.45, 2));
      z += 0.0075 * brow;

      const eyeL = Math.exp(-Math.pow((ux + 0.25) / 0.14, 2) - Math.pow((uy - 0.06) / 0.10, 2));
      const eyeR = Math.exp(-Math.pow((ux - 0.25) / 0.14, 2) - Math.pow((uy - 0.06) / 0.10, 2));
      z -= 0.0065 * (eyeL + eyeR);

      const noseX = Math.exp(-Math.pow(ux / 0.11, 2));
      const noseY = Math.exp(-Math.pow((uy + 0.08) / 0.19, 2));
      const noseTip = Math.exp(-Math.pow(ux / 0.13, 2) - Math.pow((uy + 0.21) / 0.09, 2));
      z += (0.0155 * noseX * noseY + 0.0085 * noseTip);

      const cheek = Math.exp(-Math.pow((uy + 0.12) / 0.18, 2)) * Math.exp(-Math.pow((Math.abs(ux) - 0.42) / 0.22, 2));
      x *= 1.0 + 0.065 * cheek;
      z += 0.0055 * cheek;

      const lips = Math.exp(-Math.pow(ux / 0.22, 2) - Math.pow((uy + 0.42) / 0.08, 2));
      z += 0.005 * lips;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  geo.userData.shared = true;
  _sculptedHeadGeo = geo;
  return geo;
}

/**
 * V21.0 Museum Sculptural Head (used by Hall 03 Terracotta Warriors, Dunhuang Guardians,
 * Buddha statues, boatmen & cavalry riders).
 * Eliminates uncanny painted white eyeballs / red lips in favor of refined matte
 * sculptural clay/stone/terracotta relief shading with carved brow/nose/jaw anatomy.
 */
export function createRealisticHead({
  skinHex = '#b88a6a',
  hairHex = '#2a221d',
  hasBeard = false,
  beardStyle = 'scholar',
  hairStyle = 'bun',
  isTerracotta = false,
  isShaved = false
} = {}) {
  const g = new THREE.Group();

  // Unify into authentic matte museum sculptural clay/stone tone (zero uncanny painted eyeballs)
  const effectiveHex = isTerracotta ? (skinHex || '#a9856a') : (skinHex || '#c69e7c');
  const { map, normalMap } = getMineralGrainMaps(effectiveHex, isTerracotta ? 0.09 : 0.05);
  const headMat = new THREE.MeshPhysicalMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(isTerracotta ? 0.34 : 0.18, isTerracotta ? 0.34 : 0.18),
    roughness: isTerracotta ? 0.88 : 0.72,
    metalness: 0.02,
    envMapIntensity: isTerracotta ? 0.58 : 0.72
  });

  const hairMat = new THREE.MeshPhysicalMaterial({
    color: isTerracotta ? '#5e4b3e' : hairHex,
    roughness: isTerracotta ? 0.85 : 0.68,
    metalness: 0.02,
    envMapIntensity: 0.6
  });

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.060, 0.095, 14), headMat);
  neck.position.set(0, -0.102, -0.006);
  neck.rotation.x = 0.08;
  neck.castShadow = true;
  neck.receiveShadow = true;
  g.add(neck);

  const skull = new THREE.Mesh(getSculptedHeadGeometry(), headMat);
  skull.castShadow = true;
  skull.receiveShadow = true;
  g.add(skull);

  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.023, 10, 8), headMat);
    ear.scale.set(0.36, 1.32, 0.72);
    ear.position.set(s * 0.091, -0.006, -0.004);
    ear.rotation.y = s * 0.25;
    g.add(ear);
  });

  if (!isShaved && hairStyle === 'bun') {
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.097, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
    hairCrown.scale.set(0.98, 1.06, 1.06);
    hairCrown.position.set(0, 0.012, -0.012);
    g.add(hairCrown);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), hairMat);
    bun.scale.set(1.02, 0.88, 1.08);
    bun.position.set(0, 0.128, -0.024);
    g.add(bun);
    const bunBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, 0.007, 6, 14).rotateX(Math.PI / 2),
      isTerracotta ? headMat : new THREE.MeshPhysicalMaterial({ color: 0xcfa458, roughness: 0.42, metalness: 0.65 })
    );
    bunBand.position.set(0, 0.106, -0.024);
    g.add(bunBand);
  }

  // Sculpted mustache / beard relief (no ink-painted lines)
  if (hasBeard && (beardStyle === 'scholar' || beardStyle === 'merchant' || beardStyle === 'warrior')) {
    const bLen = beardStyle === 'scholar' ? 0.125 : (beardStyle === 'warrior' ? 0.065 : 0.095);
    [-0.018, 0, 0.018].forEach((bx, bi) => {
      const len = bLen * (bi === 1 ? 1.0 : 0.82);
      const bCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bx, -0.090, 0.076),
        new THREE.Vector3(bx * 0.85, -0.090 - len * 0.5, 0.084),
        new THREE.Vector3(bx * 0.4, -0.090 - len, 0.078)
      ]);
      const strand = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 8, bi === 1 ? 0.012 : 0.009, 6, false), hairMat);
      strand.scale.set(1.0, 1.0, 0.65);
      g.add(strand);
    });
  }

  return g;
}

/**
 * Generates a pleated draped robe/skirt LatheGeometry with organic vertical cloth folds.
 */
function createPleatedRobeGeo(profilePts, radialSegs = 28, foldCount = 10, foldAmp = 0.022) {
  const geo = new THREE.LatheGeometry(profilePts, radialSegs);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.01) {
      const ang = Math.atan2(z, x);
      const hemWeight = Math.max(0, 1.0 - Math.max(0, (y - 0.12) / 1.15));
      const fold = 1.0 + foldAmp * (0.22 + 1.05 * hemWeight) * (
        Math.sin(ang * foldCount) + 0.48 * Math.cos(ang * (foldCount - 4) + 0.9)
      );
      const xScale = 1.12 + 0.06 * (1.0 - hemWeight);
      const zScale = 0.76 + 0.14 * hemWeight;
      pos.setXYZ(i, x * fold * xScale, y, z * fold * zScale);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted Billowing Wide-Sleeve Arm (广袖垂摆 + 变截面放样)
 */
export function createDrapedArm({
  side = 1,
  robeMat,
  trimMat,
  skinMat,
  pose = 'relaxed',
  wideSleeve = true
}) {
  const g = new THREE.Group();
  let pts;
  if (pose === 'clasped') {
    pts = [
      new THREE.Vector3(side * 0.225, 1.38, -0.01),
      new THREE.Vector3(side * 0.265, 1.17, 0.06),
      new THREE.Vector3(side * 0.165, 1.07, 0.20),
      new THREE.Vector3(side * 0.048, 1.10, 0.27)
    ];
  } else if (pose === 'umbrella' && side > 0) {
    pts = [
      new THREE.Vector3(0.225, 1.38, 0.0),
      new THREE.Vector3(0.275, 1.21, 0.08),
      new THREE.Vector3(0.255, 1.13, 0.21),
      new THREE.Vector3(0.215, 1.18, 0.28)
    ];
  } else if (pose === 'lantern' && side > 0) {
    pts = [
      new THREE.Vector3(0.225, 1.38, 0.0),
      new THREE.Vector3(0.285, 1.18, 0.09),
      new THREE.Vector3(0.290, 1.10, 0.25),
      new THREE.Vector3(0.275, 1.14, 0.32)
    ];
  } else if (pose === 'walking') {
    const swing = side > 0 ? 0.085 : -0.085;
    pts = [
      new THREE.Vector3(side * 0.225, 1.38, 0.0),
      new THREE.Vector3(side * 0.265, 1.16, swing * 0.5),
      new THREE.Vector3(side * 0.255, 0.96, swing + 0.03),
      new THREE.Vector3(side * 0.235, 0.86, swing + 0.06)
    ];
  } else {
    pts = [
      new THREE.Vector3(side * 0.225, 1.38, 0.0),
      new THREE.Vector3(side * 0.265, 1.16, 0.02),
      new THREE.Vector3(side * 0.250, 0.97, 0.06),
      new THREE.Vector3(side * 0.225, 0.88, 0.09)
    ];
  }

  const curve = new THREE.CatmullRomCurve3(pts);
  const segs = 14, radial = 10;
  const sleeveGeo = new THREE.TubeGeometry(curve, segs, wideSleeve ? 0.068 : 0.052, radial, false);

  const sp = sleeveGeo.attributes.position;
  for (let sIdx = 0; sIdx <= segs; sIdx++) {
    const u = sIdx / segs;
    const center = curve.getPointAt(u);
    const droopAmp = wideSleeve ? (0.155 * Math.sin(Math.pow(u, 0.85) * Math.PI * 0.92)) : 0.015;
    const widenX = wideSleeve ? (1.0 + 0.26 * Math.sin(u * Math.PI)) : 1.0;
    for (let rIdx = 0; rIdx <= radial; rIdx++) {
      const vi = sIdx * (radial + 1) + rIdx;
      const vx = sp.getX(vi), vy = sp.getY(vi), vz = sp.getZ(vi);
      const dy = vy - center.y;
      let newY = vy;
      if (dy < 0) {
        const bottomWeight = Math.min(1, -dy / (wideSleeve ? 0.068 : 0.052));
        newY -= droopAmp * Math.pow(bottomWeight, 0.75);
      }
      const fold = 1.0 + 0.055 * Math.sin(rIdx * 2.5 + u * 6.0);
      sp.setXYZ(vi, center.x + (vx - center.x) * widenX * fold, newY, center.z + (vz - center.z) * fold);
    }
  }
  sleeveGeo.computeVertexNormals();
  const sleeveMesh = new THREE.Mesh(sleeveGeo, robeMat);
  sleeveMesh.castShadow = true;
  sleeveMesh.receiveShadow = true;
  g.add(sleeveMesh);

  const shCap = new THREE.Mesh(new THREE.SphereGeometry(wideSleeve ? 0.078 : 0.064, 12, 10), robeMat);
  shCap.scale.set(1.05, 0.86, 0.95);
  shCap.position.set(pts[0].x - side * 0.018, pts[0].y - 0.008, pts[0].z);
  shCap.castShadow = true;
  g.add(shCap);

  const endPt = pts[3];
  const prevPt = pts[2];
  const dir = new THREE.Vector3().subVectors(endPt, prevPt).normalize();
  const cuffR = wideSleeve ? 0.072 : 0.055;
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(cuffR, cuffR * 1.08, 0.042, 12), trimMat || robeMat);
  cuff.position.copy(endPt).addScaledVector(dir, -0.010);
  cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  g.add(cuff);

  const handPos = endPt.clone().addScaledVector(dir, 0.042);
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), skinMat || robeMat);
  palm.scale.set(0.88, 0.72, 1.16);
  palm.position.copy(handPos);
  g.add(palm);

  return { group: g, handPos };
}

// Shared cached robe geometries for Route A Museum 3D Sculptures
let _robeCourtGeo = null;
let _robeGuardGeo = null;
function getCourtRobeGeo() {
  if (_robeCourtGeo) return _robeCourtGeo;
  _robeCourtGeo = createPleatedRobeGeo([
    new THREE.Vector2(0.02, 0.06),
    new THREE.Vector2(0.31, 0.08),
    new THREE.Vector2(0.28, 0.36),
    new THREE.Vector2(0.24, 0.78),
    new THREE.Vector2(0.21, 1.06),
    new THREE.Vector2(0.23, 1.30),
    new THREE.Vector2(0.18, 1.44),
    new THREE.Vector2(0.08, 1.49)
  ], 24, 10, 0.024);
  _robeCourtGeo.userData.shared = true;
  return _robeCourtGeo;
}
function getGuardArmorGeo() {
  if (_robeGuardGeo) return _robeGuardGeo;
  _robeGuardGeo = createPleatedRobeGeo([
    new THREE.Vector2(0.02, 0.06),
    new THREE.Vector2(0.27, 0.08),
    new THREE.Vector2(0.26, 0.42),
    new THREE.Vector2(0.24, 0.82),
    new THREE.Vector2(0.22, 1.02),
    new THREE.Vector2(0.26, 1.34),
    new THREE.Vector2(0.20, 1.47),
    new THREE.Vector2(0.09, 1.52)
  ], 22, 8, 0.016);
  _robeGuardGeo.userData.shared = true;
  return _robeGuardGeo;
}

/**
 * Route A Builder: Pure 3D Museum Architectural Sculpture Twin
 * Clean faceless sculptural head, pleated robe/armor, museum plinth,
 * authentic dynasty headgear & halberd — in matte terracotta / celadon jade / antique bronze.
 */
function buildMuseum3DSculpture(spriteKey, robeHex, scale, noShadowDisc) {
  const sg = new THREE.Group();
  sg.scale.setScalar(scale);

  // Pick museum material authentically by role (matches Route A concept aesthetic)
  let matType = 'terracotta';
  if (spriteKey.startsWith('qin_')) {
    matType = 'terracotta';
  } else if (spriteKey === 'imperial_guard' || spriteKey === 'ming_admiral') {
    matType = 'bronze';
  } else if (spriteKey === 'tang_lady' || spriteKey === 'qing_courtier' || spriteKey === 'dunhuang_apsara') {
    matType = 'celadon';
  } else if (spriteKey === 'dunhuang_monk' || spriteKey === 'tang_envoy') {
    matType = 'sandstone';
  } else if (((robeHex >> 3) & 1) === 1) {
    matType = 'celadon';
  }

  const bodyMat = getMuseumSculptureMaterial(matType);
  const accentMat = getMuseumSculptureMaterial(matType === 'bronze' ? 'bronze' : matType);
  const isArmor = (spriteKey === 'imperial_guard' || spriteKey === 'ming_admiral' || spriteKey.startsWith('qin_'));

  // Stepped carved museum plinth base (skip for floating apsaras or boatmen)
  if (!noShadowDisc && spriteKey !== 'dunhuang_apsara') {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.075, 0.42), bodyMat);
    plinth.position.y = 0.0375;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    sg.add(plinth);
  }

  // Sculpted pleated robe / lamellar armor torso
  const robe = new THREE.Mesh(isArmor ? getGuardArmorGeo() : getCourtRobeGeo(), bodyMat);
  robe.castShadow = true;
  robe.receiveShadow = true;
  sg.add(robe);

  // Waist sash / ceremonial jade belt (玉带)
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.024, 8, 22).rotateX(Math.PI / 2), accentMat);
  belt.scale.set(1.10, 1.0, 0.80);
  belt.position.y = 1.02;
  belt.castShadow = true;
  sg.add(belt);

  // Draped sleeves / armored arms in matching sculptural material
  const pose = isArmor ? 'relaxed' : (spriteKey === 'song_scholar' ? 'walking' : 'clasped');
  const armL = createDrapedArm({ side: -1, robeMat: bodyMat, trimMat: accentMat, skinMat: bodyMat, pose, wideSleeve: !isArmor });
  const armR = createDrapedArm({ side: 1, robeMat: bodyMat, trimMat: accentMat, skinMat: bodyMat, pose, wideSleeve: !isArmor });
  sg.add(armL.group);
  sg.add(armR.group);

  // Clean faceless anatomically sculpted museum head (zero uncanny painted eyes)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.064, 0.11, 12), bodyMat);
  neck.position.set(0, 1.50, 0);
  neck.castShadow = true;
  sg.add(neck);

  const head = new THREE.Mesh(getSculptedHeadGeometry(), bodyMat);
  head.position.set(0, 1.62, 0.01);
  head.castShadow = true;
  head.receiveShadow = true;
  sg.add(head);

  // Dynasty-authentic sculptural headgear & attributes
  if (spriteKey === 'ming_official' || spriteKey === 'ming_admiral') {
    // 乌纱帽 + 双翅
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.13, 14), bodyMat);
    cap.position.set(0, 1.72, -0.005);
    cap.castShadow = true;
    sg.add(cap);
    const wings = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.026, 0.036), bodyMat);
    wings.position.set(0, 1.71, -0.045);
    wings.castShadow = true;
    sg.add(wings);
  } else if (spriteKey === 'imperial_guard') {
    // 兜鍪战盔 + 鎏金雕像长戟
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), bodyMat);
    helm.position.set(0, 1.64, 0);
    helm.castShadow = true;
    sg.add(helm);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.16, 8), bodyMat);
    spike.position.set(0, 1.81, 0);
    sg.add(spike);
    // Standing bronze halberd (长戟)
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 2.32, 8), bodyMat);
    shaft.position.set(0.32, 1.16, 0.10);
    shaft.castShadow = true;
    sg.add(shaft);
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.28, 6), bodyMat);
    blade.position.set(0.32, 2.40, 0.10);
    sg.add(blade);
    const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 6, 12, Math.PI * 0.85), bodyMat);
    crescent.position.set(0.38, 2.22, 0.10);
    crescent.rotation.z = -Math.PI * 0.35;
    sg.add(crescent);
  } else if (spriteKey === 'tang_official' || spriteKey === 'tang_envoy' || spriteKey === 'song_scholar') {
    // 唐宋幞头 / 儒巾
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.104, 0.14, 14), bodyMat);
    cap.position.set(0, 1.72, -0.008);
    cap.castShadow = true;
    sg.add(cap);
  } else if (spriteKey === 'qing_courtier') {
    // 清代朝冠斗笠
    const brim = new THREE.Mesh(new THREE.ConeGeometry(0.175, 0.105, 18), bodyMat);
    brim.position.set(0, 1.73, 0);
    brim.castShadow = true;
    sg.add(brim);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), bodyMat);
    finial.position.set(0, 1.80, 0);
    sg.add(finial);
  } else if (spriteKey === 'tang_lady' || spriteKey === 'dunhuang_apsara') {
    // 盛唐高髻 / 飞天宝髻 + 披帛飘带
    const chignon = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), bodyMat);
    chignon.scale.set(0.95, 1.32, 0.92);
    chignon.position.set(0, 1.76, -0.015);
    sg.add(chignon);
    if (spriteKey === 'dunhuang_apsara') {
      // Airborne gliding posture with twin sweeping S-curve Dunhuang celestial silk ribbons (凌空飞天飘带)
      if (sg.children.length > 0) sg.children[0].visible = false; // hide square ground plinth in mid-air
      sg.rotation.z = 0.44;
      const ribMat = getMuseumSculptureMaterial('sandstone');
      [-1, 1].forEach((dir) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(dir * 0.16, 1.42, 0.06),
          new THREE.Vector3(dir * 0.58, 1.62, -0.08),
          new THREE.Vector3(dir * 0.96, 1.15, -0.18),
          new THREE.Vector3(dir * 1.38, 1.48, -0.26)
        ]);
        const ribbon = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.032, 6, false), ribMat);
        sg.add(ribbon);
      });
    }
  } else if (spriteKey === 'qin_warrior' || spriteKey === 'qin_archer' || spriteKey === 'qin_cavalry') {
    // Authentic tilted Qin topknot hair bun (秦俑歪髻) + lamellar chest armor & shoulder pauldrons
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), bodyMat);
    bun.position.set(0.055, 1.74, -0.015);
    sg.add(bun);
    const chestArmor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.50, 0.30), bodyMat);
    chestArmor.position.set(0, 1.18, 0.02);
    chestArmor.castShadow = true;
    sg.add(chestArmor);
    [-0.27, 0.27].forEach((sx) => {
      const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.24), bodyMat);
      pauldron.position.set(sx, 1.34, 0.01);
      pauldron.rotation.z = sx < 0 ? 0.18 : -0.18;
      sg.add(pauldron);
    });
    if (spriteKey === 'qin_warrior') {
      const bronzeMat = getMuseumSculptureMaterial('bronze');
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 2.28, 8), bronzeMat);
      shaft.position.set(0.32, 1.14, 0.08);
      sg.add(shaft);
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.26, 6), bronzeMat);
      blade.position.set(0.32, 2.36, 0.08);
      sg.add(blade);
      const ge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.042, 0.016), bronzeMat);
      ge.position.set(0.24, 2.18, 0.08);
      sg.add(ge);
    } else if (spriteKey === 'qin_archer') {
      sg.scale.set(scale * 1.0, scale * 0.72, scale * 1.0);
    } else if (spriteKey === 'qin_cavalry') {
      // Sculpted matte terracotta Pit-2 warhorse beside the cavalryman
      const horse = new THREE.Group();
      horse.position.set(-1.15, 0, 0.05);
      const hPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.68), bodyMat);
      hPlinth.position.y = 0.04;
      horse.add(hPlinth);
      const barrel = new THREE.Mesh(new THREE.CapsuleGeometry(0.30, 0.85, 8, 16), bodyMat);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(0, 1.18, 0);
      barrel.castShadow = true;
      horse.add(barrel);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.21, 0.66, 12), bodyMat);
      neck.position.set(0.56, 1.50, 0);
      neck.rotation.z = -0.42;
      neck.castShadow = true;
      horse.add(neck);
      const hHead = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.26, 6, 12), bodyMat);
      hHead.position.set(0.78, 1.72, 0);
      hHead.rotation.z = 0.95;
      hHead.castShadow = true;
      horse.add(hHead);
      const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.56), getMuseumSculptureMaterial('bronze'));
      saddle.position.set(0.02, 1.48, 0);
      horse.add(saddle);
      [[-0.44, -0.17], [-0.44, 0.17], [0.44, -0.17], [0.44, 0.17]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 1.08, 10), bodyMat);
        leg.position.set(lx, 0.58, lz);
        leg.castShadow = true;
        horse.add(leg);
      });
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.032, 0.58, 8), bodyMat);
      tail.position.set(-0.68, 0.96, 0);
      tail.rotation.z = 0.28;
      horse.add(tail);
      sg.add(horse);
    }
  } else if (spriteKey === 'qin_general') {
    // Double-tailed pheasant-feather Heguan cap (将军俑双尾鹖冠) + vertical bronze sword
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.09, 12), bodyMat);
    cap.position.set(0, 1.72, 0);
    sg.add(cap);
    [-0.07, 0.07].forEach((tx) => {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.09, 0.14), bodyMat);
      tail.position.set(tx, 1.76, -0.06);
      tail.rotation.y = tx < 0 ? 0.35 : -0.35;
      sg.add(tail);
    });
    const sword = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 1.05, 8), getMuseumSculptureMaterial('bronze'));
    sword.position.set(0, 0.56, 0.25);
    sg.add(sword);
  }
  // dunhuang_monk keeps serene shaved sculptural head

  sg.userData.isSculpture3D = true;
  return sg;
}

// ============================================================
// ROUTE B: HD-2D MUSEUM GONGBI FIGURE ENGINE (工笔重彩立绘)
// ============================================================
const _hd2dLoader = new THREE.TextureLoader();
const _hd2dTexCache = new Map();
const _hd2dMatCache = new Map();
let _groundShadowTex = null;

const HD2D_SPRITES = {
  tang_official:   { url: './assets/sprites/tang_official.png',   aspect: 272 / 640, height: 1.86 },
  tang_envoy:      { url: './assets/sprites/tang_envoy.png',      aspect: 234 / 640, height: 1.84 },
  ming_official:   { url: './assets/sprites/ming_official.png',   aspect: 274 / 640, height: 1.86 },
  song_scholar:    { url: './assets/sprites/song_scholar.png',    aspect: 265 / 640, height: 1.80 },
  imperial_guard:  { url: './assets/sprites/imperial_guard.png',  aspect: 246 / 560, height: 2.08 },
  tang_lady:       { url: './assets/sprites/tang_lady.png',       aspect: 307 / 560, height: 1.76 },
  dunhuang_monk:   { url: './assets/sprites/dunhuang_monk.png',   aspect: 209 / 560, height: 1.80 },
  dunhuang_apsara: { url: './assets/sprites/dunhuang_apsara.png', aspect: 413 / 560, height: 2.15 },
  ming_admiral:    { url: './assets/sprites/ming_admiral.png',    aspect: 263 / 560, height: 1.88 },
  qing_courtier:   { url: './assets/sprites/qing_courtier.png',   aspect: 188 / 560, height: 1.78 },
  qin_warrior:     { url: './assets/sprites/qin_warrior.png',     aspect: 251 / 580, height: 2.32 },
  qin_general:     { url: './assets/sprites/qin_general.png',     aspect: 192 / 580, height: 2.08 },
  qin_archer:      { url: './assets/sprites/qin_archer.png',      aspect: 349 / 520, height: 1.46 },
  qin_cavalry:     { url: './assets/sprites/qin_cavalry.png',     aspect: 708 / 580, height: 2.28 }
};

function getGroundShadowTexture() {
  if (_groundShadowTex) return _groundShadowTex;
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 3, 32, 32, 30);
  g.addColorStop(0, 'rgba(18, 12, 8, 0.52)');
  g.addColorStop(0.55, 'rgba(18, 12, 8, 0.22)');
  g.addColorStop(1, 'rgba(18, 12, 8, 0.0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  _groundShadowTex = new THREE.CanvasTexture(c);
  return _groundShadowTex;
}

function getHD2DMaterial(spriteKey, flipX = false, warmShift = 1.0) {
  const matKey = `${spriteKey}_${flipX ? 1 : 0}_${warmShift.toFixed(2)}`;
  if (_hd2dMatCache.has(matKey)) return _hd2dMatCache.get(matKey);

  const spec = HD2D_SPRITES[spriteKey] || HD2D_SPRITES.song_scholar;
  let tex = _hd2dTexCache.get(spriteKey);
  if (!tex) {
    tex = _hd2dLoader.load(spec.url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    _hd2dTexCache.set(spriteKey, tex);
  }

  const col = new THREE.Color(warmShift, warmShift * 0.99, warmShift * 0.97);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    color: col,
    alphaTest: 0.45,
    transparent: false,
    side: THREE.DoubleSide,
    roughness: 0.82,
    metalness: 0.03,
    envMapIntensity: 0.72
  });
  _hd2dMatCache.set(matKey, mat);
  return mat;
}

/**
 * V21.0 Dual-Style Museum Figure (~1.82m adult scale)
 * Contains BOTH:
 *  1) HD-2D Gongbi Painted Card (`isHD2DCard`) for Route B (工笔三渲二)
 *  2) Pure 3D Museum Architectural Sculpture (`isSculpture3D`) for Route A (纯3D雕塑)
 * Instantaneous zero-rebuild toggle via app.setStyleMode('gongbi' | 'sculpture').
 */
export function createRealisticFigure({
  robeHex = 0x3b5568,
  style = 'hanfu',
  hasUmbrella = false,
  carryLantern = false,
  noShadowDisc = false,
  scale = 1.0,
  goldMat = null,
  crimsonMat = null,
  lanternMat = null,
  darkWoodMat = null,
  addHaloFn = null
} = {}) {
  const g = new THREE.Group();

  let spriteKey = 'song_scholar';
  if (HD2D_SPRITES[style]) spriteKey = style;
  else if (style === 'merchant') spriteKey = 'tang_envoy';

  const spec = HD2D_SPRITES[spriteKey];
  const h = spec.height * scale;
  const w = h * spec.aspect;
  const flipX = ((robeHex >> 4) & 1) === 1;
  const warmShift = 0.94 + ((robeHex & 0x0f) / 15) * 0.10;

  if (!noShadowDisc && spriteKey !== 'dunhuang_apsara') {
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.36 * scale, 18),
      new THREE.MeshBasicMaterial({
        map: getGroundShadowTexture(),
        transparent: true,
        depthWrite: false
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.018;
    g.add(shadowDisc);
  }

  // 1) Route B: HD-2D Gongbi Figure Plane
  const cardGeo = new THREE.PlaneGeometry(w, h);
  if (flipX) {
    const uv = cardGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 1.0 - uv.getX(i));
  }
  const card = new THREE.Mesh(cardGeo, getHD2DMaterial(spriteKey, flipX, warmShift));
  card.position.y = h * 0.5;
  card.castShadow = true;
  card.receiveShadow = true;
  card.userData.isHD2DCard = true;
  g.add(card);

  // 2) Route A: Pure 3D Museum Architectural Sculpture Twin (hidden by default in gongbi mode)
  const sculpture = buildMuseum3DSculpture(spriteKey, robeHex, scale, noShadowDisc);
  sculpture.visible = false;
  g.add(sculpture);

  // Optional 3D oiled-paper umbrella for rainy scenes
  if (hasUmbrella) {
    const poleMat = darkWoodMat || new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.78 });
    const gMat = goldMat || new THREE.MeshStandardMaterial({ color: 0xd8a846, roughness: 0.3, metalness: 0.8 });
    const cMat = crimsonMat || new THREE.MeshStandardMaterial({ color: 0x9b241c, roughness: 0.6 });
    const umb = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.017, 1.12, 8), poleMat);
    pole.position.set(0.18, 1.56, 0.08);
    umb.add(pole);
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(0.64, 0.18, 22, 1, true),
      new THREE.MeshPhysicalMaterial({ color: 0xd99b43, emissive: 0x5c2b0a, emissiveIntensity: 0.2, roughness: 0.44, clearcoat: 0.35, side: THREE.DoubleSide })
    );
    canopy.position.set(0.18, 2.08, 0.08);
    canopy.castShadow = true;
    umb.add(canopy);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.015, 6, 22).rotateX(Math.PI / 2), cMat);
    rim.position.set(0.18, 1.99, 0.08);
    umb.add(rim);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), gMat);
    finial.position.set(0.18, 2.18, 0.08);
    umb.add(finial);
    g.add(umb);
  }

  // Optional 3D warm caravan lantern staff
  if (carryLantern) {
    const poleMat = darkWoodMat || new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.78 });
    const lanMat = lanternMat || new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xff9438, emissiveIntensity: 1.5 });
    const gMat = goldMat || new THREE.MeshStandardMaterial({ color: 0xd8a846, roughness: 0.3, metalness: 0.8 });
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 2.25, 8), poleMat);
    staff.position.set(0.32, 1.12, 0.08);
    g.add(staff);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.10, 0.25, 8), lanMat);
    lan.position.set(0.32, 2.02, 0.22);
    g.add(lan);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.075, 8), gMat);
    cap.position.set(0.32, 2.18, 0.22);
    g.add(cap);
    if (addHaloFn) addHaloFn(g, 0.32, 2.02, 0.22, 0xff9438, 2.4, 0.68);
  }

  return g;
}
