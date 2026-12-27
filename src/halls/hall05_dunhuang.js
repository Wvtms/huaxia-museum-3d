import * as THREE from 'three';
import { createRealisticHead, createDrapedArm, createRealisticFigure } from '../assets/humanoid.js';
import { addSunShafts } from '../engine/shaders.js';
import { createCurvedChineseRoof, createPlaque, addGlowHalo } from '../assets/architecture.js';
import { addLayeredMountains, addMistCloud, makeOrganicFoliageGeo } from '../assets/nature.js';

// Shared deterministic cliff surface Z function so caves & walkways sit flush with zero clipping
function getCliffZ(x, yWorld) {
  const h = 54;
  const yn = THREE.MathUtils.clamp((yWorld + 1.5) / h, 0, 1);
  const centerMask = Math.min(1, Math.max(0, (Math.abs(x) - 11.5) / 10));
  const caveBand = yWorld < 26 && Math.abs(x) < 58 ? 0.32 : 1.0;
  const strata = Math.sin((yWorld - 25.5) * 0.55) * 0.65 + Math.sin((yWorld - 25.5) * 1.35 + x * 0.08) * 0.28;
  const buttress = (Math.sin(x * 0.09) * 2.2 + Math.cos(x * 0.19 + 0.7) * 1.1) * caveBand;
  const batter = -yn * 4.8 + Math.pow(1 - yn, 2.2) * 1.8;
  return -14.8 + batter + (strata + buttress) * (0.35 + centerMask * 0.65);
}

// Procedural Eroded Mingsha Mountain Conglomerate Cliff (鸣沙山天然砾岩断崖曲面)
function createSculptedDunhuangCliff(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const w = 190, h = 54, segX = 96, segY = 36;
  const geo = new THREE.PlaneGeometry(w, h, segX, segY);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const yLocal = pos.getY(i); // -h/2 .. h/2
    const yWorld = yLocal + h * 0.5 - 1.5;
    const yn = (yLocal + h * 0.5) / h;
    const zWorld = getCliffZ(x, yWorld);

    let yMod = yLocal;
    if (yn > 0.85) {
      const crestFactor = (yn - 0.85) / 0.15;
      yMod += (Math.sin(x * 0.07) * 4.5 + Math.cos(x * 0.19) * 2.6 + Math.abs(x) * 0.06) * crestFactor;
    }
    pos.setXYZ(i, x, yMod, zWorld + 14.8);
  }
  geo.computeVertexNormals();

  const cliffMesh = new THREE.Mesh(geo, MAT.dunhuangCliff);
  cliffMesh.position.set(0, h * 0.5 - 1.5, -14.8);
  cliffMesh.castShadow = true;
  cliffMesh.receiveShadow = true;
  g.add(cliffMesh);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(192, 50, 44), MAT.dunhuangCliff);
  cap.position.set(0, 23, -41.5);
  g.add(cap);

  return g;
}

// V10.5 High-Poly Glowing Golden Maitreya Buddha inside Cave 96 (第96窟北大像 · 盛唐鎏金善跏趺坐弥勒大佛高模)
function createMaitreyaBuddha(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const skinGold = new THREE.MeshStandardMaterial({
    color: 0xf0be62, emissive: 0x5c3408, emissiveIntensity: 0.32, roughness: 0.34, metalness: 0.68
  });
  const kasayaRed = new THREE.MeshStandardMaterial({
    color: 0xb6321e, emissive: 0x3e0d06, emissiveIntensity: 0.25, roughness: 0.56, metalness: 0.16
  });
  const tealAccent = new THREE.MeshStandardMaterial({
    color: 0x267e78, emissive: 0x0d3634, emissiveIntensity: 0.22, roughness: 0.5, metalness: 0.22
  });
  const darkHair = new THREE.MeshStandardMaterial({
    color: 0x1e2c3e, roughness: 0.72, metalness: 0.2
  });
  const haloMat = new THREE.MeshStandardMaterial({
    color: 0xffe082, emissive: 0xff9d2e, emissiveIntensity: 1.65, roughness: 0.25, metalness: 0.52, side: THREE.DoubleSide
  });
  const innerHaloMat = new THREE.MeshStandardMaterial({
    color: 0xffefc0, emissive: 0xffb84d, emissiveIntensity: 1.95, roughness: 0.2, metalness: 0.45, side: THREE.DoubleSide
  });

  // Multi-tier Carved Lotus Xumizuo Throne Pedestal (多层仰覆莲花须弥宝座)
  const thronePts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(2.65, 0.12),
    new THREE.Vector2(2.42, 0.58),
    new THREE.Vector2(1.88, 0.92),
    new THREE.Vector2(1.82, 1.38),
    new THREE.Vector2(2.52, 1.82),
    new THREE.Vector2(2.22, 2.08),
    new THREE.Vector2(0.01, 2.08)
  ];
  const throne = new THREE.Mesh(new THREE.LatheGeometry(thronePts, 28), MAT.goldTrim);
  throne.castShadow = true; throne.receiveShadow = true; g.add(throne);

  // 16 sculpted upward & downward lotus petals encircling the throne (立体十六瓣仰覆莲瓣)
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const upPetal = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), i % 2 === 0 ? MAT.goldTrim : kasayaRed);
    upPetal.scale.set(0.68, 1.35, 0.34);
    upPetal.position.set(Math.cos(ang) * 2.38, 1.72, Math.sin(ang) * 2.38);
    upPetal.rotation.y = -ang + Math.PI / 2;
    upPetal.rotation.x = 0.28;
    g.add(upPetal);

    const dnPetal = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 8), MAT.goldTrim);
    dnPetal.scale.set(0.72, 1.15, 0.3);
    dnPetal.position.set(Math.cos(ang) * 2.48, 0.48, Math.sin(ang) * 2.48);
    dnPetal.rotation.y = -ang + Math.PI / 2;
    dnPetal.rotation.x = -0.3;
    g.add(dnPetal);
  }

  // Seated Tang Maitreya Lower Robe & Pendant Legs (善跏趺坐垂足双腿与双小莲台)
  const seatBlock = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 1.55, 20), kasayaRed);
  seatBlock.position.set(0, 2.75, -0.1); g.add(seatBlock);
  [-0.78, 0.78].forEach((lx) => {
    // Sculpted thigh & knee
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.95, 8, 12), kasayaRed);
    thigh.rotation.x = Math.PI / 2 - 0.15;
    thigh.position.set(lx, 3.18, 0.72); g.add(thigh);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), MAT.goldTrim);
    knee.position.set(lx, 3.05, 1.32); g.add(knee);
    // Pendant shin descending to small foot-lotus pedestal
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 1.78, 12), kasayaRed);
    shin.position.set(lx, 2.12, 1.48); shin.rotation.x = 0.08; g.add(shin);
    const footLotus = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.42, 0.34, 14), MAT.goldTrim);
    footLotus.position.set(lx, 0.96, 1.66); g.add(footLotus);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), skinGold);
    foot.scale.set(0.88, 0.56, 1.42); foot.position.set(lx, 1.24, 1.78); g.add(foot);
  });
  // Cascading central robe drapery folds between knees (垂褶衣纹)
  for (let fi = 0; fi < 4; fi++) {
    const fold = new THREE.Mesh(new THREE.TorusGeometry(0.62 - fi * 0.08, 0.07, 6, 14, Math.PI), MAT.goldTrim);
    fold.position.set(0, 2.85 - fi * 0.34, 1.22 + fi * 0.04);
    fold.rotation.z = Math.PI;
    g.add(fold);
  }

  // Tang Full-Bodied Sculpted Upper Torso & Draped Crimson-Gold Kasaya (丰腴佛身与通肩袈裟)
  const bodyPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(1.52, 0.15),
    new THREE.Vector2(1.38, 1.35),
    new THREE.Vector2(1.66, 2.75),
    new THREE.Vector2(1.32, 3.65),
    new THREE.Vector2(0.56, 4.18)
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 24), skinGold);
  torso.position.set(0, 3.55, 0.05); torso.castShadow = true; g.add(torso);

  // Diagonal draped crimson kasaya sash & gilded collar trim (斜披朱红鎏金袈裟)
  const kasayaSash = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.24, 10, 24), kasayaRed);
  kasayaSash.scale.set(1.06, 1.18, 0.72);
  kasayaSash.position.set(-0.08, 5.55, 0.14);
  kasayaSash.rotation.set(0.22, 0.12, -0.58);
  g.add(kasayaSash);
  const goldHem = new THREE.Mesh(new THREE.TorusGeometry(1.44, 0.065, 8, 24), MAT.goldTrim);
  goldHem.scale.set(1.06, 1.18, 0.74);
  goldHem.position.set(-0.04, 5.58, 0.18);
  goldHem.rotation.set(0.22, 0.12, -0.58);
  g.add(goldHem);
  // Gilded chest necklace / yingluo (胸前璎珞宝饰)
  const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.06, 8, 20, Math.PI), MAT.goldTrim);
  necklace.position.set(0, 6.72, 0.96); necklace.rotation.set(0.45, 0, Math.PI); g.add(necklace);
  const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), tealAccent);
  chestGem.position.set(0, 6.02, 1.38); g.add(chestGem);

  // Three-ring Buddha Neck (三道肉纹佛颈)
  for (let ni = 0; ni < 3; ni++) {
    const nRing = new THREE.Mesh(new THREE.TorusGeometry(0.48 - ni * 0.02, 0.045, 6, 16), skinGold);
    nRing.rotation.x = Math.PI / 2;
    nRing.position.set(0, 7.62 + ni * 0.16, 0.12);
    g.add(nRing);
  }

  // Serene Tang Buddha Head with Snail-Curl Hair, Ushnisha, Urna & Pendulous Ears (庄严唐风佛首)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.92, 22, 18), skinGold);
  head.scale.set(0.92, 1.15, 0.95); head.position.set(0, 8.78, 0.16); g.add(head);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.94, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), darkHair);
  hairCap.scale.set(0.93, 1.12, 0.96); hairCap.position.set(0, 8.85, 0.12); g.add(hairCap);
  const ushnisha = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 12), darkHair);
  ushnisha.scale.set(1.05, 0.88, 1.02); ushnisha.position.set(0, 9.82, 0.08); g.add(ushnisha);
  const ushnishaGem = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), MAT.lantern);
  ushnishaGem.position.set(0, 9.72, 0.52); g.add(ushnishaGem);
  // Urna jewel between brows (眉间白毫相)
  const urna = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), innerHaloMat);
  urna.position.set(0, 9.04, 1.02); g.add(urna);
  // Sculpted nose bridge, serene brows, gentle lips & long pendulous ears
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 6), skinGold);
  nose.position.set(0, 8.76, 1.04); nose.rotation.x = 0.25; g.add(nose);
  const lips = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 6, 12, Math.PI), kasayaRed);
  lips.position.set(0, 8.46, 0.98); lips.rotation.z = Math.PI; g.add(lips);
  [-0.28, 0.28].forEach((bx) => {
    const brow = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 6, 10, Math.PI * 0.78), darkHair);
    brow.position.set(bx, 8.95, 0.95); brow.rotation.z = bx < 0 ? 0.22 : -0.22; g.add(brow);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.05), darkHair);
    eye.position.set(bx, 8.84, 0.99); g.add(eye);
  });
  [-0.88, 0.88].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.62, 6, 10), skinGold);
    ear.position.set(ex, 8.46, 0.14); ear.rotation.z = ex < 0 ? 0.14 : -0.14; g.add(ear);
  });

  // Layered Flame Mandorla Halo: Inner Radiant Head-Nimbus + Outer Pointed Body-Mandorla (头光与火焰身光)
  const bodyHalo = new THREE.Mesh(new THREE.CircleGeometry(3.55, 36), haloMat);
  bodyHalo.scale.set(0.84, 1.38, 1); bodyHalo.position.set(0, 7.15, -1.18); g.add(bodyHalo);
  const bodyRim = new THREE.Mesh(new THREE.TorusGeometry(3.58, 0.14, 8, 36), MAT.goldTrim);
  bodyRim.scale.set(0.84, 1.38, 1); bodyRim.position.set(0, 7.15, -1.12); g.add(bodyRim);
  const headHalo = new THREE.Mesh(new THREE.CircleGeometry(1.75, 28), innerHaloMat);
  headHalo.position.set(0, 8.95, -0.82); g.add(headHalo);
  const headRim = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.09, 8, 28), MAT.goldTrim);
  headRim.position.set(0, 8.95, -0.78); g.add(headRim);
  // Sculpted golden flame tongues around outer mandorla rim (火焰背光金焰)
  for (let fi = 0; fi < 14; fi++) {
    const ang = -Math.PI * 0.22 + (fi / 13) * Math.PI * 1.44;
    const fx = Math.cos(ang) * 3.12;
    const fy = 7.15 + Math.sin(ang) * 4.98;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.85, 6), MAT.goldTrim);
    flame.position.set(fx, fy, -1.08);
    flame.rotation.z = ang - Math.PI / 2;
    g.add(flame);
  }

  // Articulated Sculpted Arms: Right Arm Raised in Abhaya Mudra (施无畏印), Left Hand on Knee in Varada Mudra (与愿印)
  // Right arm (viewer's left, x = -1.55)
  const rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 1.95, 12), kasayaRed);
  rUpper.position.set(-1.58, 5.95, 0.22); rUpper.rotation.z = 0.28; g.add(rUpper);
  const rFore = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.55, 12), skinGold);
  rFore.position.set(-1.42, 5.65, 1.12); rFore.rotation.x = 0.52; rFore.rotation.z = -0.22; g.add(rFore);
  const rPalm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.14), skinGold);
  rPalm.position.set(-1.18, 6.28, 1.55); g.add(rPalm);
  // Left arm (viewer's right, x = +1.55) resting down toward knee
  const lUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 2.05, 12), kasayaRed);
  lUpper.position.set(1.58, 5.88, 0.28); lUpper.rotation.z = -0.26; lUpper.rotation.x = 0.18; g.add(lUpper);
  const lFore = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 1.65, 12), skinGold);
  lFore.position.set(1.25, 4.45, 0.96); lFore.rotation.x = 0.85; lFore.rotation.z = 0.24; g.add(lFore);
  const lPalm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.14), skinGold);
  lPalm.position.set(0.92, 3.65, 1.48); lPalm.rotation.x = 0.65; g.add(lPalm);

  // High-Poly Flanking Attending Bodhisattvas in Tang S-Curve Posture (盛唐三道弯胁侍菩萨高模)
  [-2.85, 2.85].forEach((bx) => {
    const side = Math.sign(bx);
    const bg = new THREE.Group();
    const bPed = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 0.62, 14), MAT.goldTrim);
    bPed.position.y = 0.31; bg.add(bPed);
    const bSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.56, 1.68, 14), side < 0 ? kasayaRed : tealAccent);
    bSkirt.position.set(side * 0.08, 1.44, 0); bSkirt.rotation.z = -side * 0.08; bg.add(bSkirt);
    const bTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.98, 12), skinGold);
    bTorso.position.set(-side * 0.04, 2.68, 0); bTorso.rotation.z = side * 0.1; bg.add(bTorso);
    const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), skinGold);
    bHead.scale.set(0.92, 1.12, 0.94); bHead.position.set(-side * 0.08, 3.45, 0.02); bg.add(bHead);
    const bCrown = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 8), MAT.goldTrim);
    bCrown.position.set(-side * 0.08, 3.88, 0.02); bg.add(bCrown);
    // Flowing celestial ribbon scarf (披帛)
    const scarfCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-side * 0.35, 3.05, 0.08),
      new THREE.Vector3(-side * 0.58, 2.25, 0.22),
      new THREE.Vector3(0, 1.82, 0.36),
      new THREE.Vector3(side * 0.56, 2.25, 0.18),
      new THREE.Vector3(side * 0.32, 3.05, 0.06)
    ]);
    bg.add(new THREE.Mesh(new THREE.TubeGeometry(scarfCurve, 16, 0.055, 6, false), MAT.goldTrim));
    // Raised offering hand holding lotus bud / kalasha vase
    const bArm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.95, 8), skinGold);
    bArm.position.set(-side * 0.32, 2.75, 0.28); bArm.rotation.x = 0.72; bg.add(bArm);
    const offering = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), MAT.lantern);
    offering.position.set(-side * 0.32, 3.08, 0.62); bg.add(offering);
    const bHalo = new THREE.Mesh(new THREE.CircleGeometry(0.76, 20), innerHaloMat);
    bHalo.position.set(-side * 0.08, 3.48, -0.32); bg.add(bHalo);
    const bHaloRim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.045, 6, 20), MAT.goldTrim);
    bHaloRim.position.set(-side * 0.08, 3.48, -0.3); bg.add(bHaloRim);
    bg.position.set(bx, 0, 0.68);
    g.add(bg);
  });

  return g;
}

// V11.6 High-Poly Tang Dunhuang Relic Stupa with Sumeru Plinth, Lotus Niches & Thirteen-Wheel Gilded Spire (敦煌唐代十三天相轮覆钵舍利宝塔高模)
function createDunhuangStupa(ctx, scale = 1.0) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  // Three-tier carved sandstone & plaster Sumeru base with gilded waist trim (三层须弥塔基)
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.72, 3.7), MAT.sandstone);
  base1.position.y = 0.36; base1.castShadow = true; base1.receiveShadow = true; g.add(base1);
  // V18.4 Gilded base coping frame & 4 corner lotus finials on lowest stupa Sumeru tier (塔基底层鎏金压边与四角金莲柱头)
  const b1Trim = new THREE.Mesh(new THREE.BoxGeometry(3.78, 0.09, 3.78), MAT.goldTrim);
  b1Trim.position.y = 0.74; g.add(b1Trim);
  [[-1.74, -1.74], [1.74, -1.74], [-1.74, 1.74], [1.74, 1.74]].forEach(([bx, bz]) => {
    const bPin = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.30, 6), MAT.goldTrim);
    bPin.position.set(bx, 0.94, bz); g.add(bPin);
  });
  const base2 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.65, 3.0), MAT.plaster);
  base2.position.y = 1.04; base2.castShadow = true; g.add(base2);
  const waistTrim = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.14, 3.12), MAT.goldTrim);
  waistTrim.position.y = 1.38; g.add(waistTrim);
  const base3 = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.68, 2.45), MAT.plaster);
  base3.position.y = 1.76; g.add(base3);
  // Lotus petal ring supporting the white stupa dome
  const lotus = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.38, 0.32, 16), MAT.goldTrim);
  lotus.position.y = 2.22; g.add(lotus);

  // Bell-shaped whitewashed stupa dome (覆钵塔腹) with gilded necklace band & arched shrine window (眼光门)
  const domePts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(1.18, 0.10), new THREE.Vector2(1.28, 0.82),
    new THREE.Vector2(1.12, 1.56), new THREE.Vector2(0.68, 2.02), new THREE.Vector2(0.42, 2.18)
  ];
  const dome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 20), MAT.plaster);
  dome.position.y = 2.34; dome.castShadow = true; g.add(dome);
  const domeBand = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.055, 6, 20), MAT.goldTrim);
  domeBand.rotation.x = Math.PI / 2; domeBand.position.y = 3.22; g.add(domeBand);
  // Four arched shrine niches around the stupa belly (四面拱形眼光门佛龛)
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rot) => {
    const ng = new THREE.Group();
    const nFrame = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 6, 14), MAT.goldTrim);
    ng.add(nFrame);
    const nBack = new THREE.Mesh(new THREE.CircleGeometry(0.28, 12), MAT.windowGlow);
    nBack.position.z = -0.02; ng.add(nBack);
    ng.position.set(Math.sin(rot) * 1.22, 3.25, Math.cos(rot) * 1.22);
    ng.rotation.y = rot;
    g.add(ng);
  });

  // Square Harmika neck + Thirteen-Wheel Gilded Spire (十三天鎏金相轮) + Canopy Umbrella & Sun-Moon Finial
  const harmika = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.44, 0.88), MAT.crimson);
  harmika.position.y = 4.65; g.add(harmika);
  // V18.4 Gilded upper & lower collar moldings framing the crimson Harmika neck (须弥刹座上下鎏金框边)
  [4.44, 4.87].forEach((hy) => {
    const hTrim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.065, 0.96), MAT.goldTrim);
    hTrim.position.y = hy; g.add(hTrim);
  });
  const spireCore = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.36, 1.85, 12), MAT.goldTrim);
  spireCore.position.y = 5.75; g.add(spireCore);
  for (let r = 0; r < 7; r++) {
    const f = r / 6;
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.40 - f * 0.24, 0.045, 6, 14), MAT.goldTrim);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.y = 5.02 + f * 1.38;
    g.add(wheel);
  }
  const umbrella = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.14, 12), MAT.goldTrim);
  umbrella.position.y = 6.55; g.add(umbrella);
  const moonCrescent = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 6, 12, Math.PI), MAT.goldTrim);
  moonCrescent.rotation.z = Math.PI; moonCrescent.position.y = 6.86; g.add(moonCrescent);
  const sunPearl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), MAT.goldTrim);
  sunPearl.position.y = 6.96; g.add(sunPearl);
  // V13.9 Four gilded corner mini-stupas on Sumeru tier, base3 gold collar & 4 umbrella wind-bells
  const base3Trim = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.10, 2.56), MAT.goldTrim);
  base3Trim.position.y = 2.08; g.add(base3Trim);
  [[-1.32, -1.32], [1.32, -1.32], [-1.32, 1.32], [1.32, 1.32]].forEach(([cx, cz]) => {
    const miniBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.28, 8), MAT.goldTrim);
    miniBase.position.set(cx, 1.56, cz); g.add(miniBase);
    const miniSpire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 8), MAT.goldTrim);
    miniSpire.position.set(cx, 1.90, cz); g.add(miniSpire);
  });
  for (let wb = 0; wb < 4; wb++) {
    const wa = (wb / 4) * Math.PI * 2 + Math.PI / 4;
    const ca = Math.cos(wa), sa = Math.sin(wa);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 6), MAT.goldTrim);
    bell.position.set(ca * 0.56, 6.40, sa * 0.56); g.add(bell);
    // V17.3 Four Harmika corner gilded lotus finials & catenary golden stay-chains to Sumeru corner mini-stupas (覆钵塔四隅金莲顶与浪风金索)
    const hPin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 6), MAT.goldTrim);
    hPin.position.set(ca * 0.56, 4.98, sa * 0.56); g.add(hPin);
    const chainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.56, 6.50, sa * 0.56),
      new THREE.Vector3(ca * 1.38, 4.10, sa * 1.38),
      new THREE.Vector3(ca * 1.86, 2.05, sa * 1.86)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 8, 0.024, 5, false), MAT.goldTrim));
  }
  addGlowHalo(ctx, g, 0, 6.86, 0, 0xffd27a, 1.1, 0.18);
  g.scale.setScalar(scale);
  return g;
}

// Authentic 9-Tier Tapering Nine-Story Pavilion (敦煌莫高窟第96窟 · 真九层飞檐窟檐)
function createAuthenticNineStoryPavilion(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();

  // V16.7 Carved Sumeru stone podium with marble coping, gilded waist band, stepped balustrades & sanctuary lanterns
  const podium = new THREE.Mesh(new THREE.BoxGeometry(20.5, 1.8, 11.5), MAT.stone);
  podium.position.set(0, 0.9, 0.5); podium.castShadow = true; podium.receiveShadow = true; g.add(podium);
  const podiumCoping = new THREE.Mesh(new THREE.BoxGeometry(20.9, 0.20, 11.9), MAT.marble);
  podiumCoping.position.set(0, 1.82, 0.5); g.add(podiumCoping);
  const podiumGold = new THREE.Mesh(new THREE.BoxGeometry(20.7, 0.08, 11.7), MAT.goldTrim);
  podiumGold.position.set(0, 1.66, 0.5); g.add(podiumGold);

  // 5-step ceremonial stairway with gilded step nosings & flanking carved cheek balustrades
  for (let s = 0; s < 5; s++) {
    const sy = 0.18 + s * 0.36, sz = 7.2 - s * 0.52;
    const st = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.36, 1.1), MAT.stone);
    st.position.set(0, sy, sz); st.receiveShadow = true; g.add(st);
    const nosing = new THREE.Mesh(new THREE.BoxGeometry(8.52, 0.05, 0.09), MAT.goldTrim);
    nosing.position.set(0, sy + 0.17, sz + 0.53); g.add(nosing);
  }
  [-4.45, 4.45].forEach((sx) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.35, 3.3), MAT.marble);
    cheek.position.set(sx, 0.92, 6.2); cheek.rotation.x = 0.54; g.add(cheek);
    const cheekGold = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 3.35), MAT.goldTrim);
    cheekGold.position.set(sx, 1.60, 6.2); cheekGold.rotation.x = 0.54; g.add(cheekGold);
    // Flanking bottom & top lotus-capped Tang sanctuary stone lanterns
    [[sx, 0.0, 7.85], [sx * 1.18, 1.92, 5.95]].forEach(([lx, ly, lz]) => {
      const lPed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.92, 6), MAT.marble);
      lPed.position.set(lx, ly + 0.46, lz); g.add(lPed);
      const lOrb = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.42, 6), MAT.lantern);
      lOrb.position.set(lx, ly + 1.12, lz); g.add(lOrb);
      const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.24, 6), MAT.goldTrim);
      lCap.position.set(lx, ly + 1.44, lz); g.add(lCap);
      addGlowHalo(ctx, g, lx, ly + 1.12, lz, 0xffaa3c, 1.46, 0.32);
    });
  });
  // Left & right podium terrace crimson-and-marble balustrades
  [-7.4, 7.4].forEach((bx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 0.14), MAT.crimson);
    rail.position.set(bx, 2.74, 6.15); g.add(rail);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.62, 0.09), MAT.marble);
    panel.position.set(bx, 2.34, 6.15); g.add(panel);
    [-2.5, 0, 2.5].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.96, 0.22), MAT.marble);
      post.position.set(bx + px, 2.40, 6.15); g.add(post);
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), MAT.goldTrim);
      fin.position.set(bx + px, 2.96, 6.15); g.add(fin);
    });
  });

  // Open Tall Lower Sanctuary Archway revealing glowing Golden Maitreya Buddha (北大像)
  const sanctuaryBack = new THREE.Mesh(new THREE.BoxGeometry(8.0, 13.5, 3.0), MAT.qinBlack);
  sanctuaryBack.position.set(0, 8.2, -3.4); g.add(sanctuaryBack);
  // V21.6 Sculpted Tang Lapis-Gold Lotus-Flame Mandorla behind Cave 96 Great Maitreya Buddha (盛唐石青鎏金火焰背光)
  const mandorla = new THREE.Group();
  mandorla.position.set(0, 7.6, -1.78);
  const lapisMat = new THREE.MeshStandardMaterial({ color: 0x1e3c5c, roughness: 0.72, metalness: 0.12 });
  const outerDisc = new THREE.Mesh(new THREE.CircleGeometry(3.55, 32), lapisMat);
  outerDisc.scale.set(0.92, 1.32, 1); mandorla.add(outerDisc);
  const outerGoldRing = new THREE.Mesh(new THREE.TorusGeometry(3.52, 0.14, 8, 36), MAT.goldTrim);
  outerGoldRing.scale.set(0.92, 1.32, 1); outerGoldRing.position.z = 0.05; mandorla.add(outerGoldRing);
  const innerGoldRing = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.09, 8, 28), MAT.goldTrim);
  innerGoldRing.scale.set(0.95, 1.24, 1); innerGoldRing.position.z = 0.07; mandorla.add(innerGoldRing);
  for (let fi = 0; fi < 14; fi++) {
    const a = -Math.PI * 0.15 + (fi / 13) * Math.PI * 1.30;
    const fx = Math.cos(a) * 3.35 * 0.92;
    const fy = Math.sin(a) * 3.35 * 1.32;
    const petal = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.72, 6), MAT.goldTrim);
    petal.position.set(fx, fy, 0.06);
    petal.rotation.z = a - Math.PI * 0.5;
    mandorla.add(petal);
  }
  g.add(mandorla);

  const buddha = createMaitreyaBuddha(ctx);
  buddha.position.set(0, 1.8, -0.58);
  buddha.scale.set(0.92, 0.92, 0.92);
  g.add(buddha);
  registerLantern(g, 0, 8.0, 2.4, 1.65, 28, 0xffaa44);
  addGlowHalo(ctx, g, 0, 9.6, -1.52, 0xffb84c, 3.1, 0.24);

  // 9 Distinct Tapering Tiers with Turquoise-Glazed Curved Sweeping Eaves
  const tierDefs = [
    { w: 17.8, d: 8.6, h: 3.9 },
    { w: 16.2, d: 8.0, h: 3.3 },
    { w: 14.8, d: 7.4, h: 3.1 },
    { w: 13.4, d: 6.9, h: 2.9 },
    { w: 12.1, d: 6.4, h: 2.75 },
    { w: 10.8, d: 5.9, h: 2.6 },
    { w: 9.5,  d: 5.4, h: 2.45 },
    { w: 8.2,  d: 4.9, h: 2.3 },
    { w: 6.8,  d: 4.4, h: 2.2 }
  ];

  let curY = 1.8;
  tierDefs.forEach((t, idx) => {
    const isPortalTier = idx < 3;
    const zOff = -idx * 0.34;

    // Helper for Tang vertical-mullion lattice window (唐代直棂隔扇窗)
    const addTangLatticeWindow = (wx, wy, wz, ww, wh) => {
      const wg = new THREE.Group();
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), MAT.windowGlow);
      wg.add(pane);
      // Outer crimson frame
      const fT = 0.08;
      const topF = new THREE.Mesh(new THREE.BoxGeometry(ww + fT * 2, fT, 0.08), MAT.crimson);
      topF.position.y = wh * 0.5; wg.add(topF);
      const botF = new THREE.Mesh(new THREE.BoxGeometry(ww + fT * 2, fT * 1.2, 0.1), MAT.crimson);
      botF.position.y = -wh * 0.5; wg.add(botF);
      [-ww * 0.5, ww * 0.5].forEach((sx) => {
        const sideF = new THREE.Mesh(new THREE.BoxGeometry(fT, wh, 0.08), MAT.crimson);
        sideF.position.x = sx; wg.add(sideF);
      });
      // Vertical Tang straight mullions (直棂) + horizontal transom bar
      const mCount = Math.max(3, Math.round(ww / 0.36));
      for (let m = 1; m < mCount; m++) {
        const mx = -ww * 0.5 + (m / mCount) * ww;
        const mul = new THREE.Mesh(new THREE.BoxGeometry(0.045, wh, 0.05), MAT.darkWood);
        mul.position.set(mx, 0, 0.02); wg.add(mul);
      }
      const transom = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.055, 0.06), MAT.crimson);
      transom.position.set(0, wh * 0.16, 0.025); wg.add(transom);
      wg.position.set(wx, wy, wz);
      g.add(wg);
    };

    if (isPortalTier) {
      const sideW = (t.w - 6.6) * 0.5;
      [-1, 1].forEach((sx) => {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(sideW, t.h, t.d * 0.88), MAT.palaceWall);
        wall.position.set(sx * (3.3 + sideW * 0.5), curY + t.h * 0.5, zOff);
        wall.castShadow = true; g.add(wall);
        addTangLatticeWindow(
          sx * (3.3 + sideW * 0.5),
          curY + t.h * 0.52,
          zOff + t.d * 0.44 + 0.04,
          Math.min(1.9, sideW * 0.62),
          t.h * 0.60
        );
      });
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(t.w - 0.5, t.h, t.d - 0.4), MAT.palaceWall);
      body.position.set(0, curY + t.h * 0.5, zOff); body.castShadow = true; g.add(body);
      const wins = Math.max(3, Math.floor(t.w / 2.2));
      for (let wi = 0; wi < wins; wi++) {
        const wx = -t.w * 0.36 + (wi / (wins - 1)) * t.w * 0.72;
        addTangLatticeWindow(wx, curY + t.h * 0.52, zOff + t.d * 0.5 - 0.16, 1.22, t.h * 0.60);
      }
    }

    // Vermilion columns + 3-Tier Cantilevered Tang Dougong brackets & painted lintel beam (三跳唐代斗拱与彩绘额枋)
    const cols = Math.max(4, Math.round(t.w / 2.4) + 1);
    const beamZ = zOff + t.d * 0.5 - 0.02;
    if (!isPortalTier) {
      const lintelBeam = new THREE.Mesh(new THREE.BoxGeometry(t.w - 0.1, 0.24, 0.26), MAT.dougong);
      lintelBeam.position.set(0, curY + t.h - 0.22, beamZ); g.add(lintelBeam);
      const goldBand = new THREE.Mesh(new THREE.BoxGeometry(t.w - 0.12, 0.06, 0.28), MAT.goldTrim);
      goldBand.position.set(0, curY + t.h - 0.34, beamZ); g.add(goldBand);
    }
    for (let c = 0; c < cols; c++) {
      const cx = -t.w * 0.47 + (c / (cols - 1)) * t.w * 0.94;
      if (isPortalTier && Math.abs(cx) < 2.8) continue;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.165, t.h, 8), MAT.crimson);
      col.position.set(cx, curY + t.h * 0.5, zOff + t.d * 0.5 - 0.1); col.castShadow = true; g.add(col);
      // 3-step cantilevered Dougong bracket set (坐斗 + 华拱 + 撩檐枋)
      const dg1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.42), MAT.dougong);
      dg1.position.set(cx, curY + t.h - 0.32, zOff + t.d * 0.5 + 0.02); g.add(dg1);
      const dg2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.15, 0.64), MAT.dougong);
      dg2.position.set(cx, curY + t.h - 0.18, zOff + t.d * 0.5 + 0.14); g.add(dg2);
      const dg3 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.84), MAT.goldTrim);
      dg3.position.set(cx, curY + t.h - 0.05, zOff + t.d * 0.5 + 0.24); g.add(dg3);
    }

    // Carved Tang Balcony Railing with Newel Posts & Vertical Balusters on upper tiers (唐式寻杖望柱栏杆)
    if (idx >= 3) {
      const balc = new THREE.Mesh(new THREE.BoxGeometry(t.w + 0.95, 0.18, t.d + 0.78), MAT.darkWood);
      balc.position.set(0, curY, zOff); g.add(balc);
      const railZ = zOff + t.d * 0.5 + 0.34;
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(t.w + 0.85, 0.11, 0.12), MAT.crimson);
      topRail.position.set(0, curY + 0.74, railZ); g.add(topRail);
      const lowRail = new THREE.Mesh(new THREE.BoxGeometry(t.w + 0.85, 0.08, 0.10), MAT.warmWood);
      lowRail.position.set(0, curY + 0.26, railZ); g.add(lowRail);
      const posts = Math.max(5, Math.round(t.w / 1.55) + 1);
      for (let p = 0; p < posts; p++) {
        const px = -(t.w + 0.72) * 0.5 + (p / (posts - 1)) * (t.w + 0.72);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.82, 0.11), MAT.crimson);
        post.position.set(px, curY + 0.42, railZ); g.add(post);
        const finialBall = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), MAT.goldTrim);
        finialBall.position.set(px, curY + 0.87, railZ); g.add(finialBall);
      }
    }

    // Gilded Eave Corner Wind-Bells (九层飞檐角鎏金风铎)
    [-1, 1].forEach((side) => {
      const bx = side * (t.w * 0.5 + 1.05);
      const by = curY + t.h - 0.35;
      const bz = zOff + t.d * 0.5 + 0.92;
      const bellCord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 5), MAT.goldTrim);
      bellCord.position.set(bx, by + 0.12, bz); g.add(bellCord);
      const bellBody = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 6), MAT.goldTrim);
      bellBody.position.set(bx, by - 0.08, bz); g.add(bellBody);
      const bellTag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.02), MAT.crimson);
      bellTag.position.set(bx, by - 0.28, bz); g.add(bellTag);
    });

    // Sweeping turquoise-glazed curved eave roof (split on tiers 0-1 so Golden Maitreya Buddha shines through!)
    if (idx < 2) {
      const wingW = (t.w - 6.6) * 0.5 + 1.5;
      [-1, 1].forEach((sx) => {
        const wingRoof = createCurvedChineseRoof(ctx, wingW, t.d + 2.0, 1.25, MAT.turquoiseTile, MAT.goldTrim);
        wingRoof.position.set(sx * (3.3 + (t.w - 6.6) * 0.25 + 0.35), curY + t.h - 0.14, zOff);
        g.add(wingRoof);
      });
    } else {
      const isTop = idx === tierDefs.length - 1;
      const roofH = isTop ? 3.2 : 1.35;
      const roof = createCurvedChineseRoof(ctx, t.w + 2.4, t.d + 2.2, roofH, MAT.turquoiseTile, MAT.goldTrim);
      roof.position.set(0, curY + t.h - 0.14, zOff);
      g.add(roof);
    }

    if (idx % 2 === 0 && idx < 8) {
      [-t.w * 0.44, t.w * 0.44].forEach((lx) => {
        const lan = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), MAT.lantern);
        lan.scale.set(1, 1.3, 1);
        lan.position.set(lx, curY + t.h - 0.52, zOff + t.d * 0.5 + 0.65); g.add(lan);
        addGlowHalo(ctx, g, lx, curY + t.h - 0.52, zOff + t.d * 0.5 + 0.72, 0xff9030, 1.34, 0.28);
      });
    }

    curY += t.h;
  });

  // V16.0 Sculpted Nine-Ring Golden Stupa Finial with Four Golden Stay-Chains (九层楼七重相轮鎏金刹顶与浪风金索)
  const spireZ = -8 * 0.34;
  const spireBaseY = curY + 3.05;
  const spirePts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.76, 0.22),
    new THREE.Vector2(0.48, 0.92),
    new THREE.Vector2(0.64, 1.48),
    new THREE.Vector2(0.30, 2.25),
    new THREE.Vector2(0.44, 2.75),
    new THREE.Vector2(0.07, 4.15),
    new THREE.Vector2(0.01, 4.45)
  ];
  const finial = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 16), MAT.goldTrim);
  finial.position.set(0, spireBaseY, spireZ); g.add(finial);
  for (let sr = 0; sr < 7; sr++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62 - sr * 0.062, 0.045, 6, 14), MAT.goldTrim);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, spireBaseY + 0.65 + sr * 0.34, spireZ); g.add(ring);
  }
  const topJewel = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), MAT.goldTrim);
  topJewel.scale.set(0.85, 1.45, 0.85);
  topJewel.position.set(0, spireBaseY + 4.55, spireZ); g.add(topJewel);
  // 4 slender golden stay-chains descending to top-tier turquoise roof corners (四方鎏金浪风索)
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const chCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.22, spireBaseY + 3.35, spireZ + sz * 0.22),
      new THREE.Vector3(sx * 2.8, spireBaseY + 1.15, spireZ + sz * 1.9),
      new THREE.Vector3(sx * 4.8, spireBaseY - 0.55, spireZ + sz * 3.4)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(chCurve, 8, 0.032, 5, false), MAT.goldTrim));
  });

  // V16.0 Tang Polychrome Portal Architrave, Gilded Queti Brackets & Hanging Lotus Pendants framing Maitreya Portal (正门鎏金雀替彩枋与垂莲柱)
  const portalBeam = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.34, 0.42), MAT.crimson);
  portalBeam.position.set(0, 11.45, 4.48); g.add(portalBeam);
  const portalGold = new THREE.Mesh(new THREE.BoxGeometry(7.75, 0.12, 0.48), MAT.goldTrim);
  portalGold.position.set(0, 11.24, 4.50); g.add(portalGold);
  [-3.2, 3.2].forEach((qx) => {
    const queti = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 0.22), MAT.goldTrim);
    queti.position.set(qx * 0.84, 10.95, 4.48);
    queti.rotation.z = qx < 0 ? 0.52 : -0.52; g.add(queti);
    const lotusDrop = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), MAT.goldTrim);
    lotusDrop.scale.set(0.85, 1.45, 0.85);
    lotusDrop.position.set(qx * 0.72, 10.62, 4.48); g.add(lotusDrop);
  });

  // V21.6 Monumental Gilded-Frame "莫高窟" Imperial Plaque crowning Nine-Story Pavilion Portal
  const plaque = createPlaque(ctx, '莫高窟', { w: 5.3, h: 1.55, bg: '#1f0e09', fg: '#ffe18c' });
  plaque.position.set(0, 12.65, 4.72);
  [-2.70, 2.70].forEach((bx) => {
    [-0.82, 0.82].forEach((by) => {
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), MAT.goldTrim);
      boss.position.set(bx, by, 0.14);
      plaque.add(boss);
    });
  });
  g.add(plaque);

  return g;
}

// Recessed Arched Grotto Cave + Cantilevered Wooden Cliff Walkway (悬空木栈道与千佛洞窟 · 零穿模)
function addCliffWalkwaysAndGrottoes(ctx, root) {
  const { MAT, registerLantern } = ctx;
  const levels = [3.6, 11.4, 19.2];

  [-1, 1].forEach((side) => {
    const xStart = side * 14.5;
    const xEnd = side * 56;
    const len = Math.abs(xEnd - xStart);
    const midX = (xStart + xEnd) * 0.5;

    levels.forEach((ly, rowIdx) => {
      // Sample maximum cliff bulge along this span so the walkway always sits proudly in front of the rock
      let maxCliffZ = -20;
      for (let s = 0; s <= 12; s++) {
        const sx = xStart + (xEnd - xStart) * (s / 12);
        maxCliffZ = Math.max(maxCliffZ, getCliffZ(sx, ly + 1.5));
      }
      const zDeck = maxCliffZ + 2.35;

      // Wooden plank catwalk deck (悬空栈道木板)
      const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 0.28, 2.8), MAT.darkWood);
      deck.position.set(midX, ly, zDeck); deck.castShadow = true; deck.receiveShadow = true; root.add(deck);

      // Vermilion front safety handrail + posts
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.14, 0.14), MAT.crimson);
      topRail.position.set(midX, ly + 1.12, zDeck + 1.28); root.add(topRail);
      // V17.3 Gilded handrail top trim strip catching sunset light along cliff walkways (悬空栈道鎏金扶手沿)
      const topRailGold = new THREE.Mesh(new THREE.BoxGeometry(len, 0.045, 0.16), MAT.goldTrim);
      topRailGold.position.set(midX, ly + 1.20, zDeck + 1.28); root.add(topRailGold);
      const midRail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.1), MAT.warmWood);
      midRail.position.set(midX, ly + 0.62, zDeck + 1.28); root.add(midRail);

      // V16.0 Heavy cantilevered diagonal timber struts, gilded post finials & Tang five-color Buddhist prayer banners (斜撑木柱、望柱金顶与五彩经幡垂带)
      const bannerColors = [0xc93524, 0x248f85, 0xe8b038, 0x2b5ea8, 0x3b8c4e];
      const bannerMats = bannerColors.map((hex) => new THREE.MeshStandardMaterial({
        color: hex, emissive: hex, emissiveIntensity: 0.22, roughness: 0.72, side: THREE.DoubleSide
      }));
      const strutCount = 8;
      for (let i = 0; i <= strutCount; i++) {
        const sx = xStart + (xEnd - xStart) * (i / strutCount);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.32, 6), MAT.crimson);
        post.position.set(sx, ly + 0.66, zDeck + 1.28); root.add(post);
        const pBall = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), MAT.goldTrim);
        pBall.position.set(sx, ly + 1.38, zDeck + 1.28); root.add(pBall);

        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 3.8, 6), MAT.darkWood);
        strut.position.set(sx, ly - 1.35, zDeck - 0.2);
        strut.rotation.x = 0.64; root.add(strut);

        // Hanging Tang five-color Buddhist prayer streamers suspended under cliff walkways (栈道五彩经幡)
        if (i > 0 && i < strutCount) {
          const bMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.28, 0.04), bannerMats[(i + rowIdx) % bannerMats.length]);
          bMesh.position.set(sx, ly - 0.78, zDeck + 1.26);
          bMesh.rotation.z = Math.sin(i * 1.3 + rowIdx) * 0.06; root.add(bMesh);
          const bTip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.34, 4), MAT.goldTrim);
          bTip.rotation.x = Math.PI; bTip.position.set(sx, ly - 1.56, zDeck + 1.26); root.add(bTip);
        }

        if (i % 2 === 0 && rowIdx === 0) {
          const tallCol = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 20.5, 8), MAT.darkWood);
          tallCol.position.set(sx, 10.2, zDeck + 1.22); tallCol.castShadow = true; root.add(tallCol);
        }
      }

      // Recessed Arched Buddhist Grotto Caves sitting flush on local cliff surface
      const caveXs = [side * 22, side * 34, side * 46];
      caveXs.forEach((cx, ci) => {
        const localZ = Math.max(getCliffZ(cx, ly + 2.2), maxCliffZ - 0.65);

        // Timber portal frame with Tang crimson columns, Dougong brackets & curved grey-tile cave eave (洞窟木构斗拱窟檐)
        const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.44, 4.4, 2.2), MAT.darkWood);
        frameL.position.set(cx - 2.05, ly + 2.2, localZ + 0.6); root.add(frameL);
        const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.44, 4.4, 2.2), MAT.darkWood);
        frameR.position.set(cx + 2.05, ly + 2.2, localZ + 0.6); root.add(frameR);
        [-1.88, 1.88].forEach((ox) => {
          const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.35, 8), MAT.crimson);
          pCol.position.set(cx + ox, ly + 2.18, localZ + 1.65); root.add(pCol);
          const pDg = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.68), MAT.dougong);
          pDg.position.set(cx + ox, ly + 4.35, localZ + 1.82); root.add(pDg);
        });
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.45, 2.4), MAT.crimson);
        lintel.position.set(cx, ly + 4.45, localZ + 0.72); root.add(lintel);
        const lintelGold = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.10, 0.12), MAT.goldTrim);
        lintelGold.position.set(cx, ly + 4.24, localZ + 1.92); root.add(lintelGold);
        const eave = createCurvedChineseRoof(ctx, 5.8, 3.2, 1.0, MAT.greyTile, MAT.goldTrim);
        eave.position.set(cx, ly + 4.65, localZ + 0.88); root.add(eave);

        // Deep cave portal + warm glowing butter-lamp mural wall with carved arch frame
        const recess = new THREE.Mesh(new THREE.BoxGeometry(3.7, 4.2, 1.5), MAT.qinBlack);
        recess.position.set(cx, ly + 2.15, localZ + 0.15); root.add(recess);
        const muralGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3.35), MAT.windowGlow);
        muralGlow.position.set(cx, ly + 2.12, localZ + 0.94); root.add(muralGlow);
        const archRim = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.10, 6, 16, Math.PI), MAT.crimson);
        archRim.position.set(cx, ly + 2.48, localZ + 1.02); root.add(archRim);
        const archGoldRim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.048, 6, 18, Math.PI), MAT.goldTrim);
        archGoldRim.position.set(cx, ly + 2.48, localZ + 1.06); root.add(archGoldRim);
        // Twin hanging crimson-gold grotto eave lanterns (石窟窟檐双挂红灯笼)
        [-2.35, 2.35].forEach((lx) => {
          const gLan = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 7), MAT.lantern);
          gLan.scale.set(1, 1.32, 1);
          gLan.position.set(cx + lx, ly + 4.18, localZ + 2.12); root.add(gLan);
          const gCap = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.12, 6), MAT.goldTrim);
          gCap.position.set(cx + lx, ly + 4.44, localZ + 2.12); root.add(gCap);
          // V17.3 Crimson silk lantern tassel & gilded portal column base collars (石窟窟檐灯穗与柱础金环)
          const gTas = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 5), MAT.crimson);
          gTas.position.set(cx + lx, ly + 3.84, localZ + 2.12); root.add(gTas);
        });
        [-1.88, 1.88].forEach((ox) => {
          const cRing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.14, 8), MAT.goldTrim);
          cRing.position.set(cx + ox, ly + 0.12, localZ + 1.65); root.add(cRing);
        });

        // Sculpted Seated Tang Grotto Buddha on Lotus Pedestal with Mandorla Halo (石窟禅定金佛造像)
        const bPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.88, 0.48, 10), MAT.sandstone);
        bPedestal.position.set(cx, ly + 0.52, localZ + 1.24); root.add(bPedestal);
        const bLotus = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.56, 0.24, 12), MAT.goldTrim);
        bLotus.position.set(cx, ly + 0.86, localZ + 1.24); root.add(bLotus);
        const bKnees = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), MAT.goldTrim);
        bKnees.scale.set(1.18, 0.46, 0.85);
        bKnees.position.set(cx, ly + 1.12, localZ + 1.28); root.add(bKnees);
        const bTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.48, 0.92, 10), MAT.goldTrim);
        bTorso.position.set(cx, ly + 1.66, localZ + 1.24); root.add(bTorso);
        const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), MAT.goldTrim);
        bHead.position.set(cx, ly + 2.34, localZ + 1.24); root.add(bHead);
        const bUshnisha = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), MAT.goldTrim);
        bUshnisha.position.set(cx, ly + 2.60, localZ + 1.24); root.add(bUshnisha);
        const bHalo = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.06, 6, 18), MAT.goldTrim);
        bHalo.position.set(cx, ly + 2.12, localZ + 1.04); root.add(bHalo);

        if (ci === 0 && rowIdx < 2) {
          addGlowHalo(ctx, root, cx, ly + 3.9, zDeck + 0.25, 0xff9438, 1.68, 0.28);
          if (rowIdx === 0) registerLantern(root, cx, ly + 3.4, zDeck + 0.55, 1.25, 20, 0xff9438);
        }
      });

      // Crisp stepped wooden staircase connecting walkway tiers cleanly along X
      if (rowIdx < levels.length - 1) {
        const x0 = side * (26.5 + rowIdx * 12);
        const x1 = x0 + side * 6.5;
        const y0 = ly, y1 = levels[rowIdx + 1];
        const steps = 10;
        for (let st = 0; st < steps; st++) {
          const f = (st + 0.5) / steps;
          const tread = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 1.35), MAT.warmWood);
          tread.position.set(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, zDeck + 0.45);
          root.add(tread);
        }
        const spanX = x1 - x0, riseY = y1 - y0;
        const strLen = Math.hypot(spanX, riseY);
        const strAng = Math.atan2(riseY, spanX);
        [-0.58, 0.58].forEach((sz) => {
          const stringer = new THREE.Mesh(new THREE.BoxGeometry(strLen, 0.22, 0.14), MAT.darkWood);
          stringer.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, zDeck + 0.45 + sz);
          stringer.rotation.z = strAng;
          root.add(stringer);
        });
      }
    });
  });
}

// V12.2 High-Poly Sculpted Tang Octagonal Stone Sutra Pillar with Lotus Base & Double Concave Canopy (唐代双檐仰莲八角石经幢高模)
function createTangSutraPillar(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.56, 0.42, 8), MAT.stone);
  base1.position.y = 0.21; base1.castShadow = true; g.add(base1);
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.02, 0.48, 8), MAT.sandstone);
  waist.position.y = 0.66; g.add(waist);
  const lotus = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.86, 0.34, 8), MAT.stone);
  lotus.position.y = 1.06; g.add(lotus);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 4.2, 8), MAT.sandstone);
  shaft.position.y = 3.25; shaft.castShadow = true; g.add(shaft);
  [1.8, 3.2, 4.6].forEach((ry) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.045, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
    band.position.y = ry; g.add(band);
  });
  const canPts = [
    new THREE.Vector2(1.42, 0.0), new THREE.Vector2(0.95, 0.22),
    new THREE.Vector2(0.42, 0.56), new THREE.Vector2(0.05, 0.88)
  ];
  const can1 = new THREE.Mesh(new THREE.LatheGeometry(canPts, 8), MAT.stone);
  can1.position.y = 5.32; can1.castShadow = true; g.add(can1);
  const can2 = new THREE.Mesh(new THREE.LatheGeometry(canPts, 8), MAT.stone);
  can2.scale.setScalar(0.68); can2.position.y = 6.08; g.add(can2);
  const topOrb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), MAT.goldTrim);
  topOrb.position.y = 6.86; g.add(topOrb);
  return g;
}

// V12.2 High-Poly Gnarled Dunhuang Desert Oasis Poplar Tree (大泉河苍劲古胡杨高模)
function createDesertPoplar(ctx, scale = 1.0) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  // V23.5 Organic Multi-Tone Golden Autumn Desert Poplar (敦煌大漠金秋胡杨有机树冠高模)
  const popMats = [0xd4962a, 0xe8b238, 0xb86e1e, 0xc87f24, 0xf0c452].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78 })
  );
  const barkMat = MAT.darkWood;

  // Gnarled buttress roots gripping desert sand
  for (let ri = 0; ri < 4; ri++) {
    const ang = (ri / 4) * Math.PI * 2 + 0.35;
    const rc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 0.16, 0.55, Math.sin(ang) * 0.16),
      new THREE.Vector3(Math.cos(ang) * 0.42, 0.22, Math.sin(ang) * 0.42),
      new THREE.Vector3(Math.cos(ang) * 0.72, 0.02, Math.sin(ang) * 0.72)
    ]);
    const rm = new THREE.Mesh(new THREE.TubeGeometry(rc, 6, 0.10, 6, false), barkMat);
    rm.castShadow = true;
    g.add(rm);
  }

  // Sculpted twisted desert poplar trunk
  const trCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.32, 1.55, 0.18),
    new THREE.Vector3(0.22, 3.15, -0.14),
    new THREE.Vector3(-0.10, 4.65, 0.10)
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trCurve, 12, 0.26, 8, false), barkMat);
  trunk.castShadow = true;
  g.add(trunk);

  const limbs = [
    [[0.08, 3.05, 0], [1.22, 4.05, 0.40], [2.15, 4.72, 0.54]],
    [[-0.10, 3.22, 0], [-1.18, 4.02, 0.46], [-2.08, 4.55, 0.68]],
    [[0.04, 3.52, -0.06], [0.58, 4.52, -1.04], [1.10, 5.18, -1.56]],
    [[-0.06, 3.68, 0.05], [-0.66, 4.64, -0.82], [-1.18, 5.26, -1.26]],
    [[-0.04, 4.22, 0.06], [0.24, 5.22, 0.40], [0.44, 5.78, 0.48]]
  ];
  limbs.forEach((pts, li) => {
    const lc = new THREE.CatmullRomCurve3(pts.map((pt) => new THREE.Vector3(pt[0], pt[1], pt[2])));
    const lm = new THREE.Mesh(new THREE.TubeGeometry(lc, 8, 0.092, 6, false), barkMat);
    lm.castShadow = true;
    g.add(lm);
    // Secondary organic foliage clouds replacing faceted dodecahedrons
    for (let k = 0; k < 4; k++) {
      const pt = lc.getPoint(0.42 + k * 0.19);
      const rad = 0.62 + (k === 1 ? 0.20 : k === 2 ? 0.12 : 0.02);
      const geo = makeOrganicFoliageGeo(rad, li * 17 + k * 7 + 3);
      const cl = new THREE.Mesh(geo, popMats[(li + k) % popMats.length]);
      cl.scale.set(1.38, 0.58, 1.22);
      cl.position.set(
        pt.x + (k - 1.5) * 0.28,
        pt.y + 0.24 + (k % 2) * 0.18,
        pt.z + (1.5 - k) * 0.22
      );
      cl.rotation.set(k * 0.35, li * 0.65, 0.14);
      cl.castShadow = true;
      cl.receiveShadow = true;
      g.add(cl);
    }
  });

  // Crown crest sunlit golden poplar cloud
  const crownGeo = makeOrganicFoliageGeo(0.95, 91);
  const crown = new THREE.Mesh(crownGeo, popMats[4]);
  crown.scale.set(1.42, 0.56, 1.32);
  crown.position.set(0.18, 5.95, 0.12);
  crown.castShadow = true;
  g.add(crown);

  g.scale.setScalar(scale);
  return g;
}

// V25.9 Museum-Grade High-Tang Dunhuang Baoxianghua & Twin-Dragon Gilded Bronze Lotus Incense Censer (盛唐莫高窟宝相花双龙衔环鎏金莲花大香炉高模精雕)
let _dhBurnerBandTex = null;
function getDunhuangBurnerBandTex() {
  if (_dhBurnerBandTex) return _dhBurnerBandTex;
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 256;
  const c = cv.getContext('2d');

  // Antique Tang verdigris-bronze ground
  const bg = c.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#2a352c');
  bg.addColorStop(0.5, '#1f2821');
  bg.addColorStop(1, '#2b342b');
  c.fillStyle = bg;
  c.fillRect(0, 0, 1024, 256);

  // Upper & lower gilded Tang key-fret (回纹) & pearl borders
  c.fillStyle = '#d9ac52';
  c.fillRect(0, 10, 1024, 10);
  c.fillRect(0, 236, 1024, 10);
  c.fillStyle = '#9c2d1e';
  c.fillRect(0, 24, 1024, 14);
  c.fillRect(0, 218, 1024, 14);
  for (let x = 16; x < 1024; x += 32) {
    c.fillStyle = '#f4d382';
    c.beginPath(); c.arc(x, 31, 4.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x, 225, 4.5, 0, Math.PI * 2); c.fill();
  }

  // Draw 6 Tang Dunhuang Baoxianghua (宝相花) floral medallions around the belly, leaving front center (x=512) for imperial inscription cartouche
  const flowerXs = [86, 236, 788, 938];
  flowerXs.forEach((fx) => {
    const fy = 128;
    // Outer gilded 8-petal halo
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      c.save();
      c.translate(fx + Math.cos(a) * 34, fy + Math.sin(a) * 34);
      c.rotate(a);
      c.fillStyle = k % 2 === 0 ? '#e5b85c' : '#3a8c7e';
      c.beginPath();
      c.ellipse(0, 0, 20, 11, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#f9df98';
      c.lineWidth = 2;
      c.stroke();
      c.restore();
    }
    // Inner cinnabar & gold lotus heart
    c.fillStyle = '#a8291c';
    c.beginPath(); c.arc(fx, fy, 22, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#f5d27a';
    c.lineWidth = 3;
    c.stroke();
    c.fillStyle = '#f7d884';
    c.beginPath(); c.arc(fx, fy, 9, 0, Math.PI * 2); c.fill();
  });

  // Scrolling gilded honeysuckle tendrils (忍冬卷草纹) connecting medallions
  c.strokeStyle = '#d7ab54';
  c.lineWidth = 4;
  [[140, 182], [290, 344], [680, 734], [842, 884]].forEach(([x1, x2]) => {
    const mx = (x1 + x2) * 0.5;
    c.beginPath();
    c.moveTo(x1, 128);
    c.bezierCurveTo(mx, 64, mx, 192, x2, 128);
    c.stroke();
    c.beginPath();
    c.arc(mx, 96, 12, 0, Math.PI * 1.5);
    c.stroke();
    c.beginPath();
    c.arc(mx, 160, 12, Math.PI, Math.PI * 2.5);
    c.stroke();
  });

  // Central gilded inscription cartouche at front (+Z): 敕造莫高窟莲花宝鼎
  c.fillStyle = '#6f1a12';
  c.fillRect(352, 54, 320, 148);
  c.strokeStyle = '#f4d078';
  c.lineWidth = 5;
  c.strokeRect(352, 54, 320, 148);
  c.strokeStyle = '#c9973e';
  c.lineWidth = 2;
  c.strokeRect(362, 64, 300, 128);

  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#fce094';
  c.shadowColor = 'rgba(255, 198, 86, 0.45)';
  c.shadowBlur = 8;
  c.font = 'bold 46px "Noto Serif SC", "Songti SC", "SimSun", serif';
  c.fillText('莫高窟宝鼎', 512, 108);
  c.shadowBlur = 0;
  c.fillStyle = '#e5c176';
  c.font = '600 22px "Noto Serif SC", "Songti SC", "SimSun", serif';
  c.fillText('大唐圣历元年 · 莲花香炉', 512, 162);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  _dhBurnerBandTex = tex;
  return tex;
}

let _dhBurnerPetalGeo = null;
function getDunhuangBurnerPetalGeo() {
  if (_dhBurnerPetalGeo) return _dhBurnerPetalGeo;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.20, 0.08, 0.24, 0.34, 0.14, 0.56);
  shape.quadraticCurveTo(0.05, 0.68, 0, 0.72);
  shape.quadraticCurveTo(-0.05, 0.68, -0.14, 0.56);
  shape.bezierCurveTo(-0.24, 0.34, -0.20, 0.08, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.translate(0, 0, -0.021);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const t = Math.max(0, Math.min(1, py / 0.72));
    const cupZ = Math.sin(t * Math.PI) * 0.11 - (px * px) * 0.52;
    pos.setZ(i, pz + cupZ);
  }
  geo.computeVertexNormals();
  _dhBurnerPetalGeo = geo;
  return geo;
}

function createDunhuangIncenseBurner(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const patinaBronze = new THREE.MeshStandardMaterial({
    color: 0x38453a,
    roughness: 0.42,
    metalness: 0.74,
  });
  const warmBronze = new THREE.MeshStandardMaterial({
    color: 0x735634,
    roughness: 0.34,
    metalness: 0.80,
  });
  const giltMat = new THREE.MeshStandardMaterial({
    color: 0xe8bc5c,
    roughness: 0.24,
    metalness: 0.88,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0x8f2218,
    roughness: 0.44,
    metalness: 0.16,
  });
  const bandMat = new THREE.MeshStandardMaterial({
    map: getDunhuangBurnerBandTex(),
    roughness: 0.38,
    metalness: 0.58,
  });
  const petalGeo = getDunhuangBurnerPetalGeo();

  // 1. Multi-Tier Octagonal Dunhuang Sumeru Stone Platform (八角须弥石座)
  const baseFoot = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 2.02, 0.16, 8), MAT.stone);
  baseFoot.position.y = 0.08; baseFoot.castShadow = true; baseFoot.receiveShadow = true; g.add(baseFoot);
  const baseWaist = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.66, 0.24, 8), MAT.sandstone);
  baseWaist.position.y = 0.28; baseWaist.castShadow = true; baseWaist.receiveShadow = true; g.add(baseWaist);
  const baseCap = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.82, 0.14, 8), MAT.stone);
  baseCap.position.y = 0.47; baseCap.castShadow = true; baseCap.receiveShadow = true; g.add(baseCap);

  const bFootGold = new THREE.Mesh(new THREE.TorusGeometry(1.94, 0.036, 6, 8).rotateX(Math.PI / 2), giltMat);
  bFootGold.position.y = 0.16; g.add(bFootGold);
  const bCollar = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.042, 6, 8).rotateX(Math.PI / 2), giltMat);
  bCollar.position.y = 0.54; g.add(bCollar);

  // 8 corner gilded lotus-bud bollards around octagonal pedestal
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const bx = Math.cos(a) * 1.62, bz = Math.sin(a) * 1.62;
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 0.14, 8), patinaBronze);
    bollard.position.set(bx, 0.60, bz); g.add(bollard);
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), giltMat);
    bud.scale.set(1, 1.25, 1);
    bud.position.set(bx, 0.70, bz); g.add(bud);
  }

  // 2. Sculpted Hourglass Bronze Lotus Stem & 4 S-Curved Cloud-Scroll Struts (束腰仰覆莲柱座与祥云铜托)
  const stemPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.88, 0.04),
    new THREE.Vector2(0.72, 0.22),
    new THREE.Vector2(0.46, 0.44),
    new THREE.Vector2(0.56, 0.66),
    new THREE.Vector2(0.76, 0.84),
  ];
  const stem = new THREE.Mesh(new THREE.LatheGeometry(stemPts, 20), patinaBronze);
  stem.position.y = 0.52; stem.castShadow = true; g.add(stem);

  const sWaist = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.048, 8, 20).rotateX(Math.PI / 2), giltMat);
  sWaist.position.y = 0.96; g.add(sWaist);

  // 8 downward lotus petals around lower stem base
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const dp = new THREE.Mesh(petalGeo, warmBronze);
    dp.scale.set(0.62, 0.54, 0.75);
    dp.position.set(Math.cos(a) * 0.74, 0.84, Math.sin(a) * 0.74);
    dp.rotation.y = -a + Math.PI / 2;
    dp.rotation.x = Math.PI - 0.58;
    g.add(dp);
  }

  // 4 dynamic S-curved gilded cloud-scroll buttresses bridging plinth to cauldron underside
  for (let cb = 0; cb < 4; cb++) {
    const ca = (cb / 4) * Math.PI * 2 + Math.PI / 4;
    const cCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ca) * 1.24, 0.54, Math.sin(ca) * 1.24),
      new THREE.Vector3(Math.cos(ca) * 1.06, 0.78, Math.sin(ca) * 1.06),
      new THREE.Vector3(Math.cos(ca) * 0.72, 1.02, Math.sin(ca) * 0.72),
      new THREE.Vector3(Math.cos(ca) * 0.96, 1.38, Math.sin(ca) * 0.96),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(cCurve, 16, 0.052, 7, false), giltMat));
    const scrollOrb = new THREE.Mesh(new THREE.SphereGeometry(0.082, 8, 6), giltMat);
    scrollOrb.position.set(Math.cos(ca) * 1.24, 0.58, Math.sin(ca) * 1.24);
    g.add(scrollOrb);
  }

  // 3. Sculpted High-Tang Bronze Cauldron Belly + Baoxianghua Inscribed Band + 16 Curved Lotus Petals
  const bowlPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.74, 0.08),
    new THREE.Vector2(1.14, 0.38),
    new THREE.Vector2(1.30, 0.74),
    new THREE.Vector2(1.28, 1.02),
    new THREE.Vector2(1.10, 1.24),
    new THREE.Vector2(1.34, 1.38),
    new THREE.Vector2(1.18, 1.44),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 28), patinaBronze);
  bowl.position.y = 1.26; bowl.castShadow = true; g.add(bowl);

  // Seamless Tang Baoxianghua & "莫高窟宝鼎" inscribed gilded belly band (rotated so front text faces +Z)
  const bellyBand = new THREE.Mesh(
    new THREE.CylinderGeometry(1.295, 1.315, 0.52, 32, 1, true),
    bandMat
  );
  bellyBand.position.y = 2.06;
  bellyBand.rotation.y = Math.PI; // align canvas center u=0.5 directly toward +Z viewer
  g.add(bellyBand);

  // Gilded shoulder & belly relief moldings framing the inscribed band
  const lowerBellyTrim = new THREE.Mesh(new THREE.TorusGeometry(1.31, 0.032, 8, 28).rotateX(Math.PI / 2), giltMat);
  lowerBellyTrim.position.y = 1.80; g.add(lowerBellyTrim);
  const upperBellyTrim = new THREE.Mesh(new THREE.TorusGeometry(1.27, 0.032, 8, 28).rotateX(Math.PI / 2), giltMat);
  upperBellyTrim.position.y = 2.32; g.add(upperBellyTrim);

  // 16 sculpted cupped gilded lotus petals cradling the lower cauldron belly (replaces crude cones!)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, i % 2 === 0 ? giltMat : warmBronze);
    petal.scale.set(0.92, 0.88, 0.92);
    petal.position.set(Math.cos(a) * 1.02, 1.42, Math.sin(a) * 1.02);
    petal.rotation.y = -a + Math.PI / 2;
    petal.rotation.x = 0.56;
    petal.castShadow = true;
    g.add(petal);
  }

  // Rim gilded collar + 24 miniature pearl bosses
  const rimGold = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.055, 8, 28).rotateX(Math.PI / 2), giltMat);
  rimGold.position.y = 2.66; g.add(rimGold);
  for (let pi = 0; pi < 24; pi++) {
    const pa = (pi / 24) * Math.PI * 2;
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), giltMat);
    boss.position.set(Math.cos(pa) * 1.33, 2.66, Math.sin(pa) * 1.33);
    g.add(boss);
  }

  // 4. Sculpted Twin-Dragon Clasp Handles (双螭龙衔环炉耳)
  [-1, 1].forEach((side) => {
    const dGroup = new THREE.Group();
    g.add(dGroup);
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.24, 1.82, 0),
      new THREE.Vector3(side * 1.56, 1.98, 0),
      new THREE.Vector3(side * 1.66, 2.38, 0),
      new THREE.Vector3(side * 1.48, 2.66, 0),
      new THREE.Vector3(side * 1.24, 2.64, 0),
    ]);
    const dragonNeck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 22, 0.072, 8, false), giltMat);
    dragonNeck.castShadow = true;
    dGroup.add(dragonNeck);

    // Dorsal spine fins along dragon ear arch
    for (let f = 1; f <= 4; f++) {
      const pt = neckCurve.getPoint(f / 5);
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.11, 4), warmBronze);
      fin.position.set(pt.x + side * 0.07, pt.y + 0.02, 0);
      fin.rotation.z = side * -1.2;
      dGroup.add(fin);
    }

    // Sculpted dragon head at top of ear clutching the cauldron rim
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), giltMat);
    head.scale.set(1.25, 0.92, 0.92);
    head.position.set(side * 1.34, 2.64, 0);
    dGroup.add(head);
    [-0.055, 0.055].forEach((hz) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.18, 5), giltMat);
      horn.position.set(side * 1.44, 2.74, hz);
      horn.rotation.z = side * -0.65;
      dGroup.add(horn);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffe480 }));
      eye.position.set(side * 1.30, 2.68, hz * 1.4);
      dGroup.add(eye);
    });

    // Heavy gilded bronze clasp ring (衔环) hanging from dragon ear
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.036, 8, 18), giltMat);
    ring.position.set(side * 1.56, 1.94, 0);
    ring.rotation.y = Math.PI / 2;
    dGroup.add(ring);
  });

  // 5. Glowing Ember Bed, 5 Sandalwood Incense Sticks & Curling Golden Smoke Ribbons
  const coals = new THREE.Mesh(
    new THREE.CircleGeometry(1.04, 20).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xff6a24, emissive: 0xff8c28, emissiveIntensity: 1.15, roughness: 0.45 })
  );
  coals.position.y = 2.60; g.add(coals);

  [[-0.32, -0.06, 0.78], [-0.16, 0.06, 0.88], [0, 0, 0.98], [0.16, -0.05, 0.86], [0.32, 0.05, 0.76]].forEach(([ix, iz, h]) => {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, h, 6), crimsonMat);
    stick.position.set(ix, 2.60 + h * 0.5, iz); g.add(stick);
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), MAT.lantern);
    ember.position.set(ix, 2.60 + h, iz); g.add(ember);
  });

  // 3 graceful curling golden incense-smoke ribbons rising through openwork dome
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.34 });
  [[-0.18, 0.08], [0.02, -0.04], [0.20, 0.06]].forEach(([sx, sz], si) => {
    const sCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 3.45, sz),
      new THREE.Vector3(sx + Math.sin(si * 2.1) * 0.16, 3.85, sz + 0.08),
      new THREE.Vector3(sx - Math.cos(si * 1.7) * 0.14, 4.28, sz - 0.06),
      new THREE.Vector3(sx + 0.06, 4.65, sz + 0.04),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(sCurve, 18, 0.026, 6, false), smokeMat));
  });

  // 6. Openwork Tang Gilded 4-Ribbed Lotus-Canopy Dome & Flaming Mani Jewel Finial (镂空鎏金莲花宝盖与摩尼宝珠)
  const domeBaseY = 2.68;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 1.24, domeBaseY, Math.sin(a) * 1.24),
      new THREE.Vector3(Math.cos(a) * 1.02, domeBaseY + 0.54, Math.sin(a) * 1.02),
      new THREE.Vector3(Math.cos(a) * 0.56, domeBaseY + 0.96, Math.sin(a) * 0.56),
      new THREE.Vector3(Math.cos(a) * 0.14, domeBaseY + 1.18, Math.sin(a) * 0.14),
    ]);
    const rib = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 20, 0.042, 7, false), giltMat);
    rib.castShadow = true;
    g.add(rib);
  }
  // Mid-height gilded openwork cloud-band ring + 8 miniature wind-bells (风铎)
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.036, 8, 24).rotateX(Math.PI / 2), giltMat);
  midRing.position.y = domeBaseY + 0.68; g.add(midRing);
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 8, 18).rotateX(Math.PI / 2), giltMat);
  topRing.position.y = domeBaseY + 1.12; g.add(topRing);

  for (let bi = 0; bi < 8; bi++) {
    const ba = (bi / 8) * Math.PI * 2;
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.14, 6), giltMat);
    bell.position.set(Math.cos(ba) * 0.92, domeBaseY + 0.56, Math.sin(ba) * 0.92);
    g.add(bell);
  }

  // Crowned by 8-petal upturned lotus seat & Flaming Buddhist Mani Jewel (火焰摩尼宝珠)
  const finialSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.12, 12), patinaBronze);
  finialSeat.position.y = domeBaseY + 1.20; g.add(finialSeat);
  for (let fi = 0; fi < 8; fi++) {
    const fa = (fi / 8) * Math.PI * 2;
    const fp = new THREE.Mesh(petalGeo, giltMat);
    fp.scale.set(0.28, 0.28, 0.35);
    fp.position.set(Math.cos(fa) * 0.18, domeBaseY + 1.22, Math.sin(fa) * 0.18);
    fp.rotation.y = -fa + Math.PI / 2;
    fp.rotation.x = 0.42;
    g.add(fp);
  }
  const maniJewel = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xffd268, emissive: 0xffa634, emissiveIntensity: 0.72, roughness: 0.18, metalness: 0.65 })
  );
  maniJewel.scale.set(0.92, 1.32, 0.92);
  maniJewel.position.y = domeBaseY + 1.44; g.add(maniJewel);
  const jewelTip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 8), giltMat);
  jewelTip.position.y = domeBaseY + 1.66; g.add(jewelTip);

  addGlowHalo(ctx, g, 0, 2.95, 0, 0xff9c3e, 2.55, 0.30);
  return g;
}

// V12.2 High-Poly Tang Octagonal Stone Pagoda Lantern with Ribbed Chamber & Concave Swept Roof (敦煌唐式六柱宝盖石灯幢高模)
function createTangStoneLantern(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 0.38, 8), MAT.stone);
  base.position.y = 0.19; g.add(base);
  const lotusFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 0.22, 8), MAT.sandstone);
  lotusFoot.position.y = 0.48; g.add(lotusFoot);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 1.56, 8), MAT.sandstone);
  shaft.position.y = 1.36; shaft.castShadow = true; g.add(shaft);
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.36, 0.24, 6), MAT.stone);
  tray.position.y = 2.24; g.add(tray);
  // 6 carved stone corner mullions framing the glowing lantern core
  const chamber = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.72, 6), MAT.lantern);
  chamber.position.y = 2.72; g.add(chamber);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.78, 6), MAT.stone);
    rib.position.set(Math.cos(a) * 0.44, 2.72, Math.sin(a) * 0.44); g.add(rib);
  }
  const rPts = [
    new THREE.Vector2(0.96, 0.0), new THREE.Vector2(0.66, 0.16),
    new THREE.Vector2(0.32, 0.42), new THREE.Vector2(0.04, 0.64)
  ];
  const roof = new THREE.Mesh(new THREE.LatheGeometry(rPts, 6), MAT.stone);
  roof.position.y = 3.08; roof.castShadow = true; g.add(roof);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), MAT.goldTrim);
  orb.position.y = 3.82; g.add(orb);
  addGlowHalo(ctx, g, 0, 2.72, 0, 0xff9c3e, 1.79, 0.33);
  return g;
}

// V13.4 High-Poly Tang Dunhuang Carved-Lotus Five-Color Buddhist Prayer Banner Pole (敦煌莲座鎏金五彩经幡幢)
function createDunhuangBannerPole(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.72, 0.36, 8), MAT.sandstone);
  base1.position.y = 0.18; base1.castShadow = true; g.add(base1);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.50, 0.28, 8), MAT.goldTrim);
  base2.position.y = 0.48; g.add(base2);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.115, 8.6, 8), MAT.crimson);
  pole.position.y = 4.65; pole.castShadow = true; g.add(pole);
  [2.6, 5.4, 8.15].forEach((ry) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    ring.position.y = ry; g.add(ring);
  });
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.52, 8), MAT.goldTrim);
  finial.position.y = 9.20; g.add(finial);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.75, 6).rotateZ(Math.PI / 2), MAT.goldTrim);
  arm.position.set(0.82, 8.35, 0); g.add(arm);
  const armTip = new THREE.Mesh(new THREE.SphereGeometry(0.10, 6, 6), MAT.goldTrim);
  armTip.position.set(1.72, 8.35, 0); g.add(armTip);

  const colors = [0xc83226, 0xe8a832, 0x2a8a7e, 0x2b4e8a, 0xd96828];
  const streamers = [];
  colors.forEach((colHex, ci) => {
    const mat = new THREE.MeshStandardMaterial({
      color: colHex, emissive: colHex, emissiveIntensity: 0.28, roughness: 0.72, side: THREE.DoubleSide
    });
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.05), mat);
    strip.position.set(0.85, 7.6 - ci * 1.12, 0);
    g.add(strip);
    streamers.push(strip);
  });
  return { group: g, streamers };
}

// V10.0 High-Poly Sculpted Tang Monk / Dunhuang Pilgrim Devotee (唐代高僧高模)
function createDunhuangMonk(robeHex = 0xa8381c) {
  return createRealisticFigure({
    robeHex,
    style: 'dunhuang_monk',
    scale: 1.0
  });
}

// V10.0 High-Poly Sculpted Tang Celestial Flying Apsara (盛唐敦煌彩绘飞天高模)
function createFlyingApsara(ctx, side = 1) {
  const g = createRealisticFigure({
    robeHex: side > 0 ? 0x2a8880 : 0xc8442c,
    style: 'dunhuang_apsara',
    noShadowDisc: true,
    scale: 1.42
  });
  addGlowHalo(ctx, g, 0, 1.1, 0, 0xffb84d, 2.35, 0.2);
  return g;
}


// V13.4 High-Poly Tang Dunhuang Double-Eave Octagonal Glazed-Tile Buddhist Lantern Tower (敦煌唐代重檐八角琉璃石灯楼高模)
function createTangStoneLanternTower(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();
  // Two-tier carved sandstone Sumeru plinth + gilded lotus collar
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.78, 0.56, 8), MAT.sandstone);
  base1.position.y = 0.28; base1.castShadow = true; base1.receiveShadow = true; g.add(base1);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.28, 0.42, 8), MAT.sandstone);
  base2.position.y = 0.76; g.add(base2);
  // V17.8 Gilded octagonal Sumeru plinth collars on both sandstone tiers
  [[1.50, 0.56], [1.14, 0.97]].forEach(([rad, py]) => {
    const pRing = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.042, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
    pRing.position.y = py; g.add(pRing);
  });
  const lotus = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.68, 0.26, 8), MAT.goldTrim);
  lotus.position.y = 1.08; g.add(lotus);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.70, 1.98, 8), MAT.sandstone);
  shaft.position.y = 2.18; shaft.castShadow = true; g.add(shaft);
  const shaftRing = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.06, 6, 16).rotateX(Math.PI / 2), MAT.goldTrim);
  shaftRing.position.y = 2.18; g.add(shaftRing);

  // Two illuminated octagonal mullioned lantern chambers with concave turquoise-glazed eaves & corner wind-bells
  [3.62, 5.32].forEach((ly, idx) => {
    const r = 0.96 - idx * 0.22;
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.68, 0.18, 8), MAT.sandstone);
    tray.position.y = ly - 0.54; g.add(tray);
    const trayGold = new THREE.Mesh(new THREE.TorusGeometry(r * 0.93, 0.034, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
    trayGold.position.y = ly - 0.45; g.add(trayGold);
    const chamber = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.66, r * 0.66, 0.96, 8), MAT.lantern);
    chamber.position.y = ly; g.add(chamber);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const mullion = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.02, 5), MAT.crimson);
      mullion.position.set(Math.cos(a) * (r * 0.70), ly, Math.sin(a) * (r * 0.70)); g.add(mullion);
    }
    const eavePts = [
      new THREE.Vector2(r * 1.56, 0.12), new THREE.Vector2(r * 1.46, 0.0),
      new THREE.Vector2(r * 1.02, 0.24), new THREE.Vector2(r * 0.44, 0.62),
      new THREE.Vector2(0.02, 0.84)
    ];
    const eave = new THREE.Mesh(new THREE.LatheGeometry(eavePts, 8), MAT.turquoiseTile);
    eave.position.y = ly + 0.44; eave.castShadow = true; g.add(eave);
    // V17.8 8 curved gilded hip-ridge ribs along turquoise concave eaves & crimson tassels under wind-bells
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ribCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(ca * (r * 0.25), ly + 1.18, sa * (r * 0.25)),
        new THREE.Vector3(ca * (r * 1.02), ly + 0.68, sa * (r * 1.02)),
        new THREE.Vector3(ca * (r * 1.52), ly + 0.58, sa * (r * 1.52))
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 6, 0.028, 5, false), MAT.goldTrim));
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), MAT.goldTrim);
      tip.position.set(ca * (r * 1.52), ly + 0.58, sa * (r * 1.52)); g.add(tip);
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 5), MAT.goldTrim);
      bell.position.set(ca * (r * 1.46), ly + 0.36, sa * (r * 1.46)); g.add(bell);
      if (idx === 1) {
        const bTas = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 5), MAT.crimson);
        bTas.position.set(ca * (r * 1.46), ly + 0.21, sa * (r * 1.46)); g.add(bTas);
      }
    }
  });
  // Sculpted golden lotus stupa spire finial
  const spirePts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.28, 0.12),
    new THREE.Vector2(0.14, 0.46), new THREE.Vector2(0.20, 0.68), new THREE.Vector2(0.02, 1.08)
  ];
  const finial = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 10), MAT.goldTrim);
  finial.position.y = 6.52; g.add(finial);
  // V18.9 Gilded chamber-top collar bands, 4 shaft relief bosses & flame-jewel halo ring around stupa spire
  [3.62, 5.32].forEach((ly, idx) => {
    const r = 0.96 - idx * 0.22;
    const topBand = new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, 0.032, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
    topBand.position.y = ly + 0.47; g.add(topBand);
  });
  for (let sb = 0; sb < 4; sb++) {
    const sa = (sb / 4) * Math.PI * 2;
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), MAT.goldTrim);
    boss.position.set(Math.cos(sa) * 0.68, 2.18, Math.sin(sa) * 0.68); g.add(boss);
  }
  const spireHalo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.030, 6, 14), MAT.goldTrim);
  spireHalo.position.y = 7.42; g.add(spireHalo);
  addGlowHalo(ctx, g, 0, 3.85, 0, 0xffaa42, 2.69, 0.33);
  registerLantern(g, 0, 4.2, 0.8, 1.6, 22, 0xffaa42);
  return g;
}

// V10.0 High-Poly Tang Buddhist Monk & Dunhuang Silk-Road Donor holding Lotus Lamp (盛唐礼佛高僧与供养人高模)
function createDunhuangPilgrim(ctx, isMonk = true) {
  const g = createRealisticFigure({
    robeHex: isMonk ? 0xa8381c : 0x3c5a6e,
    style: isMonk ? 'dunhuang_monk' : 'song_scholar',
    carryLantern: true,
    lanternMat: ctx.MAT.lantern,
    goldMat: ctx.MAT.goldTrim,
    darkWoodMat: ctx.MAT.darkWood
  });
  addGlowHalo(ctx, g, 0.32, 2.02, 0.22, 0xffa63e, 1.1, 0.27);
  return g;
}


// V10.0 High-Poly Tang Dunhuang Polychrome Guardian Heavenly King Statue (盛唐莫高窟护法天王彩塑高模)
function createDunhuangGuardianStatue(ctx, side = 1) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Carved sandstone Sumeru lotus pedestal with petal ring
  const plinth1 = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.40, 0.58, 8), MAT.sandstone);
  plinth1.position.y = 0.29; plinth1.castShadow = true; plinth1.receiveShadow = true; g.add(plinth1);
  const lotus = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 0.82, 0.34, 14), MAT.goldTrim);
  lotus.position.y = 0.75; g.add(lotus);

  const armorBlue = new THREE.MeshStandardMaterial({ color: 0x225264, roughness: 0.46, metalness: 0.28 });
  const armorRed = new THREE.MeshStandardMaterial({ color: 0xa02e1c, roughness: 0.58 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdca87c, roughness: 0.64 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x241c18, roughness: 0.62 });

  // Stanced armored legs & cloud-toe war boots (天王踏莲战靴)
  [-0.32, 0.32].forEach((lx) => {
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.68, 10), bootMat);
    boot.position.set(lx, 1.24, 0.02); boot.castShadow = true; g.add(boot);
    const kneeGuard = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), MAT.goldTrim);
    kneeGuard.position.set(lx, 1.56, 0.12); g.add(kneeGuard);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.42), bootMat);
    foot.position.set(lx, 0.98, 0.10); g.add(foot);
  });

  // Polychrome Tang battle skirt, gilded hip tassets & Ming-Guang cuirass with twin mirrors
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.70, 0.96, 14), armorRed);
  skirt.position.y = 1.94; skirt.castShadow = true; g.add(skirt);
  const skirtRim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 6, 16), MAT.goldTrim);
  skirtRim.rotation.x = Math.PI / 2; skirtRim.position.y = 1.48; g.add(skirtRim);
  [-1, 1].forEach((s) => {
    const tasset = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.34), armorBlue);
    tasset.position.set(s * 0.44, 2.08, 0.04); tasset.rotation.z = -s * 0.16; g.add(tasset);
  });

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.44, 1.08, 14), armorBlue);
  chest.scale.set(1.10, 1, 0.80); chest.position.y = 2.86; chest.castShadow = true; g.add(chest);
  [-0.22, 0.22].forEach((mx) => {
    const mirror = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 12), MAT.goldTrim);
    mirror.rotation.x = Math.PI / 2; mirror.position.set(mx, 2.98, 0.43); g.add(mirror);
  });
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.075, 8, 16), MAT.goldTrim);
  belt.rotation.x = Math.PI / 2; belt.scale.set(1.10, 0.84, 1); belt.position.y = 2.38; g.add(belt);
  const beastBuckle = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), MAT.goldTrim);
  beastBuckle.position.set(0, 2.38, 0.44); g.add(beastBuckle);

  // Beast-head gilded shoulder pauldrons & flowing celestial ribbon arch (兽吞披膊与天衣飘带)
  [-1, 1].forEach((s) => {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), MAT.goldTrim);
    pauldron.scale.set(1.15, 0.9, 1.0); pauldron.position.set(s * 0.64, 3.26, 0); pauldron.rotation.z = -s * 0.35; g.add(pauldron);
  });
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.075, 8, 20, Math.PI * 1.18), MAT.goldTile);
  scarf.rotation.z = -Math.PI * 0.09; scarf.position.set(0, 3.30, -0.24); g.add(scarf);

  // Articulated muscular arms: outer arm grips ritual halberd, inner arm raises gilded treasure stupa (托塔天王)
  [-1, 1].forEach((s) => {
    const arm = new THREE.Group();
    arm.position.set(s * 0.66, 3.16, 0.02);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.56, 10), armorRed);
    upper.position.y = -0.28; arm.add(upper);
    const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.10, 0.54, 10), MAT.goldTrim);
    bracer.position.set(0, -0.62, 0.24); bracer.rotation.x = -0.92; arm.add(bracer);
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), skinMat);
    fist.position.set(0, -0.76, 0.48); arm.add(fist);
    if (s === side) {
      arm.rotation.x = -0.35; arm.rotation.z = -s * 0.16;
    } else {
      arm.rotation.x = -0.62; arm.rotation.z = -s * 0.12;
      // Miniature gilded treasure pagoda held on inner palm (托宝塔)
      const pagBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.18, 8), MAT.goldTrim);
      pagBase.position.set(0, -0.58, 0.52); arm.add(pagBase);
      const pagRoof = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.34, 8), MAT.goldTrim);
      pagRoof.position.set(0, -0.34, 0.52); arm.add(pagRoof);
    }
    g.add(arm);
  });

  // V15.3 Anatomical sculpted Tang Heavenly King head with dignified beard, five-leaf crown & flame nimbus
  const head = createRealisticHead({
    skinHex: '#dca87c',
    hasBeard: true,
    beardStyle: 'scholar',
    hairStyle: 'none'
  });
  head.scale.setScalar(2.02);
  head.position.set(0, 3.74, 0);
  g.add(head);

  const crownBand = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.042, 8, 16), MAT.goldTrim);
  crownBand.rotation.x = Math.PI / 2; crownBand.position.y = 3.92; g.add(crownBand);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.48, 6), MAT.goldTrim);
  crown.position.y = 4.20; g.add(crown);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.058, 8, 22), MAT.goldTrim);
  halo.position.set(0, 3.78, -0.28); g.add(halo);

  // Tall gilded ritual trident-halberd held in outer fist
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 4.5, 8), MAT.goldTrim);
  staff.position.set(side * 0.84, 3.00, 0.34); staff.castShadow = true; g.add(staff);
  const blade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.58, 4), MAT.goldTrim);
  blade.position.set(side * 0.84, 5.42, 0.34); g.add(blade);
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.036, 6, 12, Math.PI), MAT.goldTrim);
  crescent.position.set(side * 0.84, 4.96, 0.34); crescent.rotation.z = Math.PI; g.add(crescent);
  // V18.9 Gilded plinth collars, armor tasset gold hems, 6 radial nimbus flame-rays & crimson halberd tassel
  [[1.20, 0.58], [1.41, 0.10]].forEach(([rad, py]) => {
    const pCol = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.038, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
    pCol.position.y = py; g.add(pCol);
  });
  [-1, 1].forEach((s) => {
    const tHem = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.07, 0.37), MAT.goldTrim);
    tHem.position.set(s * 0.45, 1.80, 0.04); tHem.rotation.z = -s * 0.16; g.add(tHem);
  });
  for (let fr = 0; fr < 6; fr++) {
    const fa = (fr / 6) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 5), MAT.goldTrim);
    ray.position.set(Math.cos(fa) * 0.74, 3.78 + Math.sin(fa) * 0.74, -0.28);
    ray.rotation.z = fa - Math.PI / 2; g.add(ray);
  }
  const hTas = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.068, 0.34, 5), MAT.crimson);
  hTas.position.set(side * 0.84, 4.68, 0.34); g.add(hTas);

  return g;
}

// V13.9 High-Poly Tang Dunhuang Concave Turquoise Lotus Canopy Banner with Gilded Ribs & Tassels (盛唐莫高窟凹曲金骨五彩宝盖幢幡高模)
function createDunhuangBuddhistCanopy(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.62, 0.30, 8), MAT.sandstone);
  base1.position.y = 0.15; g.add(base1);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.22, 8), MAT.goldTrim);
  base2.position.y = 0.40; g.add(base2);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.084, 5.4, 10), MAT.crimson);
  pole.position.y = 2.95; pole.castShadow = true; g.add(pole);
  [1.6, 3.0, 4.4].forEach((ry) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.024, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    ring.position.y = ry; g.add(ring);
  });
  const cPts = [
    new THREE.Vector2(1.08, 0.0), new THREE.Vector2(0.82, 0.12),
    new THREE.Vector2(0.48, 0.36), new THREE.Vector2(0.12, 0.62)
  ];
  const canopy = new THREE.Mesh(new THREE.LatheGeometry(cPts, 12), MAT.turquoiseTile);
  canopy.position.y = 5.12; canopy.castShadow = true; g.add(canopy);
  const goldRim = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.055, 6, 16), MAT.goldTrim);
  goldRim.rotation.x = Math.PI / 2; goldRim.position.y = 5.12; g.add(goldRim);
  for (let r = 0; r < 8; r++) {
    const a = (r / 8) * Math.PI * 2;
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.12, 5.72, Math.sin(a) * 0.12),
      new THREE.Vector3(Math.cos(a) * 0.58, 5.40, Math.sin(a) * 0.58),
      new THREE.Vector3(Math.cos(a) * 1.06, 5.14, Math.sin(a) * 1.06)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 6, 0.024, 5, false), MAT.goldTrim));
    const tas = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.046, 0.36, 5), r % 2 === 0 ? MAT.goldTrim : MAT.crimson);
    tas.position.set(Math.cos(a) * 1.02, 4.90, Math.sin(a) * 1.02); g.add(tas);
  }
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), MAT.goldTrim);
  finial.position.y = 5.84; g.add(finial);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.34, 6), MAT.goldTrim);
  spire.position.y = 6.10; g.add(spire);
  // V18.9 Gilded octagonal base ring, finial lotus collar & 4 streamer hanger rings
  const cBaseRing = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.032, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  cBaseRing.position.y = 0.30; g.add(cBaseRing);
  const fCollar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.030, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
  fCollar.position.y = 5.72; g.add(fCollar);
  for (let hr = 0; hr < 4; hr++) {
    const ha = (hr / 4) * Math.PI * 2;
    const hRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 5, 8), MAT.goldTrim);
    hRing.position.set(Math.cos(ha) * 0.68, 5.10, Math.sin(ha) * 0.68); g.add(hRing);
  }

  const streamers = [];
  const colors = [0xb93822, 0xd89e2e, 0x2a7a6c, 0x3b5882];
  colors.forEach((hex, idx) => {
    const ang = (idx / colors.length) * Math.PI * 2;
    const mat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.72, side: THREE.DoubleSide });
    const st = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 2.35), mat);
    st.position.set(Math.cos(ang) * 0.68, 3.92, Math.sin(ang) * 0.68);
    g.add(st);
    streamers.push(st);
  });
  g.streamers = streamers;
  return g;
}


// V10.5 High-Poly Tang Dunhuang Rebounding-Pipa Musical Celestial Apsara (盛唐敦煌反弹琵琶乐伎飞天高模)
function createPipaApsara(ctx, side = 1) {
  const g = createRealisticFigure({
    robeHex: side > 0 ? 0xd0522c : 0x24827c,
    style: 'dunhuang_apsara',
    noShadowDisc: true,
    scale: 1.28
  });
  addGlowHalo(ctx, g, 0, 1.2, 0, 0xffbe55, 2.8, 0.21);
  return g;
}

// V12.8 High-Poly Tang Inscribed Stele Pavilion with Concave Double-Eave Turquoise Roof & Dragon Stele (唐代《重修莫高窟佛龛碑》重檐飞檐绿琉璃碑亭高模)
function createDunhuangStelePavilion(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Two-tier carved sandstone octagonal platform
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.78, 0.48, 8), MAT.sandstone);
  plinth.position.y = 0.24; plinth.castShadow = true; plinth.receiveShadow = true; g.add(plinth);
  // V18.4 Gilded octagonal coping rings on Dunhuang stele pavilion tiers (莫高窟碑亭八角台基鎏金压边)
  const p1Ring = new THREE.Mesh(new THREE.TorusGeometry(2.46, 0.042, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  p1Ring.position.y = 0.49; g.add(p1Ring);
  const plinth2 = new THREE.Mesh(new THREE.CylinderGeometry(2.12, 2.28, 0.24, 8), MAT.stone);
  plinth2.position.y = 0.60; g.add(plinth2);
  const p2Ring = new THREE.Mesh(new THREE.TorusGeometry(2.13, 0.036, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  p2Ring.position.y = 0.73; g.add(p2Ring);

  // 4 crimson Tang corner pillars with stone plinths, dougong caps & gilded lintel beams
  [[-1.38, -1.38], [1.38, -1.38], [-1.38, 1.38], [1.38, 1.38]].forEach(([px, pz]) => {
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.22, 8), MAT.stone);
    pBase.position.set(px, 0.80, pz); g.add(pBase);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.165, 3.55, 10), MAT.crimson);
    col.position.set(px, 2.58, pz); col.castShadow = true; g.add(col);
    const dg = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.46), MAT.dougong);
    dg.position.set(px, 4.24, pz); g.add(dg);
    // V14.4 Gilded column collar rings (碑亭朱柱鎏金柱箍)
    [0.94, 3.92].forEach((cy) => {
      const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.028, 6, 12), MAT.goldTrim);
      cRing.rotation.x = Math.PI / 2; cRing.position.set(px, cy, pz); g.add(cRing);
    });
  });
  [-1.38, 1.38].forEach((s) => {
    const bX = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.22, 0.18), MAT.crimson);
    bX.position.set(0, 4.12, s); g.add(bX);
    const bZ = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 3.05), MAT.crimson);
    bZ.position.set(s, 4.12, 0); g.add(bZ);
    // V18.4 Gilded upper frieze trim on stele pavilion lintel beams (碑亭朱漆额枋鎏金顶线)
    const bXg = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.055, 0.21), MAT.goldTrim);
    bXg.position.set(0, 4.24, s); g.add(bXg);
    const bZg = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.055, 3.08), MAT.goldTrim);
    bZg.position.set(s, 4.24, 0); g.add(bZg);
  });

  // Sweeping concave double-tier turquoise glazed LatheGeometry roof + gilded lotus pagoda finial
  const lowerPts = [
    new THREE.Vector2(3.15, 0.0), new THREE.Vector2(2.42, 0.34),
    new THREE.Vector2(1.58, 0.86), new THREE.Vector2(0.95, 1.24)
  ];
  const roof1 = new THREE.Mesh(new THREE.LatheGeometry(lowerPts, 4).rotateY(Math.PI / 4), MAT.turquoiseTile);
  roof1.position.y = 4.26; roof1.castShadow = true; g.add(roof1);
  const upperPts = [
    new THREE.Vector2(2.15, 0.0), new THREE.Vector2(1.42, 0.34),
    new THREE.Vector2(0.62, 0.84), new THREE.Vector2(0.06, 1.32)
  ];
  const roof2 = new THREE.Mesh(new THREE.LatheGeometry(upperPts, 4).rotateY(Math.PI / 4), MAT.turquoiseTile);
  roof2.position.y = 5.38; roof2.castShadow = true; g.add(roof2);
  // V18.4 Four curved gilded bronze hip-ridge ribs along both turquoise pavilion roof tiers (重檐孔雀绿顶四道鎏金垂脊)
  for (let rk = 0; rk < 4; rk++) {
    const ka = (rk / 4) * Math.PI * 2 + Math.PI / 4;
    const sk = Math.sin(ka), ck = Math.cos(ka);
    const lowR = new THREE.CatmullRomCurve3(lowerPts.map(pt => new THREE.Vector3(pt.x * sk, 4.26 + pt.y + 0.04, pt.x * ck)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lowR, 8, 0.052, 5, false), MAT.goldTrim));
    const upR = new THREE.CatmullRomCurve3(upperPts.map(pt => new THREE.Vector3(pt.x * sk, 5.38 + pt.y + 0.04, pt.x * ck)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(upR, 8, 0.048, 5, false), MAT.goldTrim));
  }
  // V14.4 Gilded upturned corner finials & bronze wind-bells on double-tier turquoise eaves
  [[2.22, 4.30, 0.085], [1.52, 5.42, 0.068]].forEach(([rad, ry, fSz]) => {
    for (let k = 0; k < 4; k++) {
      const ka = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const fx = Math.sin(ka) * rad, fz = Math.cos(ka) * rad;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(fSz, 6, 6), MAT.goldTrim);
      tip.position.set(fx, ry + 0.08, fz); g.add(tip);
      const bell = new THREE.Mesh(new THREE.ConeGeometry(fSz * 0.72, 0.22, 6), MAT.goldTrim);
      bell.position.set(fx, ry - 0.14, fz); g.add(bell);
    }
  });
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), MAT.goldTrim);
  finial.position.y = 6.76; g.add(finial);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.38, 8), MAT.goldTrim);
  tip.position.y = 7.08; g.add(tip);

  // Inscribed Tang stone stele with gilded inscription lines & arched dragon crown
  const steleBase = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.52, 0.98), MAT.stone);
  steleBase.position.y = 0.96; g.add(steleBase);
  const steleRim = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.075, 1.04), MAT.goldTrim);
  steleRim.position.y = 1.24; g.add(steleRim);
  const stele = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.32, 0.30), MAT.qinBlack);
  stele.position.y = 2.38; stele.castShadow = true; g.add(stele);
  for (let ci = -2; ci <= 2; ci++) {
    const colLine = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.62, 0.33), MAT.goldTrim);
    colLine.position.set(ci * 0.17, 2.38, 0); g.add(colLine);
  }
  const steleCrown = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), MAT.goldTrim);
  steleCrown.scale.set(1.0, 0.80, 0.36); steleCrown.position.y = 3.52; g.add(steleCrown);

  // Warm hexagonal sanctuary lantern under eaves + V18.4 gilded cap & crimson tassel (碑亭檐灯金顶朱穗)
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.44, 6), MAT.lantern);
  lan.position.set(0, 3.86, 1.24); g.add(lan);
  const lanCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.14, 6), MAT.goldTrim);
  lanCap.position.set(0, 4.14, 1.24); g.add(lanCap);
  const lanTas = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), MAT.crimson);
  lanTas.position.set(0, 3.54, 1.24); g.add(lanTas);
  addGlowHalo(ctx, g, 0, 3.86, 1.24, 0xffa43c, 2.13, 0.33);
  return g;
}

// V24.6 Museum-Grade Tang Dunhuang Baoxianghua Gilded Upturned-Wing Offering Altar & Five Offerings (盛唐莫高窟宝相花鎏金翘头供案与佛前五供高模)
function createDunhuangBaoxianghuaTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const g2 = c.getContext('2d');

  // Deep Tang cinnabar brocade ground
  const bg = g2.createLinearGradient(0, 0, 0, 384);
  bg.addColorStop(0, '#7c1812');
  bg.addColorStop(0.55, '#962016');
  bg.addColorStop(1, '#68120e');
  g2.fillStyle = bg;
  g2.fillRect(0, 0, 512, 384);

  // Outer lapis-blue & gilded brocade border frame
  g2.strokeStyle = '#e8c166';
  g2.lineWidth = 10;
  g2.strokeRect(14, 14, 484, 356);
  g2.strokeStyle = '#1f4e78';
  g2.lineWidth = 14;
  g2.strokeRect(30, 30, 452, 324);
  g2.strokeStyle = '#f3d47d';
  g2.lineWidth = 4;
  g2.strokeRect(42, 42, 428, 300);

  // Four corner gilded ruyi cloud scrolls
  const corners = [[68, 68, 0], [444, 68, Math.PI * 0.5], [444, 316, Math.PI], [68, 316, -Math.PI * 0.5]];
  corners.forEach(([cx, cy, rot]) => {
    g2.save();
    g2.translate(cx, cy);
    g2.rotate(rot);
    g2.strokeStyle = '#f2cc6c';
    g2.lineWidth = 4;
    g2.beginPath();
    g2.arc(0, 0, 18, 0, Math.PI * 1.4);
    g2.stroke();
    g2.fillStyle = '#3b8c6e';
    g2.beginPath();
    g2.arc(10, 10, 7, 0, Math.PI * 2);
    g2.fill();
    g2.restore();
  });

  // Central Tang Dunhuang Baoxianghua Lotus Medallion (宝相花团莲纹)
  const cx = 256, cy = 192;
  // Outer 12 lapis & malachite petals
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g2.save();
    g2.translate(cx, cy);
    g2.rotate(a);
    g2.fillStyle = i % 2 === 0 ? '#245d8c' : '#2f8266';
    g2.strokeStyle = '#f4d37a';
    g2.lineWidth = 3;
    g2.beginPath();
    g2.moveTo(0, -34);
    g2.quadraticCurveTo(28, -82, 0, -116);
    g2.quadraticCurveTo(-28, -82, 0, -34);
    g2.closePath();
    g2.fill();
    g2.stroke();
    g2.restore();
  }
  // Middle 8 coral-pink & ivory lotus petals
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    g2.save();
    g2.translate(cx, cy);
    g2.rotate(a);
    g2.fillStyle = '#e59272';
    g2.strokeStyle = '#fae09b';
    g2.lineWidth = 2.5;
    g2.beginPath();
    g2.moveTo(0, -18);
    g2.quadraticCurveTo(22, -52, 0, -78);
    g2.quadraticCurveTo(-22, -52, 0, -18);
    g2.closePath();
    g2.fill();
    g2.stroke();
    g2.restore();
  }
  // Golden lotus seedpod heart & pearl ring
  g2.fillStyle = '#d9a43e';
  g2.beginPath();
  g2.arc(cx, cy, 26, 0, Math.PI * 2);
  g2.fill();
  g2.strokeStyle = '#fff0b8';
  g2.lineWidth = 3;
  g2.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g2.fillStyle = '#fff3c4';
    g2.beginPath();
    g2.arc(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 3.2, 0, Math.PI * 2);
    g2.fill();
  }
  // Side floral scrolling tendrils
  [-155, 155].forEach((ox) => {
    g2.fillStyle = '#2e8064';
    g2.strokeStyle = '#f2ce70';
    g2.lineWidth = 2.5;
    g2.beginPath();
    g2.arc(cx + ox, cy, 22, 0, Math.PI * 2);
    g2.fill();
    g2.stroke();
    g2.fillStyle = '#e9b956';
    g2.beginPath();
    g2.arc(cx + ox, cy, 8, 0, Math.PI * 2);
    g2.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createDunhuangOfferingAltar(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const lacquerMat = new THREE.MeshStandardMaterial({ color: 0x7c1c14, roughness: 0.34, metalness: 0.08 });
  const rosewoodMat = new THREE.MeshStandardMaterial({ color: 0x3b1d12, roughness: 0.44, metalness: 0.06 });
  const lapisMat = new THREE.MeshStandardMaterial({ color: 0x1c4972, roughness: 0.42, metalness: 0.14 });
  const celadonMat = new THREE.MeshStandardMaterial({ color: 0x6f9a82, roughness: 0.22, metalness: 0.10 });
  const petalPinkMat = new THREE.MeshStandardMaterial({ color: 0xf4b6b8, roughness: 0.45, metalness: 0.02, side: THREE.DoubleSide });
  const leafJadeMat = new THREE.MeshStandardMaterial({ color: 0x2e6d48, roughness: 0.48, metalness: 0.04, side: THREE.DoubleSide });
  const scrollPaperMat = new THREE.MeshStandardMaterial({ color: 0xd9b87a, roughness: 0.72, metalness: 0.02 });
  const flameOuterMat = new THREE.MeshStandardMaterial({
    color: 0xffa634, emissive: 0xff7b18, emissiveIntensity: 2.2, roughness: 0.2, transparent: true, opacity: 0.88
  });
  const flameCoreMat = new THREE.MeshStandardMaterial({
    color: 0xfff8d8, emissive: 0xffe48a, emissiveIntensity: 3.0, roughness: 0.1
  });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xff5a1f, emissive: 0xff3c08, emissiveIntensity: 2.4, roughness: 0.5
  });

  // 1. Tang Upturned-Wing Lacquered Tabletop (盛唐朱漆鎏金翘头案面)
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.10, 0.96), lacquerMat);
  tableTop.position.y = 1.09; tableTop.castShadow = true; tableTop.receiveShadow = true; g.add(tableTop);

  // Gilded perimeter trim rails around tabletop
  [0.485, -0.485].forEach((tz) => {
    const rimX = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.032, 0.028), MAT.goldTrim);
    rimX.position.set(0, 1.135, tz); g.add(rimX);
  });
  [-1.135, 1.135].forEach((tx) => {
    const rimZ = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.032, 0.98), MAT.goldTrim);
    rimZ.position.set(tx, 1.135, 0); g.add(rimZ);
  });

  // Upturned Tang cloud-scroll wing finials (两侧翘头飞翼)
  [-1, 1].forEach((s) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.96), lacquerMat);
    wing.position.set(s * 1.17, 1.14, 0);
    wing.rotation.z = s * 0.42;
    wing.castShadow = true; g.add(wing);

    const wingCap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.98, 10), MAT.goldTrim);
    wingCap.rotation.x = Math.PI / 2;
    wingCap.position.set(s * 1.24, 1.205, 0);
    g.add(wingCap);
  });

  // 2. Stepped Sumeru Waist & Three-Bay Lapis-Gold Apron (束腰须弥牙板)
  const waist = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.09, 0.78), MAT.goldTrim);
  waist.position.y = 0.995; g.add(waist);

  const apron = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.18, 0.84), lacquerMat);
  apron.position.y = 0.87; apron.castShadow = true; g.add(apron);

  const apronLowRim = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.032, 0.87), MAT.goldTrim);
  apronLowRim.position.y = 0.775; g.add(apronLowRim);

  // Recessed lapis-blue & gold cartouche medallions along front & back aprons
  [-0.68, 0, 0.68].forEach((mx) => {
    [0.426, -0.426].forEach((mz) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.125, 0.018), MAT.goldTrim);
      frame.position.set(mx, 0.87, mz); g.add(frame);
      const inset = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.088, 0.022), lapisMat);
      inset.position.set(mx, 0.87, mz); g.add(inset);
      const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), MAT.goldTrim);
      boss.scale.set(1.2, 0.8, 0.5);
      boss.position.set(mx, 0.87, mz + (mz > 0 ? 0.014 : -0.014)); g.add(boss);
    });
  });

  // 3. Sculpted Tapered Legs, Cloud-Scroll Spandrels & Bottom Stretcher Frame (四足马蹄腿与托泥)
  [[-0.92, -0.34], [0.92, -0.34], [-0.92, 0.34], [0.92, 0.34]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.98, 10), rosewoodMat);
    leg.position.set(lx, 0.51, lz); leg.castShadow = true; g.add(leg);

    // Gilded bronze foot ferrule (鎏金马蹄足套)
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.078, 0.11, 10), MAT.goldTrim);
    foot.position.set(lx, 0.055, lz); g.add(foot);

    // Gilded leg collar ring below apron
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.070, 0.014, 6, 12), MAT.goldTrim);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(lx, 0.74, lz); g.add(collar);

    // Corner cloud-scroll spandrel bracket (牙头雀替)
    const sx = lx > 0 ? -1 : 1;
    const spandrel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.04), MAT.goldTrim);
    spandrel.position.set(lx + sx * 0.11, 0.72, lz);
    spandrel.rotation.z = sx * 0.35; g.add(spandrel);
  });

  // Lower stretcher rails (四面托泥横枨)
  [0.34, -0.34].forEach((rz) => {
    const railX = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.055, 0.055), rosewoodMat);
    railX.position.set(0, 0.16, rz); g.add(railX);
  });
  [-0.92, 0.92].forEach((rx) => {
    const railZ = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.70), rosewoodMat);
    railZ.position.set(rx, 0.16, 0); g.add(railZ);
  });

  // 4. Draped Dunhuang Baoxianghua Brocade Altar Cloth (敦煌宝相花锦缎桌围)
  const clothMat = new THREE.MeshStandardMaterial({
    map: createDunhuangBaoxianghuaTexture(),
    roughness: 0.58,
    metalness: 0.12,
    side: THREE.DoubleSide
  });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.84), clothMat);
  cloth.position.set(0, 0.62, 0.492);
  cloth.castShadow = true; g.add(cloth);

  const clothRod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.24, 8), MAT.goldTrim);
  clothRod.rotation.z = Math.PI / 2;
  clothRod.position.set(0, 1.045, 0.492); g.add(clothRod);

  // Bottom gilded silk fringe tassels along altar cloth hem (桌围鎏金流苏穗)
  for (let ti = 0; ti < 11; ti++) {
    const tx = -0.54 + ti * 0.108;
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.09, 6), MAT.goldTrim);
    tassel.rotation.x = Math.PI;
    tassel.position.set(tx, 0.165, 0.494); g.add(tassel);
  }

  // 5. Centerpiece: Gilded-Bronze Lotus Tripod Incense Censer (中置·鎏金仰莲三足香炉)
  const censerGrp = new THREE.Group();
  censerGrp.position.set(0, 1.14, 0.02);

  // Tripod cabriole legs
  for (let li = 0; li < 3; li++) {
    const a = (li / 3) * Math.PI * 2 + Math.PI / 6;
    const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.14, 8), MAT.bronze);
    cLeg.position.set(Math.cos(a) * 0.13, 0.07, Math.sin(a) * 0.13);
    cLeg.rotation.z = -Math.cos(a) * 0.18;
    cLeg.rotation.x = Math.sin(a) * 0.18;
    censerGrp.add(cLeg);
  }
  const censerPts = [
    new THREE.Vector2(0.00, 0.10),
    new THREE.Vector2(0.15, 0.11),
    new THREE.Vector2(0.22, 0.19),
    new THREE.Vector2(0.23, 0.27),
    new THREE.Vector2(0.18, 0.34),
    new THREE.Vector2(0.22, 0.38),
    new THREE.Vector2(0.19, 0.39)
  ];
  const censerBody = new THREE.Mesh(new THREE.LatheGeometry(censerPts, 20), MAT.bronze);
  censerBody.castShadow = true; censerGrp.add(censerBody);

  // Gilded mouth rim & 8 sculpted lotus petals encircling censer belly
  const cRim = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.018, 8, 20), MAT.goldTrim);
  cRim.rotation.x = Math.PI / 2; cRim.position.y = 0.385; censerGrp.add(cRim);

  for (let pi = 0; pi < 8; pi++) {
    const a = (pi / 8) * Math.PI * 2;
    const pet = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.11, 5), MAT.goldTrim);
    pet.scale.set(1, 1, 0.38);
    pet.position.set(Math.cos(a) * 0.225, 0.22, Math.sin(a) * 0.225);
    pet.rotation.y = -a + Math.PI / 2;
    pet.rotation.x = 0.22;
    censerGrp.add(pet);
  }
  // Twin curved gilded dragon-ear handles (双朝冠耳)
  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.015, 8, 12, Math.PI * 1.15), MAT.goldTrim);
    ear.position.set(s * 0.235, 0.35, 0);
    ear.rotation.z = -0.45;
    if (s < 0) ear.rotation.y = Math.PI;
    censerGrp.add(ear);
  });
  // Glowing charcoal bed & 3 upright incense sticks
  const ashBed = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 14), emberMat);
  ashBed.position.y = 0.365; censerGrp.add(ashBed);
  [-0.045, 0, 0.045].forEach((ix, ii) => {
    const stH = ii === 1 ? 0.30 : 0.25;
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.006, stH, 6), rosewoodMat);
    stick.position.set(ix, 0.37 + stH * 0.5, (ii - 1) * 0.015); censerGrp.add(stick);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), emberMat);
    tip.position.set(ix, 0.37 + stH + 0.005, (ii - 1) * 0.015); censerGrp.add(tip);
  });
  g.add(censerGrp);

  // 6. Inner Pair: Tang Long-Necked Celadon Ritual Vases with Blooming Lotus Stems (内侧一对·青瓷长颈净瓶与供莲)
  const vasePts = [
    new THREE.Vector2(0.00, 0.00),
    new THREE.Vector2(0.088, 0.00),
    new THREE.Vector2(0.072, 0.045),
    new THREE.Vector2(0.135, 0.145),
    new THREE.Vector2(0.128, 0.235),
    new THREE.Vector2(0.046, 0.315),
    new THREE.Vector2(0.042, 0.405),
    new THREE.Vector2(0.076, 0.445),
    new THREE.Vector2(0.068, 0.452)
  ];
  const vaseGeo = new THREE.LatheGeometry(vasePts, 20);

  [-0.56, 0.56].forEach((vx, vi) => {
    const vg = new THREE.Group();
    vg.position.set(vx, 1.14, -0.06);

    const vase = new THREE.Mesh(vaseGeo, celadonMat);
    vase.castShadow = true; vg.add(vase);

    // Gilded foot, shoulder & neck collar rings
    [[0.012, 0.086], [0.245, 0.122], [0.345, 0.046], [0.448, 0.073]].forEach(([ry, rr]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.0085, 6, 18), MAT.goldTrim);
      ring.rotation.x = Math.PI / 2; ring.position.y = ry; vg.add(ring);
    });

    // Sculpted blooming lotus stem + broad jade leaf rising from trumpet mouth
    const sDir = vi === 0 ? -1 : 1;
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.42, 0),
      new THREE.Vector3(sDir * 0.03, 0.56, 0.02),
      new THREE.Vector3(sDir * 0.07, 0.72, 0.03)
    ]);
    vg.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 10, 0.009, 6, false), leafJadeMat));

    // Multi-petal pink-ivory lotus blossom (盛开供莲)
    const flowerGrp = new THREE.Group();
    flowerGrp.position.set(sDir * 0.07, 0.73, 0.03);
    flowerGrp.rotation.z = -sDir * 0.18;
    for (let pi = 0; pi < 8; pi++) {
      const a = (pi / 8) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.095, 5), petalPinkMat);
      pet.scale.set(1, 1, 0.36);
      pet.position.set(Math.cos(a) * 0.044, 0.025, Math.sin(a) * 0.044);
      pet.rotation.y = -a + Math.PI / 2;
      pet.rotation.x = 0.65;
      flowerGrp.add(pet);
    }
    const heart = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), MAT.goldTrim);
    heart.position.y = 0.025; flowerGrp.add(heart);
    vg.add(flowerGrp);

    // Secondary lotus leaf & bud
    const leafCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.42, 0),
      new THREE.Vector3(-sDir * 0.05, 0.54, -0.02),
      new THREE.Vector3(-sDir * 0.11, 0.62, -0.03)
    ]);
    vg.add(new THREE.Mesh(new THREE.TubeGeometry(leafCurve, 8, 0.0075, 6, false), leafJadeMat));
    const leafDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.032, 0.024, 12), leafJadeMat);
    leafDisc.position.set(-sDir * 0.11, 0.62, -0.03);
    leafDisc.rotation.z = sDir * 0.32;
    vg.add(leafDisc);

    g.add(vg);
  });

  // 7. Outer Pair: Double-Tier Gilded Lotus Butter-Lamp Chalices (外侧一对·双层仰莲鎏金酥油长明供灯)
  const lampPts = [
    new THREE.Vector2(0.00, 0.00),
    new THREE.Vector2(0.115, 0.00),
    new THREE.Vector2(0.095, 0.035),
    new THREE.Vector2(0.042, 0.075),
    new THREE.Vector2(0.036, 0.145),
    new THREE.Vector2(0.058, 0.175),
    new THREE.Vector2(0.040, 0.205),
    new THREE.Vector2(0.148, 0.275),
    new THREE.Vector2(0.165, 0.315),
    new THREE.Vector2(0.145, 0.315)
  ];
  const lampGeo = new THREE.LatheGeometry(lampPts, 18);

  [-0.94, 0.94].forEach((ox) => {
    const lg = new THREE.Group();
    lg.position.set(ox, 1.14, 0.04);

    const chalice = new THREE.Mesh(lampGeo, MAT.goldTrim);
    chalice.castShadow = true; lg.add(chalice);

    // 8 sculpted upward lotus petals around chalice bowl
    for (let pi = 0; pi < 8; pi++) {
      const a = (pi / 8) * Math.PI * 2;
      const lp = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.095, 5), MAT.goldTrim);
      lp.scale.set(1, 1, 0.34);
      lp.position.set(Math.cos(a) * 0.145, 0.285, Math.sin(a) * 0.145);
      lp.rotation.y = -a + Math.PI / 2;
      lp.rotation.x = 0.42;
      lg.add(lp);
    }

    // Glowing amber butter-oil pool + layered teardrop flame
    const oilPool = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.015, 14), flameOuterMat);
    oilPool.position.y = 0.305; lg.add(oilPool);

    const flameOut = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.19, 10), flameOuterMat);
    flameOut.position.y = 0.41; lg.add(flameOut);

    const flameIn = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.12, 8), flameCoreMat);
    flameIn.position.y = 0.39; lg.add(flameIn);

    addGlowHalo(ctx, lg, 0, 0.44, 0, 0xffa63a, 0.85, 0.28);
    g.add(lg);
  });

  // 8. Front Corner Offerings: Dunhuang Sutra Scrolls (Left) & Gilded Fruit Dish (Right)
  // Left front: Dunhuang hemp-paper sutra scroll pair on miniature tray (藏经洞黄麻纸写经卷轴)
  const sutraGrp = new THREE.Group();
  sutraGrp.position.set(-0.56, 1.14, 0.28);
  sutraGrp.rotation.y = 0.16;
  const sTray = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.022, 0.18), rosewoodMat);
  sTray.position.y = 0.011; sutraGrp.add(sTray);
  [-0.036, 0.036].forEach((sz, si) => {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.28, 12), scrollPaperMat);
    roll.rotation.z = Math.PI / 2;
    roll.position.set(0, 0.048, sz); sutraGrp.add(roll);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), rosewoodMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, 0.048, sz); sutraGrp.add(rod);
    [-0.172, 0.172].forEach((ex) => {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), celadonMat);
      cap.position.set(ex, 0.048, sz); sutraGrp.add(cap);
    });
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.029, 0.005, 6, 12), lacquerMat);
    tie.rotation.y = Math.PI / 2;
    tie.position.set(si === 0 ? 0.01 : -0.01, 0.048, sz); sutraGrp.add(tie);
  });
  g.add(sutraGrp);

  // Right front: Footed Gilded Offering Fruit Dish with Peaches & Pomegranates (鎏金莲纹供果盘)
  const dishGrp = new THREE.Group();
  dishGrp.position.set(0.56, 1.14, 0.28);
  const dishPts = [
    new THREE.Vector2(0.00, 0.00),
    new THREE.Vector2(0.075, 0.00),
    new THREE.Vector2(0.042, 0.045),
    new THREE.Vector2(0.145, 0.088),
    new THREE.Vector2(0.155, 0.105),
    new THREE.Vector2(0.138, 0.105)
  ];
  const dish = new THREE.Mesh(new THREE.LatheGeometry(dishPts, 16), MAT.goldTrim);
  dish.castShadow = true; dishGrp.add(dish);
  const peachMat = new THREE.MeshStandardMaterial({ color: 0xf08c72, roughness: 0.42, metalness: 0.05 });
  const pomeMat = new THREE.MeshStandardMaterial({ color: 0xb82e24, roughness: 0.38, metalness: 0.06 });
  [[-0.048, 0.128, 0.028, peachMat], [0.048, 0.128, 0.026, pomeMat], [0, 0.132, -0.042, peachMat], [0, 0.168, 0.008, pomeMat]].forEach(([fx, fy, fz, fm]) => {
    const fr = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), fm);
    fr.scale.set(1.0, 0.95, 1.0);
    fr.position.set(fx, fy, fz); dishGrp.add(fr);
  });
  g.add(dishGrp);

  addGlowHalo(ctx, g, 0, 1.56, 0.02, 0xffa23a, 1.5, 0.26);
  return g;
}


// V9.1 Gilded Bronze Eave Wind-Bell with Silk Streamer (莫高窟九层楼飞檐风铎)
function createV91DunhuangWindBell(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 6), MAT.goldTrim);
  cord.position.y = -0.21; g.add(cord);

  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.48, 8), MAT.goldTrim);
  bell.position.y = -0.62; bell.castShadow = true; g.add(bell);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 6, 10), MAT.bronze);
  rim.rotation.x = Math.PI / 2; rim.position.y = -0.84; g.add(rim);

  // Flowing crimson silk wind-vane banner below bell clapper
  const vane = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.72, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xa8281c, roughness: 0.6 })
  );
  vane.position.y = -1.24; g.add(vane);

  const goldTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 6), MAT.goldTrim);
  goldTip.rotation.x = Math.PI;
  goldTip.position.y = -1.68; g.add(goldTip);
  return g;
}

// V9.1 Tang Dunhuang Wooden Prayer-Wheel Pavilion (敦煌木构鎏金转经筒经轮架)
function createV91PrayerWheelPavilion(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Sandstone Sumeru stepped plinth
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.42, 1.65), MAT.sandstone);
  base1.position.y = 0.21; base1.castShadow = true; base1.receiveShadow = true; g.add(base1);
  const base2 = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.28, 1.38), MAT.stone);
  base2.position.y = 0.56; g.add(base2);

  // Four vermilion timber columns
  [[-1.48, -0.46], [1.48, -0.46], [-1.48, 0.46], [1.48, 0.46]].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 2.55, 8), MAT.crimson);
    col.position.set(cx, 1.96, cz); col.castShadow = true; g.add(col);
  });

  // Top & lower crossbeams holding 3 rotating gilded bronze sutra drums
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.16, 0.24), MAT.darkWood);
  topBeam.position.set(0, 3.05, 0); g.add(topBeam);
  const lowBeam = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.14, 0.22), MAT.darkWood);
  lowBeam.position.set(0, 0.92, 0); g.add(lowBeam);

  const drums = [];
  const mantraBandMat = new THREE.MeshStandardMaterial({ color: 0x9b2218, roughness: 0.45, metalness: 0.15 });
  [-0.92, 0, 0.92].forEach((dx) => {
    const dg = new THREE.Group();
    dg.position.set(dx, 1.98, 0);

    const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.15, 8), MAT.bronze);
    dg.add(spindle);

    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.28, 12), MAT.goldTrim);
    cyl.castShadow = true; dg.add(cyl);

    // Sculpted lotus top & bottom caps + crimson mantra band + vertical gilded ribs
    const capT = new THREE.Mesh(new THREE.ConeGeometry(0.39, 0.24, 12), MAT.goldTrim);
    capT.position.y = 0.76; dg.add(capT);
    const capB = new THREE.Mesh(new THREE.ConeGeometry(0.39, 0.22, 12), MAT.goldTrim);
    capB.rotation.x = Math.PI; capB.position.y = -0.75; dg.add(capB);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.378, 0.378, 0.34, 12), mantraBandMat);
    dg.add(band);

    for (let ri = 0; ri < 6; ri++) {
      const ang = (ri / 6) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.24, 0.045), MAT.bronze);
      rib.position.set(Math.cos(ang) * 0.365, 0, Math.sin(ang) * 0.365);
      dg.add(rib);
    }

    g.add(dg);
    drums.push(dg);
  });

  // Curved turquoise-glazed Tang timber roof
  const roof = createCurvedChineseRoof(ctx, 4.35, 2.25, 1.05, MAT.turquoiseTile, MAT.goldTrim);
  roof.position.set(0, 3.22, 0); g.add(roof);

  g.userData.drums = drums;
  return g;
}


// V23.5 High-Poly Dunhuang Cave 257 Auspicious Nine-Colored Deer Statue (莫高窟第257窟《鹿王本生图》九色鹿精雕高模)
function createV96NineColoredDeer(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf7f0e2, roughness: 0.34, metalness: 0.04 });
  const warmIvoryMat = new THREE.MeshStandardMaterial({ color: 0xebe0cb, roughness: 0.42, metalness: 0.03 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x26201c, roughness: 0.32, metalness: 0.35 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x161210, roughness: 0.12, metalness: 0.25 });
  const earInnerMat = new THREE.MeshStandardMaterial({ color: 0xd99282, roughness: 0.55 });
  const plinthStoneMat = new THREE.MeshStandardMaterial({ color: 0xc8a47c, roughness: 0.72 });
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xd69b6c, roughness: 0.52, metalness: 0.12 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xc63a28, roughness: 0.48, side: THREE.DoubleSide });
  const turquoiseMat = new THREE.MeshStandardMaterial({ color: 0x2a8886, roughness: 0.36, metalness: 0.14 });

  // 1. Stepped Octagonal Carved Dunhuang Sumeru Lotus Plinth (敦煌须弥仰莲宝座)
  const baseTier = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.22, 8), plinthStoneMat);
  baseTier.position.y = 0.11; baseTier.castShadow = true; baseTier.receiveShadow = true; g.add(baseTier);

  const waistTier = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 1.04, 0.16, 8), MAT.goldTrim);
  waistTier.position.y = 0.29; waistTier.castShadow = true; g.add(waistTier);

  const lotusDeck = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 0.94, 0.16, 16), plinthStoneMat);
  lotusDeck.position.y = 0.45; lotusDeck.castShadow = true; lotusDeck.receiveShadow = true; g.add(lotusDeck);

  // 16 sculpted upturned carved lotus petals around the Sumeru platform
  for (let pi = 0; pi < 16; pi++) {
    const ang = (pi / 16) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), pi % 2 === 0 ? petalMat : MAT.goldTrim);
    petal.scale.set(0.75, 1.25, 0.38);
    petal.position.set(Math.cos(ang) * 0.99, 0.42, Math.sin(ang) * 0.99);
    petal.rotation.y = -ang + Math.PI / 2;
    petal.rotation.x = 0.34;
    g.add(petal);
  }
  // Gilded pearl beading rim on plinth top
  const plinthRim = new THREE.Mesh(new THREE.TorusGeometry(1.03, 0.026, 8, 28).rotateX(Math.PI / 2), MAT.goldTrim);
  plinthRim.position.y = 0.53; g.add(plinthRim);
  for (let bi = 0; bi < 24; bi++) {
    const ang = (bi / 24) * Math.PI * 2;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), MAT.goldTrim);
    bead.position.set(Math.cos(ang) * 1.04, 0.535, Math.sin(ang) * 1.04);
    g.add(bead);
  }

  // 2. Anatomical Graceful Sculpted Deer Torso via LatheGeometry (优雅流线型鹿身)
  const torsoPts = [
    new THREE.Vector2(0.01, -0.78),
    new THREE.Vector2(0.22, -0.72),
    new THREE.Vector2(0.36, -0.52),
    new THREE.Vector2(0.35, -0.22),
    new THREE.Vector2(0.30, 0.06),
    new THREE.Vector2(0.37, 0.36),
    new THREE.Vector2(0.38, 0.58),
    new THREE.Vector2(0.24, 0.74),
    new THREE.Vector2(0.01, 0.80)
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 18);
  torsoGeo.rotateX(Math.PI / 2);
  const torso = new THREE.Mesh(torsoGeo, ivoryMat);
  torso.scale.set(0.86, 1.04, 1.0);
  torso.position.set(0, 1.56, -0.02);
  torso.castShadow = true;
  torso.receiveShadow = true;
  g.add(torso);

  // Sculpted chest brisket & curved rump muscles
  const brisket = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 12), ivoryMat);
  brisket.scale.set(0.86, 1.08, 1.02);
  brisket.position.set(0, 1.60, 0.46);
  brisket.castShadow = true;
  g.add(brisket);

  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), ivoryMat);
  rump.scale.set(0.88, 1.02, 1.10);
  rump.position.set(0, 1.60, -0.44);
  rump.castShadow = true;
  g.add(rump);

  // Graceful lifted deer tail with gilded tip (翘立灵动白尾)
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.66, -0.74),
    new THREE.Vector3(0, 1.80, -0.88),
    new THREE.Vector3(0, 1.98, -0.86)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 8, 0.052, 8, false), ivoryMat));
  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.16, 8), MAT.goldTrim);
  tailTip.position.set(0, 2.04, -0.84);
  tailTip.rotation.x = 0.25;
  g.add(tailTip);

  // 3. Flush Dunhuang Nine-Color Mineral Pigment Markings (敦煌九色矿物颜料梅花鹿斑)
  const nineColors = [
    0x1f648e, // 石青 Azurite
    0x2e7d58, // 石绿 Malachite
    0xc83b28, // 朱砂 Cinnabar
    0xe2a434, // 雄黄赭金 Ochre Gold
    0x2e4278, // 群青 Lapis
    0xd4695a, // 莲粉 Coral Pink
    0x2d8e8c, // 孔雀蓝 Turquoise
    0xd97c2e, // 琥珀橙 Amber
    0x4a8f68  // 翡翠绿 Jade
  ];
  const spotLayout = [
    [-0.46, 0.16, 0.085, 0.13],
    [-0.24, 0.24, 0.080, 0.12],
    [-0.02, 0.14, 0.078, 0.12],
    [0.22, 0.22, 0.082, 0.13],
    [0.42, 0.14, 0.076, 0.11],
    [-0.36, -0.02, 0.072, 0.11],
    [-0.10, -0.04, 0.070, 0.10],
    [0.14, 0.02, 0.074, 0.11],
    [-0.56, 0.02, 0.068, 0.10]
  ];
  spotLayout.forEach(([sz, sy, radY, radZ], si) => {
    const spMat = new THREE.MeshStandardMaterial({ color: nineColors[si % nineColors.length], roughness: 0.42 });
    const zNorm = Math.abs(sz) < 0.2 ? 0.275 : 0.305;
    [-1, 1].forEach((side) => {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), spMat);
      sp.scale.set(0.028, radY, radZ);
      sp.position.set(side * zNorm, 1.56 + sy, sz);
      sp.rotation.y = side * (sz * 0.28);
      g.add(sp);
    });
  });

  // 4. Articulated Four-Segment Deer Legs with Cloven Gilded Hooves (分节鹿腿与凌波踏云步态)
  const addArticulatedLeg = (sx, sz, isFront, raised) => {
    const lg = new THREE.Group();
    const hipY = isFront ? 1.44 : 1.48;

    // Muscular upper thigh / shoulder
    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(isFront ? 0.095 : 0.125, 0.062, 0.46, 10),
      warmIvoryMat
    );
    if (raised) {
      upper.position.set(sx, hipY - 0.12, sz + 0.14);
      upper.rotation.x = -0.78;
    } else {
      upper.position.set(sx, hipY - 0.20, sz + (isFront ? 0.02 : -0.06));
      upper.rotation.x = isFront ? -0.08 : 0.18;
    }
    upper.castShadow = true;
    lg.add(upper);

    // Sculpted knee / hock joint
    const kneePos = raised
      ? new THREE.Vector3(sx, hipY - 0.28, sz + 0.30)
      : new THREE.Vector3(sx, hipY - 0.42, sz + (isFront ? 0.05 : -0.13));
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), ivoryMat);
    knee.position.copy(kneePos);
    lg.add(knee);

    // Slender lower cannon bone
    const hoofPos = raised
      ? new THREE.Vector3(sx, hipY - 0.62, sz + 0.18)
      : new THREE.Vector3(sx, 0.60, sz + (isFront ? 0.06 : -0.04));
    const lowerCurve = new THREE.CatmullRomCurve3([kneePos, hoofPos]);
    const lower = new THREE.Mesh(new THREE.TubeGeometry(lowerCurve, 6, 0.036, 8, false), ivoryMat);
    lower.castShadow = true;
    lg.add(lower);

    // Gilded ankle fetlock ring
    const fetlock = new THREE.Mesh(new THREE.TorusGeometry(0.040, 0.012, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    fetlock.position.set(hoofPos.x, hoofPos.y + 0.04, hoofPos.z);
    lg.add(fetlock);

    // Cloven obsidian-and-gold hoof (偶蹄)
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.058, 0.085, 8), hoofMat);
    hoof.scale.set(0.9, 1.0, 1.25);
    hoof.position.set(hoofPos.x, hoofPos.y - 0.02, hoofPos.z + 0.015);
    if (raised) hoof.rotation.x = 0.55;
    lg.add(hoof);

    g.add(lg);
  };

  // Standing left foreleg, gracefully raised right foreleg, and two poised hind legs
  addArticulatedLeg(-0.22, 0.44, true, false);
  addArticulatedLeg(0.22, 0.44, true, true);
  addArticulatedLeg(-0.24, -0.44, false, false);
  addArticulatedLeg(0.24, -0.44, false, false);

  // 5. Graceful Tapered S-Curved Neck, Pearl-Turquoise Collar & Flowing Silk Ribbon (修长曲颈、璎珞与飘逸彩帛)
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.62, 0.48),
    new THREE.Vector3(0, 1.98, 0.66),
    new THREE.Vector3(0, 2.34, 0.72),
    new THREE.Vector3(0, 2.54, 0.78)
  ]);
  const neckGeo = new THREE.TubeGeometry(neckCurve, 14, 0.13, 12, false);
  const nPos = neckGeo.attributes.position;
  for (let i = 0; i < nPos.count; i++) {
    const ny = nPos.getY(i);
    const tNorm = THREE.MathUtils.clamp((ny - 1.62) / 0.92, 0, 1);
    const center = neckCurve.getPoint(tNorm);
    const taper = 1.38 - tNorm * 0.56;
    nPos.setX(i, center.x + (nPos.getX(i) - center.x) * taper * 0.88);
    nPos.setZ(i, center.z + (nPos.getZ(i) - center.z) * taper);
  }
  neckGeo.computeVertexNormals();
  const neck = new THREE.Mesh(neckGeo, ivoryMat);
  neck.castShadow = true;
  g.add(neck);

  // Delicate gilded pearl-and-turquoise chest collar (敦煌璎珞项饰)
  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.024, 8, 18).rotateX(Math.PI / 2 - 0.52), MAT.goldTrim);
  collarRing.position.set(0, 1.84, 0.60);
  g.add(collarRing);
  const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), turquoiseMat);
  chestGem.scale.set(0.9, 1.25, 0.55);
  chestGem.position.set(0, 1.72, 0.78);
  g.add(chestGem);

  // Flowing celestial Tang silk ribbon draped over shoulders (飘逸飞天彩帛)
  [-1, 1].forEach((s) => {
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.18, 1.86, 0.56),
      new THREE.Vector3(s * 0.36, 1.78, 0.24),
      new THREE.Vector3(s * 0.44, 1.94, -0.22),
      new THREE.Vector3(s * 0.52, 2.12, -0.68)
    ]);
    const rib = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 14, 0.028, 6, false), s > 0 ? ribbonMat : turquoiseMat);
    rib.scale.set(0.45, 1.35, 1.0);
    g.add(rib);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 6), MAT.goldTrim);
    tassel.position.set(s * 0.52, 2.10, -0.72);
    tassel.rotation.x = -1.2;
    g.add(tassel);
  });

  // 6. Sculpted Noble Deer Head, Elongated Muzzle, Expressive Eyes & Flared Leaf Ears (高模鹿首与舒展鹿耳)
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 2.58, 0.80);
  headGrp.rotation.x = 0.08;

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), ivoryMat);
  cranium.scale.set(0.86, 0.90, 1.24);
  cranium.castShadow = true;
  headGrp.add(cranium);

  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.115, 0.28, 12).rotateX(Math.PI / 2), ivoryMat);
  muzzle.scale.set(0.88, 0.84, 1.0);
  muzzle.position.set(0, -0.035, 0.20);
  headGrp.add(muzzle);

  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), hoofMat);
  noseTip.scale.set(1.05, 0.78, 0.85);
  noseTip.position.set(0, -0.025, 0.34);
  headGrp.add(noseTip);

  // Expressive dark almond eyes with gold rims
  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), eyeMat);
    eye.position.set(s * 0.122, 0.022, 0.08);
    headGrp.add(eye);
    const eyeRim = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 12), MAT.goldTrim);
    eyeRim.position.set(s * 0.120, 0.022, 0.08);
    eyeRim.rotation.y = s * Math.PI * 0.44;
    headGrp.add(eyeRim);

    // Flared leaf-shaped deer ears with lotus-pink inner hollows
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), ivoryMat);
    ear.scale.set(0.42, 1.52, 0.65);
    ear.position.set(s * 0.16, 0.14, -0.08);
    ear.rotation.set(-0.32, s * 0.35, -s * 0.62);
    headGrp.add(ear);

    const earInner = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), earInnerMat);
    earInner.scale.set(0.28, 1.32, 0.48);
    earInner.position.set(s * 0.17, 0.14, -0.055);
    earInner.rotation.set(-0.32, s * 0.35, -s * 0.62);
    headGrp.add(earInner);
  });

  // 7. Majestic 5-Point Branching Gilded Coral-Form Antlers (五叉珊瑚状鎏金鹿角)
  [-1, 1].forEach((s) => {
    const mainBeam = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.065, 0.11, -0.02),
      new THREE.Vector3(s * 0.18, 0.34, -0.10),
      new THREE.Vector3(s * 0.34, 0.58, -0.08),
      new THREE.Vector3(s * 0.42, 0.82, 0.02)
    ]);
    headGrp.add(new THREE.Mesh(new THREE.TubeGeometry(mainBeam, 12, 0.024, 7, false), MAT.goldTrim));

    // Brow tine (眉叉)
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.12, 0.22, -0.06),
      new THREE.Vector3(s * 0.16, 0.30, 0.10),
      new THREE.Vector3(s * 0.14, 0.42, 0.18)
    ]);
    headGrp.add(new THREE.Mesh(new THREE.TubeGeometry(browCurve, 7, 0.016, 6, false), MAT.goldTrim));

    // Mid bez tine (中叉)
    const midCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.24, 0.44, -0.09),
      new THREE.Vector3(s * 0.32, 0.56, 0.06),
      new THREE.Vector3(s * 0.30, 0.70, 0.14)
    ]);
    headGrp.add(new THREE.Mesh(new THREE.TubeGeometry(midCurve, 7, 0.015, 6, false), MAT.goldTrim));

    // Upper back tine & royal crown fork (顶叉)
    const topCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.36, 0.64, -0.05),
      new THREE.Vector3(s * 0.48, 0.76, -0.12),
      new THREE.Vector3(s * 0.52, 0.90, -0.14)
    ]);
    headGrp.add(new THREE.Mesh(new THREE.TubeGeometry(topCurve, 7, 0.014, 6, false), MAT.goldTrim));
  });

  g.add(headGrp);

  // 8. Carved Dunhuang Flame-Scroll Sacred Halo (敦煌双环火焰背光)
  const haloGrp = new THREE.Group();
  haloGrp.position.set(0, 2.48, 0.44);
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.036, 8, 28), MAT.goldTrim);
  haloGrp.add(outerRing);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.022, 8, 24), MAT.goldTrim);
  haloGrp.add(innerRing);
  const auraDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.53, 24),
    new THREE.MeshStandardMaterial({
      color: 0xf4c76c, emissive: 0x9a6418, emissiveIntensity: 0.45,
      transparent: true, opacity: 0.22, side: THREE.DoubleSide, roughness: 0.35
    })
  );
  haloGrp.add(auraDisc);
  // 12 radiating carved flame-lotus finials around the outer halo
  for (let fi = 0; fi < 12; fi++) {
    const ang = (fi / 12) * Math.PI * 2;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.18, 6), MAT.goldTrim);
    flame.position.set(Math.cos(ang) * 0.76, Math.sin(ang) * 0.76, 0);
    flame.rotation.z = ang - Math.PI / 2;
    haloGrp.add(flame);
  }
  g.add(haloGrp);

  return g;
}

// V12.8 High-Poly Dunhuang Double-Row Gilded Lotus Offering Lamp Pillar (敦煌双层仰莲长明供灯柱高模)
function createV96DunhuangLotusLamp(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.74, 0.32, 8), MAT.sandstone);
  base1.position.y = 0.16; base1.castShadow = true; base1.receiveShadow = true; g.add(base1);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.54, 0.24, 8), MAT.bronze);
  base2.position.y = 0.44; g.add(base2);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.25, 10), MAT.bronze);
  shaft.position.y = 1.62; shaft.castShadow = true; g.add(shaft);
  [1.1, 1.9, 2.55].forEach((ry) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    ring.position.y = ry; g.add(ring);
  });

  const lotusCrown = new THREE.Group();
  lotusCrown.position.y = 2.78;
  for (let pi = 0; pi < 8; pi++) {
    const ang = (pi / 8) * Math.PI * 2;
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.52, 5), MAT.goldTrim);
    outer.position.set(Math.cos(ang) * 0.32, 0.04, Math.sin(ang) * 0.32);
    outer.rotation.z = -Math.cos(ang) * 0.62; outer.rotation.x = Math.sin(ang) * 0.62;
    lotusCrown.add(outer);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.38, 5), MAT.goldTrim);
    inner.position.set(Math.cos(ang + 0.39) * 0.20, 0.16, Math.sin(ang + 0.39) * 0.20);
    inner.rotation.z = -Math.cos(ang + 0.39) * 0.35; inner.rotation.x = Math.sin(ang + 0.39) * 0.35;
    lotusCrown.add(inner);
  }
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), MAT.lantern);
  flame.scale.set(0.9, 1.25, 0.9); flame.position.y = 0.22; lotusCrown.add(flame);
  addGlowHalo(ctx, lotusCrown, 0, 0.26, 0, 0xffaa3e, 1.51, 0.31);

  g.add(lotusCrown);
  g.userData.crown = lotusCrown;
  return g;
}

export function buildHallDunhuang(ctx, root) {
  const { MAT, registerLantern, activeUpdaters } = ctx;

  // Undulating Golden Mingsha Desert Floor (鸣沙山风纹沙地)
  const sandGeo = new THREE.PlaneGeometry(280, 280, 64, 64).rotateX(-Math.PI / 2);
  const sPos = sandGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i), z = sPos.getZ(i);
    const courtyardFlat = Math.min(1, Math.max(0, (Math.hypot(x, z - 8) - 24) / 26));
    const dune = (Math.sin(x * 0.045 + z * 0.03) * 2.8 + Math.cos(x * 0.08 - z * 0.05) * 1.4) * courtyardFlat;
    sPos.setY(i, dune);
  }
  sandGeo.computeVertexNormals();
  const sand = new THREE.Mesh(sandGeo, MAT.desertSand);
  sand.receiveShadow = true; root.add(sand);

  // Flagstone Pilgrimage Courtyard & Path in front of Nine-Story Pavilion
  const court = new THREE.Mesh(new THREE.BoxGeometry(36, 0.14, 28), MAT.stone);
  court.position.set(0, 0.07, 10); court.receiveShadow = true; root.add(court);

  // Sculpted Eroded Red-Ochre Mingsha Mountain Cliff
  root.add(createSculptedDunhuangCliff(ctx));

  // Authentic 9-Story Tapering Pavilion with Open Golden Maitreya Sanctuary
  const nineTower = createAuthenticNineStoryPavilion(ctx);
  nineTower.position.set(0, 0, -10.5);
  root.add(nineTower);

  // 3-Level Cantilevered Wooden Cliff Walkways & Recessed Arched Caves (Zero Clipping)
  addCliffWalkwaysAndGrottoes(ctx, root);

  // Flanking Tang Sutra Pillars (左右石经幢)
  [-12.5, 12.5].forEach((px) => {
    const pillar = createTangSutraPillar(ctx);
    pillar.position.set(px, 0.14, 14.5); root.add(pillar);
    registerLantern(root, px, 4.5, 14.5, 1.1, 18, 0xff9a38);
  });

  // Oasis Golden Poplar Trees framing the courtyard edges
  [
    [-26, 0, 16, 1.25],
    [-34, 0, 24, 1.05],
    [27, 0, 15, 1.2],
    [35, 0, 22, 1.0]
  ].forEach(([tx, ty, tz, sc]) => {
    const tree = createDesertPoplar(ctx, sc);
    tree.position.set(tx, ty, tz); root.add(tree);
  });

  // Drifting desert golden dust motes
  const dustSprites = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: MAT.mistTex, color: 0xffd29e, transparent: true, opacity: 0.22, depthWrite: false
    }));
    sp.position.set((i - 2.5) * 14, 6 + (i % 3) * 5, 4 + (i % 2) * 8);
    sp.scale.set(14, 7, 1);
    root.add(sp);
    dustSprites.push({ sp, baseX: sp.position.x, phase: i * 1.4 });
  }
  activeUpdaters.push((t) => {
    dustSprites.forEach((d) => {
      d.sp.position.x = d.baseX + Math.sin(t * 0.22 + d.phase) * 5.5;
    });
  });

  // V6.0 Monumental Tang Bronze Lotus Incense Burner & Curling Incense Smoke (青铜莲花大香炉)
  const burner = createDunhuangIncenseBurner(ctx);
  burner.position.set(0, 0.14, 7.2);
  root.add(burner);
  registerLantern(root, 0, 3.2, 7.2, 1.8, 24, 0xff9438);
  const incenseSmoke = [];
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: MAT.mistTex, color: 0xffe4c0, transparent: true, opacity: 0.26, depthWrite: false
    }));
    sp.position.set(0, 3.4 + i * 1.8, 7.2);
    sp.scale.set(2.2 + i * 0.8, 2.2 + i * 0.8, 1);
    root.add(sp);
    incenseSmoke.push({ sp, phase: i * 0.25 });
  }

  // V6.0 Four Tang Octagonal Stone Pagoda Lanterns illuminating Courtyard (敦煌唐式石灯笼)
  [[-7.8, 4.5], [7.8, 4.5], [-10.2, 11.5], [10.2, 11.5]].forEach(([lx, lz], li) => {
    const sl = createTangStoneLantern(ctx);
    sl.position.set(lx, 0.14, lz);
    root.add(sl);
    if (li < 2) registerLantern(root, lx, 3.0, lz, 1.3, 20, 0xff9a3c);
  });

  // V6.0 Twin Five-Color Buddhist Sutra Banner Poles (敦煌五彩经幡)
  const bannerStrips = [];
  [-15.8, 15.8].forEach((bx, bi) => {
    const bp = createDunhuangBannerPole(ctx);
    bp.group.position.set(bx, 0.14, 6.2);
    bp.group.rotation.y = bi === 0 ? 0.3 : Math.PI - 0.3;
    root.add(bp.group);
    bp.streamers.forEach((st, si) => bannerStrips.push({ st, phase: bi * 2.1 + si * 0.6 }));
  });

  // V6.0 Saffron-Robed Tang Monks & Silk Road Pilgrims in Courtyard (唐代高僧与供养人)
  [
    [-3.6, 0.14, 8.8, 0.45, 0xa8381c],
    [-2.4, 0.14, 10.2, 0.25, 0xc46b1c],
    [3.8, 0.14, 8.4, -0.5, 0x8e281a],
    [2.6, 0.14, 11.0, -0.25, 0x4c5868],
    [0.0, 0.14, 12.6, 0.0, 0xb8521e]
  ].forEach(([mx, my, mz, mry, mcol]) => {
    const monk = createDunhuangMonk(mcol);
    monk.position.set(mx, my, mz);
    monk.rotation.y = Math.PI + mry;
    root.add(monk);
  });

  // V6.0 Twin Golden Celestial Flying Apsaras hovering in Twilight Shafts (敦煌飞天金影)
  const apsaras = [];
  [-1, 1].forEach((side) => {
    const ap = createFlyingApsara(ctx, side);
    ap.position.set(side * 12.2, 22.5, -3.2);
    root.add(ap);
    apsaras.push({ mesh: ap, baseY: 22.5, side });
  });

  // V6.0 Drifting Golden Desert Sand & Sacred Butter-Lamp Sparkles (大漠流金沙尘与佛光星点)
  const sparkCount = 150;
  const sparkGeo = new THREE.BufferGeometry();
  const sparkPos = new Float32Array(sparkCount * 3);
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3] = (Math.random() - 0.5) * 86;
    sparkPos[i * 3 + 1] = 1.2 + Math.random() * 28;
    sparkPos[i * 3 + 2] = -12 + Math.random() * 36;
  }
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  // V6.6 Four Sculpted Tang Brick Stupa Pagodas & Golden Desert Poplars framing the Oasis Forecourt
  [[-23.5, 4.2, 1.05], [23.5, 4.2, 1.05], [-33.5, -1.5, 0.92], [33.5, -1.5, 0.92]].forEach(([sx, sz, sc]) => {
    const stupa = createDunhuangStupa(ctx, sc);
    stupa.position.set(sx, 0, sz); root.add(stupa);
  });
  [[-28.5, 12.2, 1.15], [28.5, 12.2, 1.15], [-36.5, 8.5, 0.95], [36.5, 8.5, 0.95]].forEach(([px, pz, sc]) => {
    const pop = createDesertPoplar(ctx, sc);
    pop.position.set(px, 0, pz); root.add(pop);
  });

  root.add(new THREE.Points(sparkGeo, new THREE.PointsMaterial({
    color: 0xffd27a, map: MAT.glowTex, size: 0.62, transparent: true, opacity: 0.84,
    blending: THREE.AdditiveBlending, depthWrite: false
  })));

  activeUpdaters.push((t, dt) => {
    bannerStrips.forEach((b) => { b.st.rotation.y = Math.sin(t * 2.4 + b.phase) * 0.28; });
    apsaras.forEach((a) => {
      a.mesh.position.y = a.baseY + Math.sin(t * 1.15 + a.side) * 0.85;
      a.mesh.rotation.z = Math.sin(t * 0.8 + a.side) * 0.08;
    });
    incenseSmoke.forEach((w) => {
      const cyc = (t * 0.32 + w.phase) % 1;
      w.sp.position.y = 3.0 + cyc * 6.8;
      w.sp.position.x = Math.sin(t * 1.1 + w.phase * 5) * (0.35 + cyc * 0.9);
      w.sp.material.opacity = Math.sin(cyc * Math.PI) * 0.32;
    });
    const spArr = sparkGeo.attributes.position.array;
    for (let i = 0; i < sparkCount; i++) {
      spArr[i * 3] += dt * (0.9 + (i % 4) * 0.25);
      spArr[i * 3 + 1] += Math.sin(t * 0.9 + i) * dt * 0.25;
      if (spArr[i * 3] > 43) spArr[i * 3] = -43;
    }
    sparkGeo.attributes.position.needsUpdate = true;
  });

  // V7.1 Sacred Lotus Butter-Lamp Offering Pillars flanking Nine-Story Pavilion Forecourt (莫高窟莲花酥油供灯柱阵)
  [[-10.5, 8.8], [10.5, 8.8], [-10.5, 14.5], [10.5, 14.5], [-16.2, 11.6], [16.2, 11.6]].forEach(([bx, bz]) => {
    const lp = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 0.45, 8), MAT.stone);
    base.position.y = 0.225; lp.add(base);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.35, 8), MAT.crimson);
    shaft.position.y = 1.62; shaft.castShadow = true; lp.add(shaft);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.24, 0.36, 8), MAT.goldTrim);
    bowl.position.y = 2.95; lp.add(bowl);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.56, 8), MAT.lantern);
    flame.position.y = 3.36; lp.add(flame);
    addGlowHalo(ctx, lp, 0, 3.38, 0, 0xff9a38, 1.9, 0.33);
    lp.position.set(bx, 0, bz);
    root.add(lp);
  });

  // V7.6 Tang Octagonal Stone Lantern Towers, Pilgrims/Donors & Upper-Sky Flying Apsaras (石雕灯楼、礼佛供养人与高空飞天)
  [-13.5, 13.5].forEach((tx) => {
    const dhTower = createTangStoneLanternTower(ctx);
    dhTower.position.set(tx, 0, 3.2);
    root.add(dhTower);
  });

  [
    [-4.8, 0, 5.5, 0.25, true],
    [4.8, 0, 5.5, -0.25, true],
    [-7.2, 0, 7.8, 0.45, false],
    [7.2, 0, 7.8, -0.45, false],
    [-2.4, 0, 9.2, 0.12, true]
  ].forEach(([px, py, pz, rot, monk]) => {
    const fig = createDunhuangPilgrim(ctx, monk);
    fig.position.set(px, py, pz);
    fig.rotation.y = rot;
    root.add(fig);
  });

  [-1, 1].forEach((side) => {
    const hiAp = createFlyingApsara(ctx, side);
    hiAp.scale.setScalar(0.86);
    hiAp.position.set(side * 9.8, 29.5, -4.2);
    root.add(hiAp);
    apsaras.push({ mesh: hiAp, baseY: 29.5, side: side * 1.7 });
  });


  // V8.1 Twin Polychrome Guardian Heavenly Kings flanking Nine-Story Pavilion & Courtyard Buddhist Canopies (护法天王与五彩宝盖)
  [-1, 1].forEach((side) => {
    const dhGuardian = createDunhuangGuardianStatue(ctx, side);
    dhGuardian.position.set(side * 6.2, 0.14, -1.6);
    dhGuardian.rotation.y = side * -0.18;
    root.add(dhGuardian);

    const dhCanopy = createDunhuangBuddhistCanopy(ctx);
    dhCanopy.position.set(side * 6.4, 0.14, 5.2);
    root.add(dhCanopy);
    dhCanopy.streamers.forEach((st, si) => bannerStrips.push({ st, phase: side * 1.4 + si * 0.8 }));
  });

  // V8.1 Cliff-Walkway Pilgrims & Lantern-Bearing Monks along 1st & 2nd Level Wooden Walkways (悬空栈道礼佛行者)
  [-1, 1].forEach((side) => {
    const xStart = side * 14.5;
    const xEnd = side * 56;
    [3.6, 11.4].forEach((ly, lvlIdx) => {
      let maxCliffZ = -20;
      for (let s = 0; s <= 12; s++) {
        const sx = xStart + (xEnd - xStart) * (s / 12);
        maxCliffZ = Math.max(maxCliffZ, getCliffZ(sx, ly + 1.5));
      }
      const zDeck = maxCliffZ + 2.35;
      [19.5, 30.5, 42.5].forEach((dist, di) => {
        const walkPilgrim = createDunhuangPilgrim(ctx, (lvlIdx + di) % 2 === 0);
        walkPilgrim.position.set(side * dist, ly + 0.14, zDeck + 0.2);
        walkPilgrim.rotation.y = side < 0 ? 0.35 : -0.35;
        root.add(walkPilgrim);
      });
    });
  });


  // V8.6 Tang Inscribed Stele Pavilions, Rebounding-Pipa Musical Apsaras & Courtyard Offering Altars
  const dhStelePavilionEast = createDunhuangStelePavilion(ctx);
  dhStelePavilionEast.position.set(18.5, 0, 6.5);
  dhStelePavilionEast.rotation.y = -0.26;
  root.add(dhStelePavilionEast);
  registerLantern(root, 18.5, 4.2, 7.6, 1.5, 22, 0xffa03c);

  const dhStelePavilionWest = createDunhuangStelePavilion(ctx);
  dhStelePavilionWest.position.set(-18.5, 0, 6.5);
  dhStelePavilionWest.rotation.y = 0.26;
  root.add(dhStelePavilionWest);
  registerLantern(root, -18.5, 4.2, 7.6, 1.5, 22, 0xffa03c);

  // Twin Sculpted Rebounding-Pipa Musical Apsaras flanking mid-upper Nine-Story Pavilion
  [-1, 1].forEach((side) => {
    const pipaAp = createPipaApsara(ctx, side);
    pipaAp.position.set(side * 14.5, 16.2, -3.6);
    root.add(pipaAp);
    apsaras.push({ mesh: pipaAp, baseY: 16.2, side: side * 2.2 });
  });

  // Flanking Golden Lotus Offering Altars in front of the Nine-Story Pavilion
  [-3.4, 3.4].forEach((ax) => {
    const altar = createDunhuangOfferingAltar(ctx);
    altar.position.set(ax, 0.14, 3.6);
    root.add(altar);
  });


  // V9.1 Nine-Story Pavilion Gilded Eave Wind-Bells, Twin Prayer-Wheel Pavilions & Ascending Lotus Prayer Orbs
  const v91DhWindBells = [];
  const v91TierDefs = [
    { w: 17.8, d: 8.6, h: 3.9 },
    { w: 16.2, d: 8.0, h: 3.3 },
    { w: 14.8, d: 7.4, h: 3.1 },
    { w: 13.4, d: 6.9, h: 2.9 },
    { w: 12.1, d: 6.4, h: 2.75 },
    { w: 10.8, d: 5.9, h: 2.6 },
    { w: 9.5,  d: 5.4, h: 2.45 },
    { w: 8.2,  d: 4.9, h: 2.3 }
  ];
  let v91CurY = 1.8;
  v91TierDefs.forEach((td, idx) => {
    const eaveY = v91CurY + td.h - 0.16;
    const zFront = -10.5 - idx * 0.34 + td.d * 0.5 + 0.95;
    if (idx >= 2 && idx <= 7) {
      [-1, 1].forEach((side) => {
        const wb = createV91DunhuangWindBell(ctx);
        wb.position.set(side * (td.w * 0.5 + 1.05), eaveY, zFront);
        root.add(wb);
        v91DhWindBells.push({ mesh: wb, phase: idx * 0.9 + side * 0.7 });
      });
    }
    v91CurY += td.h;
  });

  const v91PrayerDrums = [];
  [[-9.2, 0.14, 1.8, 0.22], [9.2, 0.14, 1.8, -0.22]].forEach(([px, py, pz, ry]) => {
    const pav = createV91PrayerWheelPavilion(ctx);
    pav.position.set(px, py, pz);
    pav.rotation.y = ry;
    root.add(pav);
    pav.userData.drums.forEach((d, di) => v91PrayerDrums.push({ drum: d, speed: 0.55 + di * 0.14 }));
    registerLantern(root, px, 3.35, pz + 0.85, 1.2, 16, 0xffaa3e);
  });

  // Gently rising warm golden lotus prayer light orbs across courtyard
  const v91LotusOrbs = [];
  const v91OrbMat = new THREE.MeshBasicMaterial({ color: 0xffd67a, transparent: true, opacity: 0.78 });
  for (let oi = 0; oi < 18; oi++) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11 + (oi % 3) * 0.03, 8, 8), v91OrbMat);
    const ox = -13.5 + ((oi * 37) % 270) / 10;
    const oz = -1.5 + ((oi * 29) % 115) / 10;
    const oy = 1.6 + (oi % 7) * 2.1;
    orb.position.set(ox, oy, oz);
    root.add(orb);
    v91LotusOrbs.push({ mesh: orb, baseX: ox, baseZ: oz, y: oy, speed: 0.35 + (oi % 4) * 0.09, phase: oi * 0.85 });
  }

  activeUpdaters.push((t, dt) => {
    v91DhWindBells.forEach((b) => {
      b.mesh.rotation.z = Math.sin(t * 2.1 + b.phase) * 0.11;
      b.mesh.rotation.x = Math.cos(t * 1.6 + b.phase) * 0.06;
    });
    v91PrayerDrums.forEach((p) => {
      p.drum.rotation.y += dt * p.speed;
    });
    v91LotusOrbs.forEach((o) => {
      o.y += dt * o.speed;
      if (o.y > 19.5) o.y = 1.4;
      o.mesh.position.set(
        o.baseX + Math.sin(t * 0.7 + o.phase) * 0.45,
        o.y,
        o.baseZ + Math.cos(t * 0.6 + o.phase) * 0.35
      );
      const pulse = 0.85 + Math.sin(t * 2.4 + o.phase) * 0.22;
      o.mesh.scale.setScalar(pulse);
    });
  });


  // V9.6 Dunhuang Cave-257 Nine-Colored Deer Statues, Rotating Lotus Offering Lamp Pillars & Five-Color Cliff Prayer Flags
  [[-13.2, 0.14, 7.8, 0.56], [13.2, 0.14, 7.8, -0.56]].forEach(([dx, dy, dz, ry]) => {
    const deer = createV96NineColoredDeer(ctx);
    deer.position.set(dx, dy, dz);
    deer.rotation.y = ry;
    root.add(deer);
  });

  const v96LotusLamps = [];
  [[-5.6, 0.14, 5.4], [5.6, 0.14, 5.4]].forEach(([lx, ly, lz], idx) => {
    const lamp = createV96DunhuangLotusLamp(ctx);
    lamp.position.set(lx, ly, lz);
    root.add(lamp);
    v96LotusLamps.push({ crown: lamp.userData.crown, dir: idx === 0 ? 1 : -1 });
  });

  // Five-color Silk Road Buddhist prayer-flag strings draped along upper cliff walkways
  const v96FlagColors = [0x2a6696, 0xf2ede2, 0xb82e24, 0x2f7d52, 0xe2a832];
  const v96Flags = [];
  [-1, 1].forEach((side) => {
    for (let fi = 0; fi < 10; fi++) {
      const f = fi / 9;
      const fx = side * (16.5 + f * 24.0);
      const fy = 15.6 - Math.sin(f * Math.PI) * 1.15;
      const fz = -9.6;
      const fl = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.95, 0.04),
        new THREE.MeshStandardMaterial({ color: v96FlagColors[fi % 5], roughness: 0.65, side: THREE.DoubleSide })
      );
      fl.position.set(fx, fy, fz);
      root.add(fl);
      v96Flags.push({ mesh: fl, phase: fi * 0.65 + side });
    }
  });

  activeUpdaters.push((t) => {
    v96LotusLamps.forEach((l) => {
      l.crown.rotation.y = t * 0.45 * l.dir;
    });
    v96Flags.forEach((fl) => {
      fl.mesh.rotation.x = Math.sin(t * 2.6 + fl.phase) * 0.18;
    });
  });

  addSunShafts(ctx, root, 5, 68, 68);
  addLayeredMountains(root, 180, 235, 0x9c6e46, 56);
  addMistCloud(ctx, root, 8, 95, 95, 4.8);
}
