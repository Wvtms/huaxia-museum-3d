import * as THREE from 'three';
import { createRealisticFigure, createRealisticHead } from '../assets/humanoid.js';
import { createWetStreetMat, addSunShafts } from '../engine/shaders.js';
import { createChineseHall, createCurvedChineseRoof, addTerraceRailing, addGlowHalo } from '../assets/architecture.js';
import { addLayeredMountains } from '../assets/nature.js';

// V23.0 Shared Antique Patinated Imperial Bronze Materials & Sculpted Geometries (太和殿丹陛古铜鎏金质感)
let _taiheBronzeCache = null;
function getTaiheBronzeCache() {
  if (_taiheBronzeCache) return _taiheBronzeCache;
  const antiqueBronze = new THREE.MeshStandardMaterial({ color: 0x624929, roughness: 0.44, metalness: 0.78 });
  const gildedBronze = new THREE.MeshStandardMaterial({ color: 0xb98e43, roughness: 0.34, metalness: 0.84 });
  const brightGold = new THREE.MeshStandardMaterial({ color: 0xdab25c, roughness: 0.28, metalness: 0.88 });
  const darkPatina = new THREE.MeshStandardMaterial({ color: 0x3b2c1a, roughness: 0.56, metalness: 0.68 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x120d08, roughness: 0.14, metalness: 0.32 });
  const crownRed = new THREE.MeshStandardMaterial({ color: 0xb8221c, roughness: 0.38, metalness: 0.22 });
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f7, roughness: 0.9, metalness: 0.0, transparent: true, opacity: 0.20, depthWrite: false
  });

  // Sculpted Tripod Cauldron Lathe Profile (太和殿鎏金铜鼎腹)
  const tripodPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.46, 0.06),
    new THREE.Vector2(0.76, 0.24),
    new THREE.Vector2(0.94, 0.52),
    new THREE.Vector2(0.96, 0.80),
    new THREE.Vector2(0.84, 1.02),
    new THREE.Vector2(0.78, 1.14),
    new THREE.Vector2(0.98, 1.24),
    new THREE.Vector2(1.02, 1.32),
    new THREE.Vector2(0.84, 1.34),
    new THREE.Vector2(0.76, 1.18),
  ];
  const tripodBowlGeo = new THREE.LatheGeometry(tripodPts, 24);

  // Sculpted Anatomical Crane Torso Lathe Profile
  const craneBodyPts = [
    new THREE.Vector2(0.01, -0.58),
    new THREE.Vector2(0.14, -0.46),
    new THREE.Vector2(0.27, -0.24),
    new THREE.Vector2(0.32, 0.04),
    new THREE.Vector2(0.30, 0.28),
    new THREE.Vector2(0.21, 0.46),
    new THREE.Vector2(0.10, 0.56),
    new THREE.Vector2(0.01, 0.60),
  ];
  const craneBodyGeo = new THREE.LatheGeometry(craneBodyPts, 20);
  craneBodyGeo.rotateX(Math.PI / 2);
  craneBodyGeo.scale(0.88, 0.98, 1.0);

  // Sculpted Curved Feather Blade Geometry
  const featherGeo = new THREE.SphereGeometry(0.14, 10, 8);
  featherGeo.scale(0.22, 0.62, 2.45);

  // Sculpted Crane S-Neck
  const craneNeckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.24, 0.34),
    new THREE.Vector3(0, 2.52, 0.54),
    new THREE.Vector3(0, 2.86, 0.44),
    new THREE.Vector3(0, 3.16, 0.40),
    new THREE.Vector3(0, 3.30, 0.48),
  ]);
  const craneNeckGeo = new THREE.TubeGeometry(craneNeckCurve, 18, 0.062, 10, false);

  _taiheBronzeCache = {
    antiqueBronze, gildedBronze, brightGold, darkPatina, eyeMat, crownRed, smokeMat,
    tripodBowlGeo, craneBodyGeo, featherGeo, craneNeckGeo
  };
  return _taiheBronzeCache;
}

// V23.0 Museum-Grade Ming Imperial Gilded Bronze Tripod Incense Censer (太和殿鎏金云龙铜鼎高模)
function createImperialBronzeTripod(ctx) {
  const { MAT } = ctx;
  const c = getTaiheBronzeCache();
  const g = new THREE.Group();

  // 3-tier Carved Octagonal White Marble Sumeru Base with Gilded Trim & Snow Rim
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.38, 0.24, 8), MAT.marble);
  base1.position.y = 0.12; base1.castShadow = true; base1.receiveShadow = true; g.add(base1);
  const baseWaist = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.10, 0.22, 8), MAT.marble);
  baseWaist.position.y = 0.35; baseWaist.castShadow = true; g.add(baseWaist);
  const baseTop = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.18, 0.14, 8), MAT.marble);
  baseTop.position.y = 0.53; baseTop.castShadow = true; g.add(baseTop);
  const waistBand = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.028, 6, 8).rotateX(Math.PI / 2), c.gildedBronze);
  waistBand.position.y = 0.35; waistBand.rotation.y = Math.PI / 8; g.add(waistBand);
  const snowCap = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.22, 0.045, 8), MAT.snowGround);
  snowCap.position.y = 0.62; g.add(snowCap);

  // 3 Sculpted Cabriole Beast-Head Tripod Legs (三足饕餮兽首蹄足)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const legGrp = new THREE.Group();
    legGrp.rotation.y = a;
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.74, 0.64, 0),
      new THREE.Vector3(0.68, 0.96, 0),
      new THREE.Vector3(0.74, 1.30, 0),
      new THREE.Vector3(0.58, 1.56, 0),
    ]);
    const legMesh = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 12, 0.125, 10, false), c.antiqueBronze);
    legMesh.castShadow = true; legGrp.add(legMesh);
    // Hoof claw footpad
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.165, 0.12, 10), c.darkPatina);
    hoof.position.set(0.74, 0.68, 0); legGrp.add(hoof);
    // Sculpted Taotie beast-mask knee boss with gilded eyes
    const kneeMask = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), c.gildedBronze);
    kneeMask.scale.set(0.75, 1.15, 1.18); kneeMask.position.set(0.76, 1.30, 0); legGrp.add(kneeMask);
    [-0.075, 0.075].forEach((ez) => {
      const bEye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), c.brightGold);
      bEye.position.set(0.88, 1.34, ez); legGrp.add(bEye);
    });
    // Vertical gilded flange ridge (扉棱) climbing the cauldron belly
    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.055), c.brightGold);
    flange.position.set(0.95, 1.98, 0); legGrp.add(flange);
    g.add(legGrp);
  }

  // Sculpted Cauldron Belly + Raised Gilded Cloud-Dragon Waist Bands & 16 Stud Bosses (乳钉纹)
  const bowl = new THREE.Mesh(c.tripodBowlGeo, c.antiqueBronze);
  bowl.position.y = 1.32; bowl.castShadow = true; g.add(bowl);

  [1.68, 2.02, 2.34, 2.58].forEach((ry, ri) => {
    const rVal = [0.89, 0.965, 0.84, 0.99][ri];
    const band = new THREE.Mesh(new THREE.TorusGeometry(rVal, ri === 3 ? 0.042 : 0.028, 8, 24).rotateX(Math.PI / 2), ri % 2 === 0 ? c.gildedBronze : c.brightGold);
    band.position.y = ry; g.add(band);
  });
  for (let b = 0; b < 16; b++) {
    const ba = (b / 16) * Math.PI * 2;
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), c.brightGold);
    boss.position.set(Math.cos(ba) * 0.96, 1.85, Math.sin(ba) * 0.96); g.add(boss);
    const bossUp = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), c.gildedBronze);
    bossUp.position.set(Math.cos(ba + Math.PI / 16) * 0.91, 2.18, Math.sin(ba + Math.PI / 16) * 0.91); g.add(bossUp);
  }

  // Twin Sculpted Upright Cloud-Dragon Handles (双冲天蟠龙耳)
  [-0.90, 0.90].forEach((ex) => {
    const outerEar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.062, 10, 18, Math.PI), c.gildedBronze);
    outerEar.position.set(ex, 2.60, 0); outerEar.castShadow = true; g.add(outerEar);
    const innerEar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 8, 16, Math.PI), c.brightGold);
    innerEar.position.set(ex, 2.60, 0); g.add(innerEar);
    const earFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), c.brightGold);
    earFinial.position.set(ex, 2.96, 0); g.add(earFinial);
  });

  // Glowing Incense Embers & Stylized Curling Incense Smoke Wisps (袅袅青烟)
  const ember = new THREE.Mesh(new THREE.CircleGeometry(0.74, 16).rotateX(-Math.PI / 2), MAT.lantern);
  ember.position.y = 2.54; g.add(ember);
  addGlowHalo(ctx, g, 0, 2.75, 0, 0xff9a38, 2.6, 0.48);

  [
    [-0.18, 0.06, 0.14, 3.65, 0.024],
    [0.04, -0.05, 0.22, 4.05, 0.028],
    [0.20, 0.10, 0.18, 3.45, 0.020],
  ].forEach(([sx, sz, drift, topY, rad]) => {
    const sCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 2.60, sz),
      new THREE.Vector3(sx + drift * 0.35, 2.95, sz + 0.06),
      new THREE.Vector3(sx + drift * 0.15, (2.60 + topY) * 0.54, sz - 0.05),
      new THREE.Vector3(sx + drift * 0.95, topY - 0.18, sz + 0.04),
      new THREE.Vector3(sx + drift * 1.45, topY, sz + 0.02),
    ]);
    const wisp = new THREE.Mesh(new THREE.TubeGeometry(sCurve, 16, rad, 6, false), c.smokeMat);
    g.add(wisp);
  });

  return g;
}

// V23.0 Museum-Grade Sculpted Imperial Gilded Bronze Crane on Carved Xumizuo (太和殿丹陛鎏金铜鹤高模)
function createBronzeCrane(ctx) {
  const { MAT } = ctx;
  const c = getTaiheBronzeCache();
  const g = new THREE.Group();

  // 3-tier Carved White Marble Xumizuo Pedestal with Corner Pilasters, Gilded Waist & Snow Rim
  const pedLow = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.28, 1.40), MAT.marble);
  pedLow.position.y = 0.14; pedLow.castShadow = true; pedLow.receiveShadow = true; g.add(pedLow);
  const pedWaist = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.46, 1.06), MAT.marble);
  pedWaist.position.y = 0.51; pedWaist.castShadow = true; g.add(pedWaist);
  // Carved corner pilasters & gilded waist frame
  [[-0.54, -0.54], [0.54, -0.54], [-0.54, 0.54], [0.54, 0.54]].forEach(([px, pz]) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.48, 0.10), MAT.marble);
    pil.position.set(px, 0.51, pz); g.add(pil);
  });
  const pedWaistGold = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.055, 1.12), c.gildedBronze);
  pedWaistGold.position.y = 0.51; g.add(pedWaistGold);
  const pedTop = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.22, 1.30), MAT.marble);
  pedTop.position.y = 0.85; pedTop.castShadow = true; g.add(pedTop);
  const pedSnow = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.06, 1.32), MAT.snowGround);
  pedSnow.position.y = 0.99; g.add(pedSnow);

  // Sculpted Bronze Lotus-Wave Rock Plinth (青铜浪石底座)
  const rockBase = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.46, 0.14, 14), c.darkPatina);
  rockBase.position.y = 1.08; g.add(rockBase);
  const rockRim = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.036, 8, 16).rotateX(Math.PI / 2), c.gildedBronze);
  rockRim.position.y = 1.14; g.add(rockRim);

  // Articulated Slender Crane Legs with Tibia, Ankle Joint & 4 Tapered Talons
  [-0.14, 0.14].forEach((lx, li) => {
    const zOff = li === 0 ? 0.04 : -0.04;
    // Feathered upper thigh cuff
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.042, 0.22, 8), c.antiqueBronze);
    thigh.position.set(lx, 1.94, zOff - 0.02); thigh.rotation.x = 0.12; g.add(thigh);
    // Upper leg (tibiotarsus)
    const upperLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.42, 8), c.darkPatina);
    upperLeg.position.set(lx, 1.66, zOff - 0.03); upperLeg.rotation.x = -0.08; g.add(upperLeg);
    // Ankle / intertarsal joint
    const ankle = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), c.gildedBronze);
    ankle.position.set(lx, 1.46, zOff - 0.05); g.add(ankle);
    // Lower leg (tarsometatarsus)
    const lowerLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.030, 0.36, 8), c.darkPatina);
    lowerLeg.position.set(lx, 1.30, zOff - 0.01); lowerLeg.rotation.x = 0.12; g.add(lowerLeg);
    // 3 splayed front toes + 1 rear hallux claw
    [-0.36, 0, 0.36].forEach((ang) => {
      const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.020, 0.20, 6).rotateX(Math.PI / 2), c.darkPatina);
      toe.position.set(lx + Math.sin(ang) * 0.08, 1.15, zOff + 0.09);
      toe.rotation.y = ang; g.add(toe);
    });
    const rearToe = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.018, 0.11, 6).rotateX(Math.PI / 2), c.darkPatina);
    rearToe.position.set(lx, 1.16, zOff - 0.07); g.add(rearToe);
  });

  // Anatomical Crane Torso (LatheGeometry) & Sculpted Breast Plumage
  const body = new THREE.Mesh(c.craneBodyGeo, c.gildedBronze);
  body.position.set(0, 2.16, -0.04);
  body.rotation.x = -0.14;
  body.castShadow = true;
  g.add(body);

  // Layered Overlapping Sculpted Folded Wings (双翼层叠覆羽与飞羽)
  [-1, 1].forEach((s) => {
    const wingGrp = new THREE.Group();
    wingGrp.position.set(s * 0.24, 2.20, -0.06);
    wingGrp.rotation.set(-0.14, s * 0.16, s * 0.08);
    // Upper shoulder covert
    const covert = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), c.antiqueBronze);
    covert.scale.set(0.32, 0.72, 1.38);
    covert.castShadow = true;
    wingGrp.add(covert);
    // 5 tiered overlapping gilded feather blades fanning back
    for (let f = 0; f < 5; f++) {
      const blade = new THREE.Mesh(c.featherGeo, f % 2 === 0 ? c.brightGold : c.gildedBronze);
      blade.position.set(s * (0.04 + f * 0.008), 0.06 - f * 0.045, -0.18 - f * 0.075);
      blade.rotation.set(-0.18 - f * 0.04, s * 0.06, 0);
      blade.scale.set(0.85, 0.92 - f * 0.06, 0.95 + f * 0.06);
      wingGrp.add(blade);
    }
    g.add(wingGrp);
  });

  // Fanning Upturned Dark-Bronze & Gilded Tail Plumes (七羽翘尾)
  for (let t = -3; t <= 3; t++) {
    const plume = new THREE.Mesh(c.featherGeo, Math.abs(t) % 2 === 0 ? c.darkPatina : c.antiqueBronze);
    plume.position.set(t * 0.055, 2.08 - Math.abs(t) * 0.025, -0.58 - (3 - Math.abs(t)) * 0.035);
    plume.rotation.set(0.28 + Math.abs(t) * 0.04, t * 0.12, 0);
    plume.scale.set(0.75, 0.85, 1.15 - Math.abs(t) * 0.08);
    plume.castShadow = true;
    g.add(plume);
  }

  // Graceful S-Curved Crane Neck, Breast Collar, Sculpted Head, Crimson Crown & Two-Part Beak
  const neckCollar = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), c.antiqueBronze);
  neckCollar.scale.set(0.95, 1.25, 1.1);
  neckCollar.position.set(0, 2.26, 0.36); g.add(neckCollar);

  const neck = new THREE.Mesh(c.craneNeckGeo, c.gildedBronze);
  neck.castShadow = true; g.add(neck);

  const headGrp = new THREE.Group();
  headGrp.position.set(0, 3.32, 0.50);
  g.add(headGrp);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10), c.gildedBronze);
  head.scale.set(0.84, 0.88, 1.22); headGrp.add(head);

  // Cinnabar-red imperial crown crest (丹顶)
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.066, 10, 8), c.crownRed);
  crown.scale.set(0.82, 0.56, 1.28); crown.position.set(0, 0.092, -0.02); headGrp.add(crown);

  // Glossy dark crane eyes & gilded cheek ring
  [-0.086, 0.086].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), c.eyeMat);
    eye.position.set(ex, 0.022, 0.052); headGrp.add(eye);
  });

  // Two-part sculpted slightly-parted long bronze crane beak
  const upperBeak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.46, 8).rotateX(Math.PI / 2), c.darkPatina);
  upperBeak.scale.set(0.85, 0.65, 1.0);
  upperBeak.position.set(0, 0.012, 0.31); upperBeak.rotation.x = -0.04; headGrp.add(upperBeak);
  const lowerBeak = new THREE.Mesh(new THREE.ConeGeometry(0.030, 0.42, 8).rotateX(Math.PI / 2), c.antiqueBronze);
  lowerBeak.scale.set(0.80, 0.55, 1.0);
  lowerBeak.position.set(0, -0.028, 0.29); lowerBeak.rotation.x = 0.09; headGrp.add(lowerBeak);

  return g;
}

// V25.1 Museum-Grade Forbidden City Taihe Hall Equatorial Marble Sundial (十二时辰九十六刻汉白玉日晷与盘龙云柱高模)
function createTaiheSundialFaceTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const g2 = c.getContext('2d');
  const cx = 512, cy = 512;

  // Warm carved Fangshan white-marble radial gradient
  const grad = g2.createRadialGradient(cx, cy, 30, cx, cy, 505);
  grad.addColorStop(0, '#f7f1e3');
  grad.addColorStop(0.7, '#efe5d1');
  grad.addColorStop(1, '#dfd2b8');
  g2.fillStyle = grad;
  g2.fillRect(0, 0, 1024, 1024);

  // Subtle carved marble veins
  g2.strokeStyle = 'rgba(175, 160, 138, 0.22)';
  g2.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    g2.beginPath();
    g2.moveTo(40 + i * 54, 0);
    g2.quadraticCurveTo(512 + Math.sin(i) * 180, 512, 980 - i * 48, 1024);
    g2.stroke();
  }

  // Concentric engraved gilded-and-ink astronomical rings
  const ringDefs = [
    [486, '#a67b2e', 8],
    [468, '#3b2d22', 3],
    [422, '#a67b2e', 5],
    [340, '#3b2d22', 3.5],
    [252, '#a67b2e', 4.5],
    [146, '#6e4e24', 3]
  ];
  ringDefs.forEach(([r, col, lw]) => {
    g2.strokeStyle = col;
    g2.lineWidth = lw;
    g2.beginPath();
    g2.arc(cx, cy, r, 0, Math.PI * 2);
    g2.stroke();
  });

  // 96 quarter-hour ticks (九十六刻) in outer band & 24 Chu/Zheng radial dividers
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 8 === 0;
    const isHalf = i % 4 === 0;
    const r0 = isHour ? 252 : (isHalf ? 340 : 422);
    const r1 = 468;
    g2.strokeStyle = isHour ? '#7a2216' : (isHalf ? '#3a2b20' : '#8b6e42');
    g2.lineWidth = isHour ? 4.5 : (isHalf ? 2.5 : 1.5);
    g2.beginPath();
    g2.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    g2.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    g2.stroke();
  }

  // 12 Imperial Shichen (十二时辰: 子丑寅卯辰巳午未申酉戌亥) in middle ring
  const shichen = ['午', '未', '申', '酉', '戌', '亥', '子', '丑', '寅', '卯', '辰', '巳'];
  g2.textAlign = 'center';
  g2.textBaseline = 'middle';
  shichen.forEach((ch, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    g2.save();
    g2.translate(cx + Math.cos(a) * 380, cy + Math.sin(a) * 380);
    g2.rotate(a + Math.PI / 2);
    g2.fillStyle = '#7e1e14';
    g2.font = 'bold 46px "Noto Serif SC", "Songti SC", serif';
    g2.fillText(ch, 0, 0);
    g2.restore();

    // 初 / 正 labels flanking each Shichen
    const aChu = a - Math.PI / 24;
    const aZheng = a + Math.PI / 24;
    [[aChu, '初'], [aZheng, '正']].forEach(([sa, lbl]) => {
      g2.save();
      g2.translate(cx + Math.cos(sa) * 296, cy + Math.sin(sa) * 296);
      g2.rotate(sa + Math.PI / 2);
      g2.fillStyle = '#3a2a1e';
      g2.font = 'bold 26px "Noto Serif SC", "Songti SC", serif';
      g2.fillText(lbl, 0, 0);
      g2.restore();
    });
  });

  // Inner Bagua / 8-Trigram auspicious compass ring (八卦方位)
  const bagua = ['离', '坤', '兑', '乾', '坎', '艮', '震', '巽'];
  bagua.forEach((bg, i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    g2.save();
    g2.translate(cx + Math.cos(a) * 198, cy + Math.sin(a) * 198);
    g2.rotate(a + Math.PI / 2);
    g2.fillStyle = '#8b6424';
    g2.font = 'bold 34px "Noto Serif SC", "Songti SC", serif';
    g2.fillText(bg, 0, 0);
    g2.restore();
  });

  // Central gilded-bronze lotus rosette boss around gnomon socket
  g2.fillStyle = '#cfa042';
  g2.beginPath();
  g2.arc(cx, cy, 68, 0, Math.PI * 2);
  g2.fill();
  g2.strokeStyle = '#6f4e18';
  g2.lineWidth = 5;
  g2.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createImperialSundial(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x861d15, roughness: 0.44, metalness: 0.08 });
  const darkBronzeMat = new THREE.MeshStandardMaterial({ color: 0x3b3124, roughness: 0.34, metalness: 0.78 });
  const dialFaceMat = new THREE.MeshStandardMaterial({ map: createTaiheSundialFaceTexture(), roughness: 0.52, metalness: 0.08 });

  // 1. Three-Tier Carved White-Marble Xumizuo Pedestal with Recessed Crimson-Gold Reliefs (汉白玉三层须弥座)
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.32, 1.90), MAT.marble);
  b1.position.y = 0.16; b1.castShadow = true; b1.receiveShadow = true; g.add(b1);
  const b1Rim = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.045, 1.95), MAT.goldTrim);
  b1Rim.position.y = 0.335; g.add(b1Rim);

  const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.64, 1.46), MAT.marble);
  b2.position.y = 0.66; b2.castShadow = true; g.add(b2);

  // Recessed imperial crimson-and-gold cloud panels on all 4 Sumeru waist faces
  for (let side = 0; side < 4; side++) {
    const a = (side / 4) * Math.PI * 2;
    const pg = new THREE.Group();
    pg.position.set(Math.sin(a) * 0.74, 0.66, Math.cos(a) * 0.74);
    pg.rotation.y = a;
    pg.add(new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.42, 0.024), MAT.goldTrim));
    pg.add(new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.34, 0.032), crimsonMat));
    [-0.30, 0, 0.30].forEach((ox) => {
      const ruyi = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.015, 6, 12), MAT.goldTrim);
      ruyi.position.set(ox, 0, 0.022); pg.add(ruyi);
    });
    g.add(pg);
  }

  const b3 = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.24, 1.80), MAT.marble);
  b3.position.y = 1.10; b3.castShadow = true; g.add(b3);
  const b3Gold = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.042, 1.84), MAT.goldTrim);
  b3Gold.position.y = 1.23; g.add(b3Gold);
  const snowCap = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.045, 1.76), MAT.snowGround);
  snowCap.position.y = 1.26; g.add(snowCap);

  // 4 carved corner lotus-bud Wangzhu finials on pedestal deck
  [[-0.80, -0.80], [0.80, -0.80], [-0.80, 0.80], [0.80, 0.80]].forEach(([cx, cz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.14, 8), MAT.marble);
    post.position.set(cx, 1.32, cz); g.add(post);
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), MAT.goldTrim);
    bud.scale.set(1.0, 1.25, 1.0);
    bud.position.set(cx, 1.43, cz); g.add(bud);
  });

  // 2. LatheGeometry Carved Marble Pillar with Coiled Gilded Dragon & Lotus Collars (盘龙云纹汉白玉晷柱)
  const colPts = [
    new THREE.Vector2(0.00, 0.00),
    new THREE.Vector2(0.46, 0.00),
    new THREE.Vector2(0.42, 0.12),
    new THREE.Vector2(0.30, 0.24),
    new THREE.Vector2(0.25, 0.56),
    new THREE.Vector2(0.34, 0.72),
    new THREE.Vector2(0.38, 0.82),
    new THREE.Vector2(0.28, 0.86)
  ];
  const stand = new THREE.Mesh(new THREE.LatheGeometry(colPts, 20), MAT.marble);
  stand.position.y = 1.26; stand.castShadow = true; g.add(stand);

  // Lower & upper gilded lotus-collar bands around pillar
  [[1.38, 0.42], [2.04, 0.36]].forEach(([ry, rr]) => {
    const colRing = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.028, 8, 20).rotateX(Math.PI / 2), MAT.goldTrim);
    colRing.position.y = ry; g.add(colRing);
  });

  // Spiraling coiled gilded-bronze imperial dragon climbing the marble pillar (盘柱升龙)
  const dPts = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    const ang = u * Math.PI * 2.25;
    const rr = 0.34 - u * 0.06 + Math.sin(u * Math.PI) * 0.03;
    dPts.push(new THREE.Vector3(Math.cos(ang) * rr, 1.38 + u * 0.66, Math.sin(ang) * rr));
  }
  const dCurve = new THREE.CatmullRomCurve3(dPts);
  const dMesh = new THREE.Mesh(new THREE.TubeGeometry(dCurve, 28, 0.038, 8, false), MAT.goldTrim);
  dMesh.castShadow = true; g.add(dMesh);
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), MAT.goldTrim);
  dHead.scale.set(1.2, 0.9, 1.0);
  dHead.position.copy(dPts[dPts.length - 1]); g.add(dHead);

  // 3. Tilted Equatorial Marble Sundial Plate with Engraved 12-Shichen / 96-Ke Texture & Gnomon Needle (赤道晷盘与铜针)
  const dialGrp = new THREE.Group();
  dialGrp.position.set(0, 2.54, 0);
  dialGrp.rotation.x = 0.72;

  const discSide = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.16, 40, 1, true), MAT.marble);
  discSide.castShadow = true; dialGrp.add(discSide);

  // Top & bottom engraved marble sundial faces (赤道日晷夏半年上面 / 冬半年下面双面刻度)
  const topFace = new THREE.Mesh(new THREE.CircleGeometry(0.975, 48).rotateX(-Math.PI / 2), dialFaceMat);
  topFace.position.y = 0.082; dialGrp.add(topFace);
  const botFace = new THREE.Mesh(new THREE.CircleGeometry(0.975, 48).rotateX(Math.PI / 2), dialFaceMat);
  botFace.position.y = -0.082; dialGrp.add(botFace);

  // Stepped gilded-bronze outer bezel rings & 12 perimeter ruyi bosses
  [0.065, -0.065].forEach((ry) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.985, 0.032, 8, 40).rotateX(Math.PI / 2), MAT.goldTrim);
    rim.position.y = ry; dialGrp.add(rim);
  });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), MAT.goldTrim);
    boss.position.set(Math.cos(a) * 1.01, 0, Math.sin(a) * 1.01); dialGrp.add(boss);
  }

  // Twin crossed bronze-and-gold meridian cradle arcs
  const meridianArc = new THREE.Mesh(new THREE.TorusGeometry(1.07, 0.030, 8, 28, Math.PI), darkBronzeMat);
  meridianArc.rotation.y = Math.PI / 2; dialGrp.add(meridianArc);
  const meridianRim = new THREE.Mesh(new THREE.TorusGeometry(1.095, 0.012, 6, 28, Math.PI), MAT.goldTrim);
  meridianRim.rotation.y = Math.PI / 2; dialGrp.add(meridianRim);

  // Gilded bronze gnomon needle with lotus collar flange & faceted tip pearls (日晷铜针)
  const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.07, 14), darkBronzeMat);
  socket.position.y = 0.10; dialGrp.add(socket);
  const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.028, 1.62, 10), MAT.goldTrim);
  needle.castShadow = true; dialGrp.add(needle);
  [-0.81, 0.81].forEach((ny) => {
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 1), MAT.goldTrim);
    tip.position.y = ny; dialGrp.add(tip);
  });

  g.add(dialGrp);
  return g;
}

// V25.1 High-Poly Imperial Bronze Grain-Measure Stone Pavilion (太和殿西侧汉白玉石亭嘉量高模)
function createImperialJialiang(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const darkBronzeMat = new THREE.MeshStandardMaterial({ color: 0x3b3124, roughness: 0.34, metalness: 0.78 });

  // 3-tier Carved White Marble Xumizuo Pedestal
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.36, 2.05), MAT.marble);
  b1.position.y = 0.18; b1.castShadow = true; g.add(b1);
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.64, 1.62), MAT.marble);
  b2.position.y = 0.68; b2.castShadow = true; g.add(b2);
  const b3 = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.24, 1.94), MAT.marble);
  b3.position.y = 1.12; g.add(b3);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.07, 1.98), MAT.snowGround);
  rim.position.y = 1.27; g.add(rim);

  // Four Carved White Marble Corner Columns with Gilded Collars & Lintels
  [[-0.68, -0.68], [0.68, -0.68], [-0.68, 0.68], [0.68, 0.68]].forEach(([px, pz]) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.24), MAT.marble);
    plinth.position.set(px, 1.36, pz); g.add(plinth);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.48, 12), MAT.marble);
    col.position.set(px, 2.12, pz); col.castShadow = true; g.add(col);
    [1.46, 2.74].forEach((cy) => {
      const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.015, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
      cRing.position.set(px, cy, pz); g.add(cRing);
    });
  });
  [[-0.68, 0, Math.PI / 2], [0.68, 0, Math.PI / 2], [0, -0.68, 0], [0, 0.68, 0]].forEach(([lx, lz, ry]) => {
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.16, 0.14), MAT.marble);
    lintel.position.set(lx, 2.82, lz); lintel.rotation.y = ry; g.add(lintel);
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.045, 0.15), MAT.goldTrim);
    goldBand.position.set(lx, 2.82, lz); goldBand.rotation.y = ry; g.add(goldBand);
  });

  // Sculpted Gilded Bronze Imperial Grain-Measure Vessel (嘉量：斛、斗、升、合、龠)
  const vesselPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.14, 16), MAT.marble);
  vesselPlinth.position.y = 1.38; g.add(vesselPlinth);
  const vesselPts = [
    new THREE.Vector2(0.00, 0.00),
    new THREE.Vector2(0.36, 0.00),
    new THREE.Vector2(0.38, 0.08),
    new THREE.Vector2(0.37, 0.66),
    new THREE.Vector2(0.42, 0.72),
    new THREE.Vector2(0.38, 0.74)
  ];
  const vessel = new THREE.Mesh(new THREE.LatheGeometry(vesselPts, 24), MAT.goldTrim);
  vessel.position.y = 1.45; vessel.castShadow = true; g.add(vessel);
  [1.56, 1.84, 2.14].forEach((ry) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.026, 8, 24).rotateX(Math.PI / 2), darkBronzeMat);
    ring.position.y = ry; g.add(ring);
  });
  // Left ear (Sheng 升) & Right double ear (Ge/Yue 合龠)
  const leftEar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 12), MAT.goldTrim);
  leftEar.position.set(-0.48, 1.84, 0); g.add(leftEar);
  const rightTop = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 12), MAT.goldTrim);
  rightTop.position.set(0.46, 1.94, 0); g.add(rightTop);
  const rightBot = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.20, 12), darkBronzeMat);
  rightBot.position.set(0.46, 1.70, 0); g.add(rightBot);

  // Concave Swept Square Pyramidal Glazed Golden Roof (攒尖凹曲面琉璃金顶) with Gilded Hip Ribs, Wind-Bells & Snow
  const roofPts = [
    new THREE.Vector2(1.48, 0.0),
    new THREE.Vector2(1.12, 0.22),
    new THREE.Vector2(0.72, 0.52),
    new THREE.Vector2(0.32, 0.84),
    new THREE.Vector2(0.02, 1.12)
  ];
  const roofGeo = new THREE.LatheGeometry(roofPts, 4);
  roofGeo.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofGeo, MAT.goldTile);
  roof.position.y = 2.86; roof.castShadow = true; g.add(roof);

  // 4 curved gilded hip-ridge ribs & corner wind-bells
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const ca = Math.cos(a), sa = Math.sin(a);
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 1.48, 2.88, sa * 1.48),
      new THREE.Vector3(ca * 0.82, 3.34, sa * 0.82),
      new THREE.Vector3(ca * 0.14, 3.94, sa * 0.14)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 10, 0.032, 6, false), MAT.goldTrim));
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 6), MAT.goldTrim);
    bell.position.set(ca * 1.44, 2.74, sa * 1.44); g.add(bell);
  }

  const snowPts = [
    new THREE.Vector2(1.36, 0.08),
    new THREE.Vector2(0.96, 0.34),
    new THREE.Vector2(0.52, 0.66),
    new THREE.Vector2(0.12, 1.02)
  ];
  const snowGeo = new THREE.LatheGeometry(snowPts, 4);
  snowGeo.rotateY(Math.PI / 4);
  const roofSnow = new THREE.Mesh(snowGeo, MAT.snowTile);
  roofSnow.position.y = 2.92; g.add(roofSnow);
  const finialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.16, 10), MAT.goldTrim);
  finialBase.position.y = 4.02; g.add(finialBase);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), MAT.goldTrim);
  finial.position.y = 4.22; g.add(finial);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 8), MAT.goldTrim);
  spire.position.y = 4.44; g.add(spire);
  return g;
}

// V21.1 Museum-Grade Sculpted Ming Imperial Gilded Bronze Guardian Lion (太和殿威严鎏金青铜瑞狮高模)
function createGildedBronzeLion(ctx, isMale = true) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Authentic antique patinated gilded bronze (深古铜鎏金质感，彻底告别卡通塑料黄)
  const lionBronze = new THREE.MeshPhysicalMaterial({
    color: 0x8f7344,
    roughness: 0.36,
    metalness: 0.80,
    clearcoat: 0.24,
    clearcoatRoughness: 0.38,
    envMapIntensity: 1.15
  });
  const lionDarkBronze = new THREE.MeshPhysicalMaterial({
    color: 0x3b4840,
    roughness: 0.46,
    metalness: 0.74,
    envMapIntensity: 0.95
  });
  const lionGoldAccent = new THREE.MeshPhysicalMaterial({
    color: 0xc9a252,
    roughness: 0.30,
    metalness: 0.86,
    clearcoat: 0.30,
    envMapIntensity: 1.25
  });
  const fangMat = new THREE.MeshStandardMaterial({ color: 0xdccaa4, roughness: 0.42, metalness: 0.25 });

  // Multi-tier Carved White Marble Xumizuo Pedestal (精雕汉白玉须弥座)
  const baseLow = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.38, 2.92), MAT.marble);
  baseLow.position.y = 0.19; baseLow.castShadow = true; baseLow.receiveShadow = true; g.add(baseLow);
  const lotusLow = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.22, 2.60), MAT.marble);
  lotusLow.position.y = 0.49; lotusLow.castShadow = true; lotusLow.receiveShadow = true; g.add(lotusLow);
  const waist = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.70, 2.22), MAT.marble);
  waist.position.y = 0.95; waist.castShadow = true; waist.receiveShadow = true; g.add(waist);
  // Corner carved pilasters & recessed relief panels
  [[-0.88, -1.10], [0.88, -1.10], [-0.88, 1.10], [0.88, 1.10]].forEach(([px, pz]) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.70, 0.18), MAT.marble);
    pil.position.set(px, 0.95, pz); g.add(pil);
  });
  const lotusUp = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.16, 2.50), MAT.marble);
  lotusUp.position.y = 1.38; g.add(lotusUp);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.24, 2.74), MAT.marble);
  cap.position.y = 1.56; cap.castShadow = true; cap.receiveShadow = true; g.add(cap);
  const bronzePlinth = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.09, 2.38), lionDarkBronze);
  bronzePlinth.position.y = 1.72; bronzePlinth.castShadow = true; bronzePlinth.receiveShadow = true; g.add(bronzePlinth);

  const Y0 = 1.76;

  // Sculpted Muscular Seated Torso & Arched Spine (流畅肌肉曲线坐姿狮身)
  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, Y0 + 0.34, -0.68),
    new THREE.Vector3(0, Y0 + 0.56, -0.22),
    new THREE.Vector3(0, Y0 + 0.96, 0.16),
    new THREE.Vector3(0, Y0 + 1.36, 0.30)
  ]);
  const spineMesh = new THREE.Mesh(new THREE.TubeGeometry(spineCurve, 18, 0.44, 14, false), lionBronze);
  spineMesh.scale.set(1.06, 0.96, 1.0);
  spineMesh.castShadow = true; spineMesh.receiveShadow = true;
  g.add(spineMesh);

  // Broad sculptural chest & muscular hindquarters
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.60, 18, 14), lionBronze);
  chest.scale.set(1.02, 1.12, 0.92); chest.position.set(0, Y0 + 0.98, 0.26);
  chest.castShadow = true; chest.receiveShadow = true; g.add(chest);
  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.58, 18, 14), lionBronze);
  haunch.scale.set(1.04, 0.84, 1.16); haunch.position.set(0, Y0 + 0.42, -0.44);
  haunch.castShadow = true; haunch.receiveShadow = true; g.add(haunch);

  // Sculpted Imperial Bronze Collar with Relief Tassels & Hanging Gilded Bell (青铜璎珞项圈与铜铃)
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.058, 10, 24), lionGoldAccent);
  collar.rotation.x = Math.PI / 2 + 0.36; collar.position.set(0, Y0 + 1.24, 0.34); g.add(collar);
  for (let ti = -3; ti <= 3; ti++) {
    const a = ti * 0.34;
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.16, 6), lionDarkBronze);
    tassel.rotation.x = Math.PI;
    tassel.position.set(Math.sin(a) * 0.48, Y0 + 1.08 - Math.abs(ti) * 0.015, 0.34 + Math.cos(a) * 0.46);
    g.add(tassel);
  }
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), lionGoldAccent);
  bell.position.set(0, Y0 + 0.94, 0.82); bell.castShadow = true; g.add(bell);

  // Articulated Muscular Forelegs, Seated Hind Legs & 4-Clawed Bronze Paws (矫健筋骨四肢与五爪狮掌)
  [-1, 1].forEach((s) => {
    const lx = s * 0.40;
    // Muscular shoulder bulge
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), lionBronze);
    sh.scale.set(0.85, 1.15, 1.05); sh.position.set(lx * 1.08, Y0 + 0.98, 0.40); g.add(sh);
    // Tapered upper foreleg & sinewy forearm
    const upperF = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.56, 12), lionBronze);
    upperF.position.set(lx, Y0 + 0.72, 0.54); upperF.rotation.x = 0.16; upperF.castShadow = true; g.add(upperF);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 8), lionBronze);
    elbow.position.set(lx, Y0 + 0.48, 0.50); g.add(elbow);
    const lowerF = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.145, 0.48, 12), lionBronze);
    lowerF.position.set(lx, Y0 + 0.28, 0.62); lowerF.rotation.x = -0.10; lowerF.castShadow = true; g.add(lowerF);
    // Splayed clawed paw (4 articulated toes + claws)
    const pawBase = new THREE.Mesh(new THREE.SphereGeometry(0.175, 12, 8), lionBronze);
    pawBase.scale.set(1.06, 0.58, 1.24); pawBase.position.set(lx, Y0 + 0.08, 0.74); g.add(pawBase);
    [-0.10, -0.035, 0.035, 0.10].forEach((tx) => {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), lionBronze);
      toe.scale.set(0.85, 0.75, 1.45); toe.position.set(lx + tx, Y0 + 0.05, 0.88); g.add(toe);
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.07, 6), lionDarkBronze);
      claw.rotation.x = Math.PI * 0.62; claw.position.set(lx + tx, Y0 + 0.035, 0.95); g.add(claw);
    });

    // Crouched muscular hind thigh & folded paw
    const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), lionBronze);
    thigh.scale.set(0.72, 0.92, 1.32); thigh.position.set(s * 0.52, Y0 + 0.34, -0.36); thigh.castShadow = true; g.add(thigh);
    const hPaw = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), lionBronze);
    hPaw.scale.set(0.95, 0.58, 1.35); hPaw.position.set(s * 0.48, Y0 + 0.08, 0.06); g.add(hPaw);
  });

  // Fierce Sculpted Ming Imperial Lion Head with Double-Tier Snail-Curl Mane (双层螺髻狮鬃与威严狮首)
  const headGrp = new THREE.Group();
  headGrp.position.set(0, Y0 + 1.54, 0.42);
  headGrp.rotation.y = isMale ? -0.14 : 0.14;

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), lionBronze);
  skull.scale.set(1.04, 0.96, 1.08); skull.castShadow = true; headGrp.add(skull);

  // Double-tier concentric sculpted snail-curl mane (24螺髻鬃毛，层叠环绕狮首与颈背)
  for (let mi = 0; mi < 14; mi++) {
    const ang = (mi / 14) * Math.PI * 2;
    const curl = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), lionBronze);
    curl.scale.set(0.95, 0.95, 1.15);
    curl.position.set(Math.cos(ang) * 0.42, Math.sin(ang) * 0.39, -0.06 - Math.abs(Math.sin(ang)) * 0.06);
    curl.castShadow = true;
    headGrp.add(curl);
  }
  for (let mi = 0; mi < 10; mi++) {
    const ang = (mi / 10) * Math.PI * 2 + 0.25;
    const curl2 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lionDarkBronze);
    curl2.position.set(Math.cos(ang) * 0.52, Math.sin(ang) * 0.48 - 0.05, -0.26);
    headGrp.add(curl2);
  }

  // Organic sculpted broad muzzle & twin whisker cheek pads (立体狮吻与颊丘，彻底告别方块嘴)
  const bridge = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), lionBronze);
  bridge.scale.set(1.15, 0.78, 1.35); bridge.position.set(0, -0.02, 0.34); headGrp.add(bridge);
  [-0.14, 0.14].forEach((mx) => {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), lionBronze);
    pad.scale.set(1.12, 0.88, 1.15); pad.position.set(mx, -0.10, 0.40); headGrp.add(pad);
  });
  // Sculpted broad bronze nose with nostrils
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), lionDarkBronze);
  nose.scale.set(1.38, 0.78, 0.85); nose.position.set(0, 0.02, 0.56); headGrp.add(nose);

  // Open roaring lower jaw + inner cavity + 4 curved fangs (张口露齿与四枚獠牙)
  const mouthCav = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lionDarkBronze);
  mouthCav.scale.set(1.15, 0.65, 1.0); mouthCav.position.set(0, -0.20, 0.34); headGrp.add(mouthCav);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), lionBronze);
  jaw.scale.set(1.08, 0.52, 1.28); jaw.position.set(0, -0.29, 0.34); jaw.rotation.x = 0.24; headGrp.add(jaw);
  [-0.10, 0.10].forEach((fx) => {
    const uFang = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.10, 6), fangMat);
    uFang.rotation.x = Math.PI; uFang.position.set(fx, -0.17, 0.46); headGrp.add(uFang);
    const lFang = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.085, 6), fangMat);
    lFang.position.set(fx * 0.88, -0.25, 0.44); headGrp.add(lFang);
  });

  // Furrowed imperial brow ridges, deep-set sculpted eyes & folded ears (威眉怒目与双耳)
  [-1, 1].forEach((s) => {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.14, 6, 8), lionGoldAccent);
    brow.rotation.z = Math.PI / 2 + s * 0.28;
    brow.position.set(s * 0.17, 0.20, 0.38); headGrp.add(brow);
    const eyeSocket = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), lionDarkBronze);
    eyeSocket.position.set(s * 0.17, 0.11, 0.40); headGrp.add(eyeSocket);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), lionGoldAccent);
    pupil.position.set(s * 0.17, 0.11, 0.44); headGrp.add(pupil);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), lionBronze);
    ear.scale.set(0.75, 1.12, 0.65); ear.position.set(s * 0.34, 0.34, 0.04); headGrp.add(ear);
  });
  g.add(headGrp);

  // Sweeping S-Curved Cloud-Flame Tail clinging along the back (贴背卷云尾)
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, Y0 + 0.26, -0.94),
    new THREE.Vector3(0.24, Y0 + 0.62, -1.12),
    new THREE.Vector3(-0.06, Y0 + 1.04, -0.92),
    new THREE.Vector3(0.10, Y0 + 1.38, -0.58)
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.075, 8, false), lionBronze);
  tail.castShadow = true; g.add(tail);
  const tailTuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 1), lionGoldAccent);
  tailTuft.scale.set(0.95, 1.25, 0.95); tailTuft.position.set(0.10, Y0 + 1.42, -0.54); g.add(tailTuft);

  // Carved Openwork Brocade Sphere (东雄狮戏镂空绣球) or Sculpted Lion Cub (西雌狮戏幼狮)
  if (isMale) {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), lionDarkBronze);
    ball.position.set(-0.40, Y0 + 0.26, 0.78); ball.castShadow = true; g.add(ball);
    [0, Math.PI / 3, (Math.PI * 2) / 3].forEach((ry) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.022, 6, 18), lionGoldAccent);
      band.position.copy(ball.position); band.rotation.y = ry; g.add(band);
    });
  } else {
    const cubBody = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), lionDarkBronze);
    cubBody.scale.set(1.22, 0.80, 1.10); cubBody.position.set(0.40, Y0 + 0.22, 0.78); cubBody.castShadow = true; g.add(cubBody);
    const cubHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), lionGoldAccent);
    cubHead.position.set(0.55, Y0 + 0.32, 0.92); g.add(cubHead);
  }
  return g;
}

// V13.4 High-Poly Imperial Gilded Bronze Taiping Water Vat on 2-Tier Marble Sumeru Plinth (紫禁城须弥座鎏金铜海太平缸高模)
function createImperialWaterVat(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const plinth1 = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.46, 0.26, 8), MAT.marble);
  plinth1.position.y = 0.13; plinth1.castShadow = true; plinth1.receiveShadow = true; g.add(plinth1);
  const plinth2 = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.18, 0.28, 8), MAT.marble);
  plinth2.position.y = 0.40; g.add(plinth2);
  const pts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.76, 0.04), new THREE.Vector2(1.12, 0.48),
    new THREE.Vector2(1.20, 0.92), new THREE.Vector2(1.02, 1.28), new THREE.Vector2(1.14, 1.38), new THREE.Vector2(0.92, 1.38)
  ];
  const vat = new THREE.Mesh(new THREE.LatheGeometry(pts, 22), MAT.goldTrim);
  vat.position.y = 0.52; vat.castShadow = true; g.add(vat);
  // V14.4 Gilded Sumeru plinth collars, belly bronze stud ring & 4 bronze support brackets
  const p1Gold = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.036, 6, 8), MAT.goldTrim);
  p1Gold.rotation.x = Math.PI / 2; p1Gold.position.y = 0.26; g.add(p1Gold);
  const p2Gold = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.034, 6, 8), MAT.goldTrim);
  p2Gold.rotation.x = Math.PI / 2; p2Gold.position.y = 0.53; g.add(p2Gold);
  const bellyBand = new THREE.Mesh(new THREE.TorusGeometry(1.20, 0.038, 6, 22), MAT.bronze);
  bellyBand.rotation.x = Math.PI / 2; bellyBand.position.y = 1.38; g.add(bellyBand);
  for (let si = 0; si < 12; si++) {
    const sa = (si / 12) * Math.PI * 2;
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.052, 6, 6), MAT.goldTrim);
    stud.position.set(Math.cos(sa) * 1.19, 1.56, Math.sin(sa) * 1.19); g.add(stud);
  }
  const rimBand = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.055, 8, 22).rotateX(Math.PI / 2), MAT.bronze);
  rimBand.position.y = 1.88; g.add(rimBand);
  // V17.6 Gilded rolled lip collar, 4 bronze dragon-claw support brackets & beast-mask bosses
  const goldLip = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.036, 6, 22).rotateX(Math.PI / 2), MAT.goldTrim);
  goldLip.position.y = 1.94; g.add(goldLip);
  for (let b = 0; b < 4; b++) {
    const ba = (b / 4) * Math.PI * 2 + Math.PI / 4;
    const brk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.34), MAT.bronze);
    brk.position.set(Math.cos(ba) * 0.96, 0.72, Math.sin(ba) * 0.96);
    brk.rotation.y = -ba + Math.PI / 2; brk.rotation.x = 0.28; g.add(brk);
  }
  // Twin sculpted bronze beast-mask bosses & ring handles (兽面铺首衔环)
  [-1.14, 1.14].forEach((hx) => {
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), MAT.bronze);
    mask.scale.set(0.55, 1.1, 1.0); mask.position.set(hx, 1.42, 0); g.add(mask);
    [-0.08, 0.08].forEach((ez) => {
      const mEye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), MAT.goldTrim);
      mEye.position.set(hx * 1.05, 1.47, ez); g.add(mEye);
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.046, 8, 14), MAT.goldTrim);
    ring.position.set(hx * 1.04, 1.24, 0); ring.rotation.y = Math.PI / 2; g.add(ring);
  });
  const ice = new THREE.Mesh(new THREE.CircleGeometry(0.90, 18).rotateX(-Math.PI / 2), MAT.snowGround);
  ice.position.y = 1.82; g.add(ice);
  // V19.2 Gilded octagonal ground-base ring, upper shoulder relief band & 4 gilded foot pads on Imperial Water Vat
  const vatGroundGold = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.036, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  vatGroundGold.position.y = 0.05; g.add(vatGroundGold);
  const shoulderGold = new THREE.Mesh(new THREE.TorusGeometry(1.13, 0.032, 6, 22).rotateX(Math.PI / 2), MAT.goldTrim);
  shoulderGold.position.y = 1.72; g.add(shoulderGold);
  for (let fp = 0; fp < 4; fp++) {
    const fa = (fp / 4) * Math.PI * 2 + Math.PI / 4;
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), MAT.goldTrim);
    pad.scale.set(1.2, 0.65, 1.2); pad.position.set(Math.cos(fa) * 1.02, 0.56, Math.sin(fa) * 1.02); g.add(pad);
  }
  return g;
}

// V12.7 High-Poly Ming Crimson-Lacquer Palace Courtyard Lantern Pillar with Mullioned Hexagonal Lantern & Swept Snow Pagoda Roof (紫禁城朱漆盘龙飞檐宫灯柱高模)
function createPalaceLanternPillar(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.68, 0.32, 8), MAT.marble);
  base1.position.y = 0.16; base1.castShadow = true; base1.receiveShadow = true; g.add(base1);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.50, 0.24, 8), MAT.marble);
  base2.position.y = 0.44; g.add(base2);
  const baseSnow = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 8), MAT.snowTile);
  baseSnow.position.y = 0.34; g.add(baseSnow);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.155, 3.6, 12), MAT.crimson);
  post.position.y = 2.34; post.castShadow = true; g.add(post);
  [1.4, 2.8, 3.85].forEach((ry) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.028, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    band.position.y = ry; g.add(band);
  });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.18, 0.26, 6), MAT.goldTrim);
  collar.position.y = 4.10; g.add(collar);

  // V16.9 Carved Ruyi cloud-scroll bracket arms & gilded ring collars
  const cloudBar = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.18, 0.12), MAT.goldTrim);
  cloudBar.position.y = 3.88; g.add(cloudBar);
  [4.22, 5.14].forEach((ly, li) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(li === 0 ? 0.36 : 0.43, 0.028, 6, 6).rotateX(Math.PI / 2), MAT.goldTrim);
    ring.position.y = ly; g.add(ring);
  });

  // Glowing hexagonal palace silk lantern framed by 6 crimson-gold corner mullions & crimson tassels
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.94, 6), MAT.lantern);
  lantern.position.y = 4.68; g.add(lantern);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.98, 5), MAT.goldTrim);
    rib.position.set(Math.cos(a) * 0.40, 4.68, Math.sin(a) * 0.40); g.add(rib);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), MAT.goldTrim);
    tip.position.set(Math.sin(a) * 0.82, 5.20, Math.cos(a) * 0.82); g.add(tip);
    const tas = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.24, 5), MAT.crimson);
    tas.position.set(Math.sin(a) * 0.72, 4.96, Math.cos(a) * 0.72); g.add(tas);
  }
  // Sweeping concave LatheGeometry hexagonal gold-tile pagoda canopy dusted with snow
  const capPts = [
    new THREE.Vector2(0.84, 0.0), new THREE.Vector2(0.62, 0.14),
    new THREE.Vector2(0.34, 0.36), new THREE.Vector2(0.05, 0.58)
  ];
  const cap = new THREE.Mesh(new THREE.LatheGeometry(capPts, 6), MAT.goldTile);
  cap.position.y = 5.14; cap.castShadow = true; g.add(cap);
  const capSnow = new THREE.Mesh(new THREE.LatheGeometry(capPts, 6), MAT.snowTile);
  capSnow.scale.set(0.92, 0.72, 0.92); capSnow.position.y = 5.26; g.add(capSnow);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), MAT.goldTrim);
  finial.position.y = 5.78; g.add(finial);
  addGlowHalo(ctx, g, 0, 4.68, 0, 0xffaa44, 4.0, 0.74);
  return g;
}

// V9.9 High-Poly Ming Imperial Honor Guard with Lobed Golden-Melon Mace (大明锦衣卫金瓜仪仗高模)
function createMingImperialGuard(ctx, facingSign = 1) {
  return createRealisticFigure({
    robeHex: facingSign > 0 ? 0xa4241c : 0x8e1e18,
    style: 'imperial_guard',
    scale: 1.05,
    goldMat: ctx.MAT.goldTrim,
    crimsonMat: ctx.MAT.crimson,
    darkWoodMat: ctx.MAT.darkWood
  });
}

// V11.1 High-Poly Snow-Dusted Forbidden City Cross-Gabled Corner Watchtower (紫禁城九梁十八柱重檐十字歇山角楼)
function createForbiddenCornerTower(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  // Tapered crimson masonry corner bastion with white-marble coping & snow-capped battlements (城台与覆雪垛口)
  const bastion = new THREE.Mesh(new THREE.BoxGeometry(14.8, 7.6, 14.8), MAT.palaceWall);
  bastion.position.y = 3.8; bastion.castShadow = true; bastion.receiveShadow = true; g.add(bastion);
  const bBase = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.9, 15.4), MAT.stone);
  bBase.position.y = 0.45; g.add(bBase);
  // V16.9 Gilded bastion cornice frieze, corner marble pilasters, Wangzhu finials & eave corner lanterns
  const bGoldBand = new THREE.Mesh(new THREE.BoxGeometry(15.16, 0.18, 15.16), MAT.goldTrim);
  bGoldBand.position.y = 7.42; g.add(bGoldBand);
  const bRim = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.48, 15.4), MAT.marble);
  bRim.position.y = 7.72; g.add(bRim);
  const bSnow = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.16, 15.5), MAT.snowGround);
  bSnow.position.y = 8.02; g.add(bSnow);
  [[-7.38, -7.38], [7.38, -7.38], [-7.38, 7.38], [7.38, 7.38]].forEach(([qx, qz]) => {
    const quoin = new THREE.Mesh(new THREE.BoxGeometry(0.68, 7.2, 0.68), MAT.marble);
    quoin.position.set(qx, 4.1, qz); g.add(quoin);
    const cPost = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.35, 0.62), MAT.marble);
    cPost.position.set(qx, 8.70, qz); g.add(cPost);
    // V18.2 Gilded corner Wangzhu collar & bastion corner warm sentinel brazier (角楼城台鎏金望柱箍与四角烽火盆)
    const cCol = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.68), MAT.goldTrim);
    cCol.position.set(qx, 9.35, qz); g.add(cCol);
    const cFin = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.44, 6), MAT.goldTrim);
    cFin.position.set(qx, 9.60, qz); g.add(cFin);
    const sx = Math.sign(qx), sz = Math.sign(qz);
    const bPot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.26, 0.52, 10), MAT.bronze);
    bPot.position.set(sx * 6.15, 8.34, sz * 6.15); g.add(bPot);
    const bRing = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.038, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    bRing.position.set(sx * 6.15, 8.58, sz * 6.15); g.add(bRing);
    const bFlame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.68, 8), MAT.lantern);
    bFlame.position.set(sx * 6.15, 8.88, sz * 6.15); g.add(bFlame);
  });

  // Perimeter snow-dusted crenellated parapet battlements
  for (let i = -3; i <= 3; i++) {
    const pos = i * 2.15;
    [[-7.35, pos, 0.42, 1.25], [7.35, pos, 0.42, 1.25], [pos, -7.35, 1.25, 0.42], [pos, 7.35, 1.25, 0.42]].forEach(([bx, bz, bw, bd]) => {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.95, bd), MAT.palaceWall);
      merlon.position.set(bx, 8.52, bz); g.add(merlon);
      const mCap = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.08, 0.14, bd + 0.08), MAT.snowGround);
      mCap.position.set(bx, 9.05, bz); g.add(mCap);
    });
  }

  // Lower tier cross-shaped pavilion (下层十字抱厦殿身 + 双重十字交错歇山顶)
  const lowerHall = createChineseHall(ctx, {
    w: 11.4, d: 11.4, floors: 1, floorH: 3.9,
    wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.goldTile, ridgeMat: MAT.goldTrim,
    doubleEave: false, plinthH: 0.45, plinthMat: MAT.marble, eaveLanterns: true
  });
  lowerHall.position.y = 8.05; g.add(lowerHall);
  // Four projecting Baoxia wings forming the iconic Forbidden City cross-ridge silhouette
  const wingX = createCurvedChineseRoof(ctx, 15.2, 7.2, 2.0, MAT.snowTile, MAT.goldTrim);
  wingX.position.y = 12.65; g.add(wingX);
  const wingZ = createCurvedChineseRoof(ctx, 7.2, 15.2, 2.0, MAT.snowTile, MAT.goldTrim);
  wingZ.position.y = 12.68; g.add(wingZ);

  // Upper tier cross-gabled watchtower pavilion with triple-ridge overlapping snow roofs (上层十字重檐攒尖)
  const upperHall = createChineseHall(ctx, {
    w: 7.6, d: 7.6, floors: 1, floorH: 3.2,
    wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.goldTile, ridgeMat: MAT.goldTrim,
    doubleEave: false, plinthH: 0.28, plinthMat: MAT.marble, eaveLanterns: true
  });
  upperHall.position.y = 13.05; g.add(upperHall);
  const upperX = createCurvedChineseRoof(ctx, 10.6, 5.4, 2.15, MAT.snowTile, MAT.goldTrim);
  upperX.position.y = 16.72; g.add(upperX);
  const upperZ = createCurvedChineseRoof(ctx, 5.4, 10.6, 2.15, MAT.snowTile, MAT.goldTrim);
  upperZ.position.y = 16.76; g.add(upperZ);
  const crownRoof = createCurvedChineseRoof(ctx, 6.2, 6.2, 2.55, MAT.goldTile, MAT.goldTrim);
  crownRoof.position.y = 17.65; g.add(crownRoof);

  // Sculpted Gilded Gourd Spire Finial (角楼鎏金宝顶葫芦刹)
  const spirePts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.45, 0.18),
    new THREE.Vector2(0.32, 0.65), new THREE.Vector2(0.42, 1.05),
    new THREE.Vector2(0.22, 1.55), new THREE.Vector2(0.04, 2.15), new THREE.Vector2(0.01, 2.25)
  ];
  // V16.9 Carved lotus collar & 4 golden stay-chains anchoring the Corner Tower gourd spire
  const fCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 0.28, 12), MAT.goldTrim);
  fCollar.position.y = 19.90; g.add(fCollar);
  const finial = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 14), MAT.goldTrim);
  finial.position.y = 19.95; g.add(finial);
  // V18.2 Gilded mid-spire lotus ring encircling corner tower gourd finial (角楼宝顶鎏金莲环)
  const spireRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 6, 14).rotateX(Math.PI / 2), MAT.goldTrim);
  spireRing.position.y = 20.85; g.add(spireRing);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const stay = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 21.15, 0),
      new THREE.Vector3(sx * 1.45, 19.35, sz * 1.45),
      new THREE.Vector3(sx * 2.85, 17.85, sz * 2.85)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(stay, 6, 0.032, 4, false), MAT.goldTrim));
  });
  return g;
}

// V26.1 Museum-Grade Carved White Marble Coiled-Dragon Huabiao & Sculpted Wangtianhou Beast (太和殿广场汉白玉高浮雕盘龙瑞云华表与望天吼蹲兽精雕)
let _huabiaoWingGeo = null;
function getHuabiaoCloudWingGeo() {
  if (_huabiaoWingGeo) return _huabiaoWingGeo;
  // Authentic Ming Imperial S-curved multi-lobed Ruyi Cloud-Wing silhouette (如意瑞云板)
  const s = new THREE.Shape();
  s.moveTo(-1.46, 0.02);
  s.bezierCurveTo(-1.54, 0.16, -1.36, 0.34, -1.16, 0.28);
  s.bezierCurveTo(-1.04, 0.44, -0.78, 0.48, -0.62, 0.34);
  s.bezierCurveTo(-0.46, 0.50, -0.18, 0.46, 0.0, 0.36);
  s.bezierCurveTo(0.18, 0.46, 0.46, 0.50, 0.62, 0.34);
  s.bezierCurveTo(0.78, 0.48, 1.04, 0.44, 1.16, 0.28);
  s.bezierCurveTo(1.36, 0.34, 1.54, 0.16, 1.46, 0.02);
  // Lower scalloped ruyi cloud edge
  s.bezierCurveTo(1.42, -0.16, 1.18, -0.28, 1.02, -0.18);
  s.bezierCurveTo(0.86, -0.34, 0.58, -0.34, 0.44, -0.20);
  s.bezierCurveTo(0.24, -0.30, -0.24, -0.30, -0.44, -0.20);
  s.bezierCurveTo(-0.58, -0.34, -0.86, -0.34, -1.02, -0.18);
  s.bezierCurveTo(-1.18, -0.28, -1.42, -0.16, -1.46, 0.02);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.026,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geo.translate(0, 0, -0.07);
  geo.computeVertexNormals();
  _huabiaoWingGeo = geo;
  return geo;
}

let _huabiaoPetalGeo = null;
function getHuabiaoLotusPetalGeo() {
  if (_huabiaoPetalGeo) return _huabiaoPetalGeo;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.12, 0.04, 0.15, 0.18, 0.08, 0.30);
  shape.quadraticCurveTo(0.02, 0.36, 0, 0.38);
  shape.quadraticCurveTo(-0.02, 0.36, -0.08, 0.30);
  shape.bezierCurveTo(-0.15, 0.18, -0.12, 0.04, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.010,
    bevelSize: 0.009,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.translate(0, 0, -0.014);
  geo.computeVertexNormals();
  _huabiaoPetalGeo = geo;
  return geo;
}

function createMarbleHuabiao(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const ivoryMarble = new THREE.MeshStandardMaterial({
    color: 0xeee7d9,
    roughness: 0.62,
    metalness: 0.05,
  });
  const carvedMarble = new THREE.MeshStandardMaterial({
    color: 0xf7f2e8,
    roughness: 0.54,
    metalness: 0.06,
  });
  const warmShadowMarble = new THREE.MeshStandardMaterial({
    color: 0xd8cebc,
    roughness: 0.72,
    metalness: 0.05,
  });
  const giltAccent = new THREE.MeshStandardMaterial({
    color: 0xdcb056,
    roughness: 0.32,
    metalness: 0.82,
  });
  const petalGeo = getHuabiaoLotusPetalGeo();

  // 1. Octagonal Carved White Marble Sumeru Pedestal & Huaban Balustrade (八角汉白玉须弥座与雕花栏板)
  const plinth1 = new THREE.Mesh(new THREE.CylinderGeometry(1.46, 1.60, 0.36, 8), ivoryMarble);
  plinth1.position.y = 0.18; plinth1.castShadow = true; plinth1.receiveShadow = true; g.add(plinth1);
  const plinthWaist = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.20, 0.38, 8), warmShadowMarble);
  plinthWaist.position.y = 0.55; g.add(plinthWaist);
  const waistGold = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.22, 0.10, 8), giltAccent);
  waistGold.position.y = 0.55; g.add(waistGold);
  const plinthTop = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.26, 0.24, 8), carvedMarble);
  plinthTop.position.y = 0.86; g.add(plinthTop);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.16), carvedMarble);
    post.position.set(Math.cos(a) * 1.18, 1.28, Math.sin(a) * 1.18); g.add(post);
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), carvedMarble);
    bud.scale.set(1, 1.22, 1);
    bud.position.set(Math.cos(a) * 1.18, 1.66, Math.sin(a) * 1.18); g.add(bud);
    const midA = a + Math.PI / 8;
    // Carved marble huaban panel + upper handrail + snow cap
    const huaban = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.34, 0.06), warmShadowMarble);
    huaban.position.set(Math.cos(midA) * 1.12, 1.16, Math.sin(midA) * 1.12);
    huaban.rotation.y = -midA + Math.PI / 2; g.add(huaban);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.10, 0.11), carvedMarble);
    rail.position.set(Math.cos(midA) * 1.12, 1.40, Math.sin(midA) * 1.12);
    rail.rotation.y = -midA + Math.PI / 2; g.add(rail);
    const railSnow = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.11), MAT.snowGround);
    railSnow.position.set(Math.cos(midA) * 1.12, 1.46, Math.sin(midA) * 1.12);
    railSnow.rotation.y = -midA + Math.PI / 2; g.add(railSnow);
  }

  // 12-petal sculpted marble lotus drum base + octagonal/fluted marble column shaft
  const lotusBase = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.68, 0.38, 12), ivoryMarble);
  lotusBase.position.y = 1.18; g.add(lotusBase);
  for (let lp = 0; lp < 12; lp++) {
    const la = (lp / 12) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, carvedMarble);
    petal.scale.set(0.95, 1.05, 1.0);
    petal.position.set(Math.cos(la) * 0.56, 1.02, Math.sin(la) * 0.56);
    petal.rotation.y = -la + Math.PI / 2;
    petal.rotation.x = 0.25;
    g.add(petal);
  }
  const lotusGold = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.030, 8, 18).rotateX(Math.PI / 2), giltAccent);
  lotusGold.position.y = 1.38; g.add(lotusGold);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 6.26, 16), ivoryMarble);
  shaft.position.y = 4.52; shaft.castShadow = true; g.add(shaft);

  // 2. High-Relief Sculpted Coiling Imperial Dragon & Auspicious Cloud Scrolls on Column (高浮雕盘龙戏珠云柱)
  const dragonPts = [];
  const dSteps = 52;
  for (let s = 0; s <= dSteps; s++) {
    const t = s / dSteps;
    const ang = -Math.PI * 0.25 + t * Math.PI * 4.75;
    const r = 0.455 - t * 0.065 + Math.sin(t * Math.PI * 4) * 0.018;
    dragonPts.push(new THREE.Vector3(Math.cos(ang) * r, 1.62 + t * 4.52, Math.sin(ang) * r));
  }
  const dragonCurve = new THREE.CatmullRomCurve3(dragonPts);
  // Sculpted ivory-marble dragon body with gilded dorsal spine crest
  const dragonBody = new THREE.Mesh(new THREE.TubeGeometry(dragonCurve, 72, 0.092, 10, false), carvedMarble);
  dragonBody.castShadow = true;
  g.add(dragonBody);
  const dragonBelly = new THREE.Mesh(new THREE.TubeGeometry(dragonCurve, 64, 0.045, 7, false), giltAccent);
  dragonBelly.position.y = 0.025;
  g.add(dragonBelly);

  // Dorsal dragon spine fins & carved marble auspicious cloud scrolls spiraling up the shaft
  for (let i = 4; i < dSteps - 2; i += 2) {
    const pt = dragonPts[i];
    const out = new THREE.Vector3(pt.x, 0, pt.z).normalize();
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.12, 4), giltAccent);
    fin.position.copy(pt).addScaledVector(out, 0.09);
    fin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), out.clone().add(new THREE.Vector3(0, 0.35, 0)).normalize());
    g.add(fin);
    if (i % 8 === 0) {
      // Sculpted carved marble cloud-scroll motif tucked beside the dragon coil
      const cOut = out.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.72);
      const cloud = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), carvedMarble);
      cloud.scale.set(1.4, 0.55, 0.75);
      cloud.position.set(cOut.x * 0.41, pt.y - 0.16, cOut.z * 0.41);
      g.add(cloud);
    }
  }

  // 4 sculpted dragon claws gripping the marble column
  [12, 22, 34, 44].forEach((idx, ci) => {
    const pt = dragonPts[idx];
    const out = new THREE.Vector3(pt.x, 0, pt.z).normalize();
    const side = new THREE.Vector3(-out.z, 0, out.x).multiplyScalar(ci % 2 === 0 ? 1 : -1);
    const lPos = pt.clone().addScaledVector(side, 0.11).add(new THREE.Vector3(0, -0.04, 0));
    const claw = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.18, 6), carvedMarble);
    claw.position.copy(lPos);
    claw.rotation.z = side.x * 0.6;
    g.add(claw);
  });

  // Sculpted Imperial Dragon Head bursting forward right below the Ruyi Cloud Wing (y = 6.14, facing +Z)
  const dHead = new THREE.Group();
  dHead.position.set(0.08, 6.12, 0.44);
  dHead.rotation.y = -0.18;
  g.add(dHead);

  const dSkull = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), carvedMarble);
  dSkull.scale.set(0.95, 0.90, 1.28);
  dHead.add(dSkull);
  const dUpper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.088, 0.25), carvedMarble);
  dUpper.position.set(0, 0.02, 0.20); dHead.add(dUpper);
  const dLower = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.062, 0.21), warmShadowMarble);
  dLower.position.set(0, -0.085, 0.18); dLower.rotation.x = 0.26; dHead.add(dLower);
  // Gilded flaming dragon pearl (龙戏珠)
  const dPearl = new THREE.Mesh(
    new THREE.SphereGeometry(0.056, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xffc852, emissive: 0xff9828, emissiveIntensity: 0.95, roughness: 0.2 })
  );
  dPearl.position.set(0, -0.03, 0.30); dHead.add(dPearl);
  [-0.08, 0.08].forEach((sx) => {
    const antler = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.32, 6), giltAccent);
    antler.position.set(sx * 1.35, 0.17, -0.08);
    antler.rotation.x = -0.62; antler.rotation.z = sx > 0 ? -0.35 : 0.35;
    dHead.add(antler);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), giltAccent);
    eye.position.set(sx * 1.45, 0.055, 0.10);
    dHead.add(eye);
    const wCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 1.1, -0.01, 0.27),
      new THREE.Vector3(sx * 2.4, -0.07, 0.25),
      new THREE.Vector3(sx * 3.3, 0.05, 0.12),
    ]);
    dHead.add(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 8, 0.012, 5, false), giltAccent));
  });

  // 3. Sculpted Openwork Ruyi Cloud Wing Plaque (精雕汉白玉如意瑞云板, y = 6.84)
  const wingGeo = getHuabiaoCloudWingGeo();
  const cloudWing = new THREE.Mesh(wingGeo, carvedMarble);
  cloudWing.position.set(0, 6.84, 0);
  cloudWing.castShadow = true;
  g.add(cloudWing);

  // Carved relief ruyi volutes & gilded imperial inlay scrolls on both faces of the Cloud Wing
  [-0.092, 0.092].forEach((wz) => {
    [-1, 1].forEach((side) => {
      [0.54, 0.94, 1.24].forEach((ox, idx) => {
        const volute = new THREE.Mesh(new THREE.TorusGeometry(0.115 - idx * 0.018, 0.022, 8, 16, Math.PI * 1.65), giltAccent);
        volute.position.set(side * ox, 6.92 - idx * 0.04, wz);
        volute.rotation.z = side > 0 ? 0.35 : Math.PI - 0.35;
        g.add(volute);
      });
    });
  });
  // Fresh winter snow ridges resting delicately on the upper Ruyi cloud curves
  [-0.92, -0.52, 0.52, 0.92].forEach((sx, si) => {
    const snowCap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), MAT.snowGround);
    snowCap.scale.set(1.55, 0.34, 0.62);
    snowCap.position.set(sx, 7.20 + (si === 1 || si === 2 ? 0.05 : -0.03), 0);
    g.add(snowCap);
  });

  // 4. Sculpted 16-Petal Lotus Chenglu Dew-Catching Disk (十六瓣仰莲汉白玉承露盘, y = 7.64..8.06)
  const capNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.36, 0.24, 14), ivoryMarble);
  capNeck.position.y = 7.66; g.add(capNeck);
  const capCollar = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 8, 18).rotateX(Math.PI / 2), giltAccent);
  capCollar.position.y = 7.74; g.add(capCollar);

  const capDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.68, 0.24, 16), carvedMarble);
  capDisk.position.y = 7.90; capDisk.castShadow = true; g.add(capDisk);
  for (let cp = 0; cp < 16; cp++) {
    const ca = (cp / 16) * Math.PI * 2;
    const p = new THREE.Mesh(petalGeo, carvedMarble);
    p.scale.set(0.66, 0.68, 0.80);
    p.position.set(Math.cos(ca) * 0.72, 7.76, Math.sin(ca) * 0.72);
    p.rotation.y = -ca + Math.PI / 2;
    p.rotation.x = 0.62;
    g.add(p);
  }
  const capRim = new THREE.Mesh(new THREE.TorusGeometry(0.91, 0.032, 8, 22).rotateX(Math.PI / 2), giltAccent);
  capRim.position.y = 8.02; g.add(capRim);
  const capSnow = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.86, 0.05, 16), MAT.snowGround);
  capSnow.position.y = 8.04; g.add(capSnow);

  // 5. Museum-Grade Sculpted Seated White Marble Wangtianhou Mythical Beast (精雕汉白玉望天吼蹲兽, y = 8.06..8.84)
  const beast = new THREE.Group();
  beast.position.set(0, 8.06, 0);
  g.add(beast);

  // Seated muscular torso & upright lion chest
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), carvedMarble);
  chest.scale.set(0.92, 1.18, 0.96);
  chest.position.set(0, 0.34, 0.08);
  chest.castShadow = true;
  beast.add(chest);

  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), ivoryMarble);
  haunch.scale.set(1.06, 0.82, 1.05);
  haunch.position.set(0, 0.16, -0.10);
  beast.add(haunch);

  // Articulated upright front forelegs + planted paws & crouched muscular hind haunches
  [-0.135, 0.135].forEach((lx) => {
    const foreLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.048, 0.34, 8), carvedMarble);
    foreLeg.position.set(lx, 0.20, 0.19);
    foreLeg.rotation.x = 0.10;
    beast.add(foreLeg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), carvedMarble);
    paw.scale.set(0.95, 0.56, 1.35);
    paw.position.set(lx, 0.04, 0.24);
    beast.add(paw);

    const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), carvedMarble);
    thigh.scale.set(0.76, 1.05, 1.24);
    thigh.position.set(lx * 1.18, 0.14, -0.06);
    beast.add(thigh);
    const hindPaw = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 6), carvedMarble);
    hindPaw.scale.set(0.95, 0.55, 1.32);
    hindPaw.position.set(lx * 1.15, 0.04, 0.06);
    beast.add(hindPaw);
  });

  // Layered carved spiral mane collar (螺髻卷毛鬃) around neck
  for (let mi = 0; mi < 10; mi++) {
    const ma = (mi / 10) * Math.PI * 2;
    const curl = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), carvedMarble);
    curl.position.set(Math.sin(ma) * 0.16, 0.46 + Math.cos(ma) * 0.02, 0.06 + Math.cos(ma) * 0.13);
    beast.add(curl);
  }

  // Sculpted Skyward-Roaring Wangtianhou Head (仰首望天吼头颅)
  const bHead = new THREE.Group();
  bHead.position.set(0, 0.58, 0.12);
  bHead.rotation.x = -0.26; // tilted proudly skyward ("望天")
  beast.add(bHead);

  const bCranium = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), carvedMarble);
  bCranium.scale.set(1.02, 0.96, 1.08);
  bHead.add(bCranium);
  const bSnout = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.082, 0.16), carvedMarble);
  bSnout.position.set(0, -0.01, 0.14);
  bHead.add(bSnout);
  const bJaw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.052, 0.14), warmShadowMarble);
  bJaw.position.set(0, -0.095, 0.12); bJaw.rotation.x = 0.28;
  bHead.add(bJaw);

  [-0.085, 0.085].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), giltAccent);
    eye.position.set(ex * 1.15, 0.04, 0.13);
    bHead.add(eye);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.16, 6), carvedMarble);
    ear.position.set(ex * 1.25, 0.15, -0.03);
    ear.rotation.z = ex > 0 ? -0.32 : 0.32;
    ear.rotation.x = -0.25;
    bHead.add(ear);
  });

  // Sweeping S-curved carved marble flame-tufted tail rising behind haunches
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.14, -0.26),
    new THREE.Vector3(0, 0.28, -0.36),
    new THREE.Vector3(0, 0.52, -0.28),
    new THREE.Vector3(0, 0.68, -0.34),
  ]);
  beast.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 14, 0.038, 7, false), carvedMarble));
  const tailPlume = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 6), carvedMarble);
  tailPlume.scale.set(0.85, 1.35, 0.85);
  tailPlume.position.set(0, 0.72, -0.34);
  beast.add(tailPlume);

  return g;
}

// V11.1 Organic Gnarled Snow-Draped Forbidden City Ancient Cypress (故宫雪压虬枝古柏高模)
function createSnowCypress(ctx, scale = 1.0) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x3f2d21, roughness: 0.92 });
  const deepPine = new THREE.MeshStandardMaterial({ color: 0x1c3525, roughness: 0.88 });
  const midPine = new THREE.MeshStandardMaterial({ color: 0x294933, roughness: 0.85 });

  // Gnarled curved main trunk
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.16, 1.4, 0.08),
    new THREE.Vector3(-0.12, 3.0, -0.06),
    new THREE.Vector3(0.05, 4.6, 0.04)
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 12, 0.28, 8, false), barkMat);
  trunk.castShadow = true; g.add(trunk);

  // Flared root buttresses gripping snow ground
  for (let r = 0; r < 4; r++) {
    const a = (r / 4) * Math.PI * 2 + 0.4;
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.19, 0.9, 6), barkMat);
    root.position.set(Math.cos(a) * 0.28, 0.24, Math.sin(a) * 0.28);
    root.rotation.z = -Math.cos(a) * 0.65;
    root.rotation.x = Math.sin(a) * 0.65;
    g.add(root);
  }

  // Spreading gnarled boughs + layered snow-laden organic cypress foliage clouds
  const clouds = [
    [0.0, 4.1, 0.0, 1.65, 0.95, 1.65, deepPine],
    [-1.15, 3.85, 0.65, 1.18, 0.72, 1.15, midPine],
    [1.18, 4.05, -0.58, 1.22, 0.76, 1.18, deepPine],
    [0.55, 4.55, 1.05, 1.08, 0.72, 1.08, midPine],
    [-0.65, 4.72, -0.95, 1.12, 0.74, 1.12, deepPine],
    [0.0, 5.55, 0.0, 1.38, 0.88, 1.38, midPine],
    [-0.78, 5.45, 0.48, 0.92, 0.64, 0.92, deepPine],
    [0.72, 5.65, -0.45, 0.95, 0.66, 0.95, midPine],
    [0.0, 6.72, 0.0, 0.98, 0.76, 0.98, deepPine],
    [0.08, 7.45, -0.05, 0.64, 0.56, 0.64, midPine]
  ];
  clouds.forEach(([x, y, z, sx, sy, sz, mat], idx) => {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1), mat);
    puff.scale.set(sx, sy, sz);
    puff.position.set(x, y, z);
    puff.rotation.y = idx * 0.7;
    puff.castShadow = true;
    g.add(puff);
    // Soft snow cushion resting on top of each bough cloud
    const snowCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.46),
      MAT.snowGround
    );
    snowCap.scale.set(sx * 0.96, sy * 0.72, sz * 0.96);
    snowCap.position.set(x, y + sy * 0.28, z);
    g.add(snowCap);
  });
  g.scale.setScalar(scale);
  return g;
}

// V16.2 High-Poly Forbidden City White Marble Stairway with Snow-Dusted Steps, Chishou Waterspouts, Cloud-Dragon Danbi Reliefs & Ascending Palace Lanterns (太和殿雪覆汉白玉御阶与云龙丹陛高模精雕)
function createMarbleStairway(ctx, xCenter, zStart, zEnd, yEnd, width, hasGoldDanbi = false) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const steps = 14;
  const dz = zStart - zEnd;
  const stepLen = dz / steps;
  for (let i = 0; i < steps; i++) {
    const f = (i + 0.5) / steps;
    const h = yEnd * f;
    const z = zStart - dz * f;
    const blk = new THREE.Mesh(new THREE.BoxGeometry(width, h, stepLen + 0.14), MAT.marble);
    blk.position.set(xCenter, h * 0.5, z); blk.castShadow = true; blk.receiveShadow = true; g.add(blk);
    // Crisp snow-frosted marble tread cap + subtle gilded step fillet (雪覆汉白玉踏面)
    const treadSnow = new THREE.Mesh(new THREE.BoxGeometry(width - 0.15, 0.06, stepLen * 0.72), MAT.snowGround);
    treadSnow.position.set(xCenter, h + 0.025, z - stepLen * 0.08); g.add(treadSnow);
  }
  // Sloped carved white marble balustrades, Chishou dragon waterspouts & ascending palace lanterns
  const slopeLen = Math.hypot(dz, yEnd);
  const slopeAngle = Math.atan2(yEnd, dz);
  [-1, 1].forEach((side) => {
    const rx = xCenter + side * (width * 0.5 + 0.24);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.92, slopeLen), MAT.marble);
    rail.position.set(rx, yEnd * 0.5 + 0.45, (zStart + zEnd) * 0.5);
    rail.rotation.x = slopeAngle; rail.castShadow = true; g.add(rail);
    const railGold = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, slopeLen), MAT.goldTrim);
    railGold.position.set(rx, yEnd * 0.5 + 0.87, (zStart + zEnd) * 0.5);
    railGold.rotation.x = slopeAngle; g.add(railGold);
    const railSnow = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.11, slopeLen), MAT.snowGround);
    railSnow.position.set(rx, yEnd * 0.5 + 0.95, (zStart + zEnd) * 0.5);
    railSnow.rotation.x = slopeAngle; g.add(railSnow);
    for (let p = 0; p <= 4; p++) {
      const pf = p / 4;
      const py = yEnd * pf;
      const pz = zStart - dz * pf;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.38, 0.48), MAT.marble);
      post.position.set(rx, py + 0.69, pz); post.castShadow = true; g.add(post);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 6, 12), MAT.goldTrim);
      collar.rotation.x = Math.PI / 2; collar.position.set(rx, py + 1.38, pz); g.add(collar);
      // Outward Chishou dragon-head waterspout (望柱外侧螭首吐水)
      if (p > 0 && p < 4) {
        const chishou = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.18), MAT.marble);
        chishou.position.set(rx + side * 0.36, py + 0.24, pz); g.add(chishou);
      }
      if (hasGoldDanbi && p % 2 === 0) {
        // Ascending Forbidden City Imperial Palace Lantern on gilded lotus stem (太和殿御阶宫灯)
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.42, 8), MAT.goldTrim);
        stem.position.set(rx, py + 1.58, pz); g.add(stem);
        const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.48, 6), MAT.lantern);
        lan.position.set(rx, py + 2.02, pz); g.add(lan);
        const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 6), MAT.crimson);
        lCap.position.set(rx, py + 2.34, pz); g.add(lCap);
        const lSnow = new THREE.Mesh(new THREE.ConeGeometry(0.31, 0.12, 6), MAT.snowGround);
        lSnow.position.set(rx, py + 2.40, pz); g.add(lSnow);
        addGlowHalo(ctx, g, rx, py + 2.02, pz, 0xff9a38, 2.5, 0.56);
      } else {
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), MAT.marble);
        bud.position.set(rx, py + 1.50, pz); g.add(bud);
        const snowCap = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.48), MAT.snowGround);
        snowCap.position.set(rx, py + 1.56, pz); g.add(snowCap);
      }
    }
  });
  if (hasGoldDanbi) {
    const danbiG = new THREE.Group();
    danbiG.position.set(xCenter, yEnd * 0.5 + 0.14, (zStart + zEnd) * 0.5);
    danbiG.rotation.x = slopeAngle;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(width * 0.52, 0.22, slopeLen), MAT.goldTrim);
    danbiG.add(slab);
    // Carved raised white-marble & crimson-gold border curbs along the Imperial Danbi (汉白玉金边丹陛护沿)
    [-1, 1].forEach((side) => {
      const border = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.36, slopeLen), MAT.marble);
      border.position.set(side * (width * 0.27), 0.08, 0); danbiG.add(border);
      const bGold = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, slopeLen + 0.06), MAT.goldTrim);
      bGold.position.set(side * (width * 0.27), 0.10, 0); danbiG.add(bGold);
    });
    // 6 Sculpted Imperial Cloud-Dragon Relief Frames with Crimson Backplates & Flaming Pearls (六重云龙戏珠丹陛浮雕框)
    for (let r = 0; r < 6; r++) {
      const rz = (r - 2.5) * (slopeLen / 6.3);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(width * 0.42, 0.08, slopeLen / 7.4), MAT.crimson);
      frame.position.set(0, 0.13, rz); danbiG.add(frame);
      const med = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.10, 6, 16), MAT.goldTrim);
      med.rotation.x = Math.PI / 2; med.position.set(0, 0.19, rz); danbiG.add(med);
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 6, 12), MAT.goldTrim);
      innerRing.rotation.x = Math.PI / 2; innerRing.position.set(0, 0.20, rz); danbiG.add(innerRing);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), MAT.goldTrim);
      pearl.position.set(0, 0.23, rz); danbiG.add(pearl);
    }
    g.add(danbiG);
  }
  return g;
}


// V23.0 Museum-Grade Sculpted Ming Imperial Gilded Bronze Dragon-Tortoise (太和殿丹陛鎏金龙首铜龟 · 龟鹤延年高模)
function createBronzeTortoise(ctx) {
  const { MAT } = ctx;
  const c = getTaiheBronzeCache();
  const g = new THREE.Group();

  // 3-tier Carved White Marble Xumizuo Pedestal with Corner Pilasters, Gilded Waist & Snow Cap
  const ped1 = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.28, 1.76), MAT.marble);
  ped1.position.y = 0.14; ped1.castShadow = true; ped1.receiveShadow = true; g.add(ped1);
  const ped2 = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.46, 1.44), MAT.marble);
  ped2.position.y = 0.51; ped2.castShadow = true; g.add(ped2);
  [[-0.63, -0.73], [0.63, -0.73], [-0.63, 0.73], [0.63, 0.73]].forEach(([px, pz]) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.48, 0.10), MAT.marble);
    pil.position.set(px, 0.51, pz); g.add(pil);
  });
  const pedWaistGold = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.055, 1.50), c.gildedBronze);
  pedWaistGold.position.y = 0.51; g.add(pedWaistGold);
  const pedTop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.20, 1.62), MAT.marble);
  pedTop.position.y = 0.84; pedTop.castShadow = true; g.add(pedTop);
  const snow = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.06, 1.64), MAT.snowGround);
  snow.position.y = 0.97; g.add(snow);

  // Vaulted Antique Bronze Carapace with Flared Skirt Rim & 13 Sculpted Hexagonal Gilded Scutes (六角浮雕龟甲)
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.60, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), c.antiqueBronze);
  shell.scale.set(0.96, 0.82, 1.28); shell.position.set(0, 1.18, -0.06); shell.castShadow = true; g.add(shell);

  // Scalloped flared carapace skirt rim
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.068, 8, 22).rotateX(Math.PI / 2), c.darkPatina);
  rim.scale.set(0.98, 1.28, 1); rim.position.set(0, 1.18, -0.06); g.add(rim);
  const rimGold = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.024, 6, 22).rotateX(Math.PI / 2), c.brightGold);
  rimGold.scale.set(0.98, 1.28, 1); rimGold.position.set(0, 1.21, -0.06); g.add(rimGold);

  // Central dorsal ridge keel + 5 vertebral hexagonal scutes
  const scuteGeo = new THREE.CylinderGeometry(0.14, 0.175, 0.05, 6);
  [-0.48, -0.24, 0.0, 0.24, 0.44].forEach((sz, si) => {
    const archY = Math.cos((sz / 0.72) * 1.1) * 0.45;
    const scute = new THREE.Mesh(scuteGeo, c.gildedBronze);
    scute.position.set(0, 1.20 + archY, sz - 0.06);
    scute.rotation.x = sz * 0.62;
    scute.scale.set(1.05, 1.0, 0.95);
    g.add(scute);
    const keel = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.065, 0.18), c.brightGold);
    keel.position.set(0, 1.24 + archY, sz - 0.06);
    keel.rotation.x = sz * 0.62;
    g.add(keel);
  });
  // 8 flanking costal hexagonal scutes
  [-1, 1].forEach((sx) => {
    [-0.36, -0.12, 0.12, 0.34].forEach((sz) => {
      const archY = Math.cos((sz / 0.74) * 1.05) * 0.33;
      const sideScute = new THREE.Mesh(scuteGeo, c.gildedBronze);
      sideScute.position.set(sx * 0.34, 1.18 + archY, sz - 0.06);
      sideScute.rotation.z = -sx * 0.68;
      sideScute.rotation.x = sz * 0.45;
      sideScute.scale.set(0.92, 0.88, 0.96);
      g.add(sideScute);
    });
  });

  // 4 Muscular Clawed Dragon-Tortoise Legs + Curled Tail
  [[-0.42, 0.38], [0.42, 0.38], [-0.40, -0.48], [0.40, -0.48]].forEach(([lx, lz]) => {
    const legGrp = new THREE.Group();
    legGrp.position.set(lx, 1.14, lz);
    const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), c.antiqueBronze);
    thigh.scale.set(0.95, 0.85, 1.15); legGrp.add(thigh);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.22, 8), c.darkPatina);
    shin.position.set(lx > 0 ? 0.04 : -0.04, -0.08, 0.04); legGrp.add(shin);
    // 4 splayed bronze claws
    [-0.45, -0.15, 0.15, 0.45].forEach((ca) => {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.11, 5).rotateX(Math.PI / 2), c.brightGold);
      claw.position.set((lx > 0 ? 0.04 : -0.04) + Math.sin(ca) * 0.09, -0.15, 0.13);
      claw.rotation.y = ca; legGrp.add(claw);
    });
    g.add(legGrp);
  });
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.16, -0.78),
    new THREE.Vector3(0.04, 1.12, -0.96),
    new THREE.Vector3(0.14, 1.16, -1.04),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 8, 0.042, 6, false), c.antiqueBronze));

  // Graceful S-Curved Scaly Dragon-Tortoise Neck + Dorsal Spine Fin
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.24, 0.44),
    new THREE.Vector3(0, 1.44, 0.72),
    new THREE.Vector3(0, 1.72, 0.82),
    new THREE.Vector3(0, 1.92, 0.90),
  ]);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 14, 0.105, 10, false), c.antiqueBronze);
  neck.castShadow = true; g.add(neck);
  // Gilded neck rings & dorsal spine spikes
  [0.25, 0.50, 0.75].forEach((t) => {
    const pt = neckCurve.getPoint(t);
    const spine = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.10, 5), c.brightGold);
    spine.position.set(0, pt.y + 0.06, pt.z - 0.10); spine.rotation.x = -0.85; g.add(spine);
  });

  // Fierce Sculpted Ming Dragon-Tortoise Head (龙首威颜)
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 1.95, 0.96);
  g.add(headGrp);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 10), c.gildedBronze);
  skull.scale.set(0.95, 0.86, 1.18); headGrp.add(skull);

  // Broad ridged dragon snout + flared nostrils + lower jaw
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.135, 0.24, 10).rotateX(Math.PI / 2), c.gildedBronze);
  snout.scale.set(1.05, 0.78, 1.0); snout.position.set(0, -0.01, 0.20); headGrp.add(snout);
  [-0.055, 0.055].forEach((nx) => {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), c.brightGold);
    nostril.position.set(nx, 0.025, 0.29); headGrp.add(nostril);
  });
  const lowerJaw = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 0.22, 8).rotateX(Math.PI / 2), c.antiqueBronze);
  lowerJaw.scale.set(0.95, 0.55, 1.0); lowerJaw.position.set(0, -0.095, 0.18); lowerJaw.rotation.x = 0.22; headGrp.add(lowerJaw);

  // Fierce furrowed brow ridges & glossy obsidian eyes
  [-0.115, 0.115].forEach((ex) => {
    const brow = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), c.brightGold);
    brow.scale.set(0.9, 0.55, 1.35); brow.position.set(ex, 0.085, 0.08); headGrp.add(brow);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), c.eyeMat);
    eye.position.set(ex * 1.06, 0.042, 0.09); headGrp.add(eye);
  });

  // Sweeping curved dragon horns & gilded cheek whiskers
  [-1, 1].forEach((s) => {
    const hCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.08, 0.10, -0.04),
      new THREE.Vector3(s * 0.15, 0.24, -0.14),
      new THREE.Vector3(s * 0.18, 0.34, -0.26),
    ]);
    headGrp.add(new THREE.Mesh(new THREE.TubeGeometry(hCurve, 8, 0.022, 6, false), c.brightGold));
    const wCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.10, -0.03, 0.22),
      new THREE.Vector3(s * 0.22, -0.06, 0.12),
      new THREE.Vector3(s * 0.28, 0.02, -0.04),
    ]);
    headGrp.add(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 8, 0.014, 5, false), c.brightGold));
  });

  return g;
}

// V12.7 High-Poly Double-Tier Ming Imperial Yellow Silk Dragon Canopy with Snow-Dusted Swept Eaves (大明大朝会双层黄罗曲柄华盖高模)
function createImperialCanopy(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 0.46, 10), MAT.marble);
  base.position.y = 0.23; base.castShadow = true; g.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.085, 5.15, 10), MAT.crimson);
  pole.position.y = 2.78; pole.castShadow = true; g.add(pole);
  [1.6, 3.1, 4.2].forEach((ry) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.025, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    band.position.y = ry; g.add(band);
  });
  const yellowSilk = new THREE.MeshStandardMaterial({ color: 0xe6ac2a, roughness: 0.48, metalness: 0.22, emissive: 0x3b2204, emissiveIntensity: 0.24, side: THREE.DoubleSide });
  const redFringe = new THREE.MeshStandardMaterial({ color: 0xa22218, roughness: 0.62, side: THREE.DoubleSide });

  // Lower & upper sweeping concave LatheGeometry yellow-silk imperial domes with crimson-gold tassel skirts & snow dust
  const lowerPts = [
    new THREE.Vector2(1.48, 0.0), new THREE.Vector2(1.12, 0.22),
    new THREE.Vector2(0.62, 0.52), new THREE.Vector2(0.16, 0.68)
  ];
  const dome1 = new THREE.Mesh(new THREE.LatheGeometry(lowerPts, 16), yellowSilk);
  dome1.position.y = 4.62; dome1.castShadow = true; g.add(dome1);
  const skirt1 = new THREE.Mesh(new THREE.CylinderGeometry(1.46, 1.50, 0.44, 16, 1, true), redFringe);
  skirt1.position.y = 4.40; g.add(skirt1);
  const rim1 = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.042, 6, 18).rotateX(Math.PI / 2), MAT.goldTrim);
  rim1.position.y = 4.62; g.add(rim1);

  const upperPts = [
    new THREE.Vector2(0.96, 0.0), new THREE.Vector2(0.62, 0.22), new THREE.Vector2(0.08, 0.52)
  ];
  const dome2 = new THREE.Mesh(new THREE.LatheGeometry(upperPts, 14), yellowSilk);
  dome2.position.y = 5.26; g.add(dome2);
  const domeSnow = new THREE.Mesh(new THREE.LatheGeometry(upperPts, 14), MAT.snowTile);
  domeSnow.scale.set(0.90, 0.76, 0.90); domeSnow.position.y = 5.38; g.add(domeSnow);
  const skirt2 = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 0.96, 0.24, 14, 1, true), redFringe);
  skirt2.position.y = 5.14; g.add(skirt2);

  // V13.9 Two-tier gilded base collar, 8 radial gilded canopy ribs, 12 hanging beaded tassels & spread-wing phoenix finial
  const baseGold = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.20, 10), MAT.goldTrim);
  baseGold.position.y = 0.54; g.add(baseGold);
  for (let r = 0; r < 8; r++) {
    const a = (r / 8) * Math.PI * 2;
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.16, 5.28, Math.sin(a) * 0.16),
      new THREE.Vector3(Math.cos(a) * 0.85, 4.96, Math.sin(a) * 0.85),
      new THREE.Vector3(Math.cos(a) * 1.48, 4.64, Math.sin(a) * 1.48)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 6, 0.026, 5, false), MAT.goldTrim));
  }
  for (let t = 0; t < 12; t++) {
    const a = (t / 12) * Math.PI * 2;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), MAT.goldTrim);
    bead.position.set(Math.cos(a) * 1.46, 4.20, Math.sin(a) * 1.46); g.add(bead);
    const tas = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.048, 0.40, 5), t % 2 === 0 ? MAT.goldTrim : MAT.crimson);
    tas.position.set(Math.cos(a) * 1.46, 3.96, Math.sin(a) * 1.46); g.add(tas);
  }
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), MAT.goldTrim);
  finial.position.y = 5.88; g.add(finial);
  [-1, 1].forEach((ws) => {
    const wCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 5.94, 0),
      new THREE.Vector3(ws * 0.24, 6.08, 0),
      new THREE.Vector3(ws * 0.44, 6.26, 0)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 6, 0.038, 5, false), MAT.goldTrim));
  });
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.34, 8), MAT.goldTrim);
  tip.position.y = 6.16; g.add(tip);
  // V18.7 Gilded octagonal plinth base ring, upper dome rim hoop, 8 radial upper canopy ribs & upper beaded tassels
  const plinthGoldRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  plinthGoldRing.position.y = 0.44; plinthGoldRing.rotation.y = Math.PI / 8; g.add(plinthGoldRing);
  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.034, 6, 16).rotateX(Math.PI / 2), MAT.goldTrim);
  rim2.position.y = 5.26; g.add(rim2);
  for (let ur = 0; ur < 8; ur++) {
    const ua = (ur / 8) * Math.PI * 2;
    const uRibCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ua) * 0.10, 5.76, Math.sin(ua) * 0.10),
      new THREE.Vector3(Math.cos(ua) * 0.56, 5.49, Math.sin(ua) * 0.56),
      new THREE.Vector3(Math.cos(ua) * 0.96, 5.27, Math.sin(ua) * 0.96)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(uRibCurve, 5, 0.020, 5, false), MAT.goldTrim));
    const uTas = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.036, 0.24, 5), ur % 2 === 0 ? MAT.goldTrim : MAT.crimson);
    uTas.position.set(Math.cos(ua) * 0.94, 4.96, Math.sin(ua) * 0.94); g.add(uTas);
  }
  return g;
}


// V7.4 Winter Grand-Court Bronze Dragon Charcoal Brazier with Glowing Embers (太和殿雪夜青铜龙纹炭火燎炉)
function createImperialCharcoalBrazier(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 0.48, 8), MAT.marble);
  plinth.position.y = 0.24; plinth.castShadow = true; g.add(plinth);
  // Three beast-hoof bronze tripod legs with gilded monster masks (三足兽首吞口铜腿)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.88, 8), MAT.bronze);
    leg.position.set(Math.cos(a) * 0.68, 0.82, Math.sin(a) * 0.68); g.add(leg);
    const hoof = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), MAT.goldTrim);
    hoof.scale.set(1.1, 0.65, 1.1);
    hoof.position.set(Math.cos(a) * 0.72, 0.52, Math.sin(a) * 0.72); g.add(hoof);
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 8), MAT.goldTrim);
    mask.position.set(Math.cos(a) * 0.82, 1.18, Math.sin(a) * 0.82); g.add(mask);
  }
  const pts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.85, 0.12),
    new THREE.Vector2(1.22, 0.56), new THREE.Vector2(1.36, 0.94),
    new THREE.Vector2(1.14, 1.04), new THREE.Vector2(0.01, 0.82)
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), MAT.bronze);
  bowl.position.y = 0.95; bowl.castShadow = true; g.add(bowl);
  // Dual gilded dragon-scroll belly bands & twin beast-ring handles (鎏金回纹箍与双龙衔环耳)
  const bellyBand = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.055, 8, 22), MAT.goldTrim);
  bellyBand.rotation.x = Math.PI / 2; bellyBand.position.y = 1.50; g.add(bellyBand);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.085, 8, 22), MAT.goldTrim);
  rim.rotation.x = Math.PI / 2; rim.position.y = 1.94; g.add(rim);
  // V17.6 6 vertical gilded dragon-rib flanges, plinth base collar & beast-mask handle bosses (鎏金扉棱与铺首)
  const plinthBaseGold = new THREE.Mesh(new THREE.TorusGeometry(1.33, 0.042, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  plinthBaseGold.position.y = 0.05; g.add(plinthBaseGold);
  for (let fi = 0; fi < 6; fi++) {
    const fa = (fi / 6) * Math.PI * 2 + Math.PI / 6;
    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.16), MAT.goldTrim);
    flange.position.set(Math.cos(fa) * 1.22, 1.54, Math.sin(fa) * 1.22);
    flange.rotation.y = -fa + Math.PI / 2; g.add(flange);
  }
  const emberGrate = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.042, 6, 18).rotateX(Math.PI / 2), MAT.crimson);
  emberGrate.position.y = 1.98; g.add(emberGrate);
  [-1, 1].forEach((side) => {
    const earBoss = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), MAT.goldTrim);
    earBoss.scale.set(0.65, 1.15, 1.0); earBoss.position.set(side * 1.28, 1.84, 0); g.add(earBoss);
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 14), MAT.goldTrim);
    ear.position.set(side * 1.38, 1.72, 0); g.add(ear);
  });

  // Glowing crimson-orange charcoal mound + layered coal chunks & dancing dual-tongue flame core
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xff5a18, emissive: 0xff4d0a, emissiveIntensity: 2.05, roughness: 0.42
  });
  const embers = new THREE.Mesh(new THREE.DodecahedronGeometry(0.84, 1), emberMat);
  embers.scale.set(1.12, 0.56, 1.12); embers.position.y = 1.96; g.add(embers);
  for (let c = 0; c < 6; c++) {
    const ca = (c / 6) * Math.PI * 2;
    const coal = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), emberMat);
    coal.position.set(Math.cos(ca) * 0.52, 2.06, Math.sin(ca) * 0.52); g.add(coal);
  }
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.35, 8), MAT.lantern);
  flame.position.y = 2.58; g.add(flame);
  const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.045, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  plinthTrim.position.y = 0.48; g.add(plinthTrim);
  // V19.2 Gilded mid-plinth band, lower bowl shoulder ring & 6 gilded rim studs on Imperial Charcoal Brazier
  const plinthMidGold = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.032, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  plinthMidGold.position.y = 0.25; g.add(plinthMidGold);
  const lowBowlGold = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.036, 6, 20).rotateX(Math.PI / 2), MAT.goldTrim);
  lowBowlGold.position.y = 1.22; g.add(lowBowlGold);
  for (let rs = 0; rs < 6; rs++) {
    const ra = (rs / 6) * Math.PI * 2;
    const rStud = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), MAT.goldTrim);
    rStud.position.set(Math.cos(ra) * 1.28, 2.02, Math.sin(ra) * 1.28); g.add(rStud);
  }
  const innerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.92, 8), MAT.windowGlow);
  innerFlame.position.y = 2.42; g.add(innerFlame);
  for (let ft = 0; ft < 4; ft++) {
    const fa = (ft / 4) * Math.PI * 2 + 0.4;
    const tongue = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 6), MAT.lantern);
    tongue.position.set(Math.cos(fa) * 0.32, 2.38, Math.sin(fa) * 0.32);
    tongue.rotation.z = -Math.cos(fa) * 0.28;
    tongue.rotation.x = Math.sin(fa) * 0.28;
    g.add(tongue);
  }

  addGlowHalo(ctx, g, 0, 2.45, 0, 0xff7b22, 5.2, 0.85);
  registerLantern(g, 0, 2.8, 0, 2.1, 26, 0xff8828);
  return { group: g, flame };
}

// V7.4 Ming Civil & Military Rank Mountain Stele (大明太和殿广场文武百官品级山铜碑)
function createRankStele(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.52), MAT.marble);
  base.position.y = 0.18; g.add(base);
  const peakM = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.15, 4).rotateY(Math.PI / 4), MAT.bronze);
  peakM.position.y = 0.92; g.add(peakM);
  [-0.26, 0.26].forEach((px) => {
    const peakS = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.78, 4).rotateY(Math.PI / 4), MAT.bronze);
    peakS.position.set(px, 0.74, 0); g.add(peakS);
  });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), MAT.goldTrim);
  cap.position.y = 1.52; g.add(cap);
  return g;
}


// V10.5 High-Poly Ming Imperial Gilded-Roof Dragon Palanquin on Taihe Terrace (太和殿丹陛大明金顶御辇高模)
function createImperialPalanquin(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();

  const yellowSilk = new THREE.MeshStandardMaterial({
    color: 0xf4c446, emissive: 0xd88818, emissiveIntensity: 0.72, roughness: 0.42, metalness: 0.15
  });
  const crimsonValance = new THREE.MeshStandardMaterial({
    color: 0x9e1c14, emissive: 0x3a0806, emissiveIntensity: 0.28, roughness: 0.52, metalness: 0.2
  });

  // Carved Crimson Lacquered Xumizuo Sedan Platform with Gilded Lotus Trim (朱漆雕花须弥轿座)
  const deckBase = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.24, 2.96), MAT.crimson);
  deckBase.position.y = 0.74; deckBase.castShadow = true; g.add(deckBase);
  const deckWaist = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.26, 2.74), MAT.goldTrim);
  deckWaist.position.y = 0.96; g.add(deckWaist);
  const deckTop = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.16, 3.04), MAT.crimson);
  deckTop.position.y = 1.14; deckTop.castShadow = true; g.add(deckTop);

  // Twin Long Gilded Carrying Shafts with Carved Dragon-Head Terminals (双根鎏金龙头抬杆)
  [-1.14, 1.14].forEach((px) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 6.8, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    pole.position.set(px, 0.86, 0); pole.castShadow = true; g.add(pole);
    [-3.42, 3.42].forEach((dz) => {
      const dHead = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8).rotateX(dz > 0 ? Math.PI / 2 : -Math.PI / 2), MAT.goldTrim);
      dHead.position.set(px, 0.9, dz); g.add(dHead);
      // V18.2 Hanging crimson silk tassel beneath dragon-head carrying shaft ends (龙头抬杆朱红流苏)
      const pTas = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.24, 6), crimsonValance);
      pTas.position.set(px, 0.68, dz * 0.98); g.add(pTas);
    });
    // Cross carrying bars & trestle support legs resting on marble terrace
    [-1.48, 1.48].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.14), MAT.crimson);
      leg.position.set(px, 0.39, lz); g.add(leg);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), MAT.goldTrim);
      foot.position.set(px, 0.04, lz); g.add(foot);
    });
  });

  // Perimeter Openwork Railing Balustrade (三面回字镂空金栏杆)
  const backRail = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.42, 0.08), MAT.goldTrim);
  backRail.position.set(0, 1.44, -1.32); g.add(backRail);
  [-1.24, 1.24].forEach((rx) => {
    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 2.52), MAT.goldTrim);
    sideRail.position.set(rx, 1.44, 0); g.add(sideRail);
    for (let rz = -1.0; rz <= 1.0; rz += 0.5) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.44, 0.07), MAT.crimson);
      bal.position.set(rx, 1.44, rz); g.add(bal);
    }
  });

  // Four Corner Dragon-Coiled Crimson Pillars + Hanging Corner Palace Lanterns (四角盘龙金柱与垂挂宫灯)
  [[-1.22, -1.28], [1.22, -1.28], [-1.22, 1.28], [1.22, 1.28]].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.095, 2.45, 10), MAT.crimson);
    col.position.set(cx, 2.42, cz); col.castShadow = true; g.add(col);
    const colBase = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.18, 10), MAT.goldTrim);
    colBase.position.set(cx, 1.28, cz); g.add(colBase);
    const colCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.24), MAT.goldTrim);
    colCap.position.set(cx, 3.58, cz); g.add(colCap);
    // Corner hanging octagonal palace lantern
    const lx = cx * 1.18, lz = cz * 1.18;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 4), MAT.goldTrim);
    cord.position.set(lx, 3.36, lz); g.add(cord);
    const lBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.28, 6), MAT.lantern);
    lBody.position.set(lx, 3.06, lz); g.add(lBody);
    // V18.2 Gilded palace lantern cap on palanquin corner lanterns (御辇角灯鎏金顶盖)
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.09, 6), MAT.goldTrim);
    lCap.position.set(lx, 3.24, lz); g.add(lCap);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.18, 6), crimsonValance);
    tassel.position.set(lx, 2.82, lz); g.add(tassel);
  });

  // Warm Backlit Imperial Yellow Brocade Chamber + Carved Lattice Mullions & Crimson Valance (绣龙黄绫轿厢与垂幔)
  const silkChamber = new THREE.Mesh(new THREE.BoxGeometry(2.14, 2.08, 2.24), yellowSilk);
  silkChamber.position.y = 2.28; g.add(silkChamber);
  // Exterior lattice mullions framing the glowing yellow silk panels
  [-0.55, 0.55].forEach((mx) => {
    const fBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.08, 0.06), MAT.crimson);
    fBar.position.set(mx, 2.28, 1.14); g.add(fBar);
    const bBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.08, 0.06), MAT.crimson);
    bBar.position.set(mx, 2.28, -1.14); g.add(bBar);
  });
  // V18.2 Horizontal gilded lattice crossbars & side mullions framing glowing yellow brocade chamber (御辇四面鎏金隔扇横棂)
  [1.92, 2.64].forEach((my) => {
    [-1.14, 1.14].forEach((mz) => {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.05, 0.06), MAT.goldTrim);
      hBar.position.set(0, my, mz); g.add(hBar);
    });
    [-1.09, 1.09].forEach((mx) => {
      const sBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 2.26), MAT.goldTrim);
      sBar.position.set(mx, my, 0); g.add(sBar);
    });
  });
  const valance = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.34, 2.68), crimsonValance);
  valance.position.y = 3.44; g.add(valance);
  const valanceTrim = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.08, 2.74), MAT.goldTrim);
  valanceTrim.position.y = 3.26; g.add(valanceTrim);

  // Double-Tier Curved Imperial Pyramidal Gilded Roof with Four Upturned Corner Ridges & Flame Finial (重檐曲坡攒尖金顶)
  const lowerEave = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 2.52, 0.72, 4).rotateY(Math.PI / 4), MAT.goldTile);
  lowerEave.position.y = 3.96; lowerEave.castShadow = true; g.add(lowerEave);
  const lowerSnow = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 2.38, 0.24, 4).rotateY(Math.PI / 4), MAT.snowTile);
  lowerSnow.position.y = 4.18; g.add(lowerSnow);
  const upperNeck = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.42, 1.56), MAT.crimson);
  upperNeck.position.y = 4.46; g.add(upperNeck);
  const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(1.46, 0.96, 4).rotateY(Math.PI / 4), MAT.goldTile);
  upperRoof.position.y = 5.12; upperRoof.castShadow = true; g.add(upperRoof);
  const upperSnow = new THREE.Mesh(new THREE.ConeGeometry(1.28, 0.46, 4).rotateY(Math.PI / 4), MAT.snowTile);
  upperSnow.position.y = 5.32; g.add(upperSnow);
  // Four gilded corner hip-ridges with upturned dragon tips (四脊翘角)
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.55), MAT.goldTrim);
    ridge.position.set(sx * 1.24, 3.96, sz * 1.24);
    ridge.rotation.y = Math.atan2(sx, sz);
    ridge.rotation.x = 0.42;
    g.add(ridge);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 6), MAT.goldTrim);
    tip.position.set(sx * 1.78, 3.74, sz * 1.78);
    tip.rotation.z = -sx * 0.45; tip.rotation.x = sz * 0.45;
    g.add(tip);
    // V18.2 Upper pyramidal roof gilded hip-ridge ribs (上层攒尖金顶四道鎏金垂脊)
    const upRidge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.18), MAT.goldTrim);
    upRidge.position.set(sx * 0.56, 5.14, sz * 0.56);
    upRidge.rotation.y = Math.atan2(sx, sz);
    upRidge.rotation.x = 0.68;
    g.add(upRidge);
  });
  // Gilded lotus-base flame pearl finial (火焰宝珠刹)
  const finialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.22, 12), MAT.goldTrim);
  finialBase.position.y = 5.64; g.add(finialBase);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), MAT.goldTrim);
  finial.position.y = 5.88; g.add(finial);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 8), MAT.goldTrim);
  spire.position.y = 6.26; g.add(spire);

  addGlowHalo(ctx, g, 0, 2.45, 1.32, 0xffaa42, 3.8, 0.68);
  registerLantern(g, 0, 2.65, 1.68, 1.55, 22, 0xffaa42);
  return g;
}

// V13.4 High-Poly Ming Imperial Five-Color Dragon Ceremonial Banner Standard with Lotus Plinth & Tassels (大明莲座鎏金五色龙纛仪仗旗)
function createImperialDragonBanner(ctx, clothHex = 0xa8241c) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 0.32, 8), MAT.marble);
  base1.position.y = 0.16; g.add(base1);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.40, 0.24, 8), MAT.goldTrim);
  base2.position.y = 0.42; g.add(base2);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 6.2, 8), MAT.crimson);
  pole.position.y = 3.42; pole.castShadow = true; g.add(pole);
  const spear = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.62, 6), MAT.goldTrim);
  spear.position.y = 6.78; g.add(spear);
  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.56, 6).rotateZ(Math.PI / 2), MAT.goldTrim);
  crossbar.position.set(0.72, 5.82, 0); g.add(crossbar);
  const tipBall = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), MAT.goldTrim);
  tipBall.position.set(1.52, 5.82, 0); g.add(tipBall);
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.065, 0.44, 6), MAT.crimson);
  tassel.position.set(1.48, 5.52, 0); g.add(tassel);

  const clothMat = new THREE.MeshStandardMaterial({
    color: clothHex, roughness: 0.68, side: THREE.DoubleSide, emissive: clothHex, emissiveIntensity: 0.18
  });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 3.28), clothMat);
  cloth.position.set(0.70, 4.16, 0); cloth.castShadow = true; g.add(cloth);
  const crest = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 6, 16), MAT.goldTrim);
  crest.position.set(0.70, 4.42, 0.02); g.add(crest);
  const goldBorder = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.12, 0.05), MAT.goldTrim);
  goldBorder.position.set(0.70, 2.54, 0); g.add(goldBorder);
  return { group: g, cloth };
}

// V9.9 High-Poly Ming Civil & Military Court Official in Panling Robe holding Ivory Tablet (大明文武百官高模)
function createMingCourtOfficial(ctx, isCivil = true) {
  const { MAT } = ctx;
  return createRealisticFigure({
    robeHex: isCivil ? 0x9b221e : 0x223c5c,
    trimHex: 0xf0ece2,
    style: 'ming_official',
    isCivil,
    hasBeard: true,
    goldMat: MAT.goldTrim,
    crimsonMat: MAT.crimson,
    marbleMat: MAT.marble,
    jadeMat: MAT.jade
  });
}

// V13.4 High-Poly Ming Zhonghe Shaoyue Snow-Dusted Imperial Chime-Bell Rack with Lion Bases & Curved Canopy (大明中和韶乐覆雪伏狮金编钟架高模)
function createMingImperialMusicRack(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  [-1.78, 1.78].forEach((px) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.24, 1.24), MAT.marble);
    plinth.position.set(px, 0.12, 0); plinth.receiveShadow = true; g.add(plinth);
    const lion = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.46, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
    lion.position.set(px, 0.42, 0); lion.castShadow = true; g.add(lion);
    const lHead = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 8), MAT.goldTrim);
    lHead.position.set(px, 0.54, 0.36); g.add(lHead);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.25, 10), MAT.crimson);
    post.position.set(px, 2.10, 0); post.castShadow = true; g.add(post);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.036, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    collar.position.set(px, 1.25, 0); g.add(collar);
  });
  [1.92, 3.12].forEach((by) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.18, 0.22), MAT.crimson);
    beam.position.set(0, by, 0); beam.castShadow = true; g.add(beam);
    const gold = new THREE.Mesh(new THREE.BoxGeometry(4.62, 0.065, 0.25), MAT.goldTrim);
    gold.position.set(0, by + 0.11, 0); g.add(gold);
    [-2.34, 2.34].forEach((dx) => {
      const dragon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), MAT.goldTrim);
      dragon.scale.set(1.3, 0.9, 0.85); dragon.position.set(dx, by + 0.05, 0); g.add(dragon);
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.055, 0.38, 6), MAT.crimson);
      tassel.position.set(dx * 0.95, by - 0.24, 0); g.add(tassel);
    });
  });
  // Curved snow-dusted imperial glazed canopy roof crowning the chime rack
  const canopy = createCurvedChineseRoof(ctx, 4.95, 1.55, 0.86, MAT.snowTile, MAT.goldTrim);
  canopy.position.set(0, 3.68, 0); g.add(canopy);
  // V19.2 Gilded plinth coping frames, upper post capital collars & canopy ridge pearl on Ming Imperial Music Rack
  [-1.78, 1.78].forEach((px) => {
    const pGold = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.055, 1.30), MAT.goldTrim);
    pGold.position.set(px, 0.25, 0); g.add(pGold);
    const topCap = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.034, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    topCap.position.set(px, 3.60, 0); g.add(topCap);
  });
  const mPearl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), MAT.goldTrim);
  mPearl.position.set(0, 4.60, 0); g.add(mPearl);

  // 14 suspended almond-sectioned gilded bronze Yongzhong bells across 2 tiers
  [
    { y: 3.12, count: 8, sc: 0.72 },
    { y: 1.92, count: 6, sc: 0.94 }
  ].forEach((tier) => {
    for (let i = 0; i < tier.count; i++) {
      const t = i / (tier.count - 1);
      const bx = -1.36 + t * 2.72;
      const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 6), MAT.goldTrim);
      hook.position.set(bx, tier.y - 0.14, 0); g.add(hook);
      const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.10 * tier.sc, 0.17 * tier.sc, 0.56 * tier.sc, 10), MAT.goldTrim);
      bell.scale.set(1.16, 1.0, 0.76);
      bell.position.set(bx, tier.y - 0.20 - 0.28 * tier.sc, 0); bell.castShadow = true; g.add(bell);
    }
  });
  return g;
}

// V8.4 Ming/Qing Taiping Youxiang Gilded Bronze Treasure Elephant on Snow-Dusted Marble Plinth (太和殿太平有象鎏金铜象)
// V24.1 Museum-Grade Ming/Qing Cloisonné & Gilded-Bronze Taihe Imperial Treasure Elephant (太和殿景泰蓝鎏金太平有象宝象高模)
function createImperialTreasureElephant(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xdca84a, roughness: 0.26, metalness: 0.86 });
  const bronzeDark = new THREE.MeshStandardMaterial({ color: 0x564028, roughness: 0.42, metalness: 0.68 });
  const cloisonneMat = new THREE.MeshStandardMaterial({ color: 0x1b7a7e, roughness: 0.30, metalness: 0.34 });
  const saddleMat = new THREE.MeshStandardMaterial({ color: 0x9b1d1c, roughness: 0.56, metalness: 0.14 });
  const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf6ebd6, roughness: 0.28, metalness: 0.08 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x161210, roughness: 0.16, metalness: 0.35 });

  // 1. 3-Tier Carved White Marble Xumizuo Plinth with Gilded Waist & Snow Dust (三层汉白玉须弥座与覆雪台面)
  const plinthBase = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.34, 3.42), MAT.marble);
  plinthBase.position.y = 0.17; plinthBase.castShadow = true; plinthBase.receiveShadow = true; g.add(plinthBase);
  const plinthWaist = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.56, 2.98), MAT.marble);
  plinthWaist.position.y = 0.62; plinthWaist.castShadow = true; g.add(plinthWaist);
  const waistBand = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.08, 3.04), goldMat);
  waistBand.position.y = 0.62; g.add(waistBand);
  const plinthTop = new THREE.Mesh(new THREE.BoxGeometry(2.50, 0.22, 3.26), MAT.marble);
  plinthTop.position.y = 1.01; plinthTop.castShadow = true; g.add(plinthTop);
  const snow = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.06, 3.30), MAT.snowGround);
  snow.position.y = 1.15; g.add(snow);
  [[-1.16, -1.52], [1.16, -1.52], [-1.16, 1.52], [1.16, 1.52]].forEach(([cx, cz]) => {
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), goldMat);
    fin.position.set(cx, 1.22, cz); g.add(fin);
  });

  // 2. Sculpted Columnar Elephant Legs with Knee Joints, Ivory Toenails & Cloisonné Anklets (解剖象足与珐琅脚钏)
  [[-0.46, 0.68], [0.46, 0.68], [-0.46, -0.68], [0.46, -0.68]].forEach(([lx, lz]) => {
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.64, 14), goldMat);
    upper.position.set(lx, 1.88, lz); upper.castShadow = true; g.add(upper);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.225, 12, 10), goldMat);
    knee.position.set(lx, 1.58, lz + 0.02); g.add(knee);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.44, 14), goldMat);
    lower.position.set(lx, 1.40, lz); lower.castShadow = true; g.add(lower);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.14, 14), bronzeDark);
    pad.position.set(lx, 1.23, lz); g.add(pad);
    const anklet = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.036, 8, 16).rotateX(Math.PI / 2), cloisonneMat);
    anklet.position.set(lx, 1.34, lz); g.add(anklet);
    const ankletGold = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.020, 6, 16).rotateX(Math.PI / 2), goldMat);
    ankletGold.position.set(lx, 1.38, lz); g.add(ankletGold);
    for (let ni = -1.5; ni <= 1.5; ni += 1) {
      const na = ni * 0.34;
      const nail = new THREE.Mesh(new THREE.SphereGeometry(0.044, 7, 6), ivoryMat);
      nail.scale.set(0.95, 0.72, 0.75);
      nail.position.set(lx + Math.sin(na) * 0.24, 1.21, lz + Math.cos(na) * 0.24);
      g.add(nail);
    }
  });

  // 3. Anatomical LatheGeometry Gilded-Bronze Barrel Torso & Tufted Tail (饱满象躯与流苏长尾)
  const bodyPts = [
    new THREE.Vector2(0.01, -1.24),
    new THREE.Vector2(0.44, -1.14),
    new THREE.Vector2(0.76, -0.88),
    new THREE.Vector2(0.88, -0.44),
    new THREE.Vector2(0.91, 0.04),
    new THREE.Vector2(0.89, 0.54),
    new THREE.Vector2(0.78, 0.92),
    new THREE.Vector2(0.50, 1.16),
    new THREE.Vector2(0.01, 1.24)
  ];
  const bodyGeo = new THREE.LatheGeometry(bodyPts, 24);
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, goldMat);
  body.scale.set(0.92, 0.94, 1.0);
  body.position.set(0, 2.38, -0.04);
  body.castShadow = true;
  g.add(body);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.42, -1.22),
    new THREE.Vector3(0, 2.02, -1.40),
    new THREE.Vector3(0.03, 1.62, -1.38)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.042, 8, false), bronzeDark));
  const tailTuft = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 8).rotateX(Math.PI), bronzeDark);
  tailTuft.position.set(0.03, 1.50, -1.38); g.add(tailTuft);

  // 4. Body-Hugging Contoured Crimson-Cloisonné Saddlecloth with Gold Tassels & Chest Strap (贴身宝相花锦缎鞍鞯)
  const caparison = new THREE.Mesh(
    new THREE.CylinderGeometry(0.94, 0.94, 1.52, 26, 1, true, -Math.PI * 0.60, Math.PI * 1.20).rotateX(Math.PI / 2),
    saddleMat
  );
  caparison.scale.set(0.95, 0.97, 1.0);
  caparison.position.set(0, 2.40, -0.04);
  caparison.castShadow = true;
  g.add(caparison);

  [-1, 1].forEach((side) => {
    const borderCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.85, 2.08, -0.78),
      new THREE.Vector3(side * 0.88, 2.05, -0.04),
      new THREE.Vector3(side * 0.85, 2.08, 0.70)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(borderCurve, 12, 0.036, 8, false), goldMat));
    const medRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.030, 8, 16).rotateY(Math.PI / 2), goldMat);
    medRing.position.set(side * 0.90, 2.42, -0.04); g.add(medRing);
    const medGem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 14).rotateZ(Math.PI / 2), cloisonneMat);
    medGem.position.set(side * 0.89, 2.42, -0.04); g.add(medGem);
    const medBoss = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), goldMat);
    medBoss.position.set(side * 0.92, 2.42, -0.04); g.add(medBoss);
    for (let ti = -3; ti <= 3; ti++) {
      const tas = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.16, 6), goldMat);
      tas.position.set(side * 0.87, 1.94, -0.04 + ti * 0.21); g.add(tas);
    }
  });

  const chestStrap = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.036, 8, 20, Math.PI).rotateX(Math.PI / 2), goldMat);
  chestStrap.position.set(0, 2.34, 0.62); g.add(chestStrap);
  [-0.38, 0, 0.38].forEach((cx) => {
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), goldMat);
    bell.position.set(cx, 2.26, 1.36 - Math.abs(cx) * 0.32); g.add(bell);
    const cTas = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.17, 6), saddleMat);
    cTas.position.set(cx, 2.13, 1.36 - Math.abs(cx) * 0.32); g.add(cTas);
  });

  // 5. Twelve-Petal Gilded Lotus Throne & Cloisonné Twin-Handled Treasure Vase (十二瓣仰莲座与景泰蓝双耳宝瓶)
  const throneBase = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.65, 0.14, 16), saddleMat);
  throneBase.position.set(0, 3.22, -0.04); g.add(throneBase);
  for (let pi = 0; pi < 12; pi++) {
    const ang = (pi / 12) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), goldMat);
    petal.scale.set(0.82, 1.22, 0.36);
    petal.position.set(Math.cos(ang) * 0.56, 3.32, -0.04 + Math.sin(ang) * 0.56);
    petal.rotation.y = -ang + Math.PI / 2;
    petal.rotation.x = 0.36;
    g.add(petal);
  }
  const vasePts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.29, 0.04),
    new THREE.Vector2(0.22, 0.14), new THREE.Vector2(0.42, 0.38),
    new THREE.Vector2(0.38, 0.62), new THREE.Vector2(0.16, 0.80),
    new THREE.Vector2(0.15, 0.94), new THREE.Vector2(0.27, 1.06)
  ];
  const vase = new THREE.Mesh(new THREE.LatheGeometry(vasePts, 24), goldMat);
  vase.position.set(0, 3.36, -0.04); vase.castShadow = true; g.add(vase);
  const vaseBand = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.034, 8, 22).rotateX(Math.PI / 2), cloisonneMat);
  vaseBand.position.set(0, 3.76, -0.04); g.add(vaseBand);
  [-1, 1].forEach((s) => {
    const hCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.18, 4.24, -0.04),
      new THREE.Vector3(s * 0.40, 4.18, -0.04),
      new THREE.Vector3(s * 0.46, 3.92, -0.04),
      new THREE.Vector3(s * 0.36, 3.76, -0.04)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(hCurve, 12, 0.026, 7, false), goldMat));
  });
  const gem = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), MAT.lantern);
  gem.scale.set(1.0, 1.18, 1.0);
  gem.position.set(0, 4.54, -0.04); g.add(gem);
  const gemTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 8), goldMat);
  gemTip.position.set(0, 4.78, -0.04); g.add(gemTip);
  addGlowHalo(ctx, g, 0, 4.56, -0.04, 0xffaa42, 1.45, 0.34);

  // 6. Sculpted Asian Elephant Twin-Domed Head, Imperial Diadem, Tapered Ivory Tusks & Articulated Trunk (象首金冠与弯月象牙)
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 2.78, 1.14);
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.56, 18, 14), goldMat);
  cranium.scale.set(0.95, 1.05, 0.94); cranium.castShadow = true; headGrp.add(cranium);
  [-0.18, 0.18].forEach((dx) => {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), goldMat);
    dome.position.set(dx, 0.42, -0.04); headGrp.add(dome);
  });
  // Imperial 5-petal cloisonné-inlaid forehead crown
  const diadem = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.032, 8, 22).rotateX(Math.PI / 2), goldMat);
  diadem.position.set(0, 0.34, 0.08); diadem.rotation.x = 0.24; headGrp.add(diadem);
  [-0.22, -0.11, 0, 0.11, 0.22].forEach((cx, idx) => {
    const h = idx === 2 ? 0.28 : (Math.abs(idx - 2) === 1 ? 0.22 : 0.16);
    const petal = new THREE.Mesh(new THREE.ConeGeometry(0.056, h, 5), goldMat);
    petal.position.set(cx, 0.42 + h * 0.42, 0.40 - Math.abs(cx) * 0.35);
    petal.rotation.x = 0.16; headGrp.add(petal);
  });
  const browGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), cloisonneMat);
  browGem.position.set(0, 0.30, 0.52); headGrp.add(browGem);

  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), eyeMat);
    eye.position.set(s * 0.41, 0.04, 0.36); headGrp.add(eye);
    const eyeRim = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 6, 12), bronzeDark);
    eyeRim.position.set(s * 0.405, 0.04, 0.36); eyeRim.rotation.y = s * 0.82; headGrp.add(eyeRim);

    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), bronzeDark);
    ear.scale.set(0.20, 1.12, 0.90);
    ear.position.set(s * 0.58, 0.02, -0.14);
    ear.rotation.set(0.06, -s * 0.44, -s * 0.10);
    ear.castShadow = true; headGrp.add(ear);
    const earRim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.022, 6, 16), goldMat);
    earRim.scale.set(0.88, 1.06, 0.30);
    earRim.position.set(s * 0.60, 0.02, -0.11);
    earRim.rotation.set(0.06, s * (Math.PI / 2 - 0.44), -s * 0.10);
    headGrp.add(earRim);

    // Tapered curved ivory tusk with gilded collar bands
    const tuskPts = [
      new THREE.Vector3(s * 0.24, -0.22, 0.38),
      new THREE.Vector3(s * 0.34, -0.34, 0.68),
      new THREE.Vector3(s * 0.32, -0.26, 0.98),
      new THREE.Vector3(s * 0.24, -0.06, 1.18)
    ];
    const tuskCurve = new THREE.CatmullRomCurve3(tuskPts);
    const tSegs = 12;
    for (let ti = 0; ti < tSegs; ti++) {
      const p0 = tuskCurve.getPoint(ti / tSegs);
      const p1 = tuskCurve.getPoint((ti + 1) / tSegs);
      const r0 = 0.056 * (1 - (ti / tSegs) * 0.85);
      const r1 = 0.056 * (1 - ((ti + 1) / tSegs) * 0.85);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(0.006, r1), Math.max(0.008, r0), p0.distanceTo(p1) * 1.08, 8), ivoryMat);
      seg.position.copy(p0).lerp(p1, 0.5);
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
      headGrp.add(seg);
    }
    [0.24, 0.54].forEach((u) => {
      const p = tuskCurve.getPoint(u);
      const tang = tuskCurve.getTangent(u);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.054 * (1 - u * 0.65), 0.014, 6, 12), goldMat);
      ring.position.copy(p);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tang);
      headGrp.add(ring);
    });
  });

  // Tapered S-curved upturned auspicious trunk with skin-fold rings
  const trunkPts = [
    new THREE.Vector3(0, -0.06, 0.44),
    new THREE.Vector3(0, -0.46, 0.64),
    new THREE.Vector3(0, -0.88, 0.62),
    new THREE.Vector3(0, -1.04, 0.78),
    new THREE.Vector3(0, -0.84, 0.94)
  ];
  const trunkCurve = new THREE.CatmullRomCurve3(trunkPts);
  const trSegs = 14;
  for (let i = 0; i < trSegs; i++) {
    const p0 = trunkCurve.getPoint(i / trSegs);
    const p1 = trunkCurve.getPoint((i + 1) / trSegs);
    const r0 = 0.165 * (1 - (i / trSegs) * 0.58);
    const r1 = 0.165 * (1 - ((i + 1) / trSegs) * 0.58);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, p0.distanceTo(p1) * 1.12, 10), goldMat);
    seg.position.copy(p0).lerp(p1, 0.5);
    seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
    seg.castShadow = true;
    headGrp.add(seg);
    if (i % 3 === 1) {
      const fold = new THREE.Mesh(new THREE.TorusGeometry(r0 * 1.03, 0.012, 6, 12), bronzeDark);
      fold.position.copy(p0);
      fold.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p1.clone().sub(p0).normalize());
      headGrp.add(fold);
    }
  }
  g.add(headGrp);
  return g;
}


// V11.7 High-Poly Sculpted Imperial Cloisonné Planter & Gnarled Winter Red-Plum Bonsai ("红墙白雪映红梅")
function createImperialPlumPlanter(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: 0x1b4f6e, roughness: 0.28, metalness: 0.48 });
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x2f1d16, roughness: 0.94, metalness: 0.04 });
  const plumMats = [
    new THREE.MeshStandardMaterial({ color: 0xd8324a, emissive: 0x5c0e1c, emissiveIntensity: 0.34, roughness: 0.58 }),
    new THREE.MeshStandardMaterial({ color: 0xf46b82, emissive: 0x6b1424, emissiveIntensity: 0.36, roughness: 0.55 }),
    new THREE.MeshStandardMaterial({ color: 0xb41d34, emissive: 0x480914, emissiveIntensity: 0.3, roughness: 0.62 }),
    new THREE.MeshStandardMaterial({ color: 0xff9aae, emissive: 0x6e1f2e, emissiveIntensity: 0.28, roughness: 0.54 })
  ];

  // Octagonal Carved White Marble Xumizuo Stand (汉白玉八角须弥座)
  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 0.22, 8), MAT.marble);
  standBase.position.y = 0.11; standBase.castShadow = true; g.add(standBase);
  const standWaist = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.64, 0.26, 8), MAT.marble);
  standWaist.position.y = 0.35; g.add(standWaist);
  const standTop = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.68, 0.12, 8), MAT.marble);
  standTop.position.y = 0.54; g.add(standTop);
  // V18.7 Gilded Sumeru waist band, top coping ring & 4 corner foot brackets on marble stand
  const standWaistGold = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.028, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  standWaistGold.position.y = 0.35; standWaistGold.rotation.y = Math.PI / 8; g.add(standWaistGold);
  const standTopGold = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.032, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  standTopGold.position.y = 0.60; standTopGold.rotation.y = Math.PI / 8; g.add(standTopGold);
  for (let fb = 0; fb < 4; fb++) {
    const fa = (fb / 4) * Math.PI * 2 + Math.PI / 4;
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.14), MAT.goldTrim);
    bracket.position.set(Math.cos(fa) * 0.72, 0.23, Math.sin(fa) * 0.72); g.add(bracket);
  }

  // Cloisonné Octagonal Glazed Planter with Gilded Rim, Foot Band & Taotie Bosses (景泰蓝八角海棠盆)
  const potProfile = [
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.56, 0.14),
    new THREE.Vector2(0.74, 0.48),
    new THREE.Vector2(0.82, 0.68),
    new THREE.Vector2(0.86, 0.74),
    new THREE.Vector2(0.76, 0.74)
  ];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potProfile, 8), potMat);
  pot.position.y = 0.58; pot.castShadow = true; g.add(pot);
  const goldRim = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.048, 8, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  goldRim.position.y = 1.31; goldRim.rotation.y = Math.PI / 8; g.add(goldRim);
  const goldWaist = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.028, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  goldWaist.position.y = 0.88; goldWaist.rotation.y = Math.PI / 8; g.add(goldWaist);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), MAT.goldTrim);
    boss.position.set(Math.sin(a) * 0.76, 1.08, Math.cos(a) * 0.76); g.add(boss);
  }
  // Snow-Dusted Soil Mound inside Planter
  const snowMound = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 8), MAT.snowGround);
  snowMound.scale.set(1.0, 0.24, 1.0); snowMound.position.y = 1.28; g.add(snowMound);

  // Gnarled Ancient Plum Trunk & Spreading Organic Branches via CatmullRomCurve3 (苍劲古梅虬枝)
  const addBranch = (pts, rStart, rEnd) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, (rStart + rEnd) * 0.5, 7, false), barkMat);
    tube.castShadow = true; g.add(tube);
    return curve;
  };
  addBranch([[0, 1.26, 0], [-0.14, 1.62, 0.06], [0.08, 2.04, -0.05], [-0.04, 2.48, 0.08], [0.14, 2.86, 0.02]], 0.14, 0.055);
  const bLeft = addBranch([[-0.06, 1.88, 0.03], [-0.46, 2.18, 0.18], [-0.88, 2.44, 0.26], [-1.18, 2.58, 0.16]], 0.075, 0.024);
  const bRight = addBranch([[0.06, 2.02, -0.04], [0.48, 2.34, -0.14], [0.92, 2.58, -0.22], [1.22, 2.74, -0.08]], 0.07, 0.024);
  const bFront = addBranch([[0.0, 2.26, 0.04], [-0.22, 2.56, 0.44], [-0.42, 2.72, 0.74]], 0.055, 0.02);
  const bBack = addBranch([[0.04, 2.32, -0.04], [0.28, 2.64, -0.42], [0.46, 2.88, -0.68]], 0.052, 0.02);
  const bCrown = addBranch([[0.08, 2.66, 0.04], [0.34, 3.04, 0.16], [0.56, 3.24, 0.12]], 0.045, 0.018);
  const bCrownL = addBranch([[-0.04, 2.54, 0.08], [-0.36, 2.94, -0.12], [-0.62, 3.16, -0.18]], 0.044, 0.018);

  // V23.0 Delicate 5-Petal Cupped Winter Red-Plum Blossoms, Crimson Buds & Gold Stamens (疏影横斜五瓣红梅吐蕊)
  const petalGeo = new THREE.SphereGeometry(0.048, 8, 6);
  petalGeo.scale(1.0, 0.42, 1.12);
  const budGeo = new THREE.SphereGeometry(0.034, 8, 6);
  budGeo.scale(0.85, 1.35, 0.85);
  const stamenGeo = new THREE.SphereGeometry(0.020, 6, 5);
  const stamenMat = new THREE.MeshStandardMaterial({ color: 0xffe072, emissive: 0x8a5b08, emissiveIntensity: 0.45, roughness: 0.4 });

  const makePlumFlower = (mat, scaleVal) => {
    const fl = new THREE.Group();
    for (let pi = 0; pi < 5; pi++) {
      const pa = (pi / 5) * Math.PI * 2;
      const pet = new THREE.Mesh(petalGeo, mat);
      pet.position.set(Math.cos(pa) * 0.046, 0.012, Math.sin(pa) * 0.046);
      pet.rotation.set(Math.sin(pa) * 0.34, -pa, -Math.cos(pa) * 0.34);
      fl.add(pet);
    }
    const core = new THREE.Mesh(stamenGeo, stamenMat);
    core.position.y = 0.018;
    fl.add(core);
    fl.scale.setScalar(scaleVal);
    return fl;
  };

  const branches = [bLeft, bRight, bFront, bBack, bCrown, bCrownL];
  let seed = 1;
  branches.forEach((curve, bi) => {
    const steps = bi < 2 ? 7 : 5;
    for (let s = 1; s <= steps; s++) {
      const t = 0.24 + (s / steps) * 0.76;
      const pt = curve.getPoint(t);
      const count = 3 + (s % 2);
      for (let k = 0; k < count; k++) {
        seed = (seed * 16807) % 2147483647;
        const rx = ((seed % 100) / 100 - 0.5) * 0.28;
        seed = (seed * 16807) % 2147483647;
        const ry = ((seed % 100) / 100 - 0.30) * 0.22;
        seed = (seed * 16807) % 2147483647;
        const rz = ((seed % 100) / 100 - 0.5) * 0.28;
        const mat = plumMats[(bi + s + k) % plumMats.length];
        if (k === count - 1) {
          const bud = new THREE.Mesh(budGeo, plumMats[2]);
          bud.position.set(pt.x + rx, pt.y + ry, pt.z + rz);
          bud.rotation.set(rx * 3, ry * 3, rz * 3);
          g.add(bud);
        } else {
          const fl = makePlumFlower(mat, 0.82 + (seed % 5) * 0.14);
          fl.position.set(pt.x + rx, pt.y + ry, pt.z + rz);
          fl.rotation.set((rx * 4.5), (ry * 6.0), (rz * 4.5));
          g.add(fl);
        }
      }
      if (s % 3 === 0) {
        const snowDot = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), MAT.snowTile);
        snowDot.scale.set(1.35, 0.48, 1.1);
        snowDot.position.set(pt.x, pt.y + 0.052, pt.z);
        g.add(snowDot);
      }
    }
  });
  return g;
}

// V24.1 Museum-Grade Ming/Qing Gilded-Bronze & Cloisonné Taihe Hall Luduan Incense-Burner Beast (太和殿鎏金掐丝珐琅甪端瑞兽熏炉高模)
function createGildedLuduanBeast(ctx, side = 1) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe0ab49, roughness: 0.24, metalness: 0.88 });
  const goldBright = new THREE.MeshStandardMaterial({ color: 0xf4c868, roughness: 0.20, metalness: 0.90 });
  const bronzeDark = new THREE.MeshStandardMaterial({ color: 0x4d3822, roughness: 0.40, metalness: 0.72 });
  const cloisonneMat = new THREE.MeshStandardMaterial({ color: 0x1b7b7f, roughness: 0.30, metalness: 0.34 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x9e1f1c, roughness: 0.45, metalness: 0.16 });
  const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf6ebd6, roughness: 0.28, metalness: 0.08 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x14100e, roughness: 0.14, metalness: 0.40 });

  // 1. 3-Tier Carved White Marble Xumizuo Pedestal with Gilded Waist, Corner Finials & Snow Cap (汉白玉须弥座与覆雪台)
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(2.20, 0.34, 1.72), MAT.marble);
  base1.position.y = 0.17; base1.castShadow = true; base1.receiveShadow = true; g.add(base1);
  const base2 = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.62, 1.34), MAT.marble);
  base2.position.y = 0.65; base2.castShadow = true; g.add(base2);
  const waistGold = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.08, 1.40), goldMat);
  waistGold.position.y = 0.65; g.add(waistGold);
  const base3 = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.28, 1.58), MAT.marble);
  base3.position.y = 1.10; base3.castShadow = true; g.add(base3);
  const snowCap = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.08, 1.62), MAT.snowTile);
  snowCap.position.y = 1.28; g.add(snowCap);
  [[-0.94, -0.70], [0.94, -0.70], [-0.94, 0.70], [0.94, 0.70]].forEach(([cx, cz]) => {
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), goldMat);
    fin.position.set(cx, 1.35, cz); g.add(fin);
  });

  // 2. Muscular Seated Qilin-Lion Torso with Dorsal Spine Ridge & Ceremonial Cloisonné Collar (雄健甪端躯干与珐琅璎珞项圈)
  const torsoPts = [
    new THREE.Vector2(0.01, -0.74),
    new THREE.Vector2(0.28, -0.66),
    new THREE.Vector2(0.44, -0.42),
    new THREE.Vector2(0.46, -0.06),
    new THREE.Vector2(0.54, 0.34),
    new THREE.Vector2(0.48, 0.64),
    new THREE.Vector2(0.26, 0.78),
    new THREE.Vector2(0.01, 0.84)
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 22);
  torsoGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(torsoGeo, goldMat);
  body.scale.set(0.92, 0.96, 1.0);
  body.position.set(0, 2.04, -0.04);
  body.rotation.x = -0.18;
  body.castShadow = true;
  g.add(body);

  // Sculpted dorsal spine ridges along the back
  for (let si = 0; si < 5; si++) {
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 5), goldBright);
    ridge.position.set(0, 2.48 - si * 0.04, 0.24 - si * 0.18);
    ridge.rotation.x = -0.35;
    g.add(ridge);
  }

  // Ceremonial gilded & cloisonné breastplate collar with hanging chest bell & tassels
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.052, 8, 22).rotateX(Math.PI / 2), cloisonneMat);
  collar.position.set(0, 2.24, 0.42); collar.rotation.x = 0.62; g.add(collar);
  const collarGold = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.024, 6, 22).rotateX(Math.PI / 2), goldBright);
  collarGold.position.set(0, 2.21, 0.44); collarGold.rotation.x = 0.62; g.add(collarGold);
  const chestBell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), goldBright);
  chestBell.position.set(0, 1.98, 0.72); g.add(chestBell);
  const bellBand = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.018, 6, 14).rotateX(Math.PI / 2), crimsonMat);
  bellBand.position.set(0, 1.98, 0.72); g.add(bellBand);
  [-0.22, 0, 0.22].forEach((tx) => {
    const ruyi = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.16, 6).rotateX(Math.PI), crimsonMat);
    ruyi.position.set(tx, 1.82 + Math.abs(tx) * 0.2, 0.68 - Math.abs(tx) * 0.22);
    g.add(ruyi);
  });

  // Sculpted Flame-Scroll Shoulder Wings hugging the fore-flanks (肩翼鎏金祥云焰纹)
  [-1, 1].forEach((s) => {
    for (let wi = 0; wi < 3; wi++) {
      const wingCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.46, 2.12 - wi * 0.07, 0.22 - wi * 0.06),
        new THREE.Vector3(s * (0.64 + wi * 0.04), 2.24 - wi * 0.09, -0.02 - wi * 0.10),
        new THREE.Vector3(s * (0.56 + wi * 0.03), 2.38 - wi * 0.08, -0.26 - wi * 0.12)
      ]);
      const wMesh = new THREE.Mesh(new THREE.TubeGeometry(wingCurve, 10, 0.044 - wi * 0.008, 7, false), wi === 1 ? cloisonneMat : goldBright);
      wMesh.castShadow = true;
      g.add(wMesh);
    }
  });

  // 3. Articulated Muscular Legs with Flame-Scroll Knee Tufts & Four-Clawed Lion Paws (四肢雕爪与肘部火焰卷纹)
  const legSpecs = [
    { x: -0.34, z: 0.42, front: true },
    { x:  0.34, z: 0.42, front: true },
    { x: -0.36, z: -0.44, front: false },
    { x:  0.36, z: -0.44, front: false }
  ];
  legSpecs.forEach(({ x, z, front }) => {
    const s = x < 0 ? -1 : 1;
    const upper = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), goldMat);
    upper.scale.set(0.86, 1.32, 1.02);
    upper.position.set(x, front ? 1.94 : 1.88, z - (front ? 0.04 : 0.02));
    upper.castShadow = true;
    g.add(upper);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.13, 0.50, 12), goldMat);
    lower.position.set(x, 1.62, z + (front ? 0.04 : -0.04));
    lower.rotation.x = front ? 0.10 : -0.14;
    lower.castShadow = true;
    g.add(lower);

    // Flame-scroll fetlock tuft behind each joint
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.20, 6), goldBright);
    tuft.position.set(x + s * 0.03, 1.72, z - 0.14);
    tuft.rotation.x = -0.65;
    g.add(tuft);

    // Sculpted 4-clawed imperial lion paw resting firmly on snowCap (y = 1.32)
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.155, 10, 8), bronzeDark);
    paw.scale.set(1.02, 0.56, 1.24);
    paw.position.set(x, 1.38, z + 0.08);
    g.add(paw);
    for (let ci = -1.5; ci <= 1.5; ci += 1) {
      const ca = ci * 0.34;
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.11, 5), goldBright);
      claw.position.set(x + Math.sin(ca) * 0.13, 1.36, z + 0.14 + Math.cos(ca) * 0.13);
      claw.rotation.x = Math.PI * 0.55;
      claw.rotation.z = -ca;
      g.add(claw);
    }
  });

  // 4. Sculpted Neck with Spiral Mane Curls & Expressive Dragon-Qilin Head (螺髻鬃毛与独角昂首龙狮面)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.48, 14), goldMat);
  neck.position.set(0, 2.48, 0.34); neck.rotation.x = 0.28; neck.castShadow = true; g.add(neck);

  // Spiral mane curls framing the neck & nape
  for (let mi = 0; mi < 10; mi++) {
    const ang = (mi / 10) * Math.PI * 2;
    if (Math.sin(ang) > 0.65) continue; // leave front throat open
    const curl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), mi % 2 === 0 ? goldBright : goldMat);
    curl.position.set(Math.cos(ang) * 0.28, 2.50 + Math.sin(ang) * 0.08, 0.28 + Math.sin(ang) * 0.22);
    g.add(curl);
  }

  const headGrp = new THREE.Group();
  headGrp.position.set(0, 2.80, 0.52);

  // Cranium & sculpted cheeks
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 14), goldMat);
  cranium.scale.set(1.06, 0.94, 1.08); cranium.castShadow = true; headGrp.add(cranium);

  // Sculpted upper muzzle with flared ruyi nostrils (replaces boxy snout)
  const upperJaw = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), goldMat);
  upperJaw.scale.set(1.12, 0.72, 1.08);
  upperJaw.position.set(0, -0.05, 0.28);
  headGrp.add(upperJaw);
  [-0.12, 0.12].forEach((nx) => {
    const nostril = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.020, 6, 12), goldBright);
    nostril.position.set(nx, -0.01, 0.46);
    nostril.rotation.y = nx > 0 ? 0.35 : -0.35;
    headGrp.add(nostril);
  });

  // Open roaring lower jaw with ivory fangs & crimson tongue (熏炉吐烟张口)
  const lowerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 8), goldMat);
  lowerJaw.scale.set(0.96, 0.52, 1.10);
  lowerJaw.position.set(0, -0.25, 0.24);
  lowerJaw.rotation.x = 0.24;
  headGrp.add(lowerJaw);
  const mouthInner = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), crimsonMat);
  mouthInner.scale.set(0.95, 0.55, 0.95);
  mouthInner.position.set(0, -0.15, 0.28);
  headGrp.add(mouthInner);
  [-0.11, 0.11].forEach((fx) => {
    const upperFang = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.10, 6).rotateX(Math.PI), ivoryMat);
    upperFang.position.set(fx, -0.14, 0.40); headGrp.add(upperFang);
    const lowerFang = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.08, 6), ivoryMat);
    lowerFang.position.set(fx * 0.85, -0.21, 0.38); headGrp.add(lowerFang);
  });

  // Furrowed flame brows, obsidian eyes with gilded rims, swept flame ears & flowing whiskers
  [-1, 1].forEach((s) => {
    const brow = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 6, 12, Math.PI), goldBright);
    brow.position.set(s * 0.21, 0.14, 0.26);
    brow.rotation.set(0.25, s * 0.45, -s * 0.25);
    headGrp.add(brow);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), eyeMat);
    eye.position.set(s * 0.21, 0.08, 0.29);
    headGrp.add(eye);
    const eyeRim = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 6, 12), goldBright);
    eyeRim.position.set(s * 0.21, 0.08, 0.29);
    eyeRim.rotation.y = s * 0.52;
    headGrp.add(eyeRim);

    // Swept flame ear
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.28, 7), goldMat);
    ear.scale.set(0.55, 1.0, 0.95);
    ear.position.set(s * 0.34, 0.20, -0.06);
    ear.rotation.set(-0.55, s * 0.25, -s * 0.72);
    headGrp.add(ear);

    // Flowing dragon-qilin side whisker
    const wCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.20, -0.08, 0.40),
      new THREE.Vector3(s * 0.40, -0.14, 0.36),
      new THREE.Vector3(s * 0.48, -0.02, 0.16)
    ]);
    headGrp.add(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 10, 0.018, 6, false), goldBright));
  });

  // Iconic Single Swept Auspicious Horn with Spiral Collar Rings (独角瑞兽神角)
  const hornBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.10, 10), cloisonneMat);
  hornBase.position.set(0, 0.30, 0.10); hornBase.rotation.x = 0.25; headGrp.add(hornBase);
  const hornCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.32, 0.10),
    new THREE.Vector3(0, 0.56, 0.18),
    new THREE.Vector3(0, 0.78, 0.06),
    new THREE.Vector3(0, 0.94, -0.10)
  ]);
  const hSegs = 12;
  for (let hi = 0; hi < hSegs; hi++) {
    const p0 = hornCurve.getPoint(hi / hSegs);
    const p1 = hornCurve.getPoint((hi + 1) / hSegs);
    const r0 = 0.072 * (1 - (hi / hSegs) * 0.80);
    const r1 = 0.072 * (1 - ((hi + 1) / hSegs) * 0.80);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(0.008, r1), Math.max(0.010, r0), p0.distanceTo(p1) * 1.10, 8), goldBright);
    seg.position.copy(p0).lerp(p1, 0.5);
    seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
    headGrp.add(seg);
    if (hi % 3 === 1) {
      const hRing = new THREE.Mesh(new THREE.TorusGeometry(r0 * 1.06, 0.012, 6, 10), bronzeDark);
      hRing.position.copy(p0);
      hRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p1.clone().sub(p0).normalize());
      headGrp.add(hRing);
    }
  }
  g.add(headGrp);

  // 5. Openwork Cloisonné-Lotus Censer Lid on Back & Bifurcated Flame Tail (背脊镂空莲瓣熏炉与双叉火焰尾)
  const censerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.12, 16), cloisonneMat);
  censerBase.position.set(0, 2.50, -0.18); g.add(censerBase);
  const censerDome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), goldBright);
  censerDome.position.set(0, 2.54, -0.18); g.add(censerDome);
  const censerKnob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), MAT.lantern);
  censerKnob.position.set(0, 2.82, -0.18); g.add(censerKnob);

  // Sweeping bifurcated flame tail
  const tailMain = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.96, -0.68),
    new THREE.Vector3(side * 0.16, 2.26, -0.96),
    new THREE.Vector3(side * 0.08, 2.66, -0.90),
    new THREE.Vector3(0, 2.94, -0.66)
  ]);
  for (let ti = 0; ti < 10; ti++) {
    const p0 = tailMain.getPoint(ti / 10);
    const p1 = tailMain.getPoint((ti + 1) / 10);
    const r0 = 0.078 * (1 - (ti / 10) * 0.45);
    const r1 = 0.078 * (1 - ((ti + 1) / 10) * 0.45);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, p0.distanceTo(p1) * 1.12, 8), goldMat);
    seg.position.copy(p0).lerp(p1, 0.5);
    seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
    g.add(seg);
  }
  [-1, 1].forEach((ts) => {
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.30, 7), ts === 1 ? goldBright : cloisonneMat);
    plume.position.set(ts * 0.10, 2.98, -0.68);
    plume.rotation.set(0.32, 0, -ts * 0.45);
    g.add(plume);
  });

  addGlowHalo(ctx, g, 0, 2.86, -0.16, 0xffc862, 1.55, 0.34);
  return g;
}


// V9.9 High-Poly Ming Forbidden City Snow-Night Jinwu Imperial Guard with Fur Cloak & Octagonal Palace Lantern (雪夜金吾卫挑灯侍卫高模)
function createV94MingSnowGuard(ctx) {
  const g = createRealisticFigure({
    robeHex: 0x982018,
    style: 'imperial_guard',
    scale: 1.04,
    carryLantern: true,
    goldMat: ctx.MAT.goldTrim,
    crimsonMat: ctx.MAT.crimson,
    lanternMat: ctx.MAT.lantern,
    darkWoodMat: ctx.MAT.darkWood
  });
  addGlowHalo(ctx, g, 0.32, 2.02, 0.22, 0xff9a38, 2.2, 0.62);
  return g;
}

// V9.4 Snow-Dusted Imperial Welcome Pine Bonsai in Marble Planter (太和殿月台覆雪迎客松盆景)
function createV94SnowBonsaiPine(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.56, 0.72, 10), MAT.marble);
  pot.position.y = 0.36; pot.castShadow = true; pot.receiveShadow = true; g.add(pot);
  const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.065, 6, 12), MAT.goldTrim);
  potRim.rotation.x = Math.PI / 2; potRim.position.y = 0.72; g.add(potRim);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 1.65, 8), MAT.darkWood);
  trunk.position.set(0, 1.42, 0); trunk.rotation.z = 0.16; trunk.castShadow = true; g.add(trunk);

  const pineMat = new THREE.MeshStandardMaterial({ color: 0x1e4a34, roughness: 0.78 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.75 });

  [
    [-0.22, 2.15, 0.05, 0.85, 0.42],
    [0.36, 2.48, -0.08, 0.72, 0.36],
    [0.05, 2.85, 0.04, 0.58, 0.32]
  ].forEach(([cx, cy, cz, r, h]) => {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), pineMat);
    pad.scale.set(1.15, h / r, 1.0);
    pad.position.set(cx, cy, cz); pad.castShadow = true; g.add(pad);

    const snowCap = new THREE.Mesh(new THREE.SphereGeometry(r * 0.96, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.52), snowMat);
    snowCap.scale.set(1.12, (h / r) * 0.92, 0.96);
    snowCap.position.set(cx, cy + 0.08, cz); g.add(snowCap);
  });

  return g;
}

// V9.4 Gliding White Forbidden City Snow Dove (紫禁城暮雪白鸽)
function createV94PalaceSnowDove() {
  const g = new THREE.Group();
  const wMat = new THREE.MeshStandardMaterial({ color: 0xf7f8fa, roughness: 0.42 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), wMat);
  body.scale.set(0.68, 0.58, 1.65); g.add(body);

  const wL = new THREE.Group(); wL.position.set(-0.12, 0.04, 0);
  const bL = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.04, 0.36), wMat);
  bL.position.set(-0.44, 0, -0.04); wL.add(bL); g.add(wL);

  const wR = new THREE.Group(); wR.position.set(0.12, 0.04, 0);
  const bR = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.04, 0.36), wMat);
  bR.position.set(0.44, 0, -0.04); wR.add(bR); g.add(wR);

  g.userData.wL = wL;
  g.userData.wR = wR;
  return g;
}

export function buildHallForbiddenCity(ctx, root) {
  const { MAT, registerLantern, activeUpdaters } = ctx;

  // Snow-dusted Taihe Square with subtle wet melt-sheen reflections
  const snowSquare = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), MAT.snowGround);
  snowSquare.receiveShadow = true; root.add(snowSquare);
  const imperialPath = new THREE.Mesh(new THREE.PlaneGeometry(16, 120).rotateX(-Math.PI / 2), createWetStreetMat(ctx, 0x7c8692));
  imperialPath.position.set(0, 0.04, 42); imperialPath.receiveShadow = true; root.add(imperialPath);

  // Three-Tier White Marble Xumizuo Terrace + "千龙吐水" Carved Dragon-Head Spouts (三台汉白玉须弥座与螭首)
  const tiers = [
    { w: 68, d: 42, h: 2.2, y: 1.1 },
    { w: 58, d: 34, h: 2.0, y: 3.2 },
    { w: 48, d: 28, h: 1.8, y: 5.1 }
  ];
  tiers.forEach((t) => {
    const tier = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), MAT.marble);
    tier.position.set(0, t.y, -10); tier.castShadow = true; tier.receiveShadow = true; root.add(tier);
    const snowEdge = new THREE.Mesh(new THREE.BoxGeometry(t.w + 0.3, 0.16, t.d + 0.3), MAT.snowGround);
    snowEdge.position.set(0, t.y + t.h * 0.5 + 0.04, -10); root.add(snowEdge);
    const rg = new THREE.Group(); rg.position.set(0, 0, -10);
    addTerraceRailing(ctx, rg, t.w, t.d, t.y + t.h * 0.5, MAT.marble); root.add(rg);

    const spoutCount = Math.floor(t.w / 4.2);
    for (let s = 0; s <= spoutCount; s++) {
      const sx = -t.w * 0.46 + (s / spoutCount) * t.w * 0.92;
      if (Math.abs(sx) < 16) continue;
      const spout = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 1.05), MAT.marble);
      spout.position.set(sx, t.y + t.h * 0.5 - 0.14, -10 + t.d * 0.5 + 0.45);
      root.add(spout);
    }
  });

  // Triple Grand White Marble Stairways + Central Carved Gold Cloud-Dragon Danbi (三路汉白玉御阶与云龙丹陛)
  root.add(createMarbleStairway(ctx, 0, 21.5, 4.0, 6.0, 7.6, true));
  root.add(createMarbleStairway(ctx, -11.5, 21.5, 4.0, 6.0, 4.6, false));
  root.add(createMarbleStairway(ctx, 11.5, 21.5, 4.0, 6.0, 4.6, false));

  // Upper Terrace Sculpted Imperial Artifacts: Bronze Tripods, Cranes, East Sundial & West Jialiang
  [-15.5, 15.5].forEach((cx) => {
    const tripod = createImperialBronzeTripod(ctx);
    tripod.position.set(cx, 6.0, 1.8); root.add(tripod);
  });
  [-8.5, 8.5].forEach((cx) => {
    const crane = createBronzeCrane(ctx);
    crane.position.set(cx, 6.0, 2.6); root.add(crane);
  });
  const sundial = createImperialSundial(ctx);
  sundial.position.set(19.5, 6.0, 0.5); root.add(sundial);
  const jialiang = createImperialJialiang(ctx);
  jialiang.position.set(-19.5, 6.0, 0.5); root.add(jialiang);

  // Grand Hall of Supreme Harmony (太和殿重檐庑殿金顶 + 初雪轻覆)
  const taihe = createChineseHall(ctx, {
    w: 40, d: 19, floors: 1, floorH: 6.8,
    wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.goldTile, ridgeMat: MAT.goldTrim,
    doubleEave: true, plinthH: 0.9, plinthMat: MAT.marble,
    plaque: '太和殿', plaqueBg: '#13223b', plaqueFg: '#ffe48a'
  });
  taihe.userData.isHeroBuilding = true;
  taihe.position.set(0, 6.0, -10); root.add(taihe);

  const snowUpper = createCurvedChineseRoof(ctx, 39.2, 20.0, 4.6, MAT.snowTile, MAT.goldTrim);
  snowUpper.position.set(0, 14.12, -10);
  snowUpper.userData = { archTier: 5.45, baseY: 14.12, isHeroOverlay: true };
  root.add(snowUpper);
  const snowLower = createCurvedChineseRoof(ctx, 41.2, 20.6, 1.35, MAT.snowTile, MAT.goldTrim);
  snowLower.position.set(0, 13.72, -10);
  snowLower.userData = { archTier: 2.35, baseY: 13.72, isHeroOverlay: true };
  root.add(snowLower);

  // Rear Crimson Forbidden City Palace Wall + Twin Snow-Capped Corner Watchtowers (红墙黄瓦宫墙与重檐角楼)
  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(132, 7.2, 2.4), MAT.palaceWall);
  rearWall.position.set(0, 3.6, -38.5); rearWall.castShadow = true; rearWall.receiveShadow = true; root.add(rearWall);
  const wallCoping = new THREE.Mesh(new THREE.BoxGeometry(133, 0.95, 3.3), MAT.goldTile);
  wallCoping.position.set(0, 7.65, -38.5); root.add(wallCoping);
  const wallSnow = new THREE.Mesh(new THREE.BoxGeometry(132.5, 0.24, 3.1), MAT.snowTile);
  wallSnow.position.set(0, 8.22, -38.5); root.add(wallSnow);
  [-45, 45].forEach((tx) => {
    const tower = createForbiddenCornerTower(ctx);
    tower.position.set(tx, 0, -34.5); root.add(tower);
    registerLantern(root, tx, 12.5, -28.5, 1.8, 28, 0xffaa42);
  });

  // East & West Snow-Capped Imperial Veranda Galleries (东西庑廊 · 弘义阁与体仁阁)
  [-45, 45].forEach((wx, idx) => {
    const sign = wx < 0 ? -1 : 1;
    const gallery = createChineseHall(ctx, {
      w: 54, d: 8.5, floors: 1, floorH: 4.8,
      wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.goldTile, ridgeMat: MAT.snowTile,
      doubleEave: false, plinthH: 0.8, plinthMat: MAT.marble, eaveLanterns: true,
      plaque: idx === 0 ? '弘义阁' : '体仁阁', plaqueBg: '#1a120e', plaqueFg: '#ffe59c'
    });
    gallery.rotation.y = sign < 0 ? Math.PI / 2 : -Math.PI / 2;
    gallery.position.set(wx, 0, 12);
    root.add(gallery);
    const gSnow = createCurvedChineseRoof(ctx, 55.2, 10.6, 2.8, MAT.snowTile, MAT.goldTrim);
    gSnow.rotation.y = gallery.rotation.y;
    gSnow.position.set(wx, 5.75, 12);
    gSnow.userData = { archTier: 4.15, baseY: 5.75 };
    root.add(gSnow);
    registerLantern(root, wx - sign * 6, 5.2, 12, 1.8, 30, 0xffaa42);
  });

  // Lower Courtyard Sculpted Pair of Gilded Bronze Guardian Lions (太和殿鎏金铜狮)
  [-6.6, 6.6].forEach((lx) => {
    const lion = createGildedBronzeLion(ctx, lx > 0);
    lion.position.set(lx, 0, 23.2);
    root.add(lion);
  });

  // 4 Imperial Gilded Bronze Fire-Prevention Water Vats (紫禁城鎏金太平缸 / 门海)
  [[-21.5, 14.5], [21.5, 14.5], [-21.5, 22.8], [21.5, 22.8]].forEach(([vx, vz]) => {
    const vat = createImperialWaterVat(ctx);
    vat.position.set(vx, 0, vz); root.add(vat);
  });

  // 4 Ming Crimson-Lacquer Palace Courtyard Lantern Pillars lining the snowy Imperial Avenue
  [[-9.6, 26.2], [9.6, 26.2], [-9.6, 34.5], [9.6, 34.5]].forEach(([px, pz]) => {
    const pillar = createPalaceLanternPillar(ctx);
    pillar.position.set(px, 0, pz); root.add(pillar);
    registerLantern(root, px, 4.7, pz, 1.45, 22, 0xffaa44);
  });

  // 8 Ming Imperial Honor Guards flanking the Imperial Avenue (大明锦衣卫金瓜仪仗)
  [26.5, 29.5, 32.5, 35.5].forEach((gz) => {
    [-6.8, 6.8].forEach((gx) => {
      const sign = gx < 0 ? 1 : -1;
      const guard = createMingImperialGuard(ctx, sign);
      guard.position.set(gx, 0, gz);
      guard.rotation.y = sign > 0 ? Math.PI * 0.45 : -Math.PI * 0.45;
      root.add(guard);
    });
  });

  // Foreground Marble Huabiao Dragon Columns & Snow-Draped Ancient Cypresses
  [-16, 16].forEach((hx) => {
    const hb = createMarbleHuabiao(ctx);
    hb.position.set(hx, 0, 27); root.add(hb);
  });
  [[-28, 24, 1.2], [-34, 34, 1.05], [28, 24, 1.2], [34, 34, 1.05], [-36, -22, 1.25], [36, -22, 1.25]].forEach(([tx, tz, sc]) => {
    const cyp = createSnowCypress(ctx, sc);
    cyp.position.set(tx, 0, tz); root.add(cyp);
  });

  [-18, 0, 18].forEach((lx) => {
    registerLantern(root, lx, 12.0, 5.5, 2.5, 40, 0xffaa42);
    addGlowHalo(ctx, root, lx, 11.5, 3.5, 0xff9a38, 4.8, 0.74);
  });

  // 1,600 Swirling Soft Circular Bokeh Snowflakes (瑞雪漫天)
  const snowCount = 1600;
  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 125;
    sPos[i * 3 + 1] = Math.random() * 48;
    sPos[i * 3 + 2] = (Math.random() - 0.5) * 125;
  }
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  root.add(new THREE.Points(sGeo, new THREE.PointsMaterial({
    color: 0xf4f9ff, map: MAT.snowTex, size: 0.72, transparent: true, opacity: 0.92,
    depthWrite: false, blending: THREE.AdditiveBlending
  })));
  activeUpdaters.push((t, dt) => {
    const arr = sGeo.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
      arr[i * 3 + 1] -= dt * 3.1;
      arr[i * 3] += Math.sin(t * 0.9 + i) * dt * 0.75;
      if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 48;
    }
    sGeo.attributes.position.needsUpdate = true;
  });

  // V6.9 Upper Terrace Sculpted Gilded Bronze Tortoises pairing with Cranes (太和殿丹陛铜龟 · 鹤寿龟龄)
  [-12.2, 12.2].forEach((tx) => {
    const tortoise = createBronzeTortoise(ctx);
    tortoise.position.set(tx, 6.0, 2.2); root.add(tortoise);
  });

  // V6.9 Second-Tier Terrace Incense Censers & Warm Snow-Glow Lantern Pillars (二台须弥座万寿鼎与暖光宫灯)
  [-21.5, 21.5].forEach((tx) => {
    const censer2 = createImperialBronzeTripod(ctx);
    censer2.scale.setScalar(0.88);
    censer2.position.set(tx, 4.2, 5.2); root.add(censer2);
    registerLantern(root, tx, 6.8, 5.2, 1.45, 24, 0xffaa44);
  });

  // V6.9 Grand Court Ceremonial Yellow Silk Canopies flanking the Snowy Imperial Avenue (大朝会黄罗华盖仪仗)
  [[-12.6, 24.8], [12.6, 24.8], [-12.6, 31.8], [12.6, 31.8]].forEach(([cx, cz]) => {
    const canopy = createImperialCanopy(ctx);
    canopy.position.set(cx, 0, cz); root.add(canopy);
  });

  // V7.4 Taihe Hall Imperial Roof Ridge 10 Gilded Mythical Beasts (太和殿重檐十尊鎏金脊兽) & Eave Palace Lanterns
  [[-19.8, 13.9, 0.25], [19.8, 13.9, 0.25]].forEach(([rx, ry, rz]) => {
    const side = rx < 0 ? -1 : 1;
    for (let b = 0; b < 7; b++) {
      const f = b / 6;
      const beast = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), MAT.goldTrim);
      const by = ry + f * 1.45;
      beast.position.set(rx - side * f * 3.8, by, rz - f * 2.4);
      beast.userData = { archTier: 5.45, baseY: by, isHeroOverlay: true };
      root.add(beast);
    }
  });
  [-15, -10.5, -6, 6, 10.5, 15].forEach((lx) => {
    const lan = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), MAT.lantern);
    lan.scale.set(1, 1.38, 1); lan.position.set(lx, 12.15, 0.15);
    lan.userData = { archTier: 2.35, baseY: 12.15, isHeroOverlay: true };
    root.add(lan);
    const halo = addGlowHalo(ctx, root, lx, 12.15, 0.25, 0xff9a38, 2.8, 0.72);
    if (halo) halo.userData = { archTier: 2.35, baseY: 12.15, isHeroOverlay: true };
  });

  // V7.4 Winter Grand-Court Bronze Dragon Charcoal Braziers lighting the snowy 2nd-tier terrace (雪夜龙纹炭火燎炉)
  const braziers = [];
  [[-15.5, 4.2, 9.2], [15.5, 4.2, 9.2]].forEach(([bx, by, bz], idx) => {
    const br = createImperialCharcoalBrazier(ctx);
    br.group.position.set(bx, by, bz); root.add(br.group);
    braziers.push({ flame: br.flame, phase: idx * 1.8 });
  });
  activeUpdaters.push((t) => {
    braziers.forEach((b) => {
      const sc = 0.88 + Math.sin(t * 7.2 + b.phase) * 0.18;
      b.flame.scale.set(0.95 + Math.sin(t * 5.4 + b.phase) * 0.08, sc, 0.95);
    });
  });

  // V7.4 Ming Civil & Military Rank Mountain Steles lining Taihe Square (文武百官品级山铜碑阵列)
  [25.5, 29.0, 32.5].forEach((rz) => {
    [-10.8, 10.8].forEach((rx) => {
      const stele = createRankStele(ctx);
      stele.position.set(rx, 0, rz);
      root.add(stele);
    });
  });


  // V7.9 Imperial Gilded Palanquin, Dragon Banners & Ming Court Officials on Snowy Terraces
  const imperialPalanquin = createImperialPalanquin(ctx);
  imperialPalanquin.position.set(0, 6.0, 2.4);
  root.add(imperialPalanquin);

  const dragonBanners = [];
  const bannerSpecs = [
    [-25.5, 2.2, 9.6, 0xb8241c], [25.5, 2.2, 9.6, 0xd49a22],
    [-25.5, 2.2, 1.8, 0x1d4b6e], [25.5, 2.2, 1.8, 0xb8241c],
    [-22.2, 4.2, 9.2, 0xd49a22], [22.2, 4.2, 9.2, 0x1d4b6e]
  ];
  bannerSpecs.forEach(([bx, by, bz, col], bi) => {
    const b = createImperialDragonBanner(ctx, col);
    b.group.position.set(bx, by, bz);
    if (bx > 0) b.group.rotation.y = Math.PI;
    root.add(b.group);
    dragonBanners.push({ cloth: b.cloth, phase: bi * 1.15 });
  });
  activeUpdaters.push((t) => {
    dragonBanners.forEach((b) => {
      b.cloth.rotation.y = Math.sin(t * 2.4 + b.phase) * 0.16;
    });
  });

  // Ming Civil & Military Court Officials standing respectfully on 1st-tier snowy terrace
  [-17.2, -19.5, -21.8, 17.2, 19.5, 21.8].forEach((ox, oi) => {
    const off = createMingCourtOfficial(ctx, ox < 0);
    off.position.set(ox, 2.2, 9.4);
    off.rotation.y = Math.PI; // Facing Taihe Hall
    root.add(off);
  });


  // V8.4 Zhonghe Shaoyue Snow-Dusted Chime Racks, Taiping Youxiang Gilded Treasure Elephants & Corner Snow Lanterns (中和韶乐编钟、太平有象铜象与角隅暖灯)
  [-28.5, 28.5].forEach((mx) => {
    const mingMusicRack = createMingImperialMusicRack(ctx);
    mingMusicRack.position.set(mx, 2.2, 7.2);
    mingMusicRack.rotation.y = mx < 0 ? 0.25 : -0.25;
    root.add(mingMusicRack);
  });

  [-26.5, 26.5].forEach((ex) => {
    const treasureElephant = createImperialTreasureElephant(ctx);
    treasureElephant.position.set(ex, 0, 14.5);
    treasureElephant.rotation.y = ex < 0 ? 0.38 : -0.38;
    root.add(treasureElephant);
  });

  [-31.2, 31.2].forEach((lx) => {
    const snowLan = createPalaceLanternPillar(ctx);
    snowLan.position.set(lx, 2.2, 9.8);
    root.add(snowLan);
  });


  // V8.9 Forbidden City Winter Red-Plum Blossom Imperial Planters & Gilded Luduan Auspicious Beasts (红墙白雪红梅与鎏金甪端)
  const winterPlumPlanters = [
    [-14.5, 6.0, 3.6], [14.5, 6.0, 3.6],
    [-19.5, 4.2, 8.6], [19.5, 4.2, 8.6]
  ];
  winterPlumPlanters.forEach(([px, py, pz]) => {
    const plum = createImperialPlumPlanter(ctx);
    plum.position.set(px, py, pz);
    root.add(plum);
  });

  [-15.8, 15.8].forEach((lx) => {
    const luduan = createGildedLuduanBeast(ctx, lx < 0 ? -1 : 1);
    luduan.position.set(lx, 0, 18.2);
    luduan.rotation.y = lx < 0 ? 0.25 : -0.25;
    root.add(luduan);
  });


  // V9.4 Snow-Night Jinwu Lantern Guards, Snow-Dusted Welcome Pine Bonsais & Gliding Palace Snow Doves
  [
    [-11.8, 0, 24.8, 0.28],
    [11.8, 0, 24.8, -0.28],
    [-11.8, 0, 29.8, 0.22],
    [11.8, 0, 29.8, -0.22]
  ].forEach(([gx, gy, gz, ry]) => {
    const guard = createV94MingSnowGuard(ctx);
    guard.position.set(gx, gy, gz);
    guard.rotation.y = ry;
    root.add(guard);
  });

  [[-13.8, 2.2, 10.6], [13.8, 2.2, 10.6]].forEach(([px, py, pz]) => {
    const pine = createV94SnowBonsaiPine(ctx);
    pine.position.set(px, py, pz);
    root.add(pine);
  });

  const v94SnowDoves = [];
  for (let di = 0; di < 6; di++) {
    const dove = createV94PalaceSnowDove();
    dove.scale.setScalar(0.95 + (di % 3) * 0.12);
    root.add(dove);
    v94SnowDoves.push({
      mesh: dove,
      rx: 25 + (di % 3) * 7.5,
      rz: 17 + (di % 2) * 6.5,
      cy: 22.0 + (di % 3) * 2.2,
      speed: 0.22 + (di % 3) * 0.03,
      phase: (di / 6) * Math.PI * 2
    });
  }

  activeUpdaters.push((t) => {
    v94SnowDoves.forEach((d, idx) => {
      const a = t * d.speed + d.phase;
      const dx = Math.cos(a) * d.rx;
      const dz = -6 + Math.sin(a) * d.rz;
      const dy = d.cy + Math.sin(t * 1.3 + idx) * 0.65;
      d.mesh.position.set(dx, dy, dz);
      d.mesh.rotation.y = Math.atan2(-Math.sin(a) * d.rx, Math.cos(a) * d.rz);
      d.mesh.rotation.z = -0.15;
      const flap = Math.sin(t * 5.4 + idx * 1.1) * 0.44;
      d.mesh.userData.wL.rotation.z = flap;
      d.mesh.userData.wR.rotation.z = -flap;
    });
  });

  addSunShafts(ctx, root, 4, 72, 72);
  addLayeredMountains(root, 185, 240, 0x5c6878, 38);
}
