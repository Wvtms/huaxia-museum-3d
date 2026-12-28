import * as THREE from 'three';
import { createRealisticHead } from './humanoid.js';

/**
 * V31.0 「青衫游侠」 procedural third-person avatar.
 * Articulated hips / knees / shoulders / elbows, split hanfu robe panels that lift with each
 * stride, bamboo douli hat with crimson cords, back-slung sword, two trailing silk ribbons
 * (飘带) simulated per-frame, and a handheld palace lantern that keeps hanging vertically.
 * Local forward is +Z, feet at y = 0, height ≈ 1.78 m.
 */
export const RANGER_OUTFITS = [
  {
    id: 'song_celadon',
    name: '宋韵青衫',
    era: '北宋 · 汴梁游侠',
    robe: 0x2f5866,
    robeDark: 0x223f4b,
    inner: 0xece3cf,
    sash: 0xa82a20,
    hat: 0xc8a466,
    hatDark: 0x7b5a2c,
    ribbon: 0xb8352a,
    ribbonEmissive: 0x2a0503,
    lanternGlass: 0xffcf78,
    lanternLight: 0xffa64a
  },
  {
    id: 'tang_jinwu',
    name: '盛唐飞羽',
    era: '盛唐 · 金吾飞骑',
    robe: 0x5c2238,
    robeDark: 0x3d1525,
    inner: 0xf4e4bd,
    sash: 0xd49b38,
    hat: 0x2b211e,
    hatDark: 0xc89a42,
    ribbon: 0xe69c32,
    ribbonEmissive: 0x381c04,
    lanternGlass: 0xffe092,
    lanternLight: 0xffb852
  },
  {
    id: 'qin_xuanjia',
    name: '大秦玄甲',
    era: '大秦 · 锐士玄衣',
    robe: 0x1e2129,
    robeDark: 0x13151b,
    inner: 0xd8c39e,
    sash: 0xb53224,
    hat: 0x332d28,
    hatDark: 0xb89048,
    ribbon: 0xc93022,
    ribbonEmissive: 0x2e0503,
    lanternGlass: 0xffc468,
    lanternLight: 0xff9438
  },
  {
    id: 'ming_feiyu',
    name: '明制飞鱼',
    era: '大明 · 锦衣丹袍',
    robe: 0x8a221a,
    robeDark: 0x5c140f,
    inner: 0xf5ebd2,
    sash: 0xd9a648,
    hat: 0x3d2a1d,
    hatDark: 0xd4a44c,
    ribbon: 0xf0c25e,
    ribbonEmissive: 0x362205,
    lanternGlass: 0xffe6a3,
    lanternLight: 0xffbe5c
  }
];

export function createRangerAvatar(ctx) {
  const MAT = ctx.MAT;
  const robeMat = new THREE.MeshStandardMaterial({ color: 0x2f5866, roughness: 0.74, metalness: 0.02 });
  const robeDarkMat = new THREE.MeshStandardMaterial({ color: 0x223f4b, roughness: 0.8, side: THREE.DoubleSide });
  const innerMat = new THREE.MeshStandardMaterial({ color: 0xece3cf, roughness: 0.7 });
  const sashMat = new THREE.MeshStandardMaterial({ color: 0xa82a20, roughness: 0.62 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1f232b, roughness: 0.85 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x18120e, roughness: 0.6 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc89e7c, roughness: 0.7 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0xc8a466, roughness: 0.92 });
  const hatDarkMat = new THREE.MeshStandardMaterial({ color: 0x7b5a2c, roughness: 0.9 });
  const lacquerMat = new THREE.MeshStandardMaterial({ color: 0x1a0f0c, roughness: 0.35, metalness: 0.1 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xb8352a, roughness: 0.55, side: THREE.DoubleSide, emissive: 0x2a0503, emissiveIntensity: 0.4 });
  const goldMat = MAT.goldTrim;
  const crimsonMat = MAT.crimson;

  const root = new THREE.Group();
  root.name = 'v31-ranger-avatar';
  const yawGroup = new THREE.Group();
  root.add(yawGroup);
  const bodyGroup = new THREE.Group(); // bob / spin
  yawGroup.add(bodyGroup);

  const shadowMeshes = [];
  const mk = (geo, mat, parent, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    shadowMeshes.push(m);
    return m;
  };

  // ---------- Legs ----------
  const legs = [];
  [-1, 1].forEach((s) => {
    const hip = new THREE.Group();
    hip.position.set(s * 0.1, 0.94, 0);
    bodyGroup.add(hip);
    mk(new THREE.CylinderGeometry(0.078, 0.064, 0.47, 10), pantsMat, hip, 0, -0.235, 0);
    const knee = new THREE.Group();
    knee.position.set(0, -0.47, 0);
    hip.add(knee);
    mk(new THREE.CylinderGeometry(0.062, 0.05, 0.42, 10), pantsMat, knee, 0, -0.2, 0);
    // leg wraps (绑腿)
    mk(new THREE.CylinderGeometry(0.058, 0.054, 0.16, 10), innerMat, knee, 0, -0.3, 0);
    mk(new THREE.BoxGeometry(0.11, 0.075, 0.25), bootMat, knee, 0, -0.43, 0.045);
    legs.push({ hip, knee, side: s });
  });

  // ---------- Torso ----------
  const torso = new THREE.Group();
  torso.position.y = 0.96;
  bodyGroup.add(torso);
  const chestGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.0, -0.02), new THREE.Vector2(0.165, -0.02), new THREE.Vector2(0.18, 0.1),
    new THREE.Vector2(0.2, 0.26), new THREE.Vector2(0.21, 0.38), new THREE.Vector2(0.17, 0.47),
    new THREE.Vector2(0.075, 0.52), new THREE.Vector2(0.0, 0.53)
  ], 22);
  chestGeo.scale(1, 1, 0.74);
  mk(chestGeo, robeMat, torso);
  // crossed collar 交领 (right over left)
  const collarA = mk(new THREE.BoxGeometry(0.05, 0.36, 0.02), innerMat, torso, 0.035, 0.33, 0.148);
  collarA.rotation.set(0.12, 0, 0.62);
  const collarB = mk(new THREE.BoxGeometry(0.045, 0.3, 0.02), robeDarkMat, torso, -0.045, 0.31, 0.152);
  collarB.rotation.set(0.12, 0, -0.62);
  // waist sash + jade pendant
  const sashGeo = new THREE.CylinderGeometry(0.188, 0.183, 0.085, 22);
  sashGeo.scale(1, 1, 0.78);
  mk(sashGeo, sashMat, torso, 0, 0.05, 0);
  mk(new THREE.BoxGeometry(0.06, 0.045, 0.02), goldMat, torso, 0, 0.05, 0.148);
  const jade = mk(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 16), new THREE.MeshStandardMaterial({ color: 0x7fc9a4, roughness: 0.25, metalness: 0.05 }), torso, 0.07, -0.08, 0.15);
  jade.rotation.x = Math.PI / 2;
  mk(new THREE.ConeGeometry(0.018, 0.12, 6), crimsonMat, torso, 0.07, -0.17, 0.15);

  // ---------- Robe skirt panels (front / back / sides) ----------
  const skirtPts = [
    new THREE.Vector2(0.175, 0.0), new THREE.Vector2(0.2, -0.14), new THREE.Vector2(0.24, -0.34),
    new THREE.Vector2(0.285, -0.56), new THREE.Vector2(0.3, -0.6)
  ];
  const makePanel = (phiStart, phiLen, mat) => {
    const g = new THREE.Group();
    g.position.y = 1.0;
    bodyGroup.add(g);
    const geo = new THREE.LatheGeometry(skirtPts, 12, phiStart, phiLen);
    geo.scale(1, 1, 0.8);
    mk(geo, mat, g);
    return g;
  };
  const robeSide = robeMat.clone();
  robeSide.side = THREE.DoubleSide;
  const skirtFront = makePanel(-Math.PI * 0.36, Math.PI * 0.72, robeSide);
  const skirtBack = makePanel(Math.PI * 0.64, Math.PI * 0.72, robeSide);
  const skirtL = makePanel(Math.PI * 0.30, Math.PI * 0.40, robeDarkMat);
  const skirtR = makePanel(Math.PI * 1.30, Math.PI * 0.40, robeDarkMat);

  // ---------- Arms ----------
  const arms = [];
  [-1, 1].forEach((s) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(s * 0.215, 1.4, 0);
    bodyGroup.add(shoulder);
    mk(new THREE.SphereGeometry(0.075, 12, 10), robeMat, shoulder);
    mk(new THREE.CylinderGeometry(0.062, 0.056, 0.3, 10), robeMat, shoulder, 0, -0.15, 0);
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.3, 0);
    shoulder.add(elbow);
    mk(new THREE.CylinderGeometry(0.05, 0.044, 0.25, 10), innerMat, elbow, 0, -0.12, 0);
    // flared hanfu sleeve
    const sleeve = mk(new THREE.CylinderGeometry(0.07, 0.125, 0.3, 14, 1, true), robeSide, elbow, 0, -0.13, -0.012);
    sleeve.scale.set(1, 1, 1.12);
    mk(new THREE.TorusGeometry(0.122, 0.011, 6, 18).rotateX(Math.PI / 2), goldMat, elbow, 0, -0.28, -0.012);
    const hand = mk(new THREE.SphereGeometry(0.043, 10, 8), skinMat, elbow, 0, -0.31, 0.01);
    hand.scale.set(0.9, 1.05, 1.1);
    arms.push({ shoulder, elbow, side: s, hand });
  });

  // ---------- Head + douli hat ----------
  const headWrap = new THREE.Group();
  headWrap.position.set(0, 1.585, 0.005);
  headWrap.scale.setScalar(1.12);
  bodyGroup.add(headWrap);
  const head = createRealisticHead({ skinHex: '#c99f7d', hairHex: '#1e1915', hairStyle: 'bun' });
  head.traverse((o) => { if (o.isMesh) { o.castShadow = true; shadowMeshes.push(o); } });
  headWrap.add(head);
  const hairBackMat = new THREE.MeshStandardMaterial({ color: 0x1c1714, roughness: 0.72 });
  const rearHair = mk(new THREE.SphereGeometry(0.098, 16, 12), hairBackMat, headWrap, 0, -0.008, -0.020);
  rearHair.scale.set(0.97, 1.04, 0.96);
  mk(new THREE.TorusGeometry(0.022, 0.0055, 6, 12), goldMat, headWrap, 0, -0.048, -0.098);
  mk(new THREE.CylinderGeometry(0.017, 0.021, 0.026, 10), crimsonMat, headWrap, 0, -0.058, -0.102);
  const ponytail = new THREE.Group();
  ponytail.position.set(0, -0.062, -0.104);
  headWrap.add(ponytail);
  const tailMesh = mk(new THREE.ConeGeometry(0.031, 0.22, 10), hairBackMat, ponytail, 0, -0.105, -0.018);
  tailMesh.rotation.x = Math.PI;
  const hat = new THREE.Group();
  hat.position.set(0, 0.12, -0.005);
  hat.rotation.x = -0.08;
  headWrap.add(hat);
  mk(new THREE.ConeGeometry(0.3, 0.15, 28, 1, true), hatMat, hat, 0, 0.04, 0).material.side = THREE.DoubleSide;
  mk(new THREE.TorusGeometry(0.296, 0.009, 6, 36).rotateX(Math.PI / 2), hatDarkMat, hat, 0, -0.035, 0);
  mk(new THREE.CylinderGeometry(0.075, 0.09, 0.045, 16), hatDarkMat, hat, 0, -0.005, 0);
  mk(new THREE.SphereGeometry(0.022, 8, 6), goldMat, hat, 0, 0.125, 0);
  // weave rings on the hat
  [0.12, 0.2].forEach((r, i) => {
    mk(new THREE.TorusGeometry(r, 0.004, 4, 28).rotateX(Math.PI / 2), hatDarkMat, hat, 0, 0.065 - i * 0.04, 0);
  });
  // chin cords
  [-1, 1].forEach((s) => {
    const cord = mk(new THREE.CylinderGeometry(0.004, 0.004, 0.2, 4), crimsonMat, hat, s * 0.085, -0.12, 0.01);
    cord.rotation.z = s * 0.25;
  });

  // ---------- Sword on back ----------
  const sword = new THREE.Group();
  sword.position.set(0.02, 1.2, -0.17);
  sword.rotation.set(0.12, 0, 0.62);
  bodyGroup.add(sword);
  mk(new THREE.BoxGeometry(0.055, 0.78, 0.03), lacquerMat, sword, 0, -0.08, 0);
  mk(new THREE.BoxGeometry(0.062, 0.06, 0.036), goldMat, sword, 0, -0.46, 0);
  mk(new THREE.BoxGeometry(0.062, 0.05, 0.036), goldMat, sword, 0, 0.18, 0);
  mk(new THREE.BoxGeometry(0.15, 0.025, 0.045), goldMat, sword, 0, 0.33, 0);
  mk(new THREE.CylinderGeometry(0.016, 0.018, 0.2, 8), crimsonMat, sword, 0, 0.44, 0);
  mk(new THREE.SphereGeometry(0.024, 8, 6), goldMat, sword, 0, 0.55, 0);
  const swordTassel = mk(new THREE.ConeGeometry(0.02, 0.16, 6), crimsonMat, sword, 0, 0.64, 0);
  swordTassel.rotation.x = Math.PI;

  // ---------- Handheld palace lantern (left hand) ----------
  const leftArm = arms[0];
  const lanternRig = new THREE.Group();
  lanternRig.position.set(0, -0.33, 0.02);
  leftArm.elbow.add(lanternRig);
  const lanternHang = new THREE.Group(); // kept world-vertical each frame
  lanternRig.add(lanternHang);
  const lRod = mk(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 6), lacquerMat, lanternHang, -0.10, -0.02, 0.12);
  lRod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-0.20, 0, 0.24).normalize());
  const lanternBody = new THREE.Group();
  lanternBody.position.set(-0.20, -0.05, 0.24);
  lanternHang.add(lanternBody);
  mk(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 4), goldMat, lanternBody, 0, -0.04, 0);
  mk(new THREE.ConeGeometry(0.085, 0.045, 8), goldMat, lanternBody, 0, -0.1, 0);
  const lanternGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.06, 0.15, 8),
    new THREE.MeshBasicMaterial({ color: 0xffcf78 })
  );
  lanternGlass.position.y = -0.19;
  lanternBody.add(lanternGlass);
  mk(new THREE.CylinderGeometry(0.06, 0.045, 0.03, 8), goldMat, lanternBody, 0, -0.28, 0);
  mk(new THREE.ConeGeometry(0.02, 0.09, 6), crimsonMat, lanternBody, 0, -0.34, 0).rotation.x = Math.PI;
  const lanternHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: MAT.glowTex, color: 0xffa040, transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  lanternHalo.scale.set(0.62, 0.62, 1);
  lanternHalo.position.y = -0.19;
  lanternBody.add(lanternHalo);
  const lanternLight = new THREE.PointLight(0xffa64a, 2.6, 15, 1.4);
  lanternLight.position.y = -0.19;
  lanternBody.add(lanternLight);

  // ---------- Silk ribbons 飘带 ----------
  const RIB_SEG = 14;
  const RIB_LEN = 1.05;
  const ribbons = [-1, 1].map((s) => {
    const geo = new THREE.PlaneGeometry(0.075, RIB_LEN, 1, RIB_SEG);
    const mesh = new THREE.Mesh(geo, ribbonMat);
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    bodyGroup.add(mesh);
    return { mesh, geo, side: s, anchor: new THREE.Vector3(s * 0.13, 1.43, -0.13) };
  });

  // ---------- Contact shadow disc (soft) ----------
  const discMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false, map: MAT.glowTex });
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), discMat);
  disc.position.y = 0.03;
  disc.renderOrder = 2;
  root.add(disc);

  // ---------- Animation & Outfit state ----------
  let phase = 0;
  let spin = 0;
  let spinT = 0;
  let dashT = 0;
  let time = 0;
  let currentOutfitId = RANGER_OUTFITS[0].id;
  const _q = new THREE.Quaternion();
  const _qp = new THREE.Quaternion();

  function setOutfit(outfitId) {
    const found = RANGER_OUTFITS.find((it) => it.id === outfitId) || RANGER_OUTFITS[0];
    currentOutfitId = found.id;
    robeMat.color.setHex(found.robe);
    robeSide.color.setHex(found.robe);
    robeDarkMat.color.setHex(found.robeDark);
    innerMat.color.setHex(found.inner);
    sashMat.color.setHex(found.sash);
    hatMat.color.setHex(found.hat);
    hatDarkMat.color.setHex(found.hatDark);
    ribbonMat.color.setHex(found.ribbon);
    ribbonMat.emissive.setHex(found.ribbonEmissive);
    lanternGlass.material.color.setHex(found.lanternGlass);
    lanternLight.color.setHex(found.lanternLight);
    return found;
  }

  function cycleOutfit() {
    const idx = RANGER_OUTFITS.findIndex((it) => it.id === currentOutfitId);
    const next = RANGER_OUTFITS[(idx + 1) % RANGER_OUTFITS.length];
    return setOutfit(next.id);
  }

  function updateRibbons(speedN, airborne) {
    const dashBoost = dashT > 0 ? 0.55 : 0;
    const lift = THREE.MathUtils.clamp(0.18 + speedN * 0.95 + (airborne ? 0.55 : 0) + dashBoost, 0.1, 1.52);
    for (const r of ribbons) {
      const pos = r.geo.attributes.position;
      for (let i = 0; i <= RIB_SEG; i++) {
        const t = i / RIB_SEG;
        const ang = lift * (0.35 + t * 0.85);
        const wave = Math.sin(time * (5.5 + speedN * 5) - t * 5.2 + r.side) * (0.025 + 0.09 * t) * (0.45 + speedN);
        const along = t * RIB_LEN;
        const cx = r.anchor.x + r.side * t * 0.06 + wave * 0.6;
        const cy = r.anchor.y - along * Math.cos(ang) + Math.abs(wave) * 0.4;
        const cz = r.anchor.z - along * Math.sin(ang) - 0.02;
        const hw = 0.038 * (1 - t * 0.35);
        const row = i;
        pos.setXYZ(row * 2, cx - hw, cy, cz);
        pos.setXYZ(row * 2 + 1, cx + hw, cy, cz);
      }
      pos.needsUpdate = true;
      r.geo.computeVertexNormals();
    }
  }

  /**
   * @param dt seconds
   * @param o { speed m/s, run 0..1, grounded, vy, turnRate }
   */
  function animate(dt, o) {
    time += dt;
    if (dashT > 0) dashT = Math.max(0, dashT - dt);
    const speedN = THREE.MathUtils.clamp(o.speed / 4.2 + (dashT > 0 ? 0.85 : 0), 0, 2.4);
    const moving = o.speed > 0.25 || dashT > 0;
    phase += dt * (moving ? 6.2 + o.run * 4.4 : 0);
    const A = moving ? Math.min(1, speedN) * 0.52 + o.run * 0.26 : 0;
    const s = Math.sin(phase);

    const ease = 1 - Math.exp(-dt * 14);
    const set = (obj, prop, v) => { obj.rotation[prop] += (v - obj.rotation[prop]) * ease; };

    if (dashT > 0) {
      set(legs[0].hip, 'x', -0.68);
      set(legs[0].knee, 'x', 1.15);
      set(legs[1].hip, 'x', 0.48);
      set(legs[1].knee, 'x', 0.32);
      set(arms[1].shoulder, 'x', 0.65);
      set(arms[1].shoulder, 'z', 0.42);
      set(arms[1].elbow, 'x', -0.25);
      set(arms[0].shoulder, 'x', -0.45);
      set(arms[0].shoulder, 'z', -0.32);
      set(arms[0].elbow, 'x', -0.82);
      set(torso, 'x', 0.34);
    } else if (o.grounded) {
      set(legs[0].hip, 'x', -s * A);
      set(legs[1].hip, 'x', s * A);
      set(legs[0].knee, 'x', (0.08 + Math.max(0, Math.cos(phase)) * 1.05) * A + 0.04);
      set(legs[1].knee, 'x', (0.08 + Math.max(0, -Math.cos(phase)) * 1.05) * A + 0.04);
      set(arms[1].shoulder, 'x', -s * A * 0.95);
      set(arms[1].shoulder, 'z', 0.1);
      set(arms[1].elbow, 'x', -0.22 - A * 0.4);
      set(arms[0].shoulder, 'x', -0.34 + s * 0.06 * A);
      set(arms[0].shoulder, 'z', -0.28);
      set(arms[0].elbow, 'x', -0.74);
      bodyGroup.position.y = moving ? Math.abs(Math.cos(phase)) * 0.045 * Math.min(1.4, speedN) : Math.sin(time * 2.1) * 0.006;
      set(torso, 'x', o.run * 0.16 + (moving ? 0.04 : 0));
    } else {
      const rising = o.vy > 0;
      set(legs[0].hip, 'x', -0.75);
      set(legs[0].knee, 'x', 1.25);
      set(legs[1].hip, 'x', rising ? 0.15 : -0.25);
      set(legs[1].knee, 'x', rising ? 0.5 : 0.75);
      set(arms[1].shoulder, 'x', -1.1);
      set(arms[1].shoulder, 'z', 0.55);
      set(arms[1].elbow, 'x', -0.35);
      set(arms[0].shoulder, 'x', -0.6);
      set(arms[0].shoulder, 'z', -0.3);
      set(arms[0].elbow, 'x', -0.9);
      bodyGroup.position.y += (0.05 - bodyGroup.position.y) * ease;
      set(torso, 'x', 0.12);
    }
    // skirt panels follow the stride
    const fwdLift = Math.max(-legs[0].hip.rotation.x, -legs[1].hip.rotation.x, 0);
    const backLift = Math.max(legs[0].hip.rotation.x, legs[1].hip.rotation.x, 0);
    skirtFront.rotation.x = -fwdLift * 0.85 - (o.grounded ? 0 : 0.25);
    skirtBack.rotation.x = backLift * 0.75 + o.run * 0.2 + (o.grounded && dashT <= 0 ? 0 : 0.32);
    skirtL.rotation.z = Math.sin(phase * 2) * 0.04 * A;
    skirtR.rotation.z = -Math.sin(phase * 2) * 0.04 * A;
    ponytail.rotation.x = 0.22 + Math.min(0.55, speedN * 0.26) + Math.sin(time * 5.5) * 0.045;
    // turning lean
    yawGroup.rotation.z += ((-o.turnRate * 0.05) - yawGroup.rotation.z) * ease;

    // qinggong double-jump spin
    if (spinT > 0) {
      spinT = Math.max(0, spinT - dt * (o.grounded ? 5.0 : 1.0));
      spin = (1 - spinT / 0.5) * Math.PI * 2;
      bodyGroup.rotation.y = spin;
    } else {
      bodyGroup.rotation.y = 0;
    }

    // keep lantern hanging plumb
    lanternRig.updateWorldMatrix(true, false);
    lanternRig.getWorldQuaternion(_q);
    root.getWorldQuaternion(_qp);
    _qp.multiply(yawGroup.quaternion);
    lanternHang.quaternion.copy(_q.invert().multiply(_qp));
    lanternBody.rotation.z = Math.sin(time * 2.6) * 0.08 * (0.4 + speedN);
    lanternBody.rotation.x = Math.cos(time * 2.1) * 0.06 * (0.4 + speedN);
    lanternLight.intensity = 2.4 + Math.sin(time * 7.3) * 0.12 + Math.sin(time * 13.1) * 0.08;

    updateRibbons(speedN, !o.grounded);
  }

  return {
    root,
    yawGroup,
    lanternLight,
    lanternHalo,
    disc,
    animate,
    triggerSpin() { spinT = 0.5; },
    triggerDash(dur = 0.26) { dashT = dur; },
    resetSpin() { spinT = 0; spin = 0; dashT = 0; bodyGroup.rotation.y = 0; },
    setOutfit,
    cycleOutfit,
    getOutfitId: () => currentOutfitId,
    getOutfit: () => RANGER_OUTFITS.find((it) => it.id === currentOutfitId) || RANGER_OUTFITS[0],
    setLanternVisible(v) { lanternBody.visible = v; lanternLight.visible = v; },
    setFacing(yaw) { yawGroup.rotation.y = yaw; },
    getFacing: () => yawGroup.rotation.y
  };
}
