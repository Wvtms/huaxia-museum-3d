import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addGlowHalo } from './architecture.js';
import { createRealisticHead, createRealisticFigure } from './humanoid.js';

const gltfLoader = new GLTFLoader();

// Hot-swap optional external .glb museum scan into any hall
export function loadOptionalGLB(url, parent, onReady) {
  gltfLoader.load(url, (gltf) => {
    parent.add(gltf.scene);
    if (onReady) onReady(gltf.scene);
  }, undefined, () => { /* graceful procedural fallback */ });
}

// ============================================================
// HIGH-POLY SCULPTED QIN TERRACOTTA WARRIOR (V9.7 Merged High-Poly Anatomical Sculpt)
// ============================================================
const _warriorBatchCache = {};

function pushPart(list, geo, pos, rot, scale) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0)
  );
  const p = new THREE.Vector3(pos ? pos[0] : 0, pos ? pos[1] : 0, pos ? pos[2] : 0);
  const s = new THREE.Vector3(scale ? scale[0] : 1, scale ? scale[1] : 1, scale ? scale[2] : 1);
  m.compose(p, q, s);
  g.applyMatrix4(m);
  if (!g.attributes.normal) g.computeVertexNormals();
  // Strip uv if inconsistent across primitives so mergeGeometries never fails
  if (g.attributes.uv) g.deleteAttribute('uv');
  list.push(g);
}

function getMergedWarriorBatch(isOfficer, hasHalberd) {
  const key = `${isOfficer ? 1 : 0}_${hasHalberd ? 1 : 0}`;
  if (_warriorBatchCache[key]) return _warriorBatchCache[key];

  const buckets = {
    terracotta: [],
    lamellarArmor: [],
    qinBlack: [],
    cordRed: [],
    plaster: [],
    goldTrim: [],
    darkWood: [],
    bronze: []
  };

  // Base plinth
  pushPart(buckets.terracotta, new THREE.BoxGeometry(0.76, 0.10, 0.76), [0, 0.05, 0]);

  // Square-toed Qin shoes, puttee-wrapped calves & thighs
  const calfPts = [
    new THREE.Vector2(0.058, 0.0), new THREE.Vector2(0.064, 0.14),
    new THREE.Vector2(0.076, 0.34), new THREE.Vector2(0.068, 0.46)
  ];
  const calfGeo = new THREE.LatheGeometry(calfPts, 10);
  const shoeGeo = new THREE.BoxGeometry(0.13, 0.075, 0.24);
  const toeGeo = new THREE.ConeGeometry(0.065, 0.09, 6);
  const putteeGeo = new THREE.TorusGeometry(0.072, 0.012, 5, 10);
  const thighGeo = new THREE.CylinderGeometry(0.092, 0.078, 0.28, 8);

  [-0.125, 0.125].forEach((lx) => {
    pushPart(buckets.qinBlack, shoeGeo, [lx, 0.138, 0.045]);
    pushPart(buckets.qinBlack, toeGeo, [lx, 0.155, 0.18], [Math.PI * 0.38, 0, 0]);
    pushPart(buckets.terracotta, calfGeo, [lx, 0.16, 0]);
    [0.24, 0.36, 0.48].forEach((py) => {
      pushPart(buckets.darkWood, putteeGeo, [lx, py, 0], [Math.PI / 2, 0, 0]);
    });
    pushPart(buckets.terracotta, thighGeo, [lx, 0.64, 0]);
  });

  // Pleated tunic skirt + 2-tier lamellar armor hip skirt (甲裙)
  const robeLowerPts = [
    new THREE.Vector2(0.28, 0.0), new THREE.Vector2(0.29, 0.14),
    new THREE.Vector2(0.255, 0.34), new THREE.Vector2(0.225, 0.54)
  ];
  pushPart(buckets.terracotta, new THREE.LatheGeometry(robeLowerPts, 14), [0, 0.56, 0]);
  const skirtTierGeo = new THREE.CylinderGeometry(0.265, 0.295, 0.11, 14);
  [0.86, 0.96].forEach((sy, si) => {
    pushPart(buckets.lamellarArmor, skirtTierGeo, [0, sy, 0], null, [1.06 - si * 0.04, 1.0, 0.78 - si * 0.03]);
  });

  // Core torso + white crossed inner collar (交领右衽)
  pushPart(buckets.terracotta, new THREE.CylinderGeometry(0.23, 0.20, 0.56, 12), [0, 1.32, 0], null, [1.08, 1, 0.78]);
  pushPart(buckets.plaster, new THREE.TorusGeometry(0.115, 0.024, 6, 12, Math.PI * 1.25), [0, 1.59, 0.05], [Math.PI * 0.42, 0, 0]);

  // 4 stacked lamellar armor plate bands + crimson lacing knots
  const armorTierGeo = new THREE.CylinderGeometry(0.255, 0.27, 0.115, 14);
  const knotGeo = new THREE.BoxGeometry(0.048, 0.022, 0.026);
  [1.14, 1.25, 1.36, 1.47].forEach((ay, ai) => {
    const scX = 1.02 + (ai === 2 ? 0.08 : ai === 3 ? 0.05 : ai * 0.02);
    const scZ = 0.76 + (ai === 2 ? 0.06 : 0.02);
    pushPart(buckets.lamellarArmor, armorTierGeo, [0, ay, 0], null, [scX, 1.0, scZ]);
    [-0.12, 0.0, 0.12].forEach((kx) => {
      pushPart(buckets.cordRed, knotGeo, [kx, ay + 0.02, 0.215 * scZ / 0.78]);
    });
  });

  // V15.0 Contoured anatomical 2-tier lamellar shoulder pauldrons (贴合肩线双层甲披膊)
  const pauldronGeo = new THREE.SphereGeometry(0.115, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.46);
  [-0.235, 0.235].forEach((sx) => {
    const sgn = sx > 0 ? 1 : -1;
    [0, 1].forEach((li) => {
      pushPart(
        buckets.lamellarArmor, pauldronGeo,
        [sx + sgn * li * 0.022, 1.50 - li * 0.065, 0],
        [0, 0, sgn * (-0.72 - li * 0.18)],
        [0.92 - li * 0.08, 0.85, 1.05]
      );
    });
  });

  // Belt & gilded bronze belt-hook buckle
  pushPart(buckets.cordRed, new THREE.CylinderGeometry(0.248, 0.258, 0.078, 14), [0, 1.05, 0], null, [1.06, 1.0, 0.80]);
  pushPart(buckets.goldTrim, new THREE.BoxGeometry(0.085, 0.065, 0.05), [0, 1.05, 0.21]);

  // Articulated wide sleeves with rounded shoulder caps, bracer-wrapped forearms & fists
  const shCapGeo = new THREE.SphereGeometry(0.086, 8, 8);
  const upArmGeo = new THREE.CylinderGeometry(0.078, 0.088, 0.30, 10);
  const foArmGeo = new THREE.CylinderGeometry(0.068, 0.056, 0.28, 10);
  const bracerGeo = new THREE.CylinderGeometry(0.064, 0.060, 0.11, 10);
  const fistGeo = new THREE.SphereGeometry(0.054, 8, 8);

  pushPart(buckets.terracotta, shCapGeo, [-0.27, 1.47, 0.02]);
  pushPart(buckets.terracotta, upArmGeo, [-0.29, 1.34, 0.03], [0, 0, 0.14]);
  pushPart(buckets.terracotta, foArmGeo, [-0.31, 1.14, 0.14], [-0.68, 0, 0]);
  pushPart(buckets.lamellarArmor, bracerGeo, [-0.31, 1.10, 0.17], [-0.68, 0, 0]);
  pushPart(buckets.terracotta, fistGeo, [-0.31, 1.03, 0.24]);

  pushPart(buckets.terracotta, shCapGeo, [0.27, 1.47, 0.03]);
  pushPart(buckets.terracotta, upArmGeo, [0.29, 1.34, 0.05], [0, 0, -0.14]);
  pushPart(buckets.terracotta, foArmGeo, [0.33, 1.22, 0.20], [-1.08, 0, 0]);
  pushPart(buckets.lamellarArmor, bracerGeo, [0.33, 1.20, 0.24], [-1.08, 0, 0]);
  pushPart(buckets.terracotta, fistGeo, [0.34, 1.18, 0.30]);

  // V15.0 Officer chest knot & headgear (realistic sculpted head attached in createSculptedWarrior)
  const hy = 1.66;
  if (isOfficer) {
    pushPart(buckets.qinBlack, new THREE.BoxGeometry(0.19, 0.075, 0.19), [0, hy + 0.26, -0.01]);
    [-0.065, 0.065].forEach((wx) => {
      pushPart(buckets.qinBlack, new THREE.BoxGeometry(0.14, 0.075, 0.032), [wx, hy + 0.31, -0.03], [0, 0, wx < 0 ? 0.32 : -0.32]);
    });
    // Chin strap looped neatly UNDER the chin (no mouth clipping!)
    pushPart(buckets.cordRed, new THREE.TorusGeometry(0.075, 0.009, 5, 12, Math.PI), [0, hy + 0.035, 0.015], [Math.PI * 0.85, 0, 0]);
    pushPart(buckets.cordRed, knotGeo, [0, 1.54, 0.21], null, [2.0, 1.6, 1.3]);
  } else {
    // Classic slanted Qin soldier topknot (偏髻)
    pushPart(buckets.qinBlack, new THREE.CylinderGeometry(0.042, 0.038, 0.095, 8), [0.048, hy + 0.27, -0.02], [0, 0, -0.30]);
    pushPart(buckets.cordRed, new THREE.TorusGeometry(0.042, 0.010, 5, 10), [0.042, hy + 0.245, -0.02], [Math.PI / 2, -0.30, 0]);
  }

  // Detailed Qin Bronze Ge-Halberd (戈援 + 戈胡 + 矛刺 + 铜鐏 + 朱缨)
  if (hasHalberd) {
    pushPart(buckets.darkWood, new THREE.CylinderGeometry(0.022, 0.026, 2.82, 6), [0.35, 1.48, 0.30]);
    pushPart(buckets.bronze, new THREE.CylinderGeometry(0.028, 0.018, 0.16, 6), [0.35, 0.14, 0.30]);
    pushPart(buckets.bronze, new THREE.BoxGeometry(0.32, 0.068, 0.028), [0.47, 2.66, 0.30]);
    pushPart(buckets.bronze, new THREE.BoxGeometry(0.075, 0.18, 0.026), [0.39, 2.56, 0.30]);
    pushPart(buckets.bronze, new THREE.ConeGeometry(0.042, 0.28, 6), [0.35, 2.94, 0.30]);
    pushPart(buckets.cordRed, new THREE.ConeGeometry(0.068, 0.22, 8), [0.35, 2.46, 0.30]);
  }

  const merged = {};
  for (const [matKey, list] of Object.entries(buckets)) {
    if (list.length > 0) {
      merged[matKey] = mergeGeometries(list, false);
      list.forEach((g) => g.dispose());
    }
  }
  _warriorBatchCache[key] = merged;
  return merged;
}

export function createSculptedWarrior(ctx, isOfficer = false, hasHalberd = true) {
  return createRealisticFigure({
    style: isOfficer ? 'qin_general' : 'qin_warrior',
    robeHex: isOfficer ? 0x623b28 : (hasHalberd ? 0x7c5b44 : 0x6e513e),
    scale: isOfficer ? 1.08 : 1.0
  });
}

export function createSculptedWarhorse(ctx) {
  const { MAT } = ctx;
  const hg = new THREE.Group();

  // V22.6 Museum-Grade Anatomical Qin Warhorse (肌肉躯干、弓颈梳鬃、雕镂马首、迈步四肢、贴背鞍褥与曲弧束尾)
  // 1. Sculpted Equine Barrel with distinct chest swell, waist taper & rounded croup
  const barrelPts = [
    new THREE.Vector2(0.01, -0.86), new THREE.Vector2(0.24, -0.78),
    new THREE.Vector2(0.35, -0.52), new THREE.Vector2(0.32, -0.14),
    new THREE.Vector2(0.30, 0.24), new THREE.Vector2(0.36, 0.58),
    new THREE.Vector2(0.28, 0.78), new THREE.Vector2(0.01, 0.86)
  ];
  const barrel = new THREE.Mesh(new THREE.LatheGeometry(barrelPts, 20).rotateX(Math.PI / 2), MAT.terracotta);
  barrel.position.set(0, 1.32, 0); barrel.scale.set(0.88, 1.04, 1.0);
  barrel.castShadow = true; barrel.receiveShadow = true; hg.add(barrel);

  // Muscular shoulder blades & rounded hindquarters haunches
  [-0.20, 0.20].forEach((sx) => {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), MAT.terracotta);
    shoulder.scale.set(0.68, 1.12, 1.08);
    shoulder.position.set(sx, 1.30, 0.52); shoulder.castShadow = true; hg.add(shoulder);
    const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), MAT.terracotta);
    haunch.scale.set(0.76, 1.10, 1.18);
    haunch.position.set(sx, 1.34, -0.52); haunch.castShadow = true; hg.add(haunch);
  });

  // 2. Proud Arched S-Curve Equine Neck & Sculpted Multi-Tuft Combed Qin Mane (弓颈与剪鬃)
  const neckLow = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 0.52, 14), MAT.terracotta);
  neckLow.position.set(0, 1.62, 0.66); neckLow.rotation.x = 0.56; neckLow.castShadow = true; hg.add(neckLow);
  const neckHigh = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.165, 0.48, 14), MAT.terracotta);
  neckHigh.position.set(0, 1.94, 0.82); neckHigh.rotation.x = 0.28; neckHigh.castShadow = true; hg.add(neckHigh);
  // Sculpted 7-tuft combed Qin mane crest along dorsal neck curve
  for (let mi = 0; mi < 7; mi++) {
    const t = mi / 6;
    const tuft = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.11), MAT.qinBlack);
    tuft.position.set(0, 1.58 + t * 0.54, 0.50 + t * 0.30);
    tuft.rotation.x = 0.48 - t * 0.22;
    hg.add(tuft);
  }
  // Imperial Qin split forelock tuft between ears (额前剪鬃)
  const forelock = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 6), MAT.qinBlack);
  forelock.position.set(0, 2.24, 0.96); forelock.rotation.x = 0.35; hg.add(forelock);

  // 3. Sculpted Anatomical Equine Head (颅顶、颊肌、鼻梁、鼻翼与全套鎏金辔头当卢)
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 2.08, 0.94);
  headGrp.rotation.x = 0.32;
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), MAT.terracotta);
  cranium.scale.set(0.86, 0.96, 1.15); headGrp.add(cranium);
  [-0.078, 0.078].forEach((jx) => {
    const jowl = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), MAT.terracotta);
    jowl.position.set(jx, -0.075, 0.02); headGrp.add(jowl);
  });
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.118, 0.44, 12).rotateX(Math.PI / 2), MAT.terracotta);
  bridge.position.set(0, -0.025, 0.24); bridge.scale.set(0.88, 1.0, 1.0); headGrp.add(bridge);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.074, 10, 8), MAT.terracotta);
  muzzle.scale.set(0.95, 0.88, 1.05); muzzle.position.set(0, -0.035, 0.45); headGrp.add(muzzle);
  [-0.042, 0.042].forEach((nx) => {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.020, 6, 6), MAT.qinBlack);
    nostril.position.set(nx, -0.022, 0.49); headGrp.add(nostril);
  });
  // Alert pointed ears
  [-0.075, 0.075].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.16, 7), MAT.terracotta);
    ear.position.set(ex, 0.165, -0.04); ear.rotation.set(0.22, 0, ex > 0 ? -0.18 : 0.18); headGrp.add(ear);
  });
  // Sculpted eyes, brow-ridges & gilded Qin bridle harness (当卢 + 额带 + 颊带 + 鎏金衔环)
  const danglu = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.056, 0.024, 8), MAT.goldTrim);
  danglu.position.set(0, 0.078, 0.13); danglu.rotation.x = Math.PI * 0.36; headGrp.add(danglu);
  const noseband = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 6, 14), MAT.goldTrim);
  noseband.position.set(0, -0.028, 0.35); headGrp.add(noseband);
  const browband = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.013, 6, 14), MAT.goldTrim);
  browband.position.set(0, 0.068, 0.06); browband.rotation.x = Math.PI * 0.35; headGrp.add(browband);
  [-0.095, 0.095].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), MAT.qinBlack);
    eye.position.set(ex, 0.042, 0.10); headGrp.add(eye);
    const bitRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.010, 6, 12), MAT.goldTrim);
    bitRing.rotation.y = Math.PI / 2; bitRing.position.set(ex * 0.88, -0.058, 0.39); headGrp.add(bitRing);
    const cheekStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.36, 5).rotateX(Math.PI * 0.45), MAT.goldTrim);
    cheekStrap.position.set(ex * 0.92, -0.01, 0.22); headGrp.add(cheekStrap);
  });
  hg.add(headGrp);

  // 4. Anatomical Articulated Legs in Proud Imperial Stride (屈膝昂步前肢 + 蹬地曲节后肢)
  const buildLeg = (lx, lz, isFront, lifted) => {
    const lg = new THREE.Group();
    lg.position.set(lx, 1.12, lz);
    const upperAngle = lifted ? -0.44 : (isFront ? 0.08 : -0.14);
    const lowerAngle = lifted ? 0.56 : (isFront ? -0.05 : 0.18);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(isFront ? 0.095 : 0.115, 0.062, 0.52, 10), MAT.terracotta);
    upper.position.set(0, -0.24, Math.sin(upperAngle) * 0.12);
    upper.rotation.x = upperAngle; upper.castShadow = true; lg.add(upper);

    const kneeY = -0.49;
    const kneeZ = -Math.sin(upperAngle) * 0.24;
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.064, 8, 8), MAT.terracotta);
    knee.position.set(0, kneeY, kneeZ); lg.add(knee);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.044, 0.46, 10), MAT.terracotta);
    lower.position.set(0, kneeY - 0.22, kneeZ - Math.sin(lowerAngle) * 0.14);
    lower.rotation.x = lowerAngle; lower.castShadow = true; lg.add(lower);

    const fetY = kneeY - 0.44;
    const fetZ = kneeZ - Math.sin(lowerAngle) * 0.28;
    const fetlock = new THREE.Mesh(new THREE.SphereGeometry(0.050, 7, 7), MAT.terracotta);
    fetlock.position.set(0, fetY, fetZ); lg.add(fetlock);

    const pastern = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.13, 8), MAT.terracotta);
    pastern.position.set(0, fetY - 0.06, fetZ + 0.035); pastern.rotation.x = -0.32; lg.add(pastern);

    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.072, 0.10, 10), MAT.qinBlack);
    hoof.position.set(0, fetY - 0.125, fetZ + 0.055); lg.add(hoof);
    hg.add(lg);
  };
  buildLeg(-0.19, 0.54, true, true);   // Proudly lifted left-front stride
  buildLeg(0.19, 0.54, true, false);
  buildLeg(-0.19, -0.54, false, false);
  buildLeg(0.19, -0.54, false, false);

  // 5. Contoured Draped Saddlecloth & Sculpted Qin Saddle (贴合马背弧面鞍褥、鎏金镶边与前后鞍桥)
  const clothArc = new THREE.CylinderGeometry(0.355, 0.355, 0.72, 16, 1, true, -Math.PI * 0.56, Math.PI * 1.12);
  clothArc.rotateX(Math.PI / 2);
  const saddleCloth = new THREE.Mesh(clothArc, MAT.cordRed);
  saddleCloth.position.set(0, 1.33, -0.02); saddleCloth.scale.set(0.92, 1.06, 1.0);
  hg.add(saddleCloth);

  const trimArc = new THREE.CylinderGeometry(0.362, 0.362, 0.76, 16, 1, true, -Math.PI * 0.58, Math.PI * 1.16);
  trimArc.rotateX(Math.PI / 2);
  const trimFront = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.018, 6, 18, Math.PI * 1.12), MAT.goldTrim);
  trimFront.position.set(0, 1.33, 0.34); trimFront.rotation.z = -Math.PI * 0.06; trimFront.scale.set(0.92, 1.06, 1); hg.add(trimFront);
  const trimBack = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.018, 6, 18, Math.PI * 1.12), MAT.goldTrim);
  trimBack.position.set(0, 1.33, -0.38); trimBack.rotation.z = -Math.PI * 0.06; trimBack.scale.set(0.92, 1.06, 1); hg.add(trimBack);

  // Sculpted saddle seat + raised front pommel & rear cantle
  const saddleSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.44, 12, 1, false, -Math.PI * 0.42, Math.PI * 0.84).rotateX(Math.PI / 2), MAT.darkWood);
  saddleSeat.position.set(0, 1.48, -0.02); hg.add(saddleSeat);
  const pommel = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.032, 6, 12, Math.PI), MAT.goldTrim);
  pommel.position.set(0, 1.56, 0.18); hg.add(pommel);
  const cantle = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.032, 6, 12, Math.PI), MAT.goldTrim);
  cantle.position.set(0, 1.57, -0.22); hg.add(cantle);

  [-0.33, 0.33].forEach((sx) => {
    const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 5), MAT.darkWood);
    strap.position.set(sx, 1.30, -0.02); hg.add(strap);
    const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.015, 6, 12), MAT.goldTrim);
    stirrup.rotation.y = Math.PI / 2; stirrup.position.set(sx, 1.06, -0.02); hg.add(stirrup);
  });

  // Gilded breastplate strap with central phalera boss & crupper strap
  const chestStrap = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 6, 16), MAT.goldTrim);
  chestStrap.position.set(0, 1.40, 0.54); hg.add(chestStrap);
  const chestBoss = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), MAT.goldTrim);
  chestBoss.position.set(0, 1.38, 0.82); hg.add(chestBoss);
  const crupper = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.018, 6, 16), MAT.goldTrim);
  crupper.position.set(0, 1.38, -0.58); hg.add(crupper);

  // 6. S-Curved Braided Qin Warhorse Tail with Crimson Silk Knot (曲弧秦马束尾结)
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.44, -0.78),
    new THREE.Vector3(0, 1.34, -0.96),
    new THREE.Vector3(0, 1.08, -0.98),
    new THREE.Vector3(0, 0.78, -0.90)
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.062, 8, false), MAT.qinBlack);
  hg.add(tail);
  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.18, 8), MAT.qinBlack);
  tailTip.position.set(0, 0.70, -0.89); tailTip.rotation.x = Math.PI; hg.add(tailTip);
  const tailTie = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.024, 6, 12), MAT.cordRed);
  tailTie.position.set(0, 1.14, -0.98); tailTie.rotation.x = Math.PI * 0.48; hg.add(tailTie);
  const tieGold = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.012, 6, 12), MAT.goldTrim);
  tieGold.position.set(0, 1.18, -0.98); tieGold.rotation.x = Math.PI * 0.48; hg.add(tieGold);

  return hg;
}

export function createQinChariot(ctx) {
  const { MAT } = ctx;
  const chariot = new THREE.Group();

  // Sculpted bronze chariot floor, recessed cab walls, side openwork rails & curved fender ears (铜车马轙耳厢体)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.18, 2.34), MAT.bronze);
  floor.position.y = 0.94; floor.castShadow = true; chariot.add(floor);
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.96, 0.16), MAT.bronze);
  frontWall.position.set(0, 1.48, 1.08); frontWall.castShadow = true; chariot.add(frontWall);
  const frontGold = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.14, 0.22), MAT.goldTrim);
  frontGold.position.set(0, 1.98, 1.08); chariot.add(frontGold);
  // V22.6 Recessed bronze relief panel molding, corner studs & central gilded Qin chariot medallion (铜车马前轸浮雕金饰)
  const frontFrame = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.66, 0.04), MAT.goldTrim);
  frontFrame.position.set(0, 1.48, 1.16); chariot.add(frontFrame);
  const frontInset = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.54, 0.05), MAT.bronze);
  frontInset.position.set(0, 1.48, 1.17); chariot.add(frontInset);
  const frontMedallion = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.026, 6, 16), MAT.goldTrim);
  frontMedallion.position.set(0, 1.48, 1.20); chariot.add(frontMedallion);
  const frontBoss = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), MAT.goldTrim);
  frontBoss.scale.set(1, 1, 0.45); frontBoss.position.set(0, 1.48, 1.20); chariot.add(frontBoss);
  [[-0.86, 1.72], [0.86, 1.72], [-0.86, 1.24], [0.86, 1.24]].forEach(([bx, by]) => {
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 6), MAT.goldTrim);
    stud.position.set(bx, by, 1.20); chariot.add(stud);
  });
  [-1.06, 1.06].forEach((sx) => {
    const sideLower = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 2.24), MAT.bronze);
    sideLower.position.set(sx, 1.32, 0); sideLower.castShadow = true; chariot.add(sideLower);
    // Recessed gilded relief molding & central rosette on side bronze cab wall
    const sFrame = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 1.92), MAT.goldTrim);
    sFrame.position.set(sx + (sx > 0 ? 0.075 : -0.075), 1.32, 0); chariot.add(sFrame);
    const sInset = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.34, 1.80), MAT.bronze);
    sInset.position.set(sx + (sx > 0 ? 0.082 : -0.082), 1.32, 0); chariot.add(sInset);
    [-0.58, 0, 0.58].forEach((sz) => {
      const sBoss = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), MAT.goldTrim);
      sBoss.scale.set(0.45, 1, 1); sBoss.position.set(sx + (sx > 0 ? 0.11 : -0.11), 1.32, sz); chariot.add(sBoss);
    });
    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 2.32), MAT.goldTrim);
    sideRail.position.set(sx, 1.96, 0); chariot.add(sideRail);
    // Outward-flared bronze wheel-guard ear (车耳)
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 1.65), MAT.goldTrim);
    ear.position.set(sx * 1.14, 1.92, 0); ear.rotation.z = sx > 0 ? -0.35 : 0.35; chariot.add(ear);
    for (let pz = -0.92; pz <= 0.92; pz += 0.46) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.42, 6), MAT.goldTrim);
      post.position.set(sx, 1.76, pz); chariot.add(post);
    }
  });
  // Rear boarding step
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 0.45), MAT.bronze);
  step.position.set(0, 0.72, -1.32); chariot.add(step);

  // High-poly 16-spoke Qin bronze wheels with gilded axle linchpins (十六辐铜轮与鎏金车軎)
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 3.15, 10).rotateZ(Math.PI / 2), MAT.bronze);
  axle.position.set(0, 0.98, 0); chariot.add(axle);
  [-1.40, 1.40].forEach((wx) => {
    const wg = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.082, 10, 28), MAT.bronze);
    rim.rotation.y = Math.PI / 2; wg.add(rim);
    const goldBand = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.028, 6, 24), MAT.goldTrim);
    goldBand.rotation.y = Math.PI / 2; wg.add(goldBand);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.44, 12).rotateZ(Math.PI / 2), MAT.goldTrim);
    wg.add(hub);
    const linch = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 8).rotateZ(wx > 0 ? -Math.PI / 2 : Math.PI / 2), MAT.goldTrim);
    linch.position.x = wx > 0 ? 0.28 : -0.28; wg.add(linch);
    for (let sp = 0; sp < 16; sp++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.92, 6), MAT.bronze);
      spoke.rotation.x = (sp / 16) * Math.PI; wg.add(spoke);
    }
    wg.position.set(wx, 0.98, 0); chariot.add(wg);
  });

  // Sweeping LatheGeometry bronze imperial parasol canopy with gilded ribs, rim & lotus finial (铜车马高柄华盖)
  const cPole = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.062, 2.75, 10), MAT.bronze);
  cPole.position.set(0, 2.55, -0.05); chariot.add(cPole);
  const canopyPts = [
    new THREE.Vector2(1.78, 0.0), new THREE.Vector2(1.42, 0.22),
    new THREE.Vector2(0.86, 0.46), new THREE.Vector2(0.24, 0.62), new THREE.Vector2(0.02, 0.66)
  ];
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x3b4844, roughness: 0.46, metalness: 0.62, side: THREE.DoubleSide });
  const cCanopy = new THREE.Mesh(new THREE.LatheGeometry(canopyPts, 20), canopyMat);
  cCanopy.position.set(0, 3.74, -0.05); cCanopy.castShadow = true; chariot.add(cCanopy);
  const canopyRim = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.045, 8, 24).rotateX(Math.PI / 2), MAT.goldTrim);
  canopyRim.position.set(0, 3.74, -0.05); chariot.add(canopyRim);
  const finialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.14, 12), MAT.goldTrim);
  finialBase.position.set(0, 4.38, -0.05); chariot.add(finialBase);
  const canopyFinial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), MAT.goldTrim);
  canopyFinial.position.set(0, 4.52, -0.05); chariot.add(canopyFinial);
  const finialTip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 8), MAT.goldTrim);
  finialTip.position.set(0, 4.72, -0.05); chariot.add(finialTip);
  // V17.1 Eight radiating gilded parasol ribs & hanging rim chimes (华盖八道鎏金伞骨与垂铎)
  for (let ri = 0; ri < 8; ri++) {
    const ang = (ri / 8) * Math.PI * 2;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.14, 4.38, -0.05 + sa * 0.14),
      new THREE.Vector3(ca * 0.96, 4.18, -0.05 + sa * 0.96),
      new THREE.Vector3(ca * 1.78, 3.76, -0.05 + sa * 1.78)
    ]);
    chariot.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 6, 0.024, 5, false), MAT.goldTrim));
    const chime = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.18, 6), MAT.goldTrim);
    chime.position.set(ca * 1.76, 3.60, -0.05 + sa * 1.76); chariot.add(chime);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.22, 6), MAT.cordRed);
    tassel.position.set(ca * 1.76, 3.42, -0.05 + sa * 1.76); chariot.add(tassel);
  }
  // V17.1 Mounted bronze quiver with feathered arrows on right front cab & gilded rein-guide rings (青铜弩箙矢簇与车前鎏金轙环)
  const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.78, 8), MAT.bronze);
  quiver.position.set(0.92, 1.56, 1.18); quiver.rotation.x = 0.22; chariot.add(quiver);
  const qBand = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.018, 5, 10).rotateX(Math.PI / 2), MAT.goldTrim);
  qBand.position.set(0.92, 1.80, 1.24); chariot.add(qBand);
  for (let ai = -1; ai <= 1; ai++) {
    const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 5), MAT.goldTrim);
    arrow.position.set(0.92 + ai * 0.045, 2.04, 1.28); arrow.rotation.x = 0.22; chariot.add(arrow);
    const fletch = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 4), MAT.cordRed);
    fletch.position.set(0.92 + ai * 0.045, 2.22, 1.32); chariot.add(fletch);
  }
  [-0.56, 0.56].forEach((rx) => {
    const reinRing = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 6, 10), MAT.goldTrim);
    reinRing.position.set(rx, 2.08, 1.08); chariot.add(reinRing);
  });

  const driver = createSculptedWarrior(ctx, true, false);
  driver.position.set(0, 0.92, 0.12); chariot.add(driver);

  // Curved Qin bronze chariot shaft (曲辕), gilded crossbar yoke & 4 taut reins to the 4 warhorses
  const shaftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.96, 0.4),
    new THREE.Vector3(0, 1.05, 1.9),
    new THREE.Vector3(0, 1.48, 3.2),
    new THREE.Vector3(0, 1.78, 4.15)
  ]);
  chariot.add(new THREE.Mesh(new THREE.TubeGeometry(shaftCurve, 14, 0.058, 8, false), MAT.bronze));
  const crossYoke = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 4.05, 10).rotateZ(Math.PI / 2), MAT.goldTrim);
  crossYoke.position.set(0, 1.76, 3.85); chariot.add(crossYoke);
  // V17.1 Gilded yoke-mounted Luan bronze bells (衡上鎏金銮铃)
  [-1.1, 0, 1.1].forEach((bx) => {
    const bellStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.24, 6), MAT.goldTrim);
    bellStem.position.set(bx, 1.90, 3.85); chariot.add(bellStem);
    const bellRing = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.018, 6, 10), MAT.goldTrim);
    bellRing.position.set(bx, 2.06, 3.85); chariot.add(bellRing);
  });

  [-1.6, -0.54, 0.54, 1.6].forEach((hx) => {
    const h = createSculptedWarhorse(ctx);
    h.position.set(hx, 0, 3.4); chariot.add(h);
    // Curved bronze yoke collar over horse withers
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 6, 12, Math.PI), MAT.goldTrim);
    collar.position.set(hx, 1.62, 3.85); chariot.add(collar);
    // Taut bronze rein from driver's hands to horse bridle
    const reinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(hx * 0.14, 1.98, 0.52),
      new THREE.Vector3(hx * 0.55, 1.88, 2.25),
      new THREE.Vector3(hx, 1.98, 4.52)
    ]);
    chariot.add(new THREE.Mesh(new THREE.TubeGeometry(reinCurve, 8, 0.014, 5, false), MAT.goldTrim));
  });
  return chariot;
}

// ============================================================
// V22.7 SMOOTH LOFTED SONG DYNASTY CANAL BOAT & WEST LAKE PLEASURE BOAT (平滑放样曲面汴河漕船与西湖画舫高模)
// ============================================================
export function createSongBoat(ctx, opts = {}) {
  const { MAT } = ctx;
  const { len = 10.5, beam = 2.6, hasMast = true, hasLantern = true } = opts;
  const g = new THREE.Group();

  // Parametric hull helper: half-width & sheer height at normalized longitudinal station t in [-0.5, 0.5]
  const evalHalfW = (t) => {
    const c = Math.max(0.06, Math.cos(t * Math.PI * 0.94));
    return (beam * 0.5) * Math.pow(c, 0.68);
  };
  const evalSheerY = (t) => {
    const a = Math.abs(t) * 2.0; // 0..1
    const bowBoost = t > 0 ? 1.12 : 0.96;
    return 0.80 + Math.pow(a, 2.25) * 0.72 * bowBoost;
  };
  const evalKeelY = (t) => {
    const a = Math.abs(t) * 2.0;
    return -0.14 + Math.pow(a, 2.8) * 0.52;
  };

  // 1. Continuous Smooth Lofted Parametric Timber Hull (BufferGeometry — zero stair-stepping!)
  const N = 26;
  const crossProfile = [
    [-1.00, 1.00], // port sheer
    [-0.96, 0.58], // port upper bilge
    [-0.78, 0.14], // port lower chine
    [-0.42, 0.00], // port flat keel
    [ 0.42, 0.00], // stbd flat keel
    [ 0.78, 0.14], // stbd lower chine
    [ 0.96, 0.58], // stbd upper bilge
    [ 1.00, 1.00]  // stbd sheer
  ];
  const M = crossProfile.length;
  const hullPos = [];
  const hullUV = [];
  const hullIdx = [];

  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const t = u - 0.5;
    const z = t * len;
    const hw = evalHalfW(t);
    const sy = evalSheerY(t);
    const ky = evalKeelY(t);
    for (let j = 0; j < M; j++) {
      const [px, py] = crossProfile[j];
      hullPos.push(px * hw, ky + py * (sy - ky), z);
      hullUV.push(u * 4.0, j / (M - 1));
    }
  }
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M - 1; j++) {
      const a = i * M + j;
      const b = (i + 1) * M + j;
      const c = (i + 1) * M + (j + 1);
      const d = i * M + (j + 1);
      hullIdx.push(a, b, d, b, c, d);
    }
  }
  // Close stern (i=0) & bow (i=N) transoms cleanly
  const addTransom = (stationIdx, flip) => {
    const base = stationIdx * M;
    const t = stationIdx / N - 0.5;
    const z = t * len;
    const sy = evalSheerY(t);
    const ky = evalKeelY(t);
    const centerIdx = hullPos.length / 3;
    hullPos.push(0, ky + 0.52 * (sy - ky), z);
    hullUV.push(0.5, 0.5);
    for (let j = 0; j < M - 1; j++) {
      if (flip) hullIdx.push(centerIdx, base + j, base + j + 1);
      else hullIdx.push(centerIdx, base + j + 1, base + j);
    }
    if (flip) hullIdx.push(centerIdx, base + M - 1, base);
    else hullIdx.push(centerIdx, base, base + M - 1);
  };
  addTransom(0, false);
  addTransom(N, true);

  const hullGeo = new THREE.BufferGeometry();
  hullGeo.setAttribute('position', new THREE.Float32BufferAttribute(hullPos, 3));
  hullGeo.setAttribute('uv', new THREE.Float32BufferAttribute(hullUV, 2));
  hullGeo.setIndex(hullIdx);
  hullGeo.computeVertexNormals();
  const hullMat = MAT.darkWood.clone();
  hullMat.side = THREE.DoubleSide;
  const hullMesh = new THREE.Mesh(hullGeo, hullMat);
  hullMesh.castShadow = true; hullMesh.receiveShadow = true;
  g.add(hullMesh);

  // 2. Smooth Curved Planked Deck fitted exactly inside the lofted hull contour
  const deckPos = [], deckUV = [], deckIdx = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const t = u - 0.5;
    const z = t * len * 0.96;
    const hw = evalHalfW(t) * 0.93;
    const dy = evalSheerY(t) - 0.14;
    deckPos.push(-hw, dy, z, hw, dy, z);
    deckUV.push(0, u * 6, 1, u * 6);
  }
  for (let i = 0; i < N; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    deckIdx.push(a, c, b, b, c, d);
  }
  const deckGeo = new THREE.BufferGeometry();
  deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(deckPos, 3));
  deckGeo.setAttribute('uv', new THREE.Float32BufferAttribute(deckUV, 2));
  deckGeo.setIndex(deckIdx);
  deckGeo.computeVertexNormals();
  const deckMesh = new THREE.Mesh(deckGeo, MAT.warmWood);
  deckMesh.receiveShadow = true;
  g.add(deckMesh);

  // 3. Continuous Sweeping Crimson-Lacquer & Gilded Gunwale Sheer Rails + Baluster Posts (流线朱漆鎏金船舷与栏柱)
  [-1, 1].forEach((side) => {
    const sheerPts = [];
    const goldPts = [];
    const lowTrimPts = [];
    for (let i = 0; i <= 18; i++) {
      const t = (i / 18) - 0.5;
      const hw = evalHalfW(t);
      const sy = evalSheerY(t);
      const z = t * len;
      sheerPts.push(new THREE.Vector3(side * (hw + 0.02), sy + 0.06, z));
      goldPts.push(new THREE.Vector3(side * (hw + 0.03), sy + 0.24, z));
      lowTrimPts.push(new THREE.Vector3(side * (hw * 0.97 + 0.02), sy - 0.22, z));
    }
    const sheerCurve = new THREE.CatmullRomCurve3(sheerPts);
    const goldCurve = new THREE.CatmullRomCurve3(goldPts);
    const lowCurve = new THREE.CatmullRomCurve3(lowTrimPts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(sheerCurve, 28, 0.068, 7, false), MAT.crimson));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(goldCurve, 28, 0.036, 6, false), MAT.goldTrim));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lowCurve, 24, 0.028, 6, false), MAT.goldTrim));

    // Delicate turned crimson balusters connecting gunwale to gilded upper handrail
    for (let bi = 2; bi <= 16; bi += 2) {
      const p0 = sheerCurve.getPoint(bi / 18);
      const p1 = goldCurve.getPoint(bi / 18);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, p1.y - p0.y + 0.04, 6), MAT.crimson);
      post.position.set(p0.x, (p0.y + p1.y) * 0.5, p0.z);
      g.add(post);
    }

    // Traditional Song gilded brass bow-eye ornament on bow cheeks (船首鎏金鱼眼铜饰)
    const eyeT = 0.38;
    const eyeW = evalHalfW(eyeT);
    const eyeY = evalSheerY(eyeT) - 0.16;
    const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.018, 6, 12), MAT.goldTrim);
    eyeRing.rotation.y = Math.PI / 2 + side * -0.32;
    eyeRing.position.set(side * (eyeW + 0.02), eyeY, eyeT * len);
    g.add(eyeRing);
    const eyePupil = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), MAT.crimson);
    eyePupil.position.set(side * (eyeW + 0.02), eyeY, eyeT * len);
    g.add(eyePupil);
  });

  // Sculpted Upturned Bow Stempost with Gilded Finial & Stern Post (翘首鎏金龙头船柱)
  const bowY = evalSheerY(0.49);
  const stemPost = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.125, 0.72, 8), MAT.crimson);
  stemPost.position.set(0, bowY + 0.18, len * 0.495); stemPost.rotation.x = 0.34; g.add(stemPost);
  const stemFinial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), MAT.goldTrim);
  stemFinial.position.set(0, bowY + 0.54, len * 0.508); g.add(stemFinial);

  // 4. Curved Multi-Ribbed Bamboo Canopy Cabin with Crimson Ridgepole, Gilded Finials & Lattice Windows (多肋竹编拱篷与透光格扇)
  const cabinLen = len * 0.43;
  const cabinZ = -len * 0.05;
  const cabinBaseY = 0.74;
  const cabinR = beam * 0.435;
  const cabin = new THREE.Mesh(
    new THREE.CylinderGeometry(cabinR, cabinR * 1.03, cabinLen, 20, 1, true, -Math.PI * 0.5, Math.PI),
    MAT.bamboo
  );
  cabin.rotation.z = Math.PI / 2;
  cabin.rotation.y = Math.PI / 2;
  cabin.position.set(0, cabinBaseY, cabinZ);
  cabin.castShadow = true;
  g.add(cabin);

  // Crimson canopy ridgepole with twin gilded end caps + 7 bamboo-and-gold arch ribs
  const cRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, cabinLen + 0.28, 8).rotateX(Math.PI / 2), MAT.crimson);
  cRidge.position.set(0, cabinBaseY + cabinR + 0.02, cabinZ); g.add(cRidge);
  [-1, 1].forEach((end) => {
    const rTip = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 6), MAT.goldTrim);
    rTip.position.set(0, cabinBaseY + cabinR + 0.02, cabinZ + end * (cabinLen * 0.5 + 0.14)); g.add(rTip);
  });
  for (let r = -3; r <= 3; r++) {
    const isAccent = r === 0 || Math.abs(r) === 3;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(cabinR + 0.015, isAccent ? 0.042 : 0.030, 6, 20, Math.PI), isAccent ? MAT.goldTrim : MAT.darkWood);
    rib.position.set(0, cabinBaseY, cabinZ + r * (cabinLen * 0.16));
    g.add(rib);
  }
  // Crimson lower canopy eaves trim along both sides of cabin
  [-1, 1].forEach((side) => {
    const eaveBar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, cabinLen + 0.16), MAT.crimson);
    eaveBar.position.set(side * (cabinR + 0.02), cabinBaseY + 0.04, cabinZ); g.add(eaveBar);
  });

  // Cabin front & rear bulkheads with luminous carved lattice doors/windows
  const winW = beam * 0.52, winH = 0.64;
  [-1, 1].forEach((end) => {
    const bZ = cabinZ + end * (cabinLen * 0.49);
    const bulk = new THREE.Mesh(new THREE.BoxGeometry(beam * 0.76, 0.88, 0.08), MAT.darkWood);
    bulk.position.set(0, 1.14, bZ); g.add(bulk);
    const wZ = bZ + end * 0.05;
    const cWin = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), MAT.windowGlow);
    if (end < 0) cWin.rotation.y = Math.PI;
    cWin.position.set(0, 1.16, wZ); g.add(cWin);
    [-winW * 0.5, 0, winW * 0.5].forEach((mx) => {
      const vb = new THREE.Mesh(new THREE.BoxGeometry(0.042, winH + 0.06, 0.045), MAT.crimson);
      vb.position.set(mx, 1.16, wZ + end * 0.015); g.add(vb);
    });
    [-winH * 0.5, 0, winH * 0.5].forEach((my) => {
      const hb = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.06, 0.042, 0.045), MAT.crimson);
      hb.position.set(0, 1.16 + my, wZ + end * 0.015); g.add(hb);
    });
  });

  // 5. Rounded Song Grain Sacks (麻袋漕粮), Banded Silk Chest & Coiled Mooring Rope on Foredeck
  const sackMat = new THREE.MeshStandardMaterial({ color: 0xb29568, roughness: 0.90 });
  [[-0.32, 0.92, len * 0.23, 0.25], [0.22, 0.92, len * 0.25, -0.18], [-0.06, 1.14, len * 0.24, 0.12]].forEach(([sx, sy, sz, ry]) => {
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), sackMat);
    sack.scale.set(1.25, 0.62, 1.48);
    sack.position.set(sx, sy, sz); sack.rotation.y = ry; sack.castShadow = true; g.add(sack);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 5, 10).rotateY(Math.PI / 2), MAT.cordRed);
    tie.position.set(sx, sy + 0.02, sz); tie.rotation.y = ry; g.add(tie);
  });
  const ropeCoil = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.052, 7, 14).rotateX(Math.PI / 2), MAT.bamboo);
  ropeCoil.position.set(-beam * 0.22, 0.92, len * 0.36); g.add(ropeCoil);

  // Sculpted Stern Sweep Oar (船尾舵橹与铜轴架)
  const oarShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 2.35, 8), MAT.darkWood);
  oarShaft.position.set(0, 1.02, -len * 0.49); oarShaft.rotation.x = 0.62; g.add(oarShaft);
  const oarBlade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 1.05), MAT.warmWood);
  oarBlade.position.set(0, 0.48, -len * 0.56); oarBlade.rotation.x = 0.62; g.add(oarBlade);

  // 6. Standing Song Boatman with Conical Bamboo Hat, Belted Tunic & Two-Handed Punting Pose (船头撑篙船夫)
  const robeMat = new THREE.MeshStandardMaterial({ color: 0x3b4d5e, roughness: 0.84 });
  const bx = beam * 0.20, bz = len * 0.33;
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.21, 0.92, 12), robeMat);
  robe.position.set(bx, 1.28, bz); robe.castShadow = true; g.add(robe);
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.028, 6, 12).rotateX(Math.PI / 2), MAT.cordRed);
  sash.position.set(bx, 1.32, bz); g.add(sash);
  const bHead = createRealisticHead({ skinHex: '#dfb996', hasBeard: false });
  bHead.scale.setScalar(0.86);
  bHead.position.set(bx, 1.88, bz); g.add(bHead);
  const bHat = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.13, 14), MAT.bamboo);
  bHat.position.set(bx, 2.02, bz); g.add(bHat);
  const bArmR = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.52, 7), robeMat);
  bArmR.position.set(bx + 0.14, 1.54, bz + 0.04); bArmR.rotation.z = -0.82; g.add(bArmR);
  const bArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.046, 0.48, 7), robeMat);
  bArmL.position.set(bx + 0.06, 1.46, bz + 0.14); bArmL.rotation.set(0.55, 0, -0.58); g.add(bArmL);
  const puntPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 3.65, 6), MAT.warmWood);
  puntPole.position.set(beam * 0.35, 1.68, len * 0.32); puntPole.rotation.z = -0.24; g.add(puntPole);

  if (hasMast) {
    const mastH = len * 0.64;
    const mastZ = len * 0.18;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.11, mastH, 10), MAT.darkWood);
    mast.position.set(0, 0.76 + mastH * 0.5, mastZ); g.add(mast);
    const mastCap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), MAT.goldTrim);
    mastCap.position.set(0, 0.76 + mastH + 0.06, mastZ); g.add(mastCap);

    // Curved billowing Song bamboo-batten lugsail with rigging stays (微鼓曲面竹骨风帆与斜拉索)
    const sailMat = new THREE.MeshStandardMaterial({ color: 0xdccaa8, roughness: 0.82, side: THREE.DoubleSide });
    const sailW = beam * 1.22, sailH = mastH * 0.44;
    const sailGeo = new THREE.PlaneGeometry(sailW, sailH, 8, 8);
    const sp = sailGeo.attributes.position;
    for (let k = 0; k < sp.count; k++) {
      const u = (sp.getX(k) / sailW) + 0.5;
      const v = (sp.getY(k) / sailH) + 0.5;
      sp.setZ(k, Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.38);
    }
    sailGeo.computeVertexNormals();
    const sailY = 0.76 + mastH * 0.72;
    const sail = new THREE.Mesh(sailGeo, sailMat);
    sail.position.set(0, sailY, mastZ + 0.08); g.add(sail);
    for (let bi = -2; bi <= 2; bi++) {
      const batten = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, sailW + 0.28, 6).rotateZ(Math.PI / 2), MAT.darkWood);
      batten.position.set(0, sailY + bi * (sailH * 0.22), mastZ + 0.12 + (1 - Math.abs(bi) * 0.32) * 0.18); g.add(batten);
    }
    [-1, 1].forEach((side) => {
      const stayCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.76 + mastH - 0.18, mastZ),
        new THREE.Vector3(side * beam * 0.46, 0.96, mastZ - 0.55)
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(stayCurve, 4, 0.015, 4, false), MAT.bamboo));
    });
    const pennant = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.90, 4).rotateZ(-Math.PI / 2), MAT.crimson);
    pennant.position.set(0.45, 0.76 + mastH - 0.12, mastZ); g.add(pennant);
  }
  if (hasLantern) {
    const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.05, 6), MAT.darkWood);
    lp.position.set(0, 1.88, len * 0.42); lp.rotation.x = 0.16; g.add(lp);
    const lx = 0, ly = 2.74, lz = len * 0.45;
    const lan = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), MAT.lantern);
    lan.scale.set(1, 1.32, 1); lan.position.set(lx, ly, lz); g.add(lan);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.14, 8), MAT.goldTrim);
    lCap.position.set(lx, ly + 0.30, lz); g.add(lCap);
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.07, 8), MAT.goldTrim);
    lBase.position.set(lx, ly - 0.28, lz); g.add(lBase);
    const lTassel = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 6), MAT.crimson);
    lTassel.position.set(lx, ly - 0.40, lz); g.add(lTassel);
    addGlowHalo(ctx, g, lx, ly, lz, 0xff8d2e, 3.0, 0.62);
  }
  return g;
}
