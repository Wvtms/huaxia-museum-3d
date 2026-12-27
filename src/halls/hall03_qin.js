import * as THREE from 'three';
import { createWetStreetMat, addSunShafts } from '../engine/shaders.js';
import { createChineseHall, createCurvedChineseRoof, addTerraceRailing, addGlowHalo } from '../assets/architecture.js';
import { createSculptedWarrior, createQinChariot } from '../assets/sculptures.js';
import { createRealisticHead, createDrapedArm, createRealisticFigure } from '../assets/humanoid.js';
import { makeBannerTex } from '../engine/textures.js';
import { addLayeredMountains } from '../assets/nature.js';

// Sculpted 3-Legged Monumental Qin Bronze Ding Tripod (大秦三足双耳青铜巨鼎)
function createQinBronzeDing(ctx, idx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const base1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.32, 2.8), MAT.stone);
  base1.position.y = 0.16; base1.castShadow = true; base1.receiveShadow = true; g.add(base1);
  const base2 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.22, 2.3), MAT.qinBlack);
  base2.position.y = 0.42; g.add(base2);
  // V14.0 Gilded plinth border trim & 4 corner bronze studs
  const bRim = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.06, 2.38), MAT.goldTrim);
  bRim.position.y = 0.53; g.add(bRim);
  [[-1.08, -1.08], [1.08, -1.08], [-1.08, 1.08], [1.08, 1.08]].forEach(([sx, sz]) => {
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), MAT.goldTrim);
    stud.position.set(sx, 0.58, sz); g.add(stud);
  });

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 1.15, 10), MAT.bronze);
    leg.position.set(Math.cos(a) * 0.72, 1.02, Math.sin(a) * 0.72);
    leg.rotation.z = -Math.cos(a) * 0.14;
    leg.rotation.x = Math.sin(a) * 0.14;
    leg.castShadow = true;
    g.add(leg);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.18, 10), MAT.goldTrim);
    hoof.position.set(Math.cos(a) * 0.78, 0.56, Math.sin(a) * 0.78);
    g.add(hoof);
    const kneeMask = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), MAT.goldTrim);
    kneeMask.scale.set(1.05, 0.9, 1.05);
    kneeMask.position.set(Math.cos(a) * 0.76, 1.32, Math.sin(a) * 0.76);
    g.add(kneeMask);
  }

  const bowlPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.75, 0.08),
    new THREE.Vector2(1.18, 0.42),
    new THREE.Vector2(1.24, 0.85),
    new THREE.Vector2(1.06, 1.24),
    new THREE.Vector2(1.28, 1.38),
    new THREE.Vector2(1.18, 1.44),
    new THREE.Vector2(0.95, 1.28)
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 18), MAT.bronze);
  bowl.position.y = 1.25; bowl.castShadow = true; g.add(bowl);

  const band1 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.06, 8, 22).rotateX(Math.PI / 2), MAT.goldTrim);
  band1.position.y = 1.98; g.add(band1);
  const band2 = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.075, 8, 22).rotateX(Math.PI / 2), MAT.goldTrim);
  band2.position.y = 2.62; g.add(band2);
  // V14.0 12 bronze Taotie rivet bosses around cauldron belly
  for (let rs = 0; rs < 12; rs++) {
    const ra = (rs / 12) * Math.PI * 2;
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), MAT.goldTrim);
    boss.position.set(Math.cos(ra) * 1.24, 2.28, Math.sin(ra) * 1.24); g.add(boss);
  }

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.085, 8, 16, Math.PI), MAT.bronze);
    ear.position.set(side * 1.02, 2.62, 0);
    ear.rotation.y = Math.PI / 2;
    g.add(ear);
    const earGold = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 6, 14, Math.PI), MAT.goldTrim);
    earGold.position.set(side * 1.02, 2.64, 0);
    earGold.rotation.y = Math.PI / 2;
    g.add(earGold);
  });

  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xff6b1a, emissive: 0xff4c0a, emissiveIntensity: 2.2, roughness: 0.4
  });
  const coals = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.72, 0.22, 12), emberMat);
  coals.position.y = 2.55; g.add(coals);

  const flameGroup = new THREE.Group();
  flameGroup.position.y = 2.65;
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.55, 10), MAT.lantern);
  core.position.y = 0.72; flameGroup.add(core);
  const flames = [core];
  for (let fi = 0; fi < 3; fi++) {
    const fa = (fi / 3) * Math.PI * 2 + idx;
    const tongue = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.15, 8), emberMat);
    tongue.position.set(Math.cos(fa) * 0.34, 0.52, Math.sin(fa) * 0.34);
    tongue.rotation.z = -Math.cos(fa) * 0.22;
    tongue.rotation.x = Math.sin(fa) * 0.22;
    flameGroup.add(tongue);
    flames.push(tongue);
  }
  g.add(flameGroup);
  addGlowHalo(ctx, g, 0, 3.35, 0, 0xff7b22, 4.4, 0.72);
  return { group: g, flames };
}

// V11.4 High-Poly Sculpted Qin Imperial War Drum on Dragon-Crest Crimson Frame (大秦龙首雕架青铜钉战鼓高模)
function createQinWarDrum(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  [-0.95, 0.95].forEach((px) => {
    // Carved crouching-tiger timber trestle feet
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.26, 2.05), MAT.qinBlack);
    base.position.set(px, 0.13, 0); g.add(base);
    const goldFoot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.10, 2.12), MAT.goldTrim);
    goldFoot.position.set(px, 0.26, 0); g.add(goldFoot);
    // V18.1 Gilded bronze crouching-tiger claw end caps on trestle feet (伏虎架鎏金虎爪包头)
    [-1.04, 1.04].forEach((fz) => {
      const claw = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), MAT.goldTrim);
      claw.scale.set(1.05, 0.85, 1.15); claw.position.set(px, 0.16, fz); g.add(claw);
    });
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.20, 2.95, 0.20), MAT.crimson);
    post.position.set(px, 1.62, 0); post.castShadow = true; g.add(post);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 6), MAT.goldTrim);
    cap.position.set(px, 3.22, 0); g.add(cap);
    // Hanging crimson silk war tassels flanking drum frame
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, 0.58, 6), MAT.crimson);
    tassel.position.set(px * 1.24, 2.48, 0); g.add(tassel);
  });
  // Swept dragon-head top beam + gilded ornamental crest
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.22, 0.24), MAT.crimson);
  topBeam.position.set(0, 2.86, 0); g.add(topBeam);
  const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.18), MAT.goldTrim);
  crossBeam.position.set(0, 2.58, 0); g.add(crossBeam);
  // V14.0 Gilded war-drum frame canopy roof & pillar collar bands
  [-0.95, 0.95].forEach((px) => {
    const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    cRing.position.set(px, 1.62, 0); g.add(cRing);
  });
  const wDrumRoof = createCurvedChineseRoof(ctx, 3.25, 1.72, 0.64, MAT.greyTile, MAT.goldTrim);
  wDrumRoof.position.set(0, 3.16, 0); g.add(wDrumRoof);
  [-1.42, 1.42].forEach((dx) => {
    const dragonEnd = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), MAT.goldTrim);
    dragonEnd.scale.set(1.25, 0.95, 0.95);
    dragonEnd.position.set(dx, 2.92, 0); g.add(dragonEnd);
  });

  const drumPts = [
    new THREE.Vector2(0.70, -0.62),
    new THREE.Vector2(0.88, -0.26),
    new THREE.Vector2(0.92, 0.0),
    new THREE.Vector2(0.88, 0.26),
    new THREE.Vector2(0.70, 0.62)
  ];
  const shell = new THREE.Mesh(new THREE.LatheGeometry(drumPts, 20).rotateX(Math.PI / 2), MAT.crimson);
  shell.position.set(0, 1.64, 0); shell.castShadow = true; g.add(shell);
  const midBelt = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.045, 6, 20), MAT.goldTrim);
  midBelt.position.set(0, 1.64, 0); g.add(midBelt);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6cfa4, roughness: 0.62, metalness: 0.05 });
  [-0.63, 0.63].forEach((dz) => {
    const head = new THREE.Mesh(new THREE.CircleGeometry(0.70, 20), skinMat);
    head.position.set(0, 1.64, dz);
    if (dz < 0) head.rotation.y = Math.PI;
    g.add(head);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.71, 0.05, 6, 20), MAT.goldTrim);
    hoop.position.set(0, 1.64, dz * 0.96); g.add(hoop);
    for (let s = 0; s < 12; s++) {
      const a = (s / 12) * Math.PI * 2;
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 6), MAT.goldTrim);
      stud.position.set(Math.cos(a) * 0.76, 1.64 + Math.sin(a) * 0.76, dz * 0.85); g.add(stud);
    }
    // V18.1 Crimson-gold Qin battle-sun medallion centered on drumhead (大秦战鼓红日鎏金徽)
    const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(0.24, 16), MAT.crimson);
    sunDisc.position.set(0, 1.64, dz + Math.sign(dz) * 0.012);
    if (dz < 0) sunDisc.rotation.y = Math.PI;
    g.add(sunDisc);
    const sunRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.026, 6, 16), MAT.goldTrim);
    sunRing.position.set(0, 1.64, dz + Math.sign(dz) * 0.014); g.add(sunRing);
  });
  // V18.1 Gilded bronze suspension chains linking top beam to drum shell & leaning drumsticks (悬鼓金链与双鼓槌)
  [-0.48, 0.48].forEach((cx) => {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.74, 6), MAT.goldTrim);
    chain.position.set(cx, 2.52, 0); g.add(chain);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 6, 10), MAT.goldTrim);
    ring.position.set(cx, 2.22, 0); g.add(ring);
  });
  [-0.14, 0.14].forEach((sz, idx) => {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.96, 6), MAT.crimson);
    stick.position.set(1.18, 0.68, sz); stick.rotation.z = 0.24; stick.rotation.x = idx === 0 ? 0.12 : -0.12; g.add(stick);
    const mallet = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), MAT.goldTrim);
    mallet.position.set(1.07, 1.14, sz * 1.35); g.add(mallet);
  });
  return g;
}

// Sculpted Qin Imperial Bronze Chime-Bell Rack (大秦青铜编钟架)
// V12.9 High-Poly Zeng-Hou-Yi / Qin Imperial Bronze Chime-Bell Rack (大秦曾侯乙式青铜编钟架高模)
function createQinChimeRack(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  [-1.95, 1.95].forEach((px) => {
    // Crouching bronze tiger/beast pedestal base (伏虎青铜承座)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 1.42), MAT.qinBlack);
    plinth.position.set(px, 0.11, 0); plinth.castShadow = true; g.add(plinth);
    const beastBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.56, 6, 10).rotateX(Math.PI / 2), MAT.bronze);
    beastBody.position.set(px, 0.34, 0); beastBody.castShadow = true; g.add(beastBody);
    const beastHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), MAT.goldTrim);
    beastHead.scale.set(0.95, 0.9, 1.15); beastHead.position.set(px, 0.44, 0.42); g.add(beastHead);
    // V14.5 Gilded plinth border trim & upper bell-rack collar rings (伏虎承座鎏金包边与钟虡束箍)
    const pTrim = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.055, 1.46), MAT.goldTrim);
    pTrim.position.set(px, 0.22, 0); g.add(pTrim);
    const upCollar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.028, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    upCollar.position.set(px, 3.30, 0); g.add(upCollar);
    // Bronze warrior caryatid lower pillar + crimson lacquered upper column (铜人立柱与朱漆钟虡)
    const lowerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.15, 10), MAT.bronze);
    lowerCol.position.set(px, 1.02, 0); lowerCol.castShadow = true; g.add(lowerCol);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.04, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    collar.position.set(px, 1.60, 0); g.add(collar);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 1.78, 10), MAT.crimson);
    post.position.set(px, 2.48, 0); post.castShadow = true; g.add(post);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 8), MAT.goldTrim);
    finial.position.set(px, 3.52, 0); g.add(finial);
  });
  // Two ornate lacquered beams with gilded dragon-head terminals & almond-sectioned Yongzhong bells (合瓦形甬钟)
  [3.02, 1.82].forEach((by, tier) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.16, 0.18), MAT.crimson);
    beam.position.set(0, by, 0); beam.castShadow = true; g.add(beam);
    const goldStrip = new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.05, 0.21), MAT.goldTrim);
    goldStrip.position.set(0, by, 0); g.add(goldStrip);
    [-2.40, 2.40].forEach((dx) => {
      const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), MAT.goldTrim);
      dHead.scale.set(1.35, 0.9, 0.85); dHead.position.set(dx, by + 0.05, 0); g.add(dHead);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.18, 6), MAT.goldTrim);
      horn.position.set(dx * 0.98, by + 0.19, 0); horn.rotation.z = dx > 0 ? -0.35 : 0.35; g.add(horn);
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.06, 0.42, 6), MAT.crimson);
      tassel.position.set(dx * 0.96, by - 0.28, 0); g.add(tassel);
    });
    const count = tier === 0 ? 9 : 7;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const bx = -1.52 + t * 3.04;
      const sc = tier === 0 ? 0.50 + Math.abs(t - 0.5) * 0.24 : 0.72 + Math.abs(t - 0.5) * 0.34;
      const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 6), MAT.goldTrim);
      hook.position.set(bx, by - 0.14, 0); g.add(hook);
      const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * sc, 0.20 * sc, 0.64 * sc, 10), MAT.bronze);
      bell.scale.set(1.18, 1.0, 0.76);
      bell.position.set(bx, by - 0.20 - 0.32 * sc, 0); bell.castShadow = true; g.add(bell);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.19 * sc, 0.024, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
      trim.scale.set(1.18, 0.76, 1.0);
      trim.position.set(bx, by - 0.20 - 0.59 * sc, 0); g.add(trim);
    }
  });
  return g;
}

// V23.6 High-Poly Sculpted Qin Imperial Winged Stone Bixie Guardian (咸阳宫玄石鎏金翼兽石辟邪精雕高模)
function createQinStoneBeast(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Carved Qin dark bluestone & relief granite (replaces brick-walled MAT.stone)
  const qinStoneMat = new THREE.MeshStandardMaterial({ color: 0x5c564e, roughness: 0.62, metalness: 0.08 });
  const qinStoneLight = new THREE.MeshStandardMaterial({ color: 0x736b60, roughness: 0.56, metalness: 0.06 });
  const qinStoneDark = new THREE.MeshStandardMaterial({ color: 0x3b3630, roughness: 0.68, metalness: 0.10 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x181410, roughness: 0.12, metalness: 0.35 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0x4a1d18, roughness: 0.65 });
  const fangMat = new THREE.MeshStandardMaterial({ color: 0xeae0cc, roughness: 0.28, metalness: 0.12 });

  // 1. Stepped Qin Carved Granite & Bronze-Inlaid Ceremonial Plinth (大秦错金铜边须弥石座)
  const ped1 = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.34, 2.86), qinStoneDark);
  ped1.position.y = 0.17; ped1.castShadow = true; ped1.receiveShadow = true; g.add(ped1);

  const ped2 = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.58, 2.48), qinStoneMat);
  ped2.position.y = 0.63; ped2.castShadow = true; ped2.receiveShadow = true; g.add(ped2);

  // Recessed bronze relief bands on plinth sides
  const sideBandX = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.14, 2.16), MAT.bronze);
  sideBandX.position.y = 0.63; g.add(sideBandX);
  const sideBandZ = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.14, 2.54), MAT.bronze);
  sideBandZ.position.y = 0.63; g.add(sideBandZ);

  const rim = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.12, 2.62), MAT.bronze);
  rim.position.y = 0.98; rim.castShadow = true; rim.receiveShadow = true; g.add(rim);
  const goldRim = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.036, 2.66), MAT.goldTrim);
  goldRim.position.y = 1.045; g.add(goldRim);

  // 4 gilded corner lotus-boss studs on plinth coping
  [[-0.88, -1.16], [0.88, -1.16], [-0.88, 1.16], [0.88, 1.16]].forEach(([cx, cz]) => {
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), MAT.goldTrim);
    stud.scale.set(1.0, 0.68, 1.0);
    stud.position.set(cx, 1.07, cz);
    g.add(stud);
  });

  // 2. Heroic Arching Muscular Winged-Beast Torso via LatheGeometry (雄健弓背躯干)
  const torsoPts = [
    new THREE.Vector2(0.01, -0.92),
    new THREE.Vector2(0.28, -0.84),
    new THREE.Vector2(0.46, -0.58),
    new THREE.Vector2(0.40, -0.18),
    new THREE.Vector2(0.42, 0.14),
    new THREE.Vector2(0.54, 0.48),
    new THREE.Vector2(0.50, 0.72),
    new THREE.Vector2(0.26, 0.88),
    new THREE.Vector2(0.01, 0.94)
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 18);
  torsoGeo.rotateX(Math.PI / 2);
  const torso = new THREE.Mesh(torsoGeo, qinStoneMat);
  torso.scale.set(0.92, 0.98, 1.0);
  torso.position.set(0, 1.72, -0.08);
  torso.rotation.x = -0.22;
  torso.castShadow = true;
  torso.receiveShadow = true;
  g.add(torso);

  // Broad muscular chest & gilded Qin cloud-scroll chest medallion (云雷纹胸饰)
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 14), qinStoneLight);
  chest.scale.set(0.96, 1.12, 0.92);
  chest.position.set(0, 2.04, 0.42);
  chest.castShadow = true;
  g.add(chest);

  const chestMedallion = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 16), MAT.goldTrim);
  chestMedallion.position.set(0, 2.02, 0.87);
  g.add(chestMedallion);
  const chestBoss = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), MAT.goldTrim);
  chestBoss.scale.set(1, 1, 0.55);
  chestBoss.position.set(0, 2.02, 0.88);
  g.add(chestBoss);

  // Carved dorsal spine ridge studs along the arched back
  for (let si = 0; si < 6; si++) {
    const f = si / 5;
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 6), qinStoneLight);
    ridge.position.set(0, 2.18 - f * 0.34, 0.22 - f * 0.98);
    ridge.rotation.x = -0.35;
    g.add(ridge);
  }

  // 3. Articulated Muscular Forelegs, Crouched Haunches & 4-Toed Clawed Stone Paws (四爪石足)
  [-1, 1].forEach((side) => {
    const lx = side * 0.40;
    // Sculpted shoulder muscle
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), qinStoneLight);
    shoulder.scale.set(0.85, 1.18, 1.05);
    shoulder.position.set(lx * 1.06, 1.98, 0.50);
    shoulder.castShadow = true;
    g.add(shoulder);

    // Muscular upper & lower foreleg
    const fUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.56, 12), qinStoneMat);
    fUpper.position.set(lx, 1.68, 0.60);
    fUpper.rotation.x = -0.14;
    fUpper.castShadow = true;
    g.add(fUpper);

    const fLower = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.145, 0.44, 12), qinStoneMat);
    fLower.position.set(lx, 1.30, 0.66);
    fLower.castShadow = true;
    g.add(fLower);

    // Sculpted broad forepaw with 4 clawed toes
    const fPaw = new THREE.Mesh(new THREE.SphereGeometry(0.175, 10, 8), qinStoneLight);
    fPaw.scale.set(1.05, 0.58, 1.25);
    fPaw.position.set(lx, 1.12, 0.72);
    g.add(fPaw);
    for (let ti = 0; ti < 4; ti++) {
      const tx = lx + (ti - 1.5) * 0.082;
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), qinStoneLight);
      toe.scale.set(0.85, 0.82, 1.45);
      toe.position.set(tx, 1.10, 0.87);
      g.add(toe);
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.075, 6).rotateX(Math.PI * 0.58), MAT.goldTrim);
      claw.position.set(tx, 1.08, 0.95);
      g.add(claw);
    }

    // Powerful crouched hind haunch, hock & 4-toed hind paw
    const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), qinStoneMat);
    haunch.scale.set(0.76, 1.05, 1.24);
    haunch.position.set(side * 0.44, 1.48, -0.58);
    haunch.castShadow = true;
    g.add(haunch);

    const hLower = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.36, 10), qinStoneMat);
    hLower.position.set(side * 0.46, 1.22, -0.46);
    hLower.rotation.x = 0.42;
    g.add(hLower);

    const hPaw = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), qinStoneLight);
    hPaw.scale.set(1.0, 0.55, 1.28);
    hPaw.position.set(side * 0.46, 1.11, -0.34);
    g.add(hPaw);
  });

  // 4. Multi-Layered Carved Feathered Flank Wings (三层卷云羽翼雕纹)
  [-1, 1].forEach((side) => {
    const wingGrp = new THREE.Group();
    wingGrp.position.set(side * 0.46, 2.02, 0.16);
    wingGrp.rotation.y = side * 0.24;

    // Arched gilded bronze wing-shoulder scroll rib
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.06, 0.24),
      new THREE.Vector3(side * 0.14, 0.26, -0.08),
      new THREE.Vector3(side * 0.22, 0.54, -0.52),
      new THREE.Vector3(side * 0.18, 0.72, -0.92)
    ]);
    const ribMesh = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 14, 0.044, 8, false), MAT.goldTrim);
    ribMesh.castShadow = true;
    wingGrp.add(ribMesh);

    // 5 staggered carved primary flight-feather blades fanning backward & upward
    for (let fi = 0; fi < 5; fi++) {
      const f = fi / 4;
      const fLen = 0.98 - f * 0.24;
      const feather = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), fi % 2 === 0 ? qinStoneLight : qinStoneMat);
      feather.scale.set(0.24, 0.72, fLen * 3.1);
      feather.position.set(side * (0.12 + f * 0.04), 0.36 - f * 0.22, -0.44 + f * 0.06);
      feather.rotation.x = 0.42 - f * 0.16;
      feather.castShadow = true;
      wingGrp.add(feather);
    }
    // 4 carved secondary covert feathers near the wing shoulder
    for (let ci = 0; ci < 4; ci++) {
      const cf = ci / 3;
      const cov = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), qinStoneDark);
      cov.scale.set(0.28, 0.65, 2.1);
      cov.position.set(side * 0.16, 0.14 - cf * 0.14, -0.16 + cf * 0.04);
      cov.rotation.x = 0.28 - cf * 0.12;
      wingGrp.add(cov);
    }
    g.add(wingGrp);
  });

  // 5. Seated Gilded Qin Neck Collar & Fierce Sculpted Roaring Bixie Head (昂首咆哮辟邪兽首)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.40, 0.42, 14), qinStoneMat);
  neck.position.set(0, 2.40, 0.50);
  neck.rotation.x = 0.18;
  neck.castShadow = true;
  g.add(neck);

  // Cleanly seated gilded collar hugging the neck
  const neckCollar = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.042, 8, 20).rotateX(Math.PI / 2 - 0.22), MAT.goldTrim);
  neckCollar.position.set(0, 2.34, 0.51);
  g.add(neckCollar);

  const headGrp = new THREE.Group();
  headGrp.position.set(0, 2.74, 0.62);
  headGrp.rotation.x = -0.10;

  // Sculpted feline-dragon cranium & wide cheekbones
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), qinStoneLight);
  skull.scale.set(1.02, 0.96, 1.12);
  skull.castShadow = true;
  headGrp.add(skull);

  // Sculpted upper muzzle, twin whisker cheek pads & upturned Ruyi nose
  const upperJaw = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), qinStoneLight);
  upperJaw.scale.set(1.08, 0.62, 1.22);
  upperJaw.position.set(0, -0.02, 0.30);
  headGrp.add(upperJaw);

  [-1, 1].forEach((s) => {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), qinStoneMat);
    pad.scale.set(1.05, 0.85, 1.15);
    pad.position.set(s * 0.14, -0.05, 0.36);
    headGrp.add(pad);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), qinStoneDark);
  nose.scale.set(1.25, 0.82, 0.95);
  nose.position.set(0, 0.04, 0.50);
  headGrp.add(nose);

  // Roaring open lower jaw, mouth cavity, tongue & 4 curved fangs
  const mouthCav = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mouthMat);
  mouthCav.scale.set(0.95, 0.68, 1.0);
  mouthCav.position.set(0, -0.15, 0.28);
  headGrp.add(mouthCav);

  const lowerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 8), qinStoneMat);
  lowerJaw.scale.set(0.92, 0.45, 1.24);
  lowerJaw.position.set(0, -0.26, 0.29);
  lowerJaw.rotation.x = 0.28;
  headGrp.add(lowerJaw);

  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), mouthMat);
  tongue.scale.set(0.82, 0.38, 1.35);
  tongue.position.set(0, -0.19, 0.36);
  headGrp.add(tongue);

  [-0.12, 0.12].forEach((fx) => {
    const topFang = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.12, 6).rotateX(Math.PI), fangMat);
    topFang.position.set(fx, -0.11, 0.44);
    headGrp.add(topFang);
    const botFang = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.10, 6), fangMat);
    botFang.position.set(fx * 0.85, -0.20, 0.42);
    headGrp.add(botFang);
  });

  // Sweeping flame-scroll brow ridges & fierce gleaming eyes
  [-1, 1].forEach((s) => {
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.04, 0.14, 0.32),
      new THREE.Vector3(s * 0.18, 0.21, 0.26),
      new THREE.Vector3(s * 0.30, 0.24, 0.12)
    ]);
    headGrp.add(new THREE.Mesh(new THREE.TubeGeometry(browCurve, 8, 0.036, 7, false), MAT.goldTrim));

    const eyeSocket = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), qinStoneDark);
    eyeSocket.position.set(s * 0.18, 0.09, 0.27);
    headGrp.add(eyeSocket);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), eyeMat);
    eye.position.set(s * 0.19, 0.09, 0.31);
    headGrp.add(eye);

    const eyeRim = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.012, 6, 12), MAT.goldTrim);
    eyeRim.position.set(s * 0.19, 0.09, 0.31);
    eyeRim.rotation.y = s * 0.42;
    headGrp.add(eyeRim);

    // Sculpted swept-back feline ears
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.26, 8), qinStoneLight);
    ear.scale.set(0.65, 1.0, 1.15);
    ear.position.set(s * 0.26, 0.30, -0.04);
    ear.rotation.set(-0.35, s * 0.22, -s * 0.42);
    headGrp.add(ear);
  });

  // Majestic curved single Qin Bixie bronze-and-gold horn (独角辟邪弯角)
  const hornCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.26, 0.12),
    new THREE.Vector3(0, 0.52, -0.02),
    new THREE.Vector3(0, 0.70, -0.26)
  ]);
  const hornMesh = new THREE.Mesh(new THREE.TubeGeometry(hornCurve, 10, 0.045, 8, false), MAT.goldTrim);
  headGrp.add(hornMesh);
  const hornTip = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.18, 8), MAT.goldTrim);
  hornTip.position.set(0, 0.74, -0.34);
  hornTip.rotation.x = -1.05;
  headGrp.add(hornTip);

  // Carved cheek-mane & beard curls framing the fierce head
  for (let mi = 0; mi < 10; mi++) {
    const ang = -Math.PI * 0.75 + (mi / 9) * Math.PI * 1.5;
    const curl = new THREE.Mesh(new THREE.SphereGeometry(0.088, 8, 8), qinStoneMat);
    curl.scale.set(0.88, 1.12, 0.95);
    curl.position.set(Math.sin(ang) * 0.36, -0.06 + Math.cos(ang) * 0.22, -0.10);
    headGrp.add(curl);
  }
  const chinBeard = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 8).rotateX(Math.PI), qinStoneLight);
  chinBeard.position.set(0, -0.44, 0.22);
  headGrp.add(chinBeard);

  g.add(headGrp);

  // 6. Sweeping S-Curved Carved Tail with Flame Tuft (昂扬S形雕尾)
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.62, -0.88),
    new THREE.Vector3(0.20, 1.96, -1.16),
    new THREE.Vector3(0.06, 2.34, -0.96),
    new THREE.Vector3(0, 2.58, -0.78)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.072, 8, false), qinStoneMat));
  const tailTuft = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), MAT.goldTrim);
  tailTuft.scale.set(0.85, 1.45, 0.95);
  tailTuft.position.set(0, 2.66, -0.76);
  g.add(tailTuft);

  return g;
}

// V10.9 High-Poly Qin Timber Watchtower / Arrow Bastion with Lattice Mullions, Gallery Balustrade & Curved Roof (大秦玄黑箭楼瞭望台高模)
function createQinWatchtower(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  // V16.8 Tapered rammed-earth bastion podium with stepped stone foot, corner quoins & gilded bronze Qin cornice band
  const baseFoot = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.55, 8.1), MAT.stone);
  baseFoot.position.y = 0.275; baseFoot.receiveShadow = true; g.add(baseFoot);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.2, 4.2, 4).rotateY(Math.PI / 4), MAT.rammedEarth);
  base.position.y = 2.1; base.castShadow = true; base.receiveShadow = true; g.add(base);
  [[-3.38, -3.38], [3.38, -3.38], [-3.38, 3.38], [3.38, 3.38]].forEach(([qx, qz]) => {
    const quoin = new THREE.Mesh(new THREE.BoxGeometry(0.62, 4.1, 0.62), MAT.stone);
    quoin.position.set(qx, 2.1, qz); g.add(quoin);
  });
  const friezeBand = new THREE.Mesh(new THREE.BoxGeometry(7.15, 0.16, 7.15), MAT.goldTrim);
  friezeBand.position.y = 4.02; g.add(friezeBand);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.36, 7.4), MAT.stone);
  rim.position.y = 4.28; g.add(rim);

  // Openwork black-and-gold perimeter defensive parapet balustrade (玄黑回廊护栏)
  [-3.25, 3.25].forEach((s) => {
    const rX = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.16, 0.16), MAT.crimson);
    rX.position.set(0, 5.42, s); g.add(rX);
    const rZ = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 6.6), MAT.crimson);
    rZ.position.set(s, 5.42, 0); g.add(rZ);
    // V18.1 Gilded parapet top handrail trim (回廊护栏鎏金顶条)
    const rXGold = new THREE.Mesh(new THREE.BoxGeometry(6.64, 0.055, 0.19), MAT.goldTrim);
    rXGold.position.set(0, 5.52, s); g.add(rXGold);
    const rZGold = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.055, 6.64), MAT.goldTrim);
    rZGold.position.set(s, 5.52, 0); g.add(rZGold);
    const lowX = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.65, 0.14), MAT.qinBlack);
    lowX.position.set(0, 4.78, s); g.add(lowX);
    const lowZ = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 6.5), MAT.qinBlack);
    lowZ.position.set(s, 4.78, 0); g.add(lowZ);
    for (let k = -2.6; k <= 2.6; k += 1.3) {
      const pX = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 0.14), MAT.qinBlack);
      pX.position.set(k, 4.95, s); g.add(pX);
      const pZ = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 0.14), MAT.qinBlack);
      pZ.position.set(s, 4.95, k); g.add(pZ);
    }
  });

  // Four lacquered timber corner columns + dougong bracket caps
  [[-2.45, -2.45], [2.45, -2.45], [-2.45, 2.45], [2.45, 2.45]].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.23, 4.5, 10), MAT.crimson);
    col.position.set(cx, 6.65, cz); col.castShadow = true; g.add(col);
    // V18.1 Gilded bronze column base collar (朱柱底部鎏金铜箍)
    const colBase = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.048, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    colBase.position.set(cx, 4.52, cz); g.add(colBase);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.3, 0.62), MAT.goldTrim);
    cap.position.set(cx, 8.8, cz); g.add(cap);
  });

  // Backlit Watch Chamber framed by Detailed Qin Timber Lattice Mullions on All 4 Sides (四面透光格栅窗棂)
  const chamber = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.1, 4.5), MAT.windowGlow);
  chamber.position.y = 6.95; g.add(chamber);
  [-2.28, 2.28].forEach((s) => {
    [-1.4, -0.46, 0.46, 1.4].forEach((m) => {
      const vZ = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.15, 0.09), MAT.qinBlack);
      vZ.position.set(m, 6.95, s); g.add(vZ);
      const vX = new THREE.Mesh(new THREE.BoxGeometry(0.09, 3.15, 0.08), MAT.qinBlack);
      vX.position.set(s, 6.95, m); g.add(vX);
    });
    [6.1, 6.95, 7.8].forEach((my) => {
      const hZ = new THREE.Mesh(new THREE.BoxGeometry(4.58, 0.08, 0.09), MAT.qinBlack);
      hZ.position.set(0, my, s); g.add(hZ);
      const hX = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 4.58), MAT.qinBlack);
      hX.position.set(s, my, 0); g.add(hX);
    });
  });

  // V13.5 Bastion corner merlons (女墙垛口) & gilded diagonal Queti eave braces
  [[-3.42, -3.42], [3.42, -3.42], [-3.42, 3.42], [3.42, 3.42]].forEach(([mx, mz]) => {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.78, 0.58), MAT.stone);
    merlon.position.set(mx, 4.82, mz); g.add(merlon);
    const mCap = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.10, 0.66), MAT.bronze);
    mCap.position.set(mx, 5.24, mz); g.add(mCap);
    // V18.1 Gilded bronze corner merlon finial (女墙垛口鎏金宝珠)
    const mFin = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), MAT.goldTrim);
    mFin.position.set(mx, 5.38, mz); g.add(mFin);
  });
  [[-2.45, -2.45], [2.45, -2.45], [-2.45, 2.45], [2.45, 2.45]].forEach(([cx, cz]) => {
    const sx = Math.sign(cx), sz = Math.sign(cz);
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.92), MAT.goldTrim);
    brace.position.set(cx + sx * 0.34, 8.58, cz + sz * 0.34);
    brace.rotation.y = Math.atan2(sx, sz);
    brace.rotation.x = 0.55;
    g.add(brace);
    // V16.8 Hanging corner gilded-bronze Qin eave war-lantern with crimson tassel & warm glow halo
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 5), MAT.goldTrim);
    cord.position.set(sx * 3.65, 8.68, sz * 3.65); g.add(cord);
    const eLan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.42, 6), MAT.lantern);
    eLan.position.set(sx * 3.65, 8.32, sz * 3.65); g.add(eLan);
    const eCap = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.16, 6), MAT.goldTrim);
    eCap.position.set(sx * 3.65, 8.58, sz * 3.65); g.add(eCap);
    const eTas = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 6), MAT.crimson);
    eTas.position.set(sx * 3.65, 7.98, sz * 3.65); g.add(eTas);
    addGlowHalo(ctx, g, sx * 3.65, 8.32, sz * 3.65, 0xff9434, 2.2, 0.62);
  });

  // Authentic Curved Qin Dark-Tile Hip Roof + Gilded Ridge & War Banner Spire (曲面四阿大秦屋顶与军旗)
  const roof = createCurvedChineseRoof(ctx, 8.2, 8.2, 2.55, MAT.greyTile, MAT.goldTrim);
  roof.position.y = 8.88; g.add(roof);
  const spireBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.32, 8), MAT.goldTrim);
  spireBase.position.y = 11.42; g.add(spireBase);
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.8, 6), MAT.goldTrim);
  flagPole.position.y = 12.6; g.add(flagPole);
  const poleFinial = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 6), MAT.goldTrim);
  poleFinial.position.y = 14.12; g.add(poleFinial);
  const warFlag = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.82), MAT.qinBlack);
  warFlag.position.set(0.72, 13.32, 0); g.add(warFlag);
  const flagBorder = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.04), MAT.crimson);
  flagBorder.position.set(0.72, 13.73, 0); g.add(flagBorder);
  const flagBorder2 = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.04), MAT.crimson);
  flagBorder2.position.set(0.72, 12.91, 0); g.add(flagBorder2);

  // Corner blazing watch-brazier with V18.1 gilded bronze tripod stand & rim collar (高台烽火青铜三足鎏金盆)
  const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.3, 0.56, 10), MAT.bronze);
  brazier.position.set(2.95, 4.78, 2.95); g.add(brazier);
  const brazierRim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.042, 6, 14).rotateX(Math.PI / 2), MAT.goldTrim);
  brazierRim.position.set(2.95, 5.05, 2.95); g.add(brazierRim);
  for (let tl = 0; tl < 3; tl++) {
    const ta = (tl / 3) * Math.PI * 2 + 0.4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.055, 0.42, 6), MAT.goldTrim);
    leg.position.set(2.95 + Math.cos(ta) * 0.24, 4.56, 2.95 + Math.sin(ta) * 0.24); g.add(leg);
  }
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.92, 8), MAT.lantern);
  flame.position.set(2.95, 5.32, 2.95); g.add(flame);
  addGlowHalo(ctx, g, 2.95, 5.42, 2.95, 0xff842c, 4.4, 0.8);
  return g;
}

// V11.4 High-Poly Qin Bronze Ge-Ji Halberd & Spear Weapon Rack (大秦青铜戈戟兵器架高模)
function createQinWeaponRack(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  [-2.25, 2.25].forEach((px) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 1.25), MAT.qinBlack);
    foot.position.set(px, 0.12, 0); g.add(foot);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.20, 2.68, 0.20), MAT.crimson);
    post.position.set(px, 1.44, 0); post.castShadow = true; g.add(post);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), MAT.goldTrim);
    finial.position.set(px, 2.86, 0); g.add(finial);
  });
  [0.95, 2.22].forEach((by) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.15, 0.16), MAT.darkWood);
    bar.position.set(0, by, 0); g.add(bar);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(5.14, 0.05, 0.18), MAT.goldTrim);
    trim.position.set(0, by + 0.08, 0); g.add(trim);
  });
  for (let i = 0; i < 7; i++) {
    const wx = -1.8 + i * 0.6;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 3.65, 6), MAT.darkWood);
    shaft.position.set(wx, 1.88, 0.12); shaft.rotation.x = -0.07; g.add(shaft);
    // Bronze ferrule butt (铜鐏) + vertical spear tip + horizontal Qin Ge-Ji dagger-axe blade (青铜戈刃)
    const butt = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.18, 6).rotateX(Math.PI), MAT.bronze);
    butt.position.set(wx, 0.12, 0.24); g.add(butt);
    const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.48, 4), MAT.goldTrim);
    spearTip.position.set(wx, 3.76, 0.0); g.add(spearTip);
    const geBlade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.035), MAT.goldTrim);
    geBlade.position.set(wx + 0.16, 3.44, 0.02); geBlade.rotation.z = -0.18; g.add(geBlade);
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.28, 5), MAT.crimson);
    tassel.position.set(wx, 3.24, 0.04); g.add(tassel);
  }
  return g;
}

// V13.5 High-Poly Qin Bronze Chi-Dragon Bracket Torch Brazier Pillar with Multi-Tongue Flame (大秦蟠螭四出托架青铜烽火柱高模)
function createQinTorchPillar(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.34, 1.26), MAT.stone);
  base1.position.y = 0.17; base1.castShadow = true; g.add(base1);
  const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.08, 1.30), MAT.bronze);
  baseTrim.position.y = 0.36; g.add(baseTrim);
  // V18.6 Gilded lower plinth coping & column base collar ring on Qin torch pillar (大秦火炬柱基鎏金包边与柱础金环)
  const baseGold = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.045, 1.34), MAT.goldTrim);
  baseGold.position.y = 0.41; g.add(baseGold);
  const base2 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.36, 0.86), MAT.qinBlack);
  base2.position.y = 0.56; g.add(base2);
  const colFoot = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.042, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
  colFoot.position.y = 0.78; g.add(colFoot);
  // Corner bronze studs on upper plinth
  [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]].forEach(([sx, sz]) => {
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), MAT.goldTrim);
    stud.position.set(sx, 0.74, sz); g.add(stud);
  });

  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 3.65, 12), MAT.qinBlack);
  col.position.y = 2.52; col.castShadow = true; g.add(col);
  [1.35, 2.48, 3.58].forEach((ry) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.042, 6, 14), MAT.goldTrim);
    ring.rotation.x = Math.PI / 2; ring.position.y = ry; g.add(ring);
  });

  // Four outward-curving gilded Chi-dragon scroll brackets supporting the fire cauldron
  for (let b = 0; b < 4; b++) {
    const a = (b / 4) * Math.PI * 2 + Math.PI / 4;
    const brCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.18, 3.62, Math.sin(a) * 0.18),
      new THREE.Vector3(Math.cos(a) * 0.42, 3.96, Math.sin(a) * 0.42),
      new THREE.Vector3(Math.cos(a) * 0.56, 4.38, Math.sin(a) * 0.56)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(brCurve, 8, 0.042, 6, false), MAT.goldTrim));
  }

  // LatheGeometry sculpted bronze brazier cauldron with gilded Panlong belt & twin beast-ring handles
  const bowlPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.26, 0.06),
    new THREE.Vector2(0.54, 0.34), new THREE.Vector2(0.64, 0.58),
    new THREE.Vector2(0.52, 0.66), new THREE.Vector2(0.01, 0.48)
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 16), MAT.bronze);
  bowl.position.y = 4.20; bowl.castShadow = true; g.add(bowl);
  const bellyBand = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.036, 6, 16).rotateX(Math.PI / 2), MAT.crimson);
  bellyBand.position.y = 4.54; g.add(bellyBand);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.048, 6, 16), MAT.goldTrim);
  rim.rotation.x = Math.PI / 2; rim.position.y = 4.82; g.add(rim);
  [-0.66, 0.66].forEach((hx) => {
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), MAT.goldTrim);
    boss.position.set(hx * 0.92, 4.66, 0); g.add(boss);
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 6, 10), MAT.goldTrim);
    ear.position.set(hx, 4.58, 0); g.add(ear);
  });

  // Glowing ember bed + multi-tongue sculpted flame cluster
  const ember = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 6), MAT.lantern);
  ember.scale.set(1.0, 0.36, 1.0); ember.position.y = 4.78; g.add(ember);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.18, 8), MAT.lantern);
  flame.position.y = 5.34; g.add(flame);
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.78, 8), MAT.windowGlow);
  core.position.y = 5.18; g.add(core);
  for (let ft = 0; ft < 4; ft++) {
    const a = (ft / 4) * Math.PI * 2 + 0.35;
    const tongue = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 6), MAT.lantern);
    tongue.position.set(Math.cos(a) * 0.22, 5.14, Math.sin(a) * 0.22);
    tongue.rotation.z = -Math.cos(a) * 0.26;
    tongue.rotation.x = Math.sin(a) * 0.26;
    g.add(tongue);
  }
  addGlowHalo(ctx, g, 0, 5.32, 0, 0xff862e, 4.6, 0.82);
  return g;
}


// V9.7 Authentic Pit-2 Qin Kneeling Crossbowman Terracotta Warrior (秦陵二号坑国宝跪射俑高模)
function createKneelingArcher(ctx) {
  return createRealisticFigure({
    style: 'qin_archer',
    robeHex: 0x82624c,
    scale: 1.0
  });
}

function createQinBronzeColossus(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  // V12.9 Stepped Qin bronze-and-stone ceremonial plinth with relief corner pilasters
  const ped = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.52, 2.75), MAT.stone);
  ped.position.y = 0.26; ped.castShadow = true; ped.receiveShadow = true; g.add(ped);
  // V18.6 Gilded lower pedestal coping frame on Qin Bronze Colossus (十二金人底层石座鎏金压边)
  const pedGold = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.075, 2.82), MAT.goldTrim);
  pedGold.position.y = 0.54; g.add(pedGold);
  const pedMid = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.64, 2.38), MAT.qinBlack);
  pedMid.position.y = 0.84; pedMid.castShadow = true; g.add(pedMid);
  const pedBand = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.12, 2.46), MAT.bronze);
  pedBand.position.y = 0.84; g.add(pedBand);
  const pedCap = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.18, 2.26), MAT.goldTrim);
  pedCap.position.y = 1.24; g.add(pedCap);
  // V14.5 Four gilded corner relief pilasters & lotus corner bosses on Qin colossus plinth
  [[-1.18, -1.18], [1.18, -1.18], [-1.18, 1.18], [1.18, 1.18]].forEach(([cx, cz]) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.16), MAT.goldTrim);
    pil.position.set(cx, 0.84, cz); g.add(pil);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.10, 6, 6), MAT.goldTrim);
    boss.position.set(cx, 1.38, cz); g.add(boss);
  });

  // Monumental flared Qin bronze court robe with crossed collar & gilded belt (大秦宽袖青铜长袍)
  const robePts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.98, 0.08),
    new THREE.Vector2(0.84, 1.45), new THREE.Vector2(0.64, 2.55),
    new THREE.Vector2(0.80, 3.18), new THREE.Vector2(0.42, 3.48)
  ];
  const robe = new THREE.Mesh(new THREE.LatheGeometry(robePts, 16), MAT.bronze);
  robe.scale.set(1.06, 1, 0.86); robe.position.y = 1.25; robe.castShadow = true; g.add(robe);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.085, 8, 18).rotateX(Math.PI / 2), MAT.goldTrim);
  belt.scale.set(1.06, 0.88, 1); belt.position.y = 3.25; g.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.10), MAT.goldTrim);
  buckle.position.set(0, 3.25, 0.64); g.add(buckle);
  // V18.6 Gilded crossed-collar lapel trim & imperial jade-ring waist pendant (交领鎏金镶边与腰间双环玉佩)
  [-1, 1].forEach((ls) => {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.08), MAT.goldTrim);
    lapel.position.set(ls * 0.22, 4.18, 0.54); lapel.rotation.z = ls * 0.34; g.add(lapel);
  });
  const pendant = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 6, 12), MAT.goldTrim);
  pendant.position.set(0, 2.88, 0.68); g.add(pendant);
  const hemRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.052, 6, 20).rotateX(Math.PI / 2), MAT.goldTrim);
  hemRing.scale.set(1.06, 0.86, 1); hemRing.position.y = 1.38; g.add(hemRing);

  // Broad draped bronze sleeves & clasped hands resting on monumental Qin sword hilt
  [-1, 1].forEach((s) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), MAT.bronze);
    sh.position.set(s * 0.78, 4.28, 0); g.add(sh);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 1.15, 10), MAT.bronze);
    sleeve.position.set(s * 0.56, 3.74, 0.36); sleeve.rotation.x = -0.68; sleeve.rotation.z = s * 0.44; sleeve.castShadow = true; g.add(sleeve);
    // V18.6 Gilded bronze cuff band encircling wide Qin robe sleeves (青铜宽袖鎏金袖口箍)
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.036, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    cuff.position.set(s * 0.34, 3.76, 0.58); cuff.rotation.y = s * 0.44; g.add(cuff);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), MAT.goldTrim);
    hand.position.set(s * 0.14, 3.82, 0.76); g.add(hand);
  });

  // Sculpted stern bronze face, brow, nose, long beard & Qin ceremonial crown
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.24, 10), MAT.goldTrim);
  neck.position.y = 4.74; g.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), MAT.goldTrim);
  head.scale.set(0.92, 1.08, 0.96); head.position.y = 5.08; head.castShadow = true; g.add(head);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 5).rotateX(Math.PI / 2), MAT.goldTrim);
  nose.position.set(0, 5.06, 0.36); g.add(nose);
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.46, 8).rotateX(Math.PI), MAT.bronze);
  beard.position.set(0, 4.72, 0.24); g.add(beard);
  // V12.9 Qin Imperial Mian-diadem crown + ceremonial shoulder pauldrons & jade sash (秦王冕冠与披肩)
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.26, 0.36, 8), MAT.goldTrim);
  crown.position.y = 5.48; g.add(crown);
  const mianBoard = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.96), MAT.qinBlack);
  mianBoard.position.y = 5.68; g.add(mianBoard);
  const mianRim = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.04, 1.00), MAT.goldTrim);
  mianRim.position.y = 5.71; g.add(mianRim);
  [-0.24, -0.08, 0.08, 0.24].forEach((bx) => {
    const bead = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.26, 5), MAT.goldTrim);
    bead.position.set(bx, 5.52, 0.45); g.add(bead);
  });
  [-1, 1].forEach((s) => {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), MAT.goldTrim);
    pauldron.position.set(s * 0.80, 4.34, 0); pauldron.rotation.z = -s * 0.35; g.add(pauldron);
  });

  // Monumental clasped Qin bronze longsword with crossguard & pommel (大秦镇殿青铜长剑)
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 0.08), MAT.goldTrim);
  blade.position.set(0, 2.68, 0.76); g.add(blade);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.14), MAT.goldTrim);
  guard.position.set(0, 3.84, 0.76); g.add(guard);
  const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.10, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  pommel.position.set(0, 4.18, 0.76); g.add(pommel);
  return g;
}

// V11.4 High-Poly Rammed-Earth Wall-Top Qin Bronze Tripod Fire Cauldron (夯土隔墙顶面青铜三足虎纹烽火鼎)
function createWallBrazier(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.26, 6), MAT.bronze);
    leg.position.set(Math.cos(a) * 0.28, 0.13, Math.sin(a) * 0.28); g.add(leg);
  }
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.28, 0.44, 12), MAT.bronze);
  bowl.position.y = 0.42; bowl.castShadow = true; g.add(bowl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.04, 6, 14), MAT.goldTrim);
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.64; g.add(rim);
  [-0.50, 0.50].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 6, 10), MAT.goldTrim);
    ear.position.set(ex, 0.62, 0); g.add(ear);
  });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.86, 8), MAT.lantern);
  flame.position.y = 0.94; g.add(flame);
  addGlowHalo(ctx, g, 0, 0.96, 0, 0xff8228, 3.4, 0.76);
  return { group: g, flame };
}


// V10.3 High-Poly Pit-2 Sculpted Qin Terracotta Cavalryman & Saddled Warhorse (秦陵二号坑鞍马骑兵俑高模)
function createQinCavalryHorse(ctx) {
  return createRealisticFigure({
    style: 'qin_cavalry',
    robeHex: 0x8a6850,
    scale: 1.08
  });
}

function createQinRepeatingBallista(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.55, 1.85), MAT.darkWood);
  frame.position.y = 0.35; frame.castShadow = true; g.add(frame);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 2.35), MAT.crimson);
  rail.position.set(0, 0.72, 0.18); g.add(rail);
  const bowArc = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.065, 6, 16, Math.PI), MAT.goldTrim);
  bowArc.rotation.x = Math.PI / 2; bowArc.position.set(0, 0.72, 0.42); g.add(bowArc);
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.95, 6).rotateX(Math.PI / 2), MAT.goldTrim);
  bolt.position.set(0, 0.82, 0.45); g.add(bolt);
  return g;
}


// V8.5 Pit-1 Archaeological Timber Ceiling Beams & Reed-Mat Bay (一号坑夯土隔墙棚木遗址构架)
function createPitTimberBay(ctx, span = 9.4) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const beamMat = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.9 });
  const matReed = new THREE.MeshStandardMaterial({ color: 0x6e573a, roughness: 0.94 });

  // Main overhead aged timber log beam spanning across partition walls
  const mainBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, span, 10), beamMat);
  mainBeam.rotation.z = Math.PI / 2;
  mainBeam.position.y = 0.2;
  mainBeam.castShadow = true;
  g.add(mainBeam);

  // Parallel secondary timber purlin
  const subBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, span, 8), beamMat);
  subBeam.rotation.z = Math.PI / 2;
  subBeam.position.set(0, 0.15, 0.95);
  g.add(subBeam);

  // V16.8 Bronze-bound timber brackets, stone post plinths, beam bronze collars & Pit-1 hanging bronze oil-lamps
  [-span / 2 + 0.65, span / 2 - 0.65].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.52, 0.24), beamMat);
    post.position.set(px, -1.26, 0); g.add(post);
    const pFoot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.38), MAT.stone);
    pFoot.position.set(px, -2.42, 0); g.add(pFoot);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.34), MAT.goldTrim);
    strap.position.set(px, 0.16, 0); g.add(strap);
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 0.16), beamMat);
    brace.position.set(px + (px < 0 ? 0.35 : -0.35), -0.22, 0);
    brace.rotation.z = px < 0 ? -0.68 : 0.68; g.add(brace);
  });
  [-2.2, 0, 2.2].forEach((bx) => {
    const bCollar = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.028, 6, 10).rotateY(Math.PI / 2), MAT.goldTrim);
    bCollar.position.set(bx, 0.2, 0); g.add(bCollar);
  });
  const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 5), MAT.goldTrim);
  lampCord.position.set(0, -0.05, 0); g.add(lampCord);
  const lampBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.10, 0.12, 8), MAT.bronze);
  lampBowl.position.set(0, -0.30, 0); g.add(lampBowl);
  const lampFlame = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.20, 6), MAT.lantern);
  lampFlame.position.set(0, -0.18, 0); g.add(lampFlame);

  // Partial woven-reed ceiling slat & cross-battens (authentic Pit-1 roof stratigraphy)
  for (let i = -3; i <= 3; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 1.35), matReed);
    slat.position.set(i * 1.15, 0.36, 0.45);
    g.add(slat);
  }
  return g;
}

// V24.7 Museum-Grade Qin Bronze Gold-Inlaid Du Tiger-Tally Command Altar, Bound Bamboo Slips & Dou Oil Lamp (大秦错金杜虎符点将案·编联秦简与青铜豆灯高模)
function createQinAltarClothTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const g2 = c.getContext('2d');

  // Deep Qin imperial black-obsidian brocade ground
  const bg = g2.createLinearGradient(0, 0, 0, 320);
  bg.addColorStop(0, '#181414');
  bg.addColorStop(0.5, '#221a18');
  bg.addColorStop(1, '#120f0f');
  g2.fillStyle = bg;
  g2.fillRect(0, 0, 512, 320);

  // Crimson & gilded Qin cloud-thunder fretwork borders (玄黑朱边云雷纹)
  g2.strokeStyle = '#d9ae54';
  g2.lineWidth = 8;
  g2.strokeRect(12, 12, 488, 296);
  g2.strokeStyle = '#8b1e16';
  g2.lineWidth = 12;
  g2.strokeRect(26, 26, 460, 268);
  g2.strokeStyle = '#f0cc74';
  g2.lineWidth = 3;
  g2.strokeRect(38, 38, 436, 244);

  // Corner Qin geometric fretwork squares
  [[58, 58], [454, 58], [58, 262], [454, 262]].forEach(([cx, cy]) => {
    g2.strokeStyle = '#e6be62';
    g2.lineWidth = 3;
    g2.strokeRect(cx - 12, cy - 12, 24, 24);
    g2.strokeRect(cx - 5, cy - 5, 10, 10);
  });

  // Central gilded crimson medallion with historical Du Tiger Tally inscription
  g2.fillStyle = '#6f1712';
  g2.beginPath();
  g2.arc(256, 160, 96, 0, Math.PI * 2);
  g2.fill();
  g2.strokeStyle = '#f2ce72';
  g2.lineWidth = 4;
  g2.stroke();
  g2.beginPath();
  g2.arc(256, 160, 84, 0, Math.PI * 2);
  g2.lineWidth = 2;
  g2.stroke();

  g2.fillStyle = '#fce094';
  g2.textAlign = 'center';
  g2.textBaseline = 'middle';
  g2.font = 'bold 46px "Noto Serif SC", "Songti SC", serif';
  g2.fillText('兵甲之符', 256, 144);
  g2.font = 'bold 24px "Noto Serif SC", "Songti SC", serif';
  g2.fillStyle = '#e8c166';
  g2.fillText('右在君 · 左在杜', 256, 194);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createQinBambooSlipTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g2 = c.getContext('2d');
  g2.fillStyle = '#cfa96c';
  g2.fillRect(0, 0, 256, 256);

  // Vertical bamboo slip dividers & ink calligraphy strokes
  for (let i = 0; i < 12; i++) {
    const x = i * (256 / 12);
    g2.fillStyle = i % 2 === 0 ? '#d5b276' : '#c7a063';
    g2.fillRect(x, 0, 256 / 12 - 1.5, 256);
    g2.fillStyle = '#6e522d';
    g2.fillRect(x + 256 / 12 - 1.5, 0, 1.5, 256);
    // Vertical Qin ink strokes on each slip
    g2.fillStyle = '#241b14';
    for (let r = 0; r < 9; r++) {
      const y = 22 + r * 24;
      if (y > 52 && y < 68) continue;
      if (y > 186 && y < 204) continue;
      g2.fillRect(x + 5, y, 10, 3);
      g2.fillRect(x + 8, y - 3, 3, 12);
      g2.fillRect(x + 4, y + 7, 12, 2.5);
    }
  }
  // Two crimson hemp binding cords across all slips (韦编二道)
  [58, 194].forEach((by) => {
    g2.fillStyle = '#7e2018';
    g2.fillRect(0, by, 256, 7);
    g2.fillStyle = '#b6422c';
    g2.fillRect(0, by + 1.5, 256, 2);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createQinTigerTallyAltar(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const brocadeMat = new THREE.MeshStandardMaterial({ color: 0x7e1b16, roughness: 0.62, metalness: 0.08 });
  const qinLacquerMat = new THREE.MeshStandardMaterial({ color: 0x1a1514, roughness: 0.28, metalness: 0.14 });
  const crimsonLacquerMat = new THREE.MeshStandardMaterial({ color: 0x7c1c14, roughness: 0.36, metalness: 0.08 });
  const darkBronzeMat = new THREE.MeshStandardMaterial({ color: 0x3b3328, roughness: 0.34, metalness: 0.78 });
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0xcba66b, roughness: 0.72, metalness: 0.02 });
  const flameOuterMat = new THREE.MeshStandardMaterial({
    color: 0xffa432, emissive: 0xff7814, emissiveIntensity: 2.3, roughness: 0.18, transparent: true, opacity: 0.88
  });
  const flameCoreMat = new THREE.MeshStandardMaterial({
    color: 0xfff8dc, emissive: 0xffe48c, emissiveIntensity: 3.1, roughness: 0.1
  });

  // 1. Stepped Dark-Basalt Plinth with Gilded Molding & Corner Boss Studs (玄石鎏金须弥基座)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.24, 1.24), MAT.stone);
  plinth.position.y = 0.12; plinth.castShadow = true; plinth.receiveShadow = true; g.add(plinth);
  const pTrim = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.048, 1.30), MAT.goldTrim);
  pTrim.position.y = 0.245; g.add(pTrim);
  [[-1.12, -0.58], [1.12, -0.58], [-1.12, 0.58], [1.12, 0.58]].forEach(([bx, bz]) => {
    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.06, 8), MAT.goldTrim);
    stud.position.set(bx, 0.275, bz); g.add(stud);
  });

  // 2. Qin Imperial Black-and-Crimson Lacquered Command Table (大秦玄黑朱漆鎏金点将案)
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.095, 0.94), qinLacquerMat);
  top.position.y = 1.045; top.castShadow = true; top.receiveShadow = true; g.add(top);

  const topBevel = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.036, 0.98), crimsonLacquerMat);
  topBevel.position.y = 0.99; g.add(topBevel);
  const goldWaist = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.042, 0.86), MAT.goldTrim);
  goldWaist.position.y = 0.955; g.add(goldWaist);

  [[-1.00, -0.46], [1.00, -0.46], [-1.00, 0.46], [1.00, 0.46]].forEach(([cx, cz]) => {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), MAT.goldTrim);
    cap.position.set(cx, 1.045, cz); g.add(cap);
  });

  // Waisted apron with recessed crimson-gold Qin cartouches (三开间朱金牙板)
  const apron = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.15, 0.84), qinLacquerMat);
  apron.position.y = 0.86; apron.castShadow = true; g.add(apron);
  [-0.62, 0, 0.62].forEach((mx) => {
    [0.425, -0.425].forEach((mz) => {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.016), MAT.goldTrim);
      f.position.set(mx, 0.86, mz); g.add(f);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.068, 0.020), crimsonLacquerMat);
      inner.position.set(mx, 0.86, mz); g.add(inner);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 12), MAT.goldTrim);
      ring.position.set(mx, 0.86, mz + (mz > 0 ? 0.014 : -0.014)); g.add(ring);
    });
  });

  // Four tapered crimson legs with gilded bronze ferrules, upper collars & openwork spandrels
  [[-0.84, -0.34], [0.84, -0.34], [-0.84, 0.34], [0.84, 0.34]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.72, 8), crimsonLacquerMat);
    leg.position.set(lx, 0.61, lz); leg.castShadow = true; g.add(leg);

    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.072, 0.10, 8), MAT.goldTrim);
    ferrule.position.set(lx, 0.31, lz); g.add(ferrule);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.012, 6, 10), MAT.goldTrim);
    collar.rotation.x = Math.PI / 2; collar.position.set(lx, 0.78, lz); g.add(collar);

    const sx = lx > 0 ? -1 : 1;
    const spandrel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.036), MAT.goldTrim);
    spandrel.position.set(lx + sx * 0.095, 0.75, lz);
    spandrel.rotation.z = sx * 0.36; g.add(spandrel);
  });

  // Lower black-lacquer stretcher rails (四面托泥横枨)
  [-0.34, 0.34].forEach((sz) => {
    const railX = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.055, 0.055), qinLacquerMat);
    railX.position.set(0, 0.38, sz); g.add(railX);
  });
  [-0.84, 0.84].forEach((sx) => {
    const railZ = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.70), qinLacquerMat);
    railZ.position.set(sx, 0.38, 0); g.add(railZ);
  });

  // Draped Qin Imperial "兵甲之符" Brocade Frontal Cloth (玄黑金纹桌围)
  const clothMat = new THREE.MeshStandardMaterial({
    map: createQinAltarClothTexture(),
    roughness: 0.56,
    metalness: 0.14,
    side: THREE.DoubleSide
  });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.62), clothMat);
  cloth.position.set(0, 0.65, 0.482);
  cloth.castShadow = true; g.add(cloth);
  const clothRod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.10, 8), MAT.goldTrim);
  clothRod.rotation.z = Math.PI / 2;
  clothRod.position.set(0, 0.965, 0.482); g.add(clothRod);
  for (let ti = 0; ti < 9; ti++) {
    const tx = -0.44 + ti * 0.11;
    const tas = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.075, 6), MAT.goldTrim);
    tas.rotation.x = Math.PI;
    tas.position.set(tx, 0.305, 0.484); g.add(tas);
  }

  // 3. Two-Tier Crimson Silk Cushion & Sculpted Gold-Inlaid Bronze Du Tiger Tally (国宝错金杜虎符雕像)
  const cushionBase = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.036, 0.44), MAT.goldTrim);
  cushionBase.position.set(0, 1.11, 0); g.add(cushionBase);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.068, 0.38), brocadeMat);
  cushion.position.set(0, 1.145, 0); cushion.castShadow = true; g.add(cushion);
  [[-0.34, -0.19], [0.34, -0.19], [-0.34, 0.19], [0.34, 0.19]].forEach(([tx, tz]) => {
    const cTas = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), MAT.goldTrim);
    cTas.position.set(tx, 1.13, tz); g.add(cTas);
  });

  // Sculpted Crouching Bronze & Gold-Inlaid Du Tiger Tally (伏虎造型·错金虎斑与合符中缝)
  const tigerGrp = new THREE.Group();
  tigerGrp.position.set(-0.02, 1.18, 0);

  const torsoPts = [
    new THREE.Vector2(0.00, -0.22),
    new THREE.Vector2(0.068, -0.19),
    new THREE.Vector2(0.088, -0.11),
    new THREE.Vector2(0.072, 0.00),
    new THREE.Vector2(0.094, 0.12),
    new THREE.Vector2(0.078, 0.20),
    new THREE.Vector2(0.00, 0.22)
  ];
  const tTorso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 18), darkBronzeMat);
  tTorso.rotation.z = -Math.PI / 2;
  tTorso.scale.set(0.88, 1.0, 0.78);
  tTorso.position.set(0, 0.105, 0);
  tTorso.castShadow = true; tigerGrp.add(tTorso);

  const spineSeam = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.012, 0.012), MAT.goldTrim);
  spineSeam.position.set(0, 0.182, 0); tigerGrp.add(spineSeam);

  [-0.14, -0.07, 0.00, 0.07, 0.14].forEach((sx, si) => {
    const r = si === 2 ? 0.074 : 0.086;
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(r, 0.007, 6, 16, Math.PI * 1.15), MAT.goldTrim);
    stripe.rotation.y = Math.PI / 2;
    stripe.rotation.x = -0.08;
    stripe.scale.set(0.79, 0.90, 1.0);
    stripe.position.set(sx, 0.108, 0);
    tigerGrp.add(stripe);
  });

  const tNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.072, 0.13, 12), darkBronzeMat);
  tNeck.position.set(0.18, 0.165, 0);
  tNeck.rotation.z = -0.52;
  tigerGrp.add(tNeck);
  const neckCollar = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.009, 6, 14), MAT.goldTrim);
  neckCollar.rotation.y = Math.PI / 2;
  neckCollar.rotation.x = 0.45;
  neckCollar.position.set(0.165, 0.155, 0);
  tigerGrp.add(neckCollar);

  const headGrp = new THREE.Group();
  headGrp.position.set(0.245, 0.215, 0);
  headGrp.rotation.z = -0.08;

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), darkBronzeMat);
  cranium.scale.set(1.12, 0.96, 0.95);
  cranium.castShadow = true; headGrp.add(cranium);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.048, 0.064), darkBronzeMat);
  snout.position.set(0.068, -0.012, 0); headGrp.add(snout);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.024, 0.052), darkBronzeMat);
  jaw.position.set(0.062, -0.044, 0); jaw.rotation.z = -0.18; headGrp.add(jaw);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), MAT.goldTrim);
  nose.position.set(0.106, 0.002, 0); headGrp.add(nose);

  const browCrest = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.012, 0.052), MAT.goldTrim);
  browCrest.position.set(0.048, 0.042, 0); headGrp.add(browCrest);

  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), MAT.goldTrim);
    eye.position.set(0.052, 0.020, s * 0.044); headGrp.add(eye);

    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.018, 10), darkBronzeMat);
    ear.rotation.x = Math.PI / 2;
    ear.position.set(-0.012, 0.064, s * 0.046); headGrp.add(ear);
    const earRim = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 10), MAT.goldTrim);
    earRim.position.set(-0.004, 0.064, s * 0.046); headGrp.add(earRim);

    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.022, 6), MAT.goldTrim);
    fang.rotation.x = Math.PI;
    fang.position.set(0.088, -0.030, s * 0.020); headGrp.add(fang);
  });
  tigerGrp.add(headGrp);

  [-1, 1].forEach((s) => {
    const fShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), darkBronzeMat);
    fShoulder.position.set(0.135, 0.095, s * 0.058); tigerGrp.add(fShoulder);
    const fArm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.13, 8), darkBronzeMat);
    fArm.rotation.z = -1.18;
    fArm.position.set(0.195, 0.036, s * 0.062); tigerGrp.add(fArm);
    const fPaw = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), MAT.goldTrim);
    fPaw.scale.set(1.25, 0.65, 1.0);
    fPaw.position.set(0.255, 0.018, s * 0.062); tigerGrp.add(fPaw);

    const rHaunch = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), darkBronzeMat);
    rHaunch.scale.set(1.25, 0.95, 0.85);
    rHaunch.position.set(-0.145, 0.072, s * 0.056); tigerGrp.add(rHaunch);
    const rPaw = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), MAT.goldTrim);
    rPaw.scale.set(1.3, 0.62, 1.0);
    rPaw.position.set(-0.11, 0.018, s * 0.066); tigerGrp.add(rPaw);
  });

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.20, 0.11, 0),
    new THREE.Vector3(-0.29, 0.15, 0),
    new THREE.Vector3(-0.31, 0.25, 0),
    new THREE.Vector3(-0.24, 0.29, 0),
    new THREE.Vector3(-0.20, 0.24, 0)
  ]);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 18, 0.018, 8, false), darkBronzeMat);
  tailMesh.castShadow = true; tigerGrp.add(tailMesh);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.021, 8, 8), MAT.goldTrim);
  tailTip.position.set(-0.20, 0.24, 0); tigerGrp.add(tailTip);

  g.add(tigerGrp);

  // 4. Bound Qin Bamboo-Slip Military Treatise & Bronze Tiger Military Seal (编联秦简兵书与虎钮铜印)
  const slipGrp = new THREE.Group();
  slipGrp.position.set(-0.62, 1.095, -0.04);
  slipGrp.rotation.y = 0.08;

  const slipTexMat = new THREE.MeshStandardMaterial({
    map: createQinBambooSlipTexture(),
    roughness: 0.72,
    metalness: 0.02
  });
  const unrolledSlips = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.024, 0.44), slipTexMat);
  unrolledSlips.position.y = 0.012; unrolledSlips.castShadow = true; slipGrp.add(unrolledSlips);

  [-0.22, 0.22].forEach((bx) => {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.45, 12), bambooMat);
    roll.rotation.x = Math.PI / 2;
    roll.position.set(bx, 0.036, 0); roll.castShadow = true; slipGrp.add(roll);
    [-0.12, 0.12].forEach((cz) => {
      const cord = new THREE.Mesh(new THREE.TorusGeometry(0.037, 0.005, 6, 12), crimsonLacquerMat);
      cord.position.set(bx, 0.036, cz); slipGrp.add(cord);
    });
  });
  const weight = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.026, 0.24), MAT.goldTrim);
  weight.position.set(0.09, 0.036, 0.02); slipGrp.add(weight);
  g.add(slipGrp);

  const sealGrp = new THREE.Group();
  sealGrp.position.set(-0.60, 1.095, 0.31);
  const sealBase = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.042, 0.09), MAT.goldTrim);
  sealBase.position.y = 0.021; sealGrp.add(sealBase);
  const sealKnob = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.009, 6, 10, Math.PI), MAT.goldTrim);
  sealKnob.position.y = 0.042; sealGrp.add(sealKnob);
  const inkBox = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.036, 14), qinLacquerMat);
  inkBox.position.set(0.14, 0.018, 0); sealGrp.add(inkBox);
  const inkPad = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.010, 14), crimsonLacquerMat);
  inkPad.position.set(0.14, 0.036, 0); sealGrp.add(inkPad);
  g.add(sealGrp);

  // 5. Qin Gilded-Bronze Stemmed Dou Oil Lamp (右置·大秦错金青铜高足豆形宫灯)
  const lampGrp = new THREE.Group();
  lampGrp.position.set(0.66, 1.095, 0.02);

  const douPts = [
    new THREE.Vector2(0.00, 0.00),
    new THREE.Vector2(0.135, 0.00),
    new THREE.Vector2(0.112, 0.038),
    new THREE.Vector2(0.046, 0.088),
    new THREE.Vector2(0.038, 0.175),
    new THREE.Vector2(0.058, 0.210),
    new THREE.Vector2(0.038, 0.245),
    new THREE.Vector2(0.145, 0.315),
    new THREE.Vector2(0.158, 0.352),
    new THREE.Vector2(0.138, 0.352)
  ];
  const douBody = new THREE.Mesh(new THREE.LatheGeometry(douPts, 20), darkBronzeMat);
  douBody.castShadow = true; lampGrp.add(douBody);

  [[0.015, 0.132], [0.210, 0.058], [0.350, 0.154]].forEach(([ry, rr]) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.010, 6, 18), MAT.goldTrim);
    ring.rotation.x = Math.PI / 2; ring.position.y = ry; lampGrp.add(ring);
  });
  [-1, 1].forEach((s) => {
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 10), MAT.goldTrim);
    h.position.set(s * 0.156, 0.328, 0); lampGrp.add(h);
  });

  const oilPool = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.128, 0.014, 16), flameOuterMat);
  oilPool.position.y = 0.342; lampGrp.add(oilPool);

  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.20, 10), flameOuterMat);
  flame.position.y = 0.45; lampGrp.add(flame);

  const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.12, 8), flameCoreMat);
  flameCore.position.y = 0.425; lampGrp.add(flameCore);

  addGlowHalo(ctx, lampGrp, 0, 0.46, 0, 0xff9b38, 1.35, 0.52);
  g.add(lampGrp);

  return { group: g, flame };
}

// V11.9 High-Poly Wall-Top Bronze War-Gong Stand & Black-Gold Qin Banner (隔墙龙头青铜军钲架与玄黑牙旗高模)
function createQinGongBannerStand(ctx, qinMat) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Bronze war-gong frame with dragon-head beam tips & crimson tassels (鸣金收兵龙头铜钲架)
  [-0.52, 0.52].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 1.68, 8), MAT.crimson);
    pillar.position.set(px, 0.84, 0); g.add(pillar);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.48), MAT.darkWood);
    foot.position.set(px, 0.07, 0); g.add(foot);
  });
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.11, 0.12), MAT.goldTrim);
  crossbar.position.y = 1.62; g.add(crossbar);
  [-0.76, 0.76].forEach((dx) => {
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 6).rotateZ(dx > 0 ? -Math.PI * 0.35 : Math.PI * 0.35), MAT.goldTrim);
    tip.position.set(dx, 1.66, 0); g.add(tip);
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.055, 0.32, 6), MAT.crimson);
    tassel.position.set(dx * 0.92, 1.42, 0); g.add(tassel);
  });
  const gong = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 18), MAT.bronze);
  gong.rotation.x = Math.PI / 2; gong.position.set(0, 1.02, 0); g.add(gong);
  const gongRim = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.035, 6, 18), MAT.goldTrim);
  gongRim.position.set(0, 1.02, 0); g.add(gongRim);
  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), MAT.goldTrim);
  boss.scale.set(1, 1, 0.48); boss.position.set(0, 1.02, 0.045); g.add(boss);

  // Tall waving Qin black-gold standard with halberd spearhead finial behind the gong stand
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.065, 4.55, 8), MAT.darkWood);
  pole.position.set(0, 2.28, -0.36); g.add(pole);
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 6), MAT.goldTrim);
  finial.position.set(0, 4.72, -0.36); g.add(finial);
  const sideBlade = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.04), MAT.goldTrim);
  sideBlade.position.set(0.16, 4.46, -0.36); g.add(sideBlade);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 2.02), qinMat);
  flag.position.set(0.56, 3.32, -0.36); g.add(flag);
  return { group: g, flag };
}


// V12.9 High-Poly Xianyang Palace 3-Tier Imperial Bronze Chime-Bell Rack (咸阳宫大朝三层青铜编钟架高模)
function createQinChimeBellRack(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Stepped dark stone plinth + crouching bronze tiger pedestals & caryatid warrior uprights
  const floorPlinth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 1.35), MAT.stone);
  floorPlinth.position.y = 0.11; floorPlinth.receiveShadow = true; g.add(floorPlinth);
  [-1.72, 1.72].forEach((px) => {
    const beast = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.54, 6, 10).rotateX(Math.PI / 2), MAT.bronze);
    beast.position.set(px, 0.38, 0); beast.castShadow = true; g.add(beast);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), MAT.goldTrim);
    head.position.set(px, 0.48, 0.42); g.add(head);
    const caryatid = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.12, 10), MAT.bronze);
    caryatid.position.set(px, 1.06, 0); caryatid.castShadow = true; g.add(caryatid);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.038, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    ring.position.set(px, 1.62, 0); g.add(ring);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 1.88, 10), MAT.crimson);
    post.position.set(px, 2.54, 0); post.castShadow = true; g.add(post);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.36, 8), MAT.goldTrim);
    finial.position.set(px, 3.62, 0); g.add(finial);
  });

  // Three-tier gilded bronze crossbeams with dragon-head tips & almond-sectioned graduated Yongzhong bells
  [
    { y: 3.22, count: 9, sc: 0.56 },
    { y: 2.34, count: 7, sc: 0.78 },
    { y: 1.36, count: 5, sc: 1.02 }
  ].forEach((tier) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.14, 0.18), MAT.crimson);
    beam.position.y = tier.y; beam.castShadow = true; g.add(beam);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(4.18, 0.055, 0.21), MAT.goldTrim);
    trim.position.y = tier.y; g.add(trim);
    [-2.18, 2.18].forEach((dx) => {
      const dragon = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), MAT.goldTrim);
      dragon.scale.set(1.3, 0.9, 0.85); dragon.position.set(dx, tier.y + 0.04, 0); g.add(dragon);
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.052, 0.34, 6), MAT.crimson);
      tassel.position.set(dx * 0.96, tier.y - 0.22, 0); g.add(tassel);
    });
    for (let i = 0; i < tier.count; i++) {
      const t = i / (tier.count - 1);
      const bx = -1.32 + t * 2.64;
      const bellH = (0.50 + Math.abs(t - 0.5) * 0.22) * tier.sc;
      const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 6), MAT.goldTrim);
      hook.position.set(bx, tier.y - 0.11, 0); g.add(hook);
      const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.095 * tier.sc, 0.165 * tier.sc, bellH, 10), MAT.bronze);
      bell.scale.set(1.18, 1.0, 0.76);
      bell.position.set(bx, tier.y - 0.16 - bellH * 0.5, 0); bell.castShadow = true; g.add(bell);
      const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.16 * tier.sc, 0.022, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
      mouth.scale.set(1.18, 0.76, 1.0);
      mouth.position.set(bx, tier.y - 0.16 - bellH * 0.92, 0); g.add(mouth);
    }
  });
  addGlowHalo(ctx, g, 0, 2.35, 0.45, 0xffa83e, 3.6, 0.58);
  return g;
}

// V9.0 Polychrome "China Purple" Qin Armored Officer with Bronze Sword (大秦彩绘「中国紫」军吏俑)
// V9.7 Authentic Qin High-Ranking General Terracotta Warrior (中国紫彩绘双鹖冠将军俑高模)
function createPolychromeQinOfficer(ctx) {
  return createRealisticFigure({
    style: 'qin_general',
    robeHex: 0x5c3624,
    scale: 1.12
  });
}

// V25.7 Museum-Grade Qin Shihuang Year-26 Unification Edict Obsidian Stele: 1024x1600 Gold-Inlaid Calligraphy, Twin-Chi-Dragon Sun-Disc Crown & Sculpted Bronze Tripod Braziers (大秦始皇帝廿六年统一天下诏书玄石御碑高模精雕)
function createV95QinEdictStele(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b84a, roughness: 0.22, metalness: 0.90 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x423624, roughness: 0.36, metalness: 0.80 });
  const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x1b1e22, roughness: 0.48, metalness: 0.24 });
  const crimsonLacquer = new THREE.MeshStandardMaterial({ color: 0x8a1a14, roughness: 0.42, metalness: 0.16 });
  const flameOuter = new THREE.MeshStandardMaterial({ color: 0xff7a18, emissive: 0xff5a08, emissiveIntensity: 1.35, transparent: true, opacity: 0.88, roughness: 0.3 });
  const flameCore = new THREE.MeshStandardMaterial({ color: 0xffe896, emissive: 0xffd058, emissiveIntensity: 1.8, roughness: 0.2 });

  // 1. Multi-Tier Qin Obsidian & Granite Xumizuo Plinth with Front Crimson-Gold Relief & Corner Bosses
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.36, 1.54), MAT.stone);
  plinth.position.y = 0.18; plinth.castShadow = true; plinth.receiveShadow = true; g.add(plinth);
  const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.055, 1.60), goldMat);
  plinthTrim.position.y = 0.37; g.add(plinthTrim);
  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.30, 1.10), obsidianMat);
  plinth2.position.y = 0.54; plinth2.castShadow = true; g.add(plinth2);
  // Front & back recessed gilded Qin bronze relief cartouches on upper plinth
  [-0.56, 0.56].forEach((pz) => {
    const rFrame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.18, 0.04), goldMat);
    rFrame.position.set(0, 0.54, pz); g.add(rFrame);
    const rInlay = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.11, 0.055), crimsonLacquer);
    rInlay.position.set(0, 0.54, pz); g.add(rInlay);
  });
  const plinth2Trim = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.055, 1.18), goldMat);
  plinth2Trim.position.y = 0.71; g.add(plinth2Trim);
  [[-1.04, -0.70], [1.04, -0.70], [-1.04, 0.70], [1.04, 0.70]].forEach(([bx, bz]) => {
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), goldMat);
    boss.position.set(bx, 0.43, bz); g.add(boss);
  });

  // 2. Procedural 1024x1600 Qin Shihuang Year-26 Unification Edict Calligraphy Texture (廿六年统一诏书错金铭文)
  const stCanvas = document.createElement('canvas');
  stCanvas.width = 1024; stCanvas.height = 1600;
  const sc = stCanvas.getContext('2d');
  const sGrad = sc.createLinearGradient(0, 0, 0, 1600);
  sGrad.addColorStop(0, '#1e2228');
  sGrad.addColorStop(0.5, '#15181c');
  sGrad.addColorStop(1, '#101216');
  sc.fillStyle = sGrad;
  sc.fillRect(0, 0, 1024, 1600);
  // Obsidian mineral texture grain
  for (let i = 0; i < 2400; i++) {
    const gx = (i * 211) % 1024, gy = (i * 367) % 1600;
    sc.fillStyle = i % 2 === 0 ? 'rgba(235,210,150,0.032)' : 'rgba(0,0,0,0.12)';
    sc.fillRect(gx, gy, 3 + (i % 4), 2 + (i % 4));
  }
  // Double gold-inlaid Qin geometric fretwork border (大秦云雷回纹错金边)
  sc.strokeStyle = '#e2b64e';
  sc.lineWidth = 14;
  sc.strokeRect(34, 34, 956, 1532);
  sc.strokeStyle = '#a87d28';
  sc.lineWidth = 5;
  sc.strokeRect(62, 62, 900, 1476);
  for (let fx = 74; fx <= 910; fx += 44) {
    sc.strokeStyle = 'rgba(226,182,78,0.55)';
    sc.lineWidth = 3;
    sc.strokeRect(fx, 40, 22, 16);
    sc.strokeRect(fx, 1544, 22, 16);
  }

  // Top crimson-gold imperial edict header cartouche (廿六年诏书)
  sc.fillStyle = '#5e1410';
  sc.fillRect(160, 92, 704, 156);
  sc.strokeStyle = '#efc868';
  sc.lineWidth = 7;
  sc.strokeRect(160, 92, 704, 156);
  sc.font = 'bold 90px "Noto Serif CJK SC", "Songti SC", "STSong", serif';
  sc.fillStyle = '#fae08c';
  sc.textAlign = 'center'; sc.textBaseline = 'middle';
  sc.fillText('廿六年诏书', 512, 174);

  // Horizontal gilded divider
  sc.strokeStyle = '#e2b64e';
  sc.lineWidth = 4;
  sc.beginPath(); sc.moveTo(96, 286); sc.lineTo(928, 286); sc.stroke();

  // Authentic Year-26 Qin Unification Edict columns (right-to-left)
  const cols = [
    '廿六年皇帝尽并兼天下诸侯',
    '黔首大安立号为皇帝乃诏丞',
    '相状绾法度量则不壹歉疑者',
    '皆明壹之书同文车同轨行同',
    '伦统一度量衡置郡县以安万',
    '世  始皇帝御制  丞相李斯书'
  ];
  const colStartX = 858;
  const colStep = 136;
  sc.strokeStyle = 'rgba(226,182,78,0.34)';
  sc.lineWidth = 2.5;
  for (let c = 0; c <= cols.length; c++) {
    const lx = colStartX + colStep * 0.5 - c * colStep;
    sc.beginPath(); sc.moveTo(lx, 312); sc.lineTo(lx, 1488); sc.stroke();
  }
  sc.textAlign = 'center'; sc.textBaseline = 'middle';
  cols.forEach((text, ci) => {
    const x = colStartX - ci * colStep;
    const chars = Array.from(text);
    const isColophon = ci === cols.length - 1;
    sc.font = isColophon
      ? 'bold 48px "Noto Serif CJK SC", "Songti SC", serif'
      : 'bold 72px "Noto Serif CJK SC", "Songti SC", serif';
    const stepY = 1090 / Math.max(chars.length, 1);
    chars.forEach((ch, ri) => {
      if (ch === ' ') return;
      const y = 358 + ri * stepY;
      sc.fillStyle = 'rgba(0,0,0,0.75)';
      sc.fillText(ch, x + 2, y + 2);
      sc.fillStyle = isColophon ? '#dec070' : '#fae08a';
      sc.fillText(ch, x, y);
    });
  });

  // Imperial Qin Jade Seal mark (受命于天) at bottom-left
  sc.fillStyle = '#9e1b14';
  sc.fillRect(114, 1344, 128, 128);
  sc.strokeStyle = '#f2cc72';
  sc.lineWidth = 4;
  sc.strokeRect(120, 1350, 116, 116);
  sc.font = 'bold 42px serif';
  sc.fillStyle = '#fae8cc';
  sc.fillText('受命', 178, 1384);
  sc.fillText('于天', 178, 1434);

  const steleTex = new THREE.CanvasTexture(stCanvas);
  steleTex.colorSpace = THREE.SRGBColorSpace;
  const steleFaceMat = new THREE.MeshStandardMaterial({
    map: steleTex, roughness: 0.42, metalness: 0.28,
    emissive: 0x36260a, emissiveIntensity: 0.26
  });

  // Chamfered obsidian stele slab with inscribed front/back faces & bronze corner guards
  const steleMats = [obsidianMat, obsidianMat, obsidianMat, obsidianMat, steleFaceMat, steleFaceMat];
  const stele = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.54, 0.38), steleMats);
  stele.position.y = 2.00; stele.castShadow = true; g.add(stele);
  [-0.70, 0.70].forEach((sx) => {
    const sideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.58, 0.42), goldMat);
    sideTrim.position.set(sx, 2.00, 0); g.add(sideTrim);
  });
  [[-0.70, 0.88], [0.70, 0.88], [-0.70, 3.12], [0.70, 3.12]].forEach(([gx, gy]) => {
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.46), bronzeMat);
    guard.position.set(gx, gy, 0); g.add(guard);
  });

  // 3. Sculpted Bronze Twin-Chi-Dragon & Sun-Disc Stele Crown (双螭拱日玄鸟青铜碑额)
  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.20, 0.52), bronzeMat);
  cap.position.y = 3.36; g.add(cap);
  const capGold = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.055, 0.56), goldMat);
  capGold.position.y = 3.48; g.add(capGold);

  const crownGrp = new THREE.Group();
  crownGrp.position.y = 3.50;
  const archBack = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.30, 20, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), bronzeMat);
  archBack.scale.set(1.02, 0.84, 1.0); crownGrp.add(archBack);
  // Central gilded Sun-Disc medallion
  const sunDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.36, 18).rotateX(Math.PI / 2), crimsonLacquer);
  sunDisc.position.set(0, 0.28, 0); crownGrp.add(sunDisc);
  const sunRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.032, 8, 18), goldMat);
  sunRing.position.set(0, 0.28, 0.16); crownGrp.add(sunRing);
  // Twin coiling gilded Chi-dragons arching up to the top lotus orb
  [-1, 1].forEach((side) => {
    const dCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.76, 0.00, 0.12),
      new THREE.Vector3(side * 0.78, 0.30, 0.18),
      new THREE.Vector3(side * 0.52, 0.58, 0.18),
      new THREE.Vector3(side * 0.22, 0.64, 0.14)
    ]);
    const dBody = new THREE.Mesh(new THREE.TubeGeometry(dCurve, 14, 0.074, 8, false), goldMat);
    crownGrp.add(dBody);
    const dBack = dBody.clone(); dBack.scale.z = -1; crownGrp.add(dBack);
    const dHorn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.24, 6), goldMat);
    dHorn.position.set(side * 0.74, 0.42, 0.14); dHorn.rotation.z = side * -0.45; crownGrp.add(dHorn);
  });
  const orbCollar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 14).rotateX(Math.PI / 2), goldMat);
  orbCollar.position.y = 0.64; crownGrp.add(orbCollar);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), goldMat);
  orb.position.y = 0.80; crownGrp.add(orb);
  g.add(crownGrp);

  // 4. Twin Sculpted Qin Bronze Tripod Torch-Braziers with Fluted Basins & Layered Flames (错金青铜三足火盆柱)
  const basinPts = [
    new THREE.Vector2(0.01, 0.00), new THREE.Vector2(0.12, 0.04),
    new THREE.Vector2(0.24, 0.12), new THREE.Vector2(0.32, 0.24),
    new THREE.Vector2(0.28, 0.28), new THREE.Vector2(0.22, 0.22)
  ];
  const basinGeo = new THREE.LatheGeometry(basinPts, 18);
  [-1.30, 1.30].forEach((tx) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.26, 8), bronzeMat);
    foot.position.set(tx, 0.13, 0.40); g.add(foot);
    for (let lg = 0; lg < 3; lg++) {
      const la = (lg / 3) * Math.PI * 2;
      const claw = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.048, 0.42, 6), goldMat);
      claw.position.set(tx + Math.cos(la) * 0.18, 0.20, 0.40 + Math.sin(la) * 0.18);
      claw.rotation.z = -Math.cos(la) * 0.38; claw.rotation.x = Math.sin(la) * 0.38; g.add(claw);
    }
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.105, 1.42, 10), bronzeMat);
    stand.position.set(tx, 0.94, 0.40); stand.castShadow = true; g.add(stand);
    [0.62, 1.08, 1.54].forEach((ry, idx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(idx === 2 ? 0.16 : 0.105, 0.024, 6, 12).rotateX(Math.PI / 2), goldMat);
      ring.position.set(tx, ry, 0.40); g.add(ring);
    });
    const basin = new THREE.Mesh(basinGeo, bronzeMat);
    basin.position.set(tx, 1.56, 0.40); basin.castShadow = true; g.add(basin);
    const basinRim = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.026, 8, 18).rotateX(Math.PI / 2), goldMat);
    basinRim.position.set(tx, 1.82, 0.40); g.add(basinRim);
    // Multi-tongue sculpted fire flame (layered core + 3 dancing outer tongues)
    const coreF = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8), flameCore);
    coreF.position.set(tx, 1.98, 0.40); g.add(coreF);
    for (let fi = 0; fi < 3; fi++) {
      const fa = (fi / 3) * Math.PI * 2;
      const tongue = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.38, 7), flameOuter);
      tongue.position.set(tx + Math.cos(fa) * 0.065, 2.00, 0.40 + Math.sin(fa) * 0.065);
      tongue.rotation.set(Math.sin(fa) * 0.18, 0, -Math.cos(fa) * 0.18);
      g.add(tongue);
    }
    addGlowHalo(ctx, g, tx, 2.04, 0.40, 0xff8828, 2.0, 0.56);
  });

  return g;
}

// V11.9 High-Poly Heavy Qin Siege Triple-Bow Wheeled Crossbow, Winch Crank & Fletched Quiver (大秦三弓绞车重型床弩高模)
function createV95QinHeavyCrossbow(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Heavy black-lacquered timber chassis with cross-ties & bronze-rimmed spoked wheels (青铜包边四轮战车架)
  [-0.58, 0.58].forEach((fx) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 3.1), MAT.darkWood);
    beam.position.set(fx, 0.86, 0); beam.castShadow = true; g.add(beam);
    const bTrim = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.05, 3.14), MAT.goldTrim);
    bTrim.position.set(fx, 1.04, 0); g.add(bTrim);
  });
  [-1.15, 0.0, 1.15].forEach((cz) => {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.22, 0.2), MAT.qinBlack);
    tie.position.set(0, 0.82, cz); g.add(tie);
  });
  [-0.95, 0.95].forEach((wz) => {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.72, 8).rotateZ(Math.PI / 2), MAT.bronze);
    axle.position.set(0, 0.44, wz); g.add(axle);
    [-0.78, 0.78].forEach((wx) => {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 16).rotateY(Math.PI / 2), MAT.bronze);
      wheel.position.set(wx, 0.44, wz); wheel.castShadow = true; g.add(wheel);
      for (let sp = 0; sp < 4; sp++) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.82, 6), MAT.darkWood);
        spoke.position.set(wx, 0.44, wz); spoke.rotation.x = (sp / 4) * Math.PI; g.add(spoke);
      }
    });
  });

  // True Triple-Bow Composite Bronze Arcs (双前弓 + 反曲后弓) + taut bowstring
  [
    [1.52, 0.82, -0.45, Math.PI * 0.11],
    [1.32, 0.78, 0.05, Math.PI * 0.11],
    [1.18, 0.72, -1.05, Math.PI * 1.11]
  ].forEach(([rad, arc, bz, rz]) => {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.082, 8, 18, Math.PI * arc), MAT.bronze);
    bow.rotation.x = Math.PI / 2; bow.rotation.z = rz;
    bow.position.set(0, 1.12, bz); bow.castShadow = true; g.add(bow);
  });
  // Rear windlass winch drum & twin crank handles (绞盘卷轴与摇柄)
  const winch = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.48, 10).rotateZ(Math.PI / 2), MAT.goldTrim);
  winch.position.set(0, 1.04, -1.35); g.add(winch);
  [-0.84, 0.84].forEach((hx) => {
    const crank = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.08), MAT.bronze);
    crank.position.set(hx, 1.18, -1.35); g.add(crank);
  });

  // Gilded bronze grooved arrow rail, trigger housing & heavy fletched armor-piercing bolt
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 2.85), MAT.goldTrim);
  rail.position.set(0, 1.1, 0.15); g.add(rail);
  const triggerBox = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.36), MAT.bronze);
  triggerBox.position.set(0, 1.18, -0.82); g.add(triggerBox);
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 2.65, 8), MAT.bronze);
  bolt.rotation.x = Math.PI / 2; bolt.position.set(0, 1.24, 0.55); g.add(bolt);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 3), MAT.goldTrim);
  tip.rotation.x = Math.PI / 2; tip.position.set(0, 1.24, 1.98); g.add(tip);
  [-1, 1].forEach((fs) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.34), MAT.crimson);
    fin.position.set(fs * 0.06, 1.26, -0.58); g.add(fin);
  });

  // Side bronze quiver barrel packed with 7 individual crimson-fletched heavy bolts (青铜箭箙与七支羽箭)
  const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.23, 0.98, 12), MAT.bronze);
  quiver.position.set(1.16, 0.5, -0.35); quiver.castShadow = true; g.add(quiver);
  const qRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
  qRim.position.set(1.16, 0.98, -0.35); g.add(qRim);
  // V19.1 Gilded quiver base ring, wheel hub caps & composite bow-tip ear finials
  const qBase = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
  qBase.position.set(1.16, 0.06, -0.35); g.add(qBase);
  [-0.95, 0.95].forEach((wz) => {
    [-0.82, 0.82].forEach((wx) => {
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 8).rotateZ(Math.PI / 2), MAT.goldTrim);
      hub.position.set(wx, 0.44, wz); g.add(hub);
    });
  });
  [-1.44, 1.44].forEach((bx) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), MAT.goldTrim);
    ear.position.set(bx, 1.12, 0.02); g.add(ear);
  });
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.14;
    const ax = 1.16 + Math.cos(a) * r, az = -0.35 + Math.sin(a) * r;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 5), MAT.warmWood);
    shaft.position.set(ax, 1.12, az); g.add(shaft);
    const fletch = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 4), MAT.crimson);
    fletch.position.set(ax, 1.32, az); g.add(fletch);
  }
  return g;
}

// V23.6 High-Poly Qin Totem Black-Gold Xuanniao Spirit Bird (大秦尚黑鎏金玄鸟祥瑞高模)
function createV95QinBlackBird(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const blkMat = new THREE.MeshStandardMaterial({ color: 0x18181e, roughness: 0.38, metalness: 0.32 });
  const sheenMat = new THREE.MeshStandardMaterial({ color: 0x2a2722, roughness: 0.34, metalness: 0.42 });

  // Streamlined avian body via LatheGeometry
  const bodyPts = [
    new THREE.Vector2(0.01, -0.58),
    new THREE.Vector2(0.14, -0.40),
    new THREE.Vector2(0.24, -0.05),
    new THREE.Vector2(0.22, 0.28),
    new THREE.Vector2(0.14, 0.48),
    new THREE.Vector2(0.01, 0.56)
  ];
  const bodyGeo = new THREE.LatheGeometry(bodyPts, 14);
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, blkMat);
  body.scale.set(0.88, 0.78, 1.0);
  g.add(body);

  // Sculpted head, golden crest & hooked imperial beak
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), blkMat);
  head.position.set(0, 0.14, 0.56);
  g.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.28, 7).rotateX(Math.PI / 2 + 0.15), MAT.goldTrim);
  beak.position.set(0, 0.12, 0.76);
  g.add(beak);
  const crest = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.32, 6).rotateX(-1.15), MAT.goldTrim);
  crest.position.set(0, 0.26, 0.42);
  g.add(crest);

  // Forked 5-plume Xuanniao phoenix tail with gilded tips
  [-0.36, -0.18, 0, 0.18, 0.36].forEach((ang, ti) => {
    const len = ti === 2 ? 0.72 : Math.abs(ang) > 0.25 ? 0.92 : 0.78;
    const plume = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), ti % 2 === 0 ? blkMat : sheenMat);
    plume.scale.set(0.9, 0.18, len * 5.2);
    plume.position.set(Math.sin(ang) * 0.42, 0.02, -0.52 - Math.cos(ang) * 0.42);
    plume.rotation.y = ang;
    g.add(plume);
  });

  // Layered 5-feather articulated wings (preserving wL/wR for flapping animation)
  const buildWing = (side) => {
    const w = new THREE.Group();
    w.position.set(side * 0.18, 0.06, 0.04);
    const leadEdge = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0.12),
      new THREE.Vector3(side * 0.65, 0.06, 0.18),
      new THREE.Vector3(side * 1.48, 0.02, -0.06)
    ]);
    w.add(new THREE.Mesh(new THREE.TubeGeometry(leadEdge, 10, 0.036, 6, false), MAT.goldTrim));
    for (let fi = 0; fi < 5; fi++) {
      const f = fi / 4;
      const blade = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), fi % 2 === 0 ? blkMat : sheenMat);
      blade.scale.set(2.4 + f * 2.2, 0.16, 1.15 - f * 0.25);
      blade.position.set(side * (0.38 + f * 0.28), 0.01, 0.06 - f * 0.14);
      blade.rotation.y = side * (-0.12 - f * 0.16);
      w.add(blade);
    }
    return w;
  };
  const wL = buildWing(-1);
  const wR = buildWing(1);
  g.add(wL, wR);

  g.userData.wL = wL;
  g.userData.wR = wR;
  return g;
}

export function buildHallQin(ctx, root) {
  const { MAT, registerLantern, activeUpdaters } = ctx;

  // Weathered dark-slate pit floor catching torchlight reflections
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(220, 220).rotateX(-Math.PI / 2), createWetStreetMat(ctx, 0x38332e));
  floor.receiveShadow = true; root.add(floor);

  // Authentic Layered Rammed-Earth Partition Walls + Pit Timber Pillar Posts (夯土隔墙与过洞木柱)
  [-19.5, -10.5, 10.5, 19.5].forEach((wx) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.35, 50), MAT.rammedEarth);
    wall.position.set(wx, 1.18, 4); wall.castShadow = true; wall.receiveShadow = true; root.add(wall);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.22, 50.2), MAT.darkWood);
    cap.position.set(wx, 2.42, 4); root.add(cap);
    // Authentic archaeological timber roof-support posts embedded along rammed-earth partition edges
    for (let pz = -16; pz <= 24; pz += 8) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 2.75, 8), MAT.darkWood);
      post.position.set(wx, 1.38, pz); post.castShadow = true; root.add(post);
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.55), MAT.bronze);
      collar.position.set(wx, 2.68, pz); root.add(collar);
      // V16.0 Gilded bronze tie-beam stud cap & inward pit corbel bracket (隔墙包铜柱箍与棚木托头)
      const capBand = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.032, 6, 10), MAT.goldTrim);
      capBand.rotation.x = Math.PI / 2; capBand.position.set(wx, 2.52, pz); root.add(capBand);
      const corbel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 0.24), MAT.warmWood);
      corbel.position.set(wx - Math.sign(wx) * 0.65, 2.28, pz); root.add(corbel);
    }
  });

  // Deploy 84 High-Poly LatheGeometry Sculpted Lamellar-Armor Terracotta Warriors
  const colSlots = [-16.5, -14.5, -12.5, -7.2, -5.0, -2.8, 2.8, 5.0, 7.2, 12.5, 14.5, 16.5];
  for (let row = 0; row < 7; row++) {
    const wz = -10 + row * 3.8;
    colSlots.forEach((wx, ci) => {
      const isOff = (row === 6 && (ci === 4 || ci === 7));
      const w = createSculptedWarrior(ctx, isOff, row % 2 === 0 || ci % 2 === 0);
      w.position.set(wx, 0, wz);
      w.rotation.y = (Math.random() - 0.5) * 0.08;
      root.add(w);
    });
  }

  // Sculpted 4-Horse Imperial Bronze Chariot (秦陵铜车马)
  const chariot = createQinChariot(ctx);
  chariot.position.set(0, 0, 18.5);
  root.add(chariot);

  // Flanking Qin Imperial War Drums & Stone Guardian Beasts on the Pit Forecourt
  [-15.0, 15.0].forEach((dx) => {
    const drum = createQinWarDrum(ctx);
    drum.position.set(dx, 0, -14.5);
    drum.rotation.y = dx < 0 ? 0.22 : -0.22;
    root.add(drum);
  });
  [-7.8, 7.8].forEach((bx) => {
    const beast = createQinStoneBeast(ctx);
    beast.position.set(bx, 0, -17.2);
    root.add(beast);
  });

  // 3-Tier High-Terrace Xianyang Palace (大秦尚黑高台咸阳宫 + 汉白玉/青石护栏)
  const tiers = [
    { w: 74, d: 30, h: 3.2, y: 1.6, z: -38, gap: 11.4 },
    { w: 58, d: 24, h: 3.0, y: 4.7, z: -38, gap: 11.4 },
    { w: 46, d: 19, h: 2.6, y: 7.5, z: -38, gap: 11.4 }
  ];
  tiers.forEach((t) => {
    const tier = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), MAT.rammedEarth);
    tier.position.set(0, t.y, t.z); tier.castShadow = true; tier.receiveShadow = true; root.add(tier);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(t.w + 0.45, 0.3, t.d + 0.45), MAT.stone);
    trim.position.set(0, t.y + t.h / 2, t.z); root.add(trim);
    const railGroup = new THREE.Group();
    railGroup.position.set(0, 0, t.z);
    addTerraceRailing(ctx, railGroup, t.w, t.d, t.y + t.h / 2 + 0.14, MAT.stone, { frontGap: t.gap });
    root.add(railGroup);
  });

  // Flanking Qin Imperial Rammed-Earth Perimeter Rampart Walls (咸阳宫夯土黑瓦宫墙)
  [-58, 58].forEach((rx) => {
    const rampart = new THREE.Mesh(new THREE.BoxGeometry(44, 6.2, 3.6), MAT.rammedEarth);
    rampart.position.set(rx, 3.1, -36); rampart.castShadow = true; rampart.receiveShadow = true; root.add(rampart);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(44.5, 0.85, 4.4), MAT.greyTile);
    coping.position.set(rx, 6.55, -36); root.add(coping);
    for (let m = -18; m <= 18; m += 4.5) {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 0.7), MAT.qinBlack);
      merlon.position.set(rx + m, 7.25, -34.2); root.add(merlon);
    }
  });

  // V16.0 Grand Xianyang Palace Imperial Staircase with Carved Dragon Danbi Ramp, Gilded Handrails & Landing Braziers (咸阳宫丹陛御道石雕与玄黑鎏金阶栏)
  for (let st = 0; st < 16; st++) {
    const sy = 0.28 + st * 0.55;
    const sz = -18 - st * 0.72;
    const step = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.56, 1.15), MAT.stone);
    step.position.set(0, sy, sz); step.receiveShadow = true; root.add(step);
    // Crisp bronze-gold step nosing highlight along each stone riser (石阶鎏金踏沿线脚)
    const nosing = new THREE.Mesh(new THREE.BoxGeometry(10.3, 0.055, 0.08), MAT.goldTrim);
    nosing.position.set(0, sy + 0.27, sz + 0.56); root.add(nosing);
    [-5.55, 5.55].forEach((px) => {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.68, sy + 0.92, 1.15), MAT.stone);
      cheek.position.set(px, (sy + 0.92) * 0.5, sz); cheek.castShadow = true; root.add(cheek);
      // Sloped black-lacquer & gold trim parapet capping along both stair flanks
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.14, 1.24), MAT.qinBlack);
      railTop.position.set(px, sy + 0.96, sz); railTop.rotation.x = 0.65; root.add(railTop);
      const railGold = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 1.26), MAT.goldTrim);
      railGold.position.set(px, sy + 1.04, sz); railGold.rotation.x = 0.65; root.add(railGold);
      if (st % 4 === 0 || st === 15) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.72, 0.78), MAT.qinBlack);
        post.position.set(px, sy + 1.20, sz); root.add(post);
        const postRing = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.84), MAT.goldTrim);
        postRing.position.set(px, sy + 1.48, sz); root.add(postRing);
        if (st === 0 || st === 8 || st === 15) {
          // Ceremonial Qin Bronze Staircase Brazier Bowl with Warm Flame Glow (阶头青铜鎏金火盆)
          const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.22, 0.28, 10), MAT.bronze);
          bowl.position.set(px, sy + 1.68, sz); root.add(bowl);
          const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.44, 8), MAT.lantern);
          flame.position.set(px, sy + 1.98, sz); root.add(flame);
          addGlowHalo(ctx, root, px, sy + 2.02, sz, 0xff8a2b, 2.4, 0.62);
        } else {
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), MAT.goldTrim);
          cap.position.set(px, sy + 1.66, sz); root.add(cap);
        }
      }
    });
  }
  // Central Carved Imperial Dragon Danbi Ramp ascending the middle of Xianyang Staircase (中央玄黑鎏金盘龙丹陛御路)
  const rampDx = 15 * 0.72;
  const rampDy = 15 * 0.55;
  const rampLen = Math.hypot(rampDx, rampDy) + 1.1;
  const rampAng = Math.atan2(rampDy, rampDx);
  const danbiGroup = new THREE.Group();
  danbiGroup.position.set(0, 0.58 + rampDy * 0.5, -18.0 - rampDx * 0.5);
  danbiGroup.rotation.x = rampAng;
  const danbiSlab = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.28, rampLen), MAT.qinBlack);
  danbiSlab.castShadow = true; danbiSlab.receiveShadow = true; danbiGroup.add(danbiSlab);
  [-1.62, 1.62].forEach((cx) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.42, rampLen + 0.1), MAT.marble);
    curb.position.set(cx, 0.08, 0); danbiGroup.add(curb);
    const curbGold = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.46, rampLen + 0.12), MAT.goldTrim);
    curbGold.position.set(cx, 0.09, 0); danbiGroup.add(curbGold);
  });
  // 5 Embossed Gilded Qin Cloud-Dragon Medallion Reliefs along the Danbi centerline (五组鎏金盘龙云纹丹陛浮雕)
  for (let m = -2; m <= 2; m++) {
    const mz = m * (rampLen * 0.185);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.08, 1.85), MAT.goldTrim);
    frame.position.set(0, 0.15, mz); danbiGroup.add(frame);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.10, 1.55), MAT.qinBlack);
    inner.position.set(0, 0.16, mz); danbiGroup.add(inner);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.085, 6, 14), MAT.goldTrim);
    coil.rotation.x = Math.PI / 2; coil.position.set(0, 0.21, mz); danbiGroup.add(coil);
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), MAT.goldTrim);
    pearl.position.set(0, 0.23, mz); danbiGroup.add(pearl);
  }
  root.add(danbiGroup);

  // Main Xianyang Imperial Palace (咸阳宫主殿)
  const qinHall = createChineseHall(ctx, {
    w: 38, d: 16, floors: 2, floorH: 4.2,
    wallMat: MAT.qinBlack, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
    doubleEave: true, plinthH: 0.8, plinthMat: MAT.stone,
    plaque: '咸阳宫', plaqueBg: '#120f0d', plaqueFg: '#f5d27a'
  });
  qinHall.position.set(0, 8.8, -38); root.add(qinHall);

  // Twin Sculpted Bronze Chime-Bell Racks flanking Xianyang Hall Entrance (大秦青铜编钟)
  [-13.5, 13.5].forEach((cx) => {
    const rack = createQinChimeRack(ctx);
    rack.position.set(cx, 8.8, -29.2);
    root.add(rack);
  });

  // Flanking Qin Black-and-Crimson Watchtowers (咸阳宫东西阙楼) on First Terrace Wings
  [-30.5, 30.5].forEach((kx, ki) => {
    const quePlinth = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.8, 10.5), MAT.rammedEarth);
    quePlinth.position.set(kx, 3.2 + 1.4, -32.5); quePlinth.castShadow = true; root.add(quePlinth);
    const queTower = createChineseHall(ctx, {
      w: 8.6, d: 8.2, floors: 2, floorH: 3.4,
      wallMat: MAT.qinBlack, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
      doubleEave: true, plinthH: 0.5, plinthMat: MAT.stone,
      plaque: ki === 0 ? '东阙' : '西阙', plaqueBg: '#120f0d', plaqueFg: '#f5d27a'
    });
    queTower.position.set(kx, 6.0, -32.5);
    root.add(queTower);
    registerLantern(root, kx, 10.5, -26.5, 1.8, 28, 0xff9436);
  });

  // Fluttering Black & Gold "大秦" Imperial War Banners (Terrace + Courtyard Forefront)
  const qinTex = makeBannerTex('大秦', '#161312', '#f2c864');
  const qinMat = new THREE.MeshStandardMaterial({
    map: qinTex, emissive: 0x3b2808, emissiveMap: qinTex, emissiveIntensity: 0.45,
    side: THREE.DoubleSide, roughness: 0.72
  });
  [
    [-24, 11.2, -26], [-14, 11.2, -26], [14, 11.2, -26], [24, 11.2, -26],
    [-21.5, 5.2, -13], [21.5, 5.2, -13]
  ].forEach(([bx, by, bz], bi) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 10.5, 6), MAT.darkWood);
    pole.position.set(bx, by, bz); root.add(pole);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 6), MAT.goldTrim);
    finial.position.set(bx, by + 5.4, bz); root.add(finial);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 5.2), qinMat);
    flag.position.set(bx + 0.95, by + 2.4, bz); root.add(flag);
    activeUpdaters.push((t) => { flag.rotation.y = Math.sin(t * 2.1 + bi) * 0.22; });
  });

  // 6 Monumental Sculpted 3-Legged Qin Bronze Tripods & Blazing Braziers (青铜巨鼎烽火)
  const dingSpots = [[-12, 23], [12, 23], [-12, -16], [12, -16], [-18, -26], [18, -26]];
  dingSpots.forEach(([tx, tz], idx) => {
    const ty = tz < -22 ? 6.2 : 0;
    const { group: ding, flames } = createQinBronzeDing(ctx, idx);
    ding.position.set(tx, ty, tz);
    root.add(ding);

    addGlowHalo(ctx, root, tx, ty + 3.4, tz, 0xff7b24, 6.0, 0.84);
    const pl = registerLantern(root, tx, ty + 3.8, tz, 2.5, 36, 0xff842c);
    activeUpdaters.push((t) => {
      flames.forEach((fl, fi) => {
        fl.scale.y = 0.82 + Math.sin(t * (7.5 + fi * 1.4) + idx + fi) * 0.22;
      });
      pl.intensity = (2.8 + Math.sin(t * 9 + idx) * 0.6) * ctx.lanternUserScale;
    });
  });

  // Soft Circular Glowing Torch Embers Drifting Across the Pit (柔和火星光斑粒子)
  const emberCount = 150;
  const emberPos = new Float32Array(emberCount * 3);
  const emberSeed = new Float32Array(emberCount);
  for (let i = 0; i < emberCount; i++) {
    const spot = dingSpots[i % dingSpots.length];
    emberPos[i * 3] = spot[0] + (Math.random() - 0.5) * 14;
    emberPos[i * 3 + 1] = 1.5 + Math.random() * 14;
    emberPos[i * 3 + 2] = spot[1] + (Math.random() - 0.5) * 14;
    emberSeed[i] = Math.random() * 6.28;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberPts = new THREE.Points(emberGeo, new THREE.PointsMaterial({
    color: 0xffa438, map: MAT.glowTex, size: 0.55, transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  root.add(emberPts);
  activeUpdaters.push((t, dt) => {
    const pos = emberGeo.attributes.position.array;
    for (let i = 0; i < emberCount; i++) {
      pos[i * 3 + 1] += dt * (1.2 + (i % 5) * 0.25);
      pos[i * 3] += Math.sin(t * 1.6 + emberSeed[i]) * dt * 0.45;
      if (pos[i * 3 + 1] > 18) {
        const spot = dingSpots[i % dingSpots.length];
        pos[i * 3] = spot[0] + (Math.random() - 0.5) * 5;
        pos[i * 3 + 1] = (spot[1] < -22 ? 8.8 : 2.8) + Math.random() * 1.2;
        pos[i * 3 + 2] = spot[1] + (Math.random() - 0.5) * 5;
      }
    }
    emberGeo.attributes.position.needsUpdate = true;
  });

  // V7.0 Imperial Black-and-Gold Carpeted Runner along Xianyang Grand Staircase (咸阳宫玄黑金纹御道)
  for (let st = 0; st < 16; st++) {
    const sy = 0.58 + st * 0.55;
    const sz = -18 - st * 0.72;
    const runner = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 1.18), MAT.qinBlack);
    runner.position.set(0, sy, sz); root.add(runner);
    [-1.95, 1.95].forEach((rx) => {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 1.18), MAT.goldTrim);
      trim.position.set(rx, sy + 0.01, sz); root.add(trim);
    });
  }

  // V7.0 Qin Command General & Imperial Standard Podium at the Head of the Formation (中军大将帅台)
  const cmdBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.45, 3.4), MAT.stone);
  cmdBase.position.set(0, 0.225, -13.8); cmdBase.castShadow = true; root.add(cmdBase);
  const commander = createSculptedWarrior(ctx, true, true);
  commander.scale.setScalar(1.16);
  commander.position.set(0, 0.45, -13.8); root.add(commander);

  // V7.0 Outer Military Precinct Watchtowers, Bronze Weapon Racks & Blazing Torch Pillars (军阵外围箭楼、兵器架与火炬阵)
  [[-31.5, -12.5], [31.5, -12.5], [-31.5, 10.5], [31.5, 10.5]].forEach(([wx, wz]) => {
    const wt = createQinWatchtower(ctx);
    wt.position.set(wx, 0, wz); root.add(wt);
    registerLantern(root, wx, 6.2, wz, 1.8, 28, 0xff8a30);
  });
  [[-24.5, -4.5], [-24.5, 4.5], [24.5, -4.5], [24.5, 4.5]].forEach(([rx, rz]) => {
    const wr = createQinWeaponRack(ctx);
    wr.position.set(rx, 0, rz); wr.rotation.y = Math.PI / 2; root.add(wr);
  });
  [[-25.5, -16], [-25.5, 0], [-25.5, 16], [25.5, -16], [25.5, 0], [25.5, 16]].forEach(([tx, tz]) => {
    const tp = createQinTorchPillar(ctx);
    tp.position.set(tx, 0, tz); root.add(tp);
  });

  // V7.5 Kneeling Crossbowmen Vanguard, Wall-Top Braziers & Monumental Bronze Colossi (跪射弩兵、隔墙烽火与大秦金人)
  [[-1.45, -10.5], [1.45, -10.5], [-1.45, -6.5], [1.45, -6.5]].forEach(([ax, az]) => {
    const archer = createKneelingArcher(ctx);
    archer.position.set(ax, 0, az);
    root.add(archer);
  });

  const wallBraziers = [];
  [-10.5, 10.5].forEach((wx, wi) => {
    [-6, 4, 14].forEach((wz, zi) => {
      const wb = createWallBrazier(ctx);
      wb.group.position.set(wx, 2.52, wz);
      root.add(wb.group);
      wallBraziers.push({ flame: wb.flame, phase: wi * 2.1 + zi * 1.3 });
    });
  });
  activeUpdaters.push((t) => {
    wallBraziers.forEach((b) => {
      b.flame.scale.y = 0.85 + Math.sin(t * 7.6 + b.phase) * 0.2;
    });
  });

  [-16.5, 16.5].forEach((cx) => {
    const colossus = createQinBronzeColossus(ctx);
    colossus.position.set(cx, 3.2, -24.2);
    root.add(colossus);
  });


  // V8.0 Pit-2 Cavalryman & Saddled Warhorses + Wall-Mounted Repeating Ballistas + Command Standard
  [[-0.95, 2.4, 0.08], [0.95, 8.2, -0.06]].forEach(([cx, cz, ry]) => {
    const cav = createQinCavalryHorse(ctx);
    cav.position.set(cx, 0, cz);
    cav.rotation.y = ry;
    root.add(cav);
  });

  [-10.5, 10.5].forEach((bx) => {
    const bal = createQinRepeatingBallista(ctx);
    bal.position.set(bx, 2.52, -1.2);
    root.add(bal);
  });

  // Gilded Command Standard on the General's Podium
  const cmdPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 4.6, 8), MAT.crimson);
  cmdPole.position.set(-1.35, 2.75, -13.8); root.add(cmdPole);
  const cmdFinial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), MAT.goldTrim);
  cmdFinial.position.set(-1.35, 5.18, -13.8); root.add(cmdFinial);
  const cmdFlag = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.2), qinMat);
  cmdFlag.position.set(-0.78, 3.8, -13.8); root.add(cmdFlag);
  activeUpdaters.push((t) => { cmdFlag.rotation.y = Math.sin(t * 2.5) * 0.2; });


  // V8.5 Pit-1 Archaeological Timber Ceiling Beams, Tiger-Tally Altar & Wall-Top War-Gong Standards
  [-15.0, 15.0].forEach((bx) => {
    [-9.5, -5.0, -0.5, 4.0, 8.5].forEach((bz) => {
      const bay = createPitTimberBay(ctx, 9.4);
      bay.position.set(bx, 2.52, bz);
      root.add(bay);
    });
  });

  const qinTigerAltar = createQinTigerTallyAltar(ctx);
  qinTigerAltar.group.position.set(0, 0, -11.95);
  root.add(qinTigerAltar.group);

  // Flanking Ceremonial Bronze Halberd Racks on the General's Podium
  [-2.35, 2.35].forEach((hx) => {
    const rack = createQinWeaponRack(ctx);
    rack.scale.setScalar(0.72);
    rack.position.set(hx, 0, -13.8);
    root.add(rack);
  });

  // Wall-Top Bronze War-Gong & Black-Gold Banner Standards
  const gongFlags = [];
  [-10.5, 10.5].forEach((gx, gi) => {
    const gs = createQinGongBannerStand(ctx, qinMat);
    gs.group.position.set(gx, 2.52, 9.2);
    if (gx > 0) gs.group.rotation.y = Math.PI;
    root.add(gs.group);
    gongFlags.push({ flag: gs.flag, phase: gi * 1.9 });
  });
  activeUpdaters.push((t) => {
    qinTigerAltar.flame.scale.y = 0.88 + Math.sin(t * 8.2) * 0.18;
    gongFlags.forEach((gf) => {
      gf.flag.rotation.y = Math.sin(t * 2.7 + gf.phase) * 0.22;
    });
  });


  // V9.0 Xianyang Palace Flanking Bronze Chime-Bell Racks, Polychrome "China Purple" Officer & Rising Brazier Embers
  const qinChimeRacks = [-9.5, 9.5];
  qinChimeRacks.forEach((rx) => {
    const rack = createQinChimeBellRack(ctx);
    rack.position.set(rx, 3.2, -23.5);
    rack.rotation.y = rx < 0 ? 0.18 : -0.18;
    root.add(rack);
  });

  const purpleOfficer = createPolychromeQinOfficer(ctx);
  purpleOfficer.position.set(0, 0, -2.0);
  root.add(purpleOfficer);

  // Rising warm dusk embers drifting upward from pit braziers & palace dings
  const v90EmberCount = 90;
  const v90EmberGeo = new THREE.BufferGeometry();
  const v90EmberPos = new Float32Array(v90EmberCount * 3);
  for (let i = 0; i < v90EmberCount; i++) {
    v90EmberPos[i * 3] = (Math.random() - 0.5) * 44;
    v90EmberPos[i * 3 + 1] = 2.0 + Math.random() * 14;
    v90EmberPos[i * 3 + 2] = -26 + Math.random() * 44;
  }
  v90EmberGeo.setAttribute('position', new THREE.BufferAttribute(v90EmberPos, 3));
  root.add(new THREE.Points(v90EmberGeo, new THREE.PointsMaterial({
    color: 0xffa642, map: MAT.glowTex, size: 0.48, transparent: true, opacity: 0.82,
    blending: THREE.AdditiveBlending, depthWrite: false
  })));
  activeUpdaters.push((t, dt) => {
    const ep = v90EmberGeo.attributes.position.array;
    for (let i = 0; i < v90EmberCount; i++) {
      ep[i * 3 + 1] += dt * (0.65 + (i % 4) * 0.18);
      ep[i * 3] += Math.sin(t * 1.4 + i) * dt * 0.28;
      if (ep[i * 3 + 1] > 18) ep[i * 3 + 1] = 2.2;
    }
    v90EmberGeo.attributes.position.needsUpdate = true;
  });


  // V9.5 Qin Imperial Unification Edict Steles, Heavy Siege Triple-Bow Crossbows & Circling Xuanniao Spirit Birds
  [[-10.5, 2.52, -5.5, 0.28], [10.5, 2.52, -5.5, -0.28]].forEach(([sx, sy, sz, ry]) => {
    const stele = createV95QinEdictStele(ctx);
    stele.position.set(sx, sy, sz);
    stele.rotation.y = ry;
    root.add(stele);
    registerLantern(root, sx, sy + 2.2, sz + 0.6, 1.3, 18, 0xff9230);
  });

  [[-7.8, 0, 12.6, 0.14], [7.8, 0, 12.6, -0.14]].forEach(([cx, cy, cz, ry]) => {
    const xbow = createV95QinHeavyCrossbow(ctx);
    xbow.position.set(cx, cy, cz);
    xbow.rotation.y = ry;
    root.add(xbow);
  });

  const v95QinBirds = [];
  for (let bi = 0; bi < 4; bi++) {
    const bird = createV95QinBlackBird(ctx);
    bird.scale.setScalar(1.0 + (bi % 2) * 0.15);
    root.add(bird);
    v95QinBirds.push({
      mesh: bird,
      rx: 22 + (bi % 2) * 7.5,
      rz: 16 + (bi % 2) * 5.0,
      cy: 17.5 + bi * 1.5,
      speed: 0.2 + bi * 0.025,
      phase: (bi / 4) * Math.PI * 2
    });
  }

  activeUpdaters.push((t) => {
    v95QinBirds.forEach((b, idx) => {
      const a = t * b.speed + b.phase;
      b.mesh.position.set(Math.cos(a) * b.rx, b.cy + Math.sin(t * 1.2 + idx) * 0.7, -14 + Math.sin(a) * b.rz);
      b.mesh.rotation.y = Math.atan2(-Math.sin(a) * b.rx, Math.cos(a) * b.rz);
      b.mesh.rotation.z = -0.15;
      const flap = Math.sin(t * 4.5 + idx * 1.3) * 0.4;
      b.mesh.userData.wL.rotation.z = flap;
      b.mesh.userData.wR.rotation.z = -flap;
    });
  });

  registerLantern(root, 0, 15, -28, 2.4, 38, 0xffa444);
  addSunShafts(ctx, root, 5, 72, 76);
  addLayeredMountains(root, 175, 225, 0x3b322c, 44);
}
