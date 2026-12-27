import * as THREE from 'three';
import { createRealisticFigure, createRealisticHead } from '../assets/humanoid.js';
import { createWetStreetMat, addSunShafts } from '../engine/shaders.js';
import { createChineseHall, createCurvedChineseRoof, addTerraceRailing, createWineFlag, addGlowHalo } from '../assets/architecture.js';
import { addLayeredMountains, addMistCloud, makeOrganicFoliageGeo } from '../assets/nature.js';

// Sculpted Bactrian Two-Hump Silk Road Camel with Embroidered Silk Cargo (高模双峰丝路骆驼)
// V22.9 Museum-Grade Bactrian Camel: Anatomical Lathe Torso & Twin Humps, Contoured Draped Brocade Saddlecloth,
// Sculpted Snout/Eyes/Shaggy Throat-Mane, Twin-Handled Celadon Amphorae, Split Footpads & Billowing Han Pennant
let _camelSharedGeo = null;
function getCamelSharedGeo() {
  if (_camelSharedGeo) return _camelSharedGeo;
  // Anatomical barrel torso (profile rotated around Y, then rotated to align with Z)
  const torsoPts = [
    new THREE.Vector2(0.01, -1.16),
    new THREE.Vector2(0.28, -1.06),
    new THREE.Vector2(0.54, -0.82),
    new THREE.Vector2(0.64, -0.42),
    new THREE.Vector2(0.66, 0.02),
    new THREE.Vector2(0.64, 0.48),
    new THREE.Vector2(0.56, 0.84),
    new THREE.Vector2(0.36, 1.06),
    new THREE.Vector2(0.01, 1.15),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 20);
  torsoGeo.rotateX(Math.PI / 2);
  torsoGeo.scale(0.88, 1.04, 1.0);

  // Sculpted tapering woolly Bactrian hump
  const humpPts = [
    new THREE.Vector2(0.36, 0.0),
    new THREE.Vector2(0.34, 0.14),
    new THREE.Vector2(0.29, 0.34),
    new THREE.Vector2(0.21, 0.54),
    new THREE.Vector2(0.11, 0.70),
    new THREE.Vector2(0.01, 0.76),
  ];
  const humpGeo = new THREE.LatheGeometry(humpPts, 16);
  humpGeo.scale(0.82, 1.0, 1.04);

  // Contoured curved saddlecloth draping smoothly over camel flanks
  const blanketGeo = new THREE.CylinderGeometry(0.695, 0.715, 1.32, 22, 1, true, -Math.PI * 0.66, Math.PI * 1.32);
  blanketGeo.rotateX(Math.PI / 2);
  blanketGeo.scale(0.95, 1.02, 1.0);

  // Sculpted Han Celadon Amphora (Lathe profile with flared lip)
  const amphoraPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.09, 0.02),
    new THREE.Vector2(0.16, 0.14),
    new THREE.Vector2(0.185, 0.28),
    new THREE.Vector2(0.14, 0.42),
    new THREE.Vector2(0.065, 0.50),
    new THREE.Vector2(0.055, 0.60),
    new THREE.Vector2(0.092, 0.66),
    new THREE.Vector2(0.078, 0.68),
  ];
  const amphoraGeo = new THREE.LatheGeometry(amphoraPts, 14);

  // Sculpted flared brass caravan bell
  const bellPts = [
    new THREE.Vector2(0.01, 0.18),
    new THREE.Vector2(0.042, 0.16),
    new THREE.Vector2(0.058, 0.10),
    new THREE.Vector2(0.075, 0.03),
    new THREE.Vector2(0.092, 0.0),
  ];
  const bellGeo = new THREE.LatheGeometry(bellPts, 12);

  // Billowing S-wave Silk Road caravan pennant
  const flagGeo = new THREE.PlaneGeometry(0.68, 0.34, 14, 4);
  const fPos = flagGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const x = fPos.getX(i); // -0.34..+0.34
    const y = fPos.getY(i);
    const t = (x + 0.34) / 0.68; // 0 at pole, 1 at trailing edge
    const waveZ = Math.sin(t * Math.PI * 2.15) * 0.085 * t + Math.sin(t * Math.PI) * 0.03;
    const droopY = -0.05 * t * t;
    // Slight swallowtail notch at trailing edge center
    const tailCut = t > 0.85 ? -0.06 * (1 - Math.abs(y) / 0.17) * ((t - 0.85) / 0.15) : 0;
    fPos.setXYZ(i, x + tailCut, y + droopY, waveZ);
  }
  flagGeo.computeVertexNormals();
  // Orient so pole edge is at z=0 and flag billows toward -Z
  flagGeo.translate(0.34, 0, 0);
  flagGeo.rotateY(Math.PI / 2);

  // S-curved tufted camel tail
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.72, -1.06),
    new THREE.Vector3(0, 1.54, -1.24),
    new THREE.Vector3(0, 1.24, -1.29),
    new THREE.Vector3(0, 0.96, -1.22),
  ]);
  const tailGeo = new THREE.TubeGeometry(tailCurve, 12, 0.036, 8, false);

  // Graceful S-curved Bactrian camel neck
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.74, 0.88),
    new THREE.Vector3(0, 1.50, 1.38),
    new THREE.Vector3(0, 1.84, 1.66),
    new THREE.Vector3(0, 2.38, 1.76),
    new THREE.Vector3(0, 2.74, 1.86),
  ]);
  const neckGeo = new THREE.TubeGeometry(neckCurve, 18, 0.185, 12, false);

  _camelSharedGeo = { torsoGeo, humpGeo, blanketGeo, amphoraGeo, bellGeo, flagGeo, tailGeo, neckGeo };
  return _camelSharedGeo;
}

function createSculptedCamel(ctx, cargoColorHex = 0xa43422) {
  const { MAT } = ctx;
  const geo = getCamelSharedGeo();
  const g = new THREE.Group();

  const camelMat = new THREE.MeshStandardMaterial({ color: 0xc2925e, roughness: 0.84 });
  const warmWoolMat = new THREE.MeshStandardMaterial({ color: 0x865832, roughness: 0.90 });
  const darkFur = new THREE.MeshStandardMaterial({ color: 0x4c301c, roughness: 0.92 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x16100b, roughness: 0.16, metalness: 0.25 });
  const saddleMat = new THREE.MeshStandardMaterial({ color: cargoColorHex, roughness: 0.62, side: THREE.DoubleSide });
  const flagMat = new THREE.MeshStandardMaterial({ color: 0xa8261e, roughness: 0.56, side: THREE.DoubleSide });
  const celadonMat = new THREE.MeshStandardMaterial({ color: 0x5c968c, roughness: 0.24, metalness: 0.18 });

  // 1. Anatomical barrel torso + sculpted shoulders & haunches
  const torso = new THREE.Mesh(geo.torsoGeo, camelMat);
  torso.position.set(0, 1.72, 0);
  torso.castShadow = true;
  g.add(torso);

  // Subtle muscular shoulder & hip volume
  [[-0.30, 1.64, 0.64], [0.30, 1.64, 0.64]].forEach(([sx, sy, sz]) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), camelMat);
    sh.scale.set(0.75, 1.15, 0.96);
    sh.position.set(sx, sy, sz);
    g.add(sh);
  });
  [[-0.28, 1.68, -0.66], [0.28, 1.68, -0.66]].forEach(([hx, hy, hz]) => {
    const hip = new THREE.Mesh(new THREE.SphereGeometry(0.30, 12, 10), camelMat);
    hip.scale.set(0.76, 1.08, 0.98);
    hip.position.set(hx, hy, hz);
    g.add(hip);
  });

  // Shaggy chest winter ruff
  const chestRuff = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), warmWoolMat);
  chestRuff.scale.set(0.84, 1.08, 0.88);
  chestRuff.position.set(0, 1.56, 0.94);
  g.add(chestRuff);

  // 2. Sculpted tapering twin Bactrian humps (warm fur base + dark woolly crest)
  [-0.44, 0.42].forEach((hz, hi) => {
    const hump = new THREE.Mesh(geo.humpGeo, camelMat);
    hump.position.set(0, 2.16, hz);
    hump.rotation.z = hi === 0 ? 0.05 : -0.04;
    hump.castShadow = true;
    g.add(hump);
    const woolCrest = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), warmWoolMat);
    woolCrest.scale.set(0.85, 1.25, 1.05);
    woolCrest.position.set(hi === 0 ? -0.02 : 0.02, 2.74, hz);
    g.add(woolCrest);
    const crestTip = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), darkFur);
    crestTip.scale.set(0.85, 1.15, 0.95);
    crestTip.position.set(hi === 0 ? -0.03 : 0.03, 2.94, hz);
    g.add(crestTip);
  });

  // 3. Contoured Draped Brocade Saddlecloth (弧面织锦驼鞍毯) + Curved Gold Borders & Tassels
  const blanket = new THREE.Mesh(geo.blanketGeo, saddleMat);
  blanket.position.set(0, 1.76, 0);
  blanket.castShadow = true;
  g.add(blanket);

  // Front & rear curved gold brocade hem arcs
  [-0.65, 0.65].forEach((bz) => {
    const arcTrim = new THREE.Mesh(new THREE.TorusGeometry(0.695, 0.028, 8, 22, Math.PI * 1.32), MAT.goldTrim);
    arcTrim.scale.set(0.95, 1.02, 1.0);
    arcTrim.rotation.z = -Math.PI * 0.16;
    arcTrim.position.set(0, 1.76, bz);
    g.add(arcTrim);
  });
  // Side lower gold hem strips & 4 corner gilded silk tassels
  [-0.58, 0.58].forEach((sx) => {
    const hemBar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.34, 8).rotateX(Math.PI / 2), MAT.goldTrim);
    hemBar.position.set(sx, 1.44, 0);
    g.add(hemBar);
  });
  [[-0.58, -0.66], [0.58, -0.66], [-0.58, 0.66], [0.58, 0.66]].forEach(([tx, tz]) => {
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), MAT.goldTrim);
    bead.position.set(tx, 1.42, tz);
    g.add(bead);
    const cTas = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.18, 7), MAT.crimson);
    cTas.position.set(tx, 1.31, tz);
    g.add(cTas);
  });

  // Curved wooden pack-saddle arches (弧形木驼鞍桥) & side bars
  [-0.58, 0.58].forEach((fz) => {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.04, 8, 18, Math.PI * 0.88), MAT.darkWood);
    arch.rotation.z = Math.PI * 0.06;
    arch.position.set(0, 1.88, fz);
    g.add(arch);
  });
  [-0.64, 0.64].forEach((rx) => {
    const sideBar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.24, 8).rotateX(Math.PI / 2), MAT.darkWood);
    sideBar.position.set(rx, 2.18, 0);
    g.add(sideBar);
  });

  // Crimson-gold breastplate harness strap & chest medallion tassel
  const chestBelt = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.034, 8, 18, Math.PI), MAT.crimson);
  chestBelt.rotation.x = Math.PI / 2;
  chestBelt.position.set(0, 1.66, 0.84);
  g.add(chestBelt);
  const chestMed = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), MAT.goldTrim);
  chestMed.position.set(0, 1.64, 1.35);
  g.add(chestMed);
  const chestTassel = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 7), MAT.goldTrim);
  chestTassel.position.set(0, 1.50, 1.36);
  g.add(chestTassel);

  // Rolled Silk Road brocade bolts & twin-handled sculpted celadon amphorae
  [-0.72, 0.72].forEach((cx) => {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 1.18, 14).rotateX(Math.PI / 2), MAT.goldTrim);
    bolt.position.set(cx, 1.98, 0.04);
    bolt.castShadow = true;
    g.add(bolt);
    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.228, 0.38, 14).rotateX(Math.PI / 2), saddleMat);
    wrap.position.set(cx, 1.98, 0.04);
    g.add(wrap);
    [-0.46, 0.46].forEach((bz) => {
      const capBand = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.022, 6, 14), MAT.crimson);
      capBand.position.set(cx, 1.98, 0.04 + bz);
      g.add(capBand);
    });
    // Sculpted Han Celadon Amphora with gilded rim & twin curved handles
    const jarGroup = new THREE.Group();
    jarGroup.position.set(cx * 1.02, 2.06, -0.34);
    jarGroup.rotation.z = cx > 0 ? -0.14 : 0.14;
    const amphora = new THREE.Mesh(geo.amphoraGeo, celadonMat);
    amphora.castShadow = true;
    jarGroup.add(amphora);
    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.015, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    rimRing.position.y = 0.66;
    jarGroup.add(rimRing);
    [-0.105, 0.105].forEach((hx) => {
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 6, 10, Math.PI), celadonMat);
      handle.position.set(hx, 0.46, 0);
      handle.rotation.z = hx > 0 ? -Math.PI / 2 : Math.PI / 2;
      jarGroup.add(handle);
    });
    g.add(jarGroup);
  });

  // Billowing Silk Road Han Envoy Pennant (曲面飘扬汉使旌旗) with gilded spearhead finial
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 1.48, 8), MAT.goldTrim);
  flagPole.position.set(0.56, 2.90, -0.56);
  g.add(flagPole);
  const spearFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), MAT.goldTrim);
  spearFinial.scale.set(0.65, 1.85, 0.65);
  spearFinial.position.set(0.56, 3.70, -0.56);
  g.add(spearFinial);
  const flagCloth = new THREE.Mesh(geo.flagGeo, flagMat);
  flagCloth.position.set(0.56, 3.40, -0.57);
  flagCloth.castShadow = true;
  g.add(flagCloth);
  const flagTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 6), MAT.goldTrim);
  flagTrim.position.set(0.56, 3.40, -0.56);
  g.add(flagTrim);

  // 4. Graceful S-Curved Neck + Layered Shaggy Winter Throat-Mane + Sculpted Head & Brass Bell
  const neck = new THREE.Mesh(geo.neckGeo, camelMat);
  neck.castShadow = true;
  g.add(neck);

  // Layered hanging shaggy throat-beard tufts along underside of S-curve neck (natural warm wool, no spots)
  [
    [0, 1.40, 1.32, 0.23, 0.28, 0.25],
    [0, 1.56, 1.56, 0.20, 0.26, 0.22],
    [0, 1.84, 1.72, 0.17, 0.24, 0.20],
    [0, 2.14, 1.80, 0.14, 0.20, 0.17],
  ].forEach(([mx, my, mz, rx, ry, rz]) => {
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), warmWoolMat);
    tuft.scale.set(rx, ry, rz);
    tuft.position.set(mx, my, mz);
    g.add(tuft);
  });

  // Crimson neck collar & sculpted flared brass caravan bell
  const bellCollar = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.026, 8, 14), MAT.crimson);
  bellCollar.position.set(0, 2.46, 1.79);
  bellCollar.rotation.x = 1.24;
  g.add(bellCollar);
  const bellRing = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.01, 6, 10), MAT.goldTrim);
  bellRing.position.set(0, 2.42, 1.98);
  g.add(bellRing);
  const bell = new THREE.Mesh(geo.bellGeo, MAT.goldTrim);
  bell.position.set(0, 2.23, 1.98);
  g.add(bell);

  // Sculpted Bactrian Camel Head (cranium, tapered curved snout, split upper lip, hooded brows, glossy eyes, rounded ears)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.76, 1.96);
  headGroup.rotation.x = 0.08;
  g.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), camelMat);
  cranium.scale.set(0.86, 0.90, 1.15);
  headGroup.add(cranium);

  const pollWool = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), warmWoolMat);
  pollWool.scale.set(0.95, 0.72, 1.10);
  pollWool.position.set(0, 0.17, -0.02);
  headGroup.add(pollWool);

  // Tapered curved camel nasal bridge
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.165, 0.40, 12).rotateX(Math.PI / 2), camelMat);
  snout.scale.set(0.88, 0.92, 1.0);
  snout.position.set(0, -0.03, 0.28);
  snout.rotation.x = 0.12;
  headGroup.add(snout);

  // Soft rounded split upper lip & chin (replaces blocky BoxGeometry muzzle)
  [-0.048, 0.048].forEach((lx) => {
    const upperLip = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), camelMat);
    upperLip.scale.set(0.85, 0.82, 1.12);
    upperLip.position.set(lx, -0.06, 0.48);
    headGroup.add(upperLip);
  });
  const lowerLip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), warmWoolMat);
  lowerLip.scale.set(0.88, 0.65, 1.15);
  lowerLip.position.set(0, -0.13, 0.42);
  headGroup.add(lowerLip);

  // Nostrils, hooded brows, glossy obsidian eyes & furry rounded ears
  [-0.068, 0.068].forEach((nx) => {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), darkFur);
    nostril.scale.set(0.7, 0.55, 1.4);
    nostril.position.set(nx, -0.01, 0.44);
    headGroup.add(nostril);
  });
  [-0.155, 0.155].forEach((ex) => {
    const brow = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), warmWoolMat);
    brow.scale.set(0.85, 0.48, 1.35);
    brow.position.set(ex, 0.085, 0.11);
    headGroup.add(brow);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), eyeMat);
    eye.position.set(ex * 1.04, 0.045, 0.11);
    headGroup.add(eye);
  });
  [-0.145, 0.145].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), warmWoolMat);
    ear.scale.set(0.65, 1.22, 0.72);
    ear.position.set(ex, 0.18, -0.10);
    ear.rotation.z = ex > 0 ? -0.35 : 0.35;
    headGroup.add(ear);
  });

  // Crimson & gold ceremonial Silk Road halter
  const noseBand = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.022, 8, 14), MAT.crimson);
  noseBand.position.set(0, -0.02, 0.25);
  headGroup.add(noseBand);
  const headStrap = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.02, 6, 14), MAT.crimson);
  headStrap.position.set(0, 0.02, -0.04);
  headStrap.rotation.x = 0.35;
  headGroup.add(headStrap);
  const browMed = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), MAT.goldTrim);
  browMed.position.set(0, 0.14, 0.20);
  headGroup.add(browMed);

  // 5. S-Curved Tufted Camel Tail
  const tail = new THREE.Mesh(geo.tailGeo, camelMat);
  g.add(tail);
  const tailBrush = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), darkFur);
  tailBrush.scale.set(0.75, 1.75, 0.82);
  tailBrush.position.set(0, 0.88, -1.20);
  g.add(tailBrush);

  // 6. Four Articulated Anatomical Camel Legs with Padded Knees, Fetlocks & Cushioned Split Footpads
  const legs = [];
  [[-0.35, 0.66], [0.35, 0.66], [-0.34, -0.68], [0.34, -0.68]].forEach(([lx, lz], li) => {
    const isFront = li < 2;
    const legGroup = new THREE.Group();
    legGroup.position.set(lx, 1.38, lz);

    // Muscular upper leg (thigh/shoulder)
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.088, 0.66, 10), camelMat);
    upper.position.set(0, -0.30, isFront ? 0.02 : -0.04);
    upper.rotation.x = isFront ? -0.06 : 0.12;
    upper.castShadow = true;
    legGroup.add(upper);

    // Sculpted calloused camel knee / hock
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), warmWoolMat);
    knee.scale.set(0.95, 1.05, 1.12);
    knee.position.set(0, -0.64, isFront ? 0.04 : -0.08);
    legGroup.add(knee);

    // Slender cannon bone
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.060, 0.64, 10), camelMat);
    lower.position.set(0, -0.96, isFront ? 0.02 : -0.04);
    lower.rotation.x = isFront ? 0.04 : -0.08;
    lower.castShadow = true;
    legGroup.add(lower);

    // Fetlock joint
    const fetlock = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), camelMat);
    fetlock.position.set(0, -1.27, 0.01);
    legGroup.add(fetlock);

    // Wide cushioned split two-toed camel footpad
    [-0.045, 0.045].forEach((fx) => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), darkFur);
      pad.scale.set(0.85, 0.56, 1.32);
      pad.position.set(fx, -1.34, 0.04);
      legGroup.add(pad);
    });

    g.add(legGroup);
    legs.push({ mesh: legGroup, phase: li * Math.PI * 0.5 });
  });

  return { group: g, legs };
}

// V9.9 High-Poly Sculpted Silk Road Merchant / Han Envoy Guide (大汉使节与西域胡商高模)
function createCaravanMerchant(ctx, robeColor = 0x324b66, carryLantern = false) {
  const { MAT } = ctx;
  return createRealisticFigure({
    robeHex: robeColor,
    trimHex: 0xc99642,
    beltHex: 0x5c361e,
    skinHex: '#dca982',
    style: 'merchant',
    carryLantern,
    hasBeard: true,
    goldMat: MAT.goldTrim,
    crimsonMat: MAT.crimson,
    lanternMat: MAT.lantern,
    darkWoodMat: MAT.darkWood,
    addHaloFn: (parent, x, y, z, col, sz, op) => addGlowHalo(ctx, parent, x, y, z, col, sz, op)
  });
}

// V11.3 High-Poly Han Dynasty Carved-Relief Mother-and-Child Que Gate Tower (西汉未央宫画像石重檐子母双阙高模)
function createHanQueTower(ctx, side) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Two-tier stepped stone Sumeru podium for Mother Que (母阙重台须弥座)
  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.72, 5.8), MAT.stone);
  plinth1.position.y = 0.36; plinth1.castShadow = true; plinth1.receiveShadow = true; g.add(plinth1);
  const plinth1Gold = new THREE.Mesh(new THREE.BoxGeometry(5.92, 0.08, 5.92), MAT.goldTrim);
  plinth1Gold.position.y = 0.72; g.add(plinth1Gold);
  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.65, 5.0), MAT.marble);
  plinth2.position.y = 1.04; plinth2.castShadow = true; g.add(plinth2);

  // Tapered Mother Que masonry shaft with carved Han timber corner pilasters & gilded cloud-relief friezes
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(4.1, 9.5, 4.1), MAT.rammedEarth);
  shaft.position.y = 6.1; shaft.castShadow = true; g.add(shaft);
  [[-2.05, -2.05], [2.05, -2.05], [-2.05, 2.05], [2.05, 2.05]].forEach(([cx, cz]) => {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.32, 9.5, 0.32), MAT.crimson);
    pilaster.position.set(cx, 6.1, cz); g.add(pilaster);
  });
  // Horizontal Han relief stringcourses & gilded Vermilion Bird plaques on front/back faces
  [3.6, 6.8, 9.8].forEach((by) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(4.46, 0.24, 4.46), MAT.dougong);
    band.position.y = by; g.add(band);
    const goldLine = new THREE.Mesh(new THREE.BoxGeometry(4.52, 0.07, 4.52), MAT.goldTrim);
    goldLine.position.y = by - 0.14; g.add(goldLine);
  });
  // V13.6 Gilded plinth coping & corner bronze studs
  const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(5.24, 0.10, 5.24), MAT.goldTrim);
  plinthTrim.position.y = 1.40; g.add(plinthTrim);
  [[-2.52, -2.52], [2.52, -2.52], [-2.52, 2.52], [2.52, 2.52]].forEach(([sx, sz]) => {
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), MAT.goldTrim);
    stud.position.set(sx, 1.48, sz); g.add(stud);
  });
  [-2.08, 2.08].forEach((fz) => {
    const sgn = Math.sign(fz);
    const relief = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.85, 0.12), MAT.palaceWall);
    relief.position.set(0, 5.2, fz); g.add(relief);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.62, 2.06, 0.08), MAT.goldTrim);
    frame.position.set(0, 5.2, fz * 0.99); g.add(frame);
    // Sculpted Han gilded Vermilion Bird (朱雀) medallion inside relief frame
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 6, 16), MAT.goldTrim);
    ring.position.set(0, 5.2, fz + sgn * 0.08); g.add(ring);
    const birdCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), MAT.goldTrim);
    birdCore.position.set(0, 5.2, fz + sgn * 0.10); g.add(birdCore);
    [-1, 1].forEach((ws) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.06), MAT.goldTrim);
      wing.position.set(ws * 0.42, 5.28, fz + sgn * 0.09);
      wing.rotation.z = ws * 0.32; g.add(wing);
    });
    // V17.7 4 gilded corner rosettes on Vermilion Bird relief frame
    [[-1.16, 6.08], [1.16, 6.08], [-1.16, 4.32], [1.16, 4.32]].forEach(([rx, ry]) => {
      const rStud = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), MAT.goldTrim);
      rStud.position.set(rx, ry, fz + sgn * 0.08); g.add(rStud);
    });
  });

  // Multi-step cantilevered Han Yi-Dou-San-Sheng Dougong cornice (汉代一斗三升重斗拱)
  const cornice1 = new THREE.Mesh(new THREE.BoxGeometry(4.75, 0.28, 4.75), MAT.dougong);
  cornice1.position.y = 10.65; g.add(cornice1);
  const cornice2 = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.32, 5.35), MAT.crimson);
  cornice2.position.y = 10.95; g.add(cornice2);
  for (let i = -2; i <= 2; i++) {
    [-2.55, 2.55].forEach((dz) => {
      const dg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.45), MAT.goldTrim);
      dg.position.set(i * 1.05, 10.78, dz); g.add(dg);
    });
  }
  // V17.7 Twin hanging Han palace lanterns with gilded caps & crimson tassels under Mother Que cornice
  [-2.48, 2.48].forEach((lx) => {
    const mLanCap = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.16, 6), MAT.goldTrim);
    mLanCap.position.set(lx, 10.66, 2.58); g.add(mLanCap);
    const mLan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.50, 6), MAT.lantern);
    mLan.position.set(lx, 10.34, 2.58); g.add(mLan);
    const mLanTas = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), MAT.crimson);
    mLanTas.position.set(lx, 9.96, 2.58); g.add(mLanTas);
    addGlowHalo(ctx, g, lx, 10.34, 2.58, 0xff9838, 1.62, 0.26);
  });
  const topPav = createChineseHall(ctx, {
    w: 4.8, d: 4.8, floors: 1, floorH: 2.35,
    wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
    plinthH: 0.22, eaveLanterns: true
  });
  topPav.position.y = 11.12; g.add(topPav);

  // Attached lower Child Que (子阙) with matching pilasters, relief frieze & Dougong eaves
  const childX = side * 3.85;
  const cPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.95, 4.0), MAT.stone);
  cPlinth.position.set(childX, 0.475, 0); g.add(cPlinth);
  // V19.3 Gilded Child Que plinth coping & 4 corner bronze studs
  const cPlinthGold = new THREE.Mesh(new THREE.BoxGeometry(3.72, 0.09, 4.12), MAT.goldTrim);
  cPlinthGold.position.set(childX, 0.96, 0); g.add(cPlinthGold);
  [[-1.76, -1.96], [1.76, -1.96], [-1.76, 1.96], [1.76, 1.96]].forEach(([sx, sz]) => {
    const cStud = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), MAT.goldTrim);
    cStud.position.set(childX + sx, 1.04, sz); g.add(cStud);
  });
  const cShaft = new THREE.Mesh(new THREE.BoxGeometry(2.85, 6.7, 3.25), MAT.rammedEarth);
  cShaft.position.set(childX, 4.3, 0); cShaft.castShadow = true; g.add(cShaft);
  [[-1.42, -1.62], [1.42, -1.62], [-1.42, 1.62], [1.42, 1.62]].forEach(([ox, oz]) => {
    const cp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.7, 0.24), MAT.crimson);
    cp.position.set(childX + ox, 4.3, oz); g.add(cp);
  });
  [3.6, 6.9].forEach((cy) => {
    const cBand = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.22, 3.58), MAT.dougong);
    cBand.position.set(childX, cy, 0); g.add(cBand);
    const cGold = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.06, 3.64), MAT.goldTrim);
    cGold.position.set(childX, cy - 0.13, 0); g.add(cGold);
  });
  // V13.6 + V17.7 Child Que front/back gilded relief plaques with Han sun-disc medallions
  [-1.65, 1.65].forEach((cz) => {
    const sgn = Math.sign(cz);
    const cRelief = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.42, 0.10), MAT.palaceWall);
    cRelief.position.set(childX, 5.2, cz); g.add(cRelief);
    const cFrame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.58, 0.07), MAT.goldTrim);
    cFrame.position.set(childX, 5.2, cz * 0.99); g.add(cFrame);
    const cSun = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.04, 6, 14), MAT.goldTrim);
    cSun.position.set(childX, 5.2, cz + sgn * 0.07); g.add(cSun);
    const cDot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), MAT.goldTrim);
    cDot.position.set(childX, 5.2, cz + sgn * 0.08); g.add(cDot);
  });
  for (let i = -1; i <= 1; i++) {
    [-1.85, 1.85].forEach((dz) => {
      const cdg = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.36), MAT.goldTrim);
      cdg.position.set(childX + i * 0.85, 7.42, dz); g.add(cdg);
    });
  }
  const cCornice = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.28, 3.95), MAT.goldTrim);
  cCornice.position.set(childX, 7.55, 0); g.add(cCornice);
  const cRoof = createCurvedChineseRoof(ctx, 4.6, 4.8, 1.45, MAT.greyTile, MAT.goldTrim);
  cRoof.position.set(childX, 7.72, 0); g.add(cRoof);
  const cPearl = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), MAT.goldTrim);
  cPearl.position.set(childX, 9.24, 0); g.add(cPearl);
  const cLan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.46, 6), MAT.lantern);
  cLan.position.set(childX + side * 1.85, 7.22, 1.92); g.add(cLan);
  const cLanCap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.16, 6), MAT.goldTrim);
  cLanCap.position.set(childX + side * 1.85, 7.52, 1.92); g.add(cLanCap);
  const cLanTas = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), MAT.crimson);
  cLanTas.position.set(childX + side * 1.85, 6.86, 1.92); g.add(cLanTas);
  addGlowHalo(ctx, g, childX + side * 1.85, 7.22, 1.92, 0xff9838, 1.51, 0.27);

  return g;
}

// V12.5 High-Poly Hexi Corridor Han Great Wall Beacon Tower with Timber Courses, Crenellations & Tripod Wolf-Smoke Brazier (河西走廊汉代穿木夯土烽燧高模)
function createHanBeaconTower(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();

  // Tapered rammed-earth frustum beacon tower (覆斗形夯土烽燧) with horizontal reed-and-timber courses
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 5.25, 11.5, 4), MAT.rammedEarth);
  tower.rotation.y = Math.PI / 4;
  tower.position.y = 5.75; tower.castShadow = true; tower.receiveShadow = true; g.add(tower);
  // Signature Hexi Han protruding timber tie-beams along rammed-earth layers (汉代夯土穿墙木檩)
  [3.2, 6.4, 9.4].forEach((ty, idx) => {
    const span = 6.9 - idx * 0.85;
    [-span * 0.28, span * 0.28].forEach((off) => {
      const beamX = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, span, 6).rotateZ(Math.PI / 2), MAT.darkWood);
      beamX.position.set(0, ty, off); g.add(beamX);
      const beamZ = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, span, 6).rotateX(Math.PI / 2), MAT.darkWood);
      beamZ.position.set(off, ty, 0); g.add(beamZ);
    });
  });

  // V14.1 Parapet stone deck with gilded cornice band & 4 corner bronze finials
  const cap = new THREE.Mesh(new THREE.BoxGeometry(5.65, 0.55, 5.65), MAT.stone);
  cap.position.y = 11.7; g.add(cap);
  const capGold = new THREE.Mesh(new THREE.BoxGeometry(5.78, 0.12, 5.78), MAT.bronze);
  capGold.position.y = 11.42; g.add(capGold);
  [[-2.72, -2.72], [2.72, -2.72], [-2.72, 2.72], [2.72, 2.72]].forEach(([fx, fz]) => {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 6), MAT.goldTrim);
    fin.position.set(fx, 13.08, fz); g.add(fin);
  });
  for (let i = -1; i <= 1; i++) {
    const pos = i * 1.95;
    [-2.58, 2.58].forEach((edge) => {
      const m1 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.92, 0.48), MAT.rammedEarth);
      m1.position.set(pos, 12.42, edge); g.add(m1);
      const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.92, 1.05), MAT.rammedEarth);
      m2.position.set(edge, 12.42, pos); g.add(m2);
    });
  }

  // Blazing Tripod Bronze Beacon Fire Cauldron (三足青铜烽火狼烟鼎)
  const brazier = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 0.92, 0.85, 12), MAT.bronze);
  brazier.position.y = 12.62; g.add(brazier);
  const bRim = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.10, 6, 16).rotateX(Math.PI / 2), MAT.goldTrim);
  bRim.position.y = 13.06; g.add(bRim);
  const fire = new THREE.Mesh(new THREE.ConeGeometry(1.08, 2.35, 12), MAT.lantern);
  fire.position.y = 13.85; g.add(fire);
  addGlowHalo(ctx, g, 0, 14.3, 0, 0xff7a22, 3.89, 0.36);
  registerLantern(g, 0, 14.6, 0, 2.9, 44, 0xff7824);

  // Weathered Han Great Wall rammed-earth segment extending outward into the desert
  const wall = new THREE.Mesh(new THREE.BoxGeometry(32, 4.2, 2.6), MAT.rammedEarth);
  wall.position.set(17.5, 2.1, -4.5); wall.rotation.y = -0.22; wall.castShadow = true; g.add(wall);

  // Animated Rising Wolf-Smoke Plume ("大漠孤烟直")
  const smokeWisps = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: MAT.mistTex, color: 0xffe2c2, transparent: true, opacity: 0.34, depthWrite: false
    }));
    sp.position.set(0, 15 + i * 3.4, 0);
    sp.scale.set(3.2 + i * 1.1, 3.2 + i * 1.1, 1);
    g.add(sp);
    smokeWisps.push({ sp, phase: i / 6 });
  }

  return { group: g, smokeWisps, fire };
}


// V10.6 High-Poly Western Han Envoy Canopy Chariot led by Zhang Qian holding the Han Tallies (张骞持节朱盖轺车高模)
function createHanEnvoyChariot(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6bf98, roughness: 0.7 });
  const horseMat = new THREE.MeshStandardMaterial({ color: 0x763a1e, roughness: 0.56, metalness: 0.12 });
  const maneMat = new THREE.MeshStandardMaterial({ color: 0x221610, roughness: 0.85 });
  const robeMat = new THREE.MeshStandardMaterial({ color: 0x1e222e, roughness: 0.72 });

  // Carved Lacquered Crimson Han Yao-Chariot Box with Openwork Side Railings & Front Ping-Shi Bar (朱漆云纹高轼轺车)
  const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.18, 1.88), MAT.darkWood);
  floorDeck.position.set(0, 0.86, 0.6); floorDeck.castShadow = true; g.add(floorDeck);
  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.78, 0.12), MAT.crimson);
  frontPanel.position.set(0, 1.32, -0.28); frontPanel.castShadow = true; g.add(frontPanel);
  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.1, 0.16), MAT.goldTrim);
  frontTrim.position.set(0, 1.74, -0.28); g.add(frontTrim);
  [-0.94, 0.94].forEach((sx) => {
    const lowSide = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 1.82), MAT.crimson);
    lowSide.position.set(sx, 1.15, 0.6); g.add(lowSide);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 1.88), MAT.goldTrim);
    topRail.position.set(sx, 1.72, 0.6); g.add(topRail);
    for (let pz = -0.15; pz <= 1.35; pz += 0.375) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.55, 6), MAT.crimson);
      post.position.set(sx, 1.45, pz); g.add(post);
    }
  });
  // Curved Bronze Axle + Twin 12-Spoke High Han Chariot Wheels with Bronze Axle Caps (十二辐高轮与铜軎)
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.68, 8).rotateZ(Math.PI / 2), MAT.darkWood);
  axle.position.set(0, 0.82, 0.6); g.add(axle);
  [-1.18, 1.18].forEach((wx) => {
    const wg = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.075, 8, 24).rotateY(Math.PI / 2), MAT.darkWood);
    rim.castShadow = true; wg.add(rim);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.87, 0.025, 6, 24).rotateY(Math.PI / 2), MAT.bronze);
    wg.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 10).rotateZ(Math.PI / 2), MAT.goldTrim);
    wg.add(hub);
    for (let si = 0; si < 12; si++) {
      const ang = (si / 12) * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.56, 6), MAT.crimson);
      sp.rotation.x = ang;
      wg.add(sp);
    }
    wg.position.set(wx, 0.82, 0.6);
    g.add(wg);
  });

  // Soaring Circular Crimson-Gold Han Parasol Canopy with Ribbed Frame & Fringe Tassels (流苏朱盖华盖)
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 2.95, 10), MAT.goldTrim);
  pole.position.set(0, 2.38, 0.58); g.add(pole);
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.78, 0.68, 20), MAT.crimson);
  canopy.position.set(0, 4.12, 0.58); canopy.castShadow = true; g.add(canopy);
  const canopyRim = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.065, 8, 24).rotateX(Math.PI / 2), MAT.goldTrim);
  canopyRim.position.set(0, 3.78, 0.58); g.add(canopyRim);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), MAT.goldTrim);
  finial.position.set(0, 4.52, 0.58); g.add(finial);
  for (let ti = 0; ti < 12; ti++) {
    const ang = (ti / 12) * Math.PI * 2;
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.26, 6), MAT.goldTrim);
    tassel.position.set(Math.cos(ang) * 1.72, 3.6, 0.58 + Math.sin(ang) * 1.72); g.add(tassel);
  }

  // High-Poly Standing Zhang Qian Figure in Black-Crimson Han Shenyi Robe holding 3-Tier Yak-Tail Han Staff (持节张骞像)
  const zq = new THREE.Group();
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 1.05, 12), robeMat);
  skirt.position.y = 0.52; zq.add(skirt);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.68, 12), robeMat);
  torso.position.y = 1.32; zq.add(torso);
  const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.58, 0.28), MAT.crimson);
  lapel.position.set(0, 1.32, 0.02); zq.add(lapel);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.1, 12), MAT.goldTrim);
  belt.position.y = 1.02; zq.add(belt);
  // V15.2 Continuous draped Han sleeves & sculpted hands (Zhang Qian facing -Z holding Imperial Staff)
  const rZqCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, 1.56, 0.0),
    new THREE.Vector3(0.36, 1.42, -0.10),
    new THREE.Vector3(0.42, 1.40, -0.20),
    new THREE.Vector3(0.44, 1.46, -0.25)
  ]);
  zq.add(new THREE.Mesh(new THREE.TubeGeometry(rZqCurve, 12, 0.088, 10, false), robeMat));
  const rZqHand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skinMat);
  rZqHand.position.set(0.45, 1.48, -0.26); zq.add(rZqHand);

  const lZqCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 1.56, 0.0),
    new THREE.Vector3(-0.32, 1.36, -0.08),
    new THREE.Vector3(-0.24, 1.24, -0.18),
    new THREE.Vector3(-0.12, 1.26, -0.24)
  ]);
  zq.add(new THREE.Mesh(new THREE.TubeGeometry(lZqCurve, 12, 0.084, 10, false), robeMat));
  const lZqHand = new THREE.Mesh(new THREE.SphereGeometry(0.040, 8, 8), skinMat);
  lZqHand.position.set(-0.10, 1.27, -0.25); zq.add(lZqHand);

  // V15.2 Anatomical Zhang Qian head with scholar beard (facing -Z) & Han Jinxian official crown
  const zqHead = createRealisticHead({
    skinHex: '#e2bc96',
    hasBeard: true,
    beardStyle: 'scholar',
    hairStyle: 'none'
  });
  zqHead.scale.setScalar(1.16);
  zqHead.rotation.y = Math.PI;
  zqHead.position.set(0, 1.85, 0);
  zq.add(zqHead);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.22, 0.20), robeMat);
  crown.position.set(0, 2.06, 0); zq.add(crown);
  const crownPin = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.32, 6).rotateZ(Math.PI / 2), MAT.goldTrim);
  crownPin.position.set(0, 2.04, 0); zq.add(crownPin);
  zq.position.set(0, 0.96, 0.48);
  g.add(zq);

  // Imperial Han Diplomatic Staff with Three Yak-Tail Tassels (汉节)
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 3.1, 8), MAT.goldTrim);
  staff.position.set(0.46, 2.86, 0.22); g.add(staff);
  [3.38, 3.74, 4.1].forEach((ty) => {
    const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 5, 8).rotateX(Math.PI / 2), MAT.goldTrim);
    tRing.position.set(0.46, ty + 0.15, 0.22); g.add(tRing);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.28, 8), MAT.crimson);
    tassel.position.set(0.46, ty, 0.22); g.add(tassel);
  });
  // V17.2 Eight radiating gilded ribs on Zhang Qian imperial envoy chariot canopy (张骞朱盖八道金骨)
  for (let ri = 0; ri < 8; ri++) {
    const ang = (ri / 8) * Math.PI * 2;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.12, 4.44, 0.58 + sa * 0.12),
      new THREE.Vector3(ca * 0.94, 4.12, 0.58 + sa * 0.94),
      new THREE.Vector3(ca * 1.74, 3.74, 0.58 + sa * 1.74)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 5, 0.024, 5, false), MAT.goldTrim));
    const cTas = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.040, 0.28, 5), ri % 2 === 0 ? MAT.goldTrim : MAT.crimson);
    cTas.position.set(ca * 1.72, 3.58, 0.58 + sa * 1.72); g.add(cTas);
  }
  // V19.3 Gilded canopy rim hoop on Zhang Qian envoy chariot
  const canopyOuterRim = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.036, 6, 18).rotateX(Math.PI / 2), MAT.goldTrim);
  canopyOuterRim.position.set(0, 3.74, 0.58); g.add(canopyOuterRim);

  // High-Poly Harnessed Han Ferghana Warhorse pulling the chariot (大宛汗血宝马高模)
  const hg = new THREE.Group();
  const hChest = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), horseMat);
  hChest.scale.set(0.84, 0.92, 1.15); hChest.position.set(0, 1.46, -2.05); hChest.castShadow = true; hg.add(hChest);
  const hMid = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.95, 12).rotateX(Math.PI / 2), horseMat);
  hMid.position.set(0, 1.44, -1.62); hMid.castShadow = true; hg.add(hMid);
  const hRump = new THREE.Mesh(new THREE.SphereGeometry(0.44, 14, 12), horseMat);
  hRump.scale.set(0.85, 0.9, 1.05); hRump.position.set(0, 1.46, -1.18); hg.add(hRump);
  // Arched sculpted neck, mane & equine head
  const hNeckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.56, -2.26),
    new THREE.Vector3(0, 1.98, -2.56),
    new THREE.Vector3(0, 2.34, -2.68)
  ]);
  hg.add(new THREE.Mesh(new THREE.TubeGeometry(hNeckCurve, 10, 0.19, 10, false), horseMat));
  const hMane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.22), maneMat);
  hMane.position.set(0, 2.02, -2.42); hMane.rotation.x = 0.42; hg.add(hMane);
  const hSkull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), horseMat);
  hSkull.scale.set(0.88, 0.92, 1.45); hSkull.position.set(0, 2.36, -2.86); hg.add(hSkull);
  const hMuzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.34, 8).rotateX(Math.PI / 2 + 0.3), horseMat);
  hMuzzle.position.set(0, 2.22, -3.14); hg.add(hMuzzle);
  [-0.09, 0.09].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 6), horseMat);
    ear.position.set(ex, 2.58, -2.74); hg.add(ear);
  });
  // Gilded chest strap & flowing horse tail
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 6, 16), MAT.goldTrim);
  strap.position.set(0, 1.48, -2.18); hg.add(strap);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.52, -0.78),
    new THREE.Vector3(0, 1.24, -0.56),
    new THREE.Vector3(0, 0.78, -0.64)
  ]);
  hg.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 8, 0.065, 6, false), maneMat));
  // Articulated stepping legs & hooves
  [[-0.24, -1.14, 0.12], [0.24, -1.14, -0.1], [-0.24, -2.16, -0.18], [0.24, -2.16, 0.16]].forEach(([lx, lz, rx]) => {
    const uLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.068, 0.62, 8), horseMat);
    uLeg.position.set(lx, 0.94, lz); uLeg.rotation.x = rx; hg.add(uLeg);
    const lLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.56, 8), horseMat);
    lLeg.position.set(lx, 0.38, lz + rx * 0.25); hg.add(lLeg);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.078, 0.1, 8), maneMat);
    hoof.position.set(lx, 0.08, lz + rx * 0.25); hg.add(hoof);
  });
  g.add(hg);

  // Twin Curved Wooden Chariot Shafts & Reins (双辕与丝缰)
  [-0.54, 0.54].forEach((sx) => {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 2.6, 8).rotateX(Math.PI / 2), MAT.darkWood);
    shaft.position.set(sx, 1.15, -0.82); g.add(shaft);
    const sTip = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), MAT.goldTrim);
    sTip.position.set(sx, 1.15, -2.14); g.add(sTip);
    const rein = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.8, 4).rotateX(Math.PI / 2 - 0.18), MAT.goldTrim);
    rein.position.set(sx * 0.45, 2.28, -1.35); g.add(rein);
  });
  const plume = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 6), MAT.crimson);
  plume.position.set(0, 2.68, -2.84); g.add(plume);
  const bridleGold = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 6, 12), MAT.goldTrim);
  bridleGold.position.set(0, 2.30, -3.02); g.add(bridleGold);

  addGlowHalo(ctx, g, 0, 3.25, 0.55, 0xff9a38, 1.84, 0.27);
  return g;
}

// V12.0 High-Poly Silk Road Oasis Stone Well with Timber Windlass, Bucket & Han Milepost Stele (大漠甘泉辘轳井亭与汉关碑高模)
function createHanOasisWellStation(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  // Octagonal carved stone platform + sandstone well rim with top coping ring
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.35, 0.24, 8), MAT.stone);
  pad.position.y = 0.12; pad.receiveShadow = true; g.add(pad);
  const wellRim = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.58, 0.96, 12), MAT.stone);
  wellRim.position.set(0, 0.62, 0); wellRim.castShadow = true; g.add(wellRim);
  const coping = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.12, 8, 16).rotateX(Math.PI / 2), MAT.marble);
  coping.position.set(0, 1.08, 0); g.add(coping);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1.22, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1e5c72, roughness: 0.12, metalness: 0.45 }));
  water.position.set(0, 0.96, 0); g.add(water);

  // Twin crimson posts, lintel, timber windlass roller, crank & hanging wooden water bucket (木质辘轳与吊桶)
  [-1.28, 1.28].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 3.05, 8), MAT.crimson);
    post.position.set(px, 1.98, 0); post.castShadow = true; g.add(post);
  });
  const windlass = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.65, 10).rotateZ(Math.PI / 2), MAT.warmWood);
  windlass.position.set(0, 2.08, 0); g.add(windlass);
  const crank = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.08), MAT.bronze);
  crank.position.set(1.46, 2.22, 0); g.add(crank);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.72, 6), MAT.warmWood);
  rope.position.set(0, 1.72, 0); g.add(rope);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 10), MAT.darkWood);
  bucket.position.set(0, 1.28, 0); g.add(bucket);
  const bHoop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 6, 10).rotateX(Math.PI / 2), MAT.bronze);
  bHoop.position.set(0, 1.36, 0); g.add(bHoop);

  // V13.6 Gilded pillar bases, Queti diagonal brackets, stone camel water trough & Western ceramic amphorae
  [-1.28, 1.28].forEach((px) => {
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.24, 8), MAT.marble);
    pBase.position.set(px, 0.36, 0); g.add(pBase);
    const qBrace = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.14), MAT.goldTrim);
    qBrace.position.set(px * 0.82, 3.22, 0); qBrace.rotation.z = px > 0 ? 0.45 : -0.45; g.add(qBrace);
  });
  const trough = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.46, 0.62), MAT.stone);
  trough.position.set(-1.78, 0.36, 1.15); trough.castShadow = true; g.add(trough);
  const troughWater = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 0.46).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x26748c, roughness: 0.15, metalness: 0.4 }));
  troughWater.position.set(-1.78, 0.60, 1.15); g.add(troughWater);
  [[1.42, 1.05], [1.76, 0.78]].forEach(([jx, jz]) => {
    const jar = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), MAT.terracotta);
    jar.scale.set(0.88, 1.28, 0.88); jar.position.set(jx, 0.48, jz); g.add(jar);
    const jarNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.16, 8), MAT.goldTrim);
    jarNeck.position.set(jx, 0.76, jz); g.add(jarNeck);
  });
  const roof = createCurvedChineseRoof(ctx, 3.8, 2.8, 1.02, MAT.greyTile, MAT.goldTrim);
  roof.position.set(0, 3.45, 0); g.add(roof);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.42, 6), MAT.lantern);
  lan.position.set(0, 2.85, 0.72); g.add(lan);
  addGlowHalo(ctx, g, 0, 2.85, 0.72, 0xff9434, 1.84, 0.31);

  // Carved Han boundary milestone stele with stepped plinth & arched dragon crown
  const sBase = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.36, 0.68), MAT.stone);
  sBase.position.set(3.0, 0.18, -0.5); g.add(sBase);
  const stele = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.38, 0.32), MAT.stone);
  stele.position.set(3.0, 1.52, -0.5); stele.castShadow = true; g.add(stele);
  const sCrown = new THREE.Mesh(new THREE.SphereGeometry(0.56, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), MAT.goldTrim);
  sCrown.scale.set(1.0, 0.85, 0.38); sCrown.position.set(3.0, 2.68, -0.5); g.add(sCrown);
  // V18.8 Gilded octagonal platform coping, well-rim band, pillar capitals, lantern cap/tassel, roof pearl & stele trim
  const padGold = new THREE.Mesh(new THREE.TorusGeometry(2.16, 0.042, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  padGold.position.y = 0.25; padGold.rotation.y = Math.PI / 8; g.add(padGold);
  const wellGold = new THREE.Mesh(new THREE.TorusGeometry(1.50, 0.036, 6, 14).rotateX(Math.PI / 2), MAT.goldTrim);
  wellGold.position.y = 0.62; g.add(wellGold);
  [-1.28, 1.28].forEach((px) => {
    const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.030, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    capRing.position.set(px, 3.38, 0); g.add(capRing);
  });
  const wLanCap = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.16, 6), MAT.goldTrim);
  wLanCap.position.set(0, 3.14, 0.72); g.add(wLanCap);
  const wLanTas = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.048, 0.26, 5), MAT.crimson);
  wLanTas.position.set(0, 2.52, 0.72); g.add(wLanTas);
  const wellPearl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), MAT.goldTrim);
  wellPearl.position.set(0, 4.52, 0); g.add(wellPearl);
  const steleTrim = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.06, 0.74), MAT.goldTrim);
  steleTrim.position.set(3.0, 0.38, -0.5); g.add(steleTrim);
  const steleBand = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 0.36), MAT.goldTrim);
  steleBand.position.set(3.0, 2.66, -0.5); g.add(steleBand);
  return g;
}


// V24.9 Museum-Grade Western Han Four-Dragon Cloud-Support Gilded Bronze Armillary Sphere (西汉未央宫四龙承云鎏金青铜浑天仪高模)
function createHanHorizonDialTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g2 = c.getContext('2d');
  const cx = 256, cy = 256;

  // Deep patinated Han bronze dial plate
  g2.fillStyle = '#332c22';
  g2.fillRect(0, 0, 512, 512);

  // Concentric gilded astronomical degree rings
  [248, 232, 198, 178].forEach((r, idx) => {
    g2.strokeStyle = idx % 2 === 0 ? '#f0ca6e' : '#c89b42';
    g2.lineWidth = idx === 0 || idx === 3 ? 5 : 2.5;
    g2.beginPath();
    g2.arc(cx, cy, r, 0, Math.PI * 2);
    g2.stroke();
  });

  // 72 fine graduation ticks around horizon dial
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    const r0 = major ? 226 : 234;
    const r1 = 246;
    g2.strokeStyle = major ? '#fce094' : '#c99e48';
    g2.lineWidth = major ? 3 : 1.5;
    g2.beginPath();
    g2.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    g2.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    g2.stroke();
  }

  // 12 Earthly Branches (十二辰方位铭文) around the bronze horizon plate
  const branches = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  g2.fillStyle = '#fce196';
  g2.font = 'bold 24px "Noto Serif SC", "Songti SC", serif';
  g2.textAlign = 'center';
  g2.textBaseline = 'middle';
  branches.forEach((ch, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    g2.save();
    g2.translate(cx + Math.cos(a) * 212, cy + Math.sin(a) * 212);
    g2.rotate(a + Math.PI / 2);
    g2.fillText(ch, 0, 0);
    g2.restore();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createHanBronzeArmillarySphere(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const darkBronzeMat = new THREE.MeshStandardMaterial({ color: 0x3b3326, roughness: 0.34, metalness: 0.78 });
  const verdigrisBronzeMat = new THREE.MeshStandardMaterial({ color: 0x465242, roughness: 0.42, metalness: 0.68 });
  const hanLacquerMat = new THREE.MeshStandardMaterial({ color: 0x7a1c14, roughness: 0.38, metalness: 0.08 });
  const dialMat = new THREE.MeshStandardMaterial({
    map: createHanHorizonDialTexture(), roughness: 0.36, metalness: 0.65, side: THREE.DoubleSide
  });

  // 1. Stepped Han Sumeru Plinth with Recessed Crimson-Gold Reliefs & Crossed Water-Leveling Channels (汉制须弥座与十字水准槽)
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.32, 2.46), MAT.stone);
  base1.position.y = 0.16; base1.castShadow = true; base1.receiveShadow = true; g.add(base1);
  const b1Rim = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.045, 2.52), MAT.goldTrim);
  b1Rim.position.y = 0.33; g.add(b1Rim);

  const base2 = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.48, 2.04), MAT.marble);
  base2.position.y = 0.58; base2.castShadow = true; base2.receiveShadow = true; g.add(base2);

  // Recessed gilded Han crimson relief plaques on all 4 Sumeru sides
  for (let side = 0; side < 4; side++) {
    const a = (side / 4) * Math.PI * 2;
    const pg = new THREE.Group();
    pg.position.set(Math.sin(a) * 1.03, 0.58, Math.cos(a) * 1.03);
    pg.rotation.y = a;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.30, 0.025), MAT.goldTrim);
    pg.add(frame);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.22, 0.032), hanLacquerMat);
    pg.add(panel);
    [-0.45, 0, 0.45].forEach((ox) => {
      const boss = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 6, 12), MAT.goldTrim);
      boss.position.set(ox, 0, 0.02); pg.add(boss);
    });
    g.add(pg);
  }

  const bTrim = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.065, 2.14), MAT.goldTrim);
  bTrim.position.y = 0.84; g.add(bTrim);

  // Crossed bronze water-leveling trough (十字水准槽) + 4 gilded cloud-finial corner bosses
  const troughX = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.075, 0.24), darkBronzeMat);
  troughX.position.y = 0.90; g.add(troughX);
  const troughZ = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 1.96), darkBronzeMat);
  troughZ.position.y = 0.90; g.add(troughZ);

  [[-0.96, -0.96], [0.96, -0.96], [-0.96, 0.96], [0.96, 0.96]].forEach(([bx, bz]) => {
    const cPed = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.08, 8), darkBronzeMat);
    cPed.position.set(bx, 0.91, bz); g.add(cPed);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), MAT.goldTrim);
    boss.position.set(bx, 0.99, bz); g.add(boss);
  });

  // 2. LatheGeometry Fluted Bronze Lotus Central Column (中央覆莲云斗青铜立柱)
  const colPts = [
    new THREE.Vector2(0.00, 0.00),
    new THREE.Vector2(0.46, 0.00),
    new THREE.Vector2(0.42, 0.12),
    new THREE.Vector2(0.32, 0.24),
    new THREE.Vector2(0.22, 0.56),
    new THREE.Vector2(0.26, 0.72),
    new THREE.Vector2(0.19, 0.88),
    new THREE.Vector2(0.21, 1.18),
    new THREE.Vector2(0.36, 1.32),
    new THREE.Vector2(0.32, 1.38)
  ];
  const stand = new THREE.Mesh(new THREE.LatheGeometry(colPts, 20), verdigrisBronzeMat);
  stand.position.y = 0.88; stand.castShadow = true; g.add(stand);

  // Gilded collar rings along central bronze column
  [[1.02, 0.41], [1.60, 0.26], [2.22, 0.35]].forEach(([ry, rr]) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.022, 8, 20), MAT.goldTrim);
    ring.rotation.x = Math.PI / 2; ring.position.y = ry; g.add(ring);
  });

  // 3. Four Sculpted Ascending Bronze Dragons with Dorsal Fins, Horns & Cloud Mounts (四隅昂首升龙承云支架)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const ca = Math.cos(a), sa = Math.sin(a);

    // S-curved dragon torso rising from plinth corner to cradle horizon ring
    const dCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.84, 0.90, sa * 0.84),
      new THREE.Vector3(ca * 0.48, 1.32, sa * 0.48),
      new THREE.Vector3(ca * 0.62, 1.76, sa * 0.62),
      new THREE.Vector3(ca * 1.16, 2.08, sa * 1.16)
    ]);
    const dBody = new THREE.Mesh(new THREE.TubeGeometry(dCurve, 18, 0.088, 10, false), darkBronzeMat);
    dBody.castShadow = true; g.add(dBody);

    // Gilded dorsal crest fins along dragon spine (龙脊金鳍)
    for (let fi = 1; fi <= 6; fi++) {
      const pt = dCurve.getPoint(fi / 7);
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.11, 5), MAT.goldTrim);
      fin.position.set(pt.x + ca * 0.06, pt.y + 0.04, pt.z + sa * 0.06);
      fin.rotation.y = -a;
      fin.rotation.z = -0.65;
      g.add(fin);
    }

    // Sculpted ascending dragon head gripping cloud-scroll cushion under horizon ring
    const headGrp = new THREE.Group();
    headGrp.position.set(ca * 1.18, 2.08, sa * 1.18);
    headGrp.rotation.y = -a;

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), darkBronzeMat);
    skull.scale.set(1.25, 0.92, 0.88); headGrp.add(skull);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.075, 0.095), darkBronzeMat);
    snout.position.set(0.12, 0.01, 0); headGrp.add(snout);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.042, 0.08), darkBronzeMat);
    jaw.position.set(0.10, -0.055, 0); jaw.rotation.z = -0.25; headGrp.add(jaw);

    // Sweeping gilded dragon horns & amber-gold eyes
    [-1, 1].forEach((hs) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.16, 6), MAT.goldTrim);
      horn.position.set(-0.04, 0.11, hs * 0.055);
      horn.rotation.z = 0.65; horn.rotation.x = hs * 0.25; headGrp.add(horn);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), MAT.goldTrim);
      eye.position.set(0.07, 0.045, hs * 0.068); headGrp.add(eye);
    });
    // Gilded auspicious cloud bracket pad atop dragon head supporting the horizon ring
    const cloudPad = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 6, 12), MAT.goldTrim);
    cloudPad.rotation.x = Math.PI / 2;
    cloudPad.position.set(0.04, 0.11, 0); headGrp.add(cloudPad);
    g.add(headGrp);
  }

  // 4. Wide Flat Graduated Bronze Horizon Ring with 12-Branch Dial Plate (平置十二辰刻度地平单环)
  const horizonY = 2.22;
  const dialTop = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.42, 48).rotateX(-Math.PI / 2), dialMat);
  dialTop.position.y = horizonY + 0.042; g.add(dialTop);

  const horizonBody = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.08, 40, 1, true), darkBronzeMat);
  horizonBody.position.y = horizonY; g.add(horizonBody);
  const horizonInner = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.08, 40, 1, true), darkBronzeMat);
  horizonInner.position.y = horizonY; g.add(horizonInner);

  const hOuterRim = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.032, 8, 40).rotateX(Math.PI / 2), MAT.goldTrim);
  hOuterRim.position.y = horizonY + 0.03; g.add(hOuterRim);
  const hInnerRim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.024, 8, 36).rotateX(Math.PI / 2), MAT.goldTrim);
  hInnerRim.position.y = horizonY + 0.03; g.add(hInnerRim);

  // 12 gilded azimuth stud bosses around horizon perimeter
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), MAT.goldTrim);
    stud.position.set(Math.cos(a) * 1.44, horizonY + 0.03, Math.sin(a) * 1.44); g.add(stud);
  }

  // Fixed Outer Meridian Double-Ring (六合仪·子午双环) with North/South Polar Axis Bearings
  const centerY = 2.98;
  [-0.045, 0.045].forEach((mz) => {
    const mer = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.036, 10, 44), darkBronzeMat);
    mer.position.set(0, centerY, mz); mer.castShadow = true; g.add(mer);
    const merGold = new THREE.Mesh(new THREE.TorusGeometry(1.295, 0.012, 6, 44), MAT.goldTrim);
    merGold.position.set(0, centerY, mz); g.add(merGold);
  });
  // 16 gilded degree spacer pegs joining the twin meridian rings
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.11, 6).rotateX(Math.PI / 2), MAT.goldTrim);
    peg.position.set(Math.cos(a) * 1.26, centerY + Math.sin(a) * 1.26, 0); g.add(peg);
  }
  // North & South celestial polar trunnion bearings (南北天极轴铜承)
  const poleTilt = 0.60; // ~34.3 deg Chang'an latitude
  [-1, 1].forEach((ps) => {
    const bx = Math.cos(poleTilt) * 1.26 * ps;
    const by = centerY + Math.sin(poleTilt) * 1.26 * ps;
    const bearing = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.16, 10), MAT.goldTrim);
    bearing.position.set(bx, by, 0);
    bearing.rotation.z = poleTilt - Math.PI / 2;
    g.add(bearing);
  });

  // 5. Rotating Inner Three-Celestial & Sighting Assembly (三辰仪与四游仪·赤道/黄道/玉衡窥管)
  const rings = new THREE.Group();
  rings.position.y = centerY;

  // Helper to build a graduated bronze-and-gold astronomical ring with 12 solar-term studs
  function addGraduatedRing(radius, tube, rx, ry, rz, isGoldPrimary = false) {
    const rg = new THREE.Group();
    rg.rotation.set(rx, ry, rz);
    const main = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 10, 40), isGoldPrimary ? MAT.goldTrim : darkBronzeMat);
    main.castShadow = true; rg.add(main);
    const rimOut = new THREE.Mesh(new THREE.TorusGeometry(radius + tube * 0.72, tube * 0.28, 6, 40), MAT.goldTrim);
    rg.add(rimOut);
    for (let si = 0; si < 12; si++) {
      const a = (si / 12) * Math.PI * 2;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.042, tube * 2.2), MAT.goldTrim);
      tick.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      tick.rotation.z = a; rg.add(tick);
    }
    rings.add(rg);
  }

  // Equatorial Ring (赤道环), Ecliptic Ring (黄道环, tilted 23.5°), Inner Sighting Ring (四游环)
  addGraduatedRing(1.10, 0.044, Math.PI / 2, 0, 0, false);
  addGraduatedRing(1.01, 0.040, Math.PI / 2 + 0.41, 0.35, 0, true);
  addGraduatedRing(0.86, 0.036, 0.28, -0.52, 0.32, false);

  // Precision Bronze Polar Axis & Tapered Yuheng Sighting Tube (天极轴与玉衡窥管)
  const polarAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.48, 10), MAT.goldTrim);
  polarAxis.rotation.z = poleTilt - Math.PI / 2;
  rings.add(polarAxis);

  const tubeGrp = new THREE.Group();
  tubeGrp.rotation.z = 0.52;
  tubeGrp.rotation.y = 0.35;
  const sightBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.054, 1.92, 12), darkBronzeMat);
  tubeGrp.add(sightBarrel);
  [-0.96, -0.52, 0.52, 0.96].forEach((ty, ti) => {
    const col = new THREE.Mesh(new THREE.TorusGeometry(ti === 0 || ti === 3 ? 0.068 : 0.056, 0.016, 6, 14), MAT.goldTrim);
    col.rotation.x = Math.PI / 2; col.position.y = ty; tubeGrp.add(col);
  });
  rings.add(tubeGrp);

  // Central Glowing Celestial Earth Core nested in Gilded Cage (浑天星核与鎏金经纬笼)
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), MAT.lantern);
  rings.add(core);
  [0, Math.PI / 2].forEach((cr) => {
    const cage = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.014, 6, 20), MAT.goldTrim);
    cage.rotation.y = cr; rings.add(cage);
  });

  g.add(rings);
  g.rings = rings;
  addGlowHalo(ctx, g, 0, centerY, 0, 0xffb44c, 1.65, 0.24);
  return g;
}

// V9.9 High-Poly Western Han Ferghana Warhorse & Armored Cavalry Escort (大汉骠骑玄甲铁骑高模)
function createHanCavalryEscort(ctx, side = 1) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const horseMat = new THREE.MeshStandardMaterial({ color: side > 0 ? 0x62341c : 0x7c4a2a, roughness: 0.66 });
  const maneMat = new THREE.MeshStandardMaterial({ color: 0x1c1410, roughness: 0.88 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x181412, roughness: 0.58 });
  const armorMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.38, metalness: 0.56 });
  const laceMat = new THREE.MeshStandardMaterial({ color: 0x9e221a, roughness: 0.72 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x4a2a16, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2bc96, roughness: 0.74 });

  // 1. Muscular Ferghana Warhorse (大宛汗血战马)
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), horseMat);
  chest.scale.set(0.84, 0.96, 1.08); chest.position.set(0, 1.44, 0.44); chest.castShadow = true; g.add(chest);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.43, 0.96, 12), horseMat);
  barrel.rotation.x = Math.PI / 2; barrel.scale.set(0.88, 1, 0.96); barrel.position.set(0, 1.40, 0.0); barrel.castShadow = true; g.add(barrel);
  const croup = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), horseMat);
  croup.scale.set(0.86, 0.94, 1.05); croup.position.set(0, 1.43, -0.48); croup.castShadow = true; g.add(croup);

  // Arched neck, mane, sculpted head, muzzle, ears & bridle
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.30, 0.94, 10), horseMat);
  neck.position.set(0, 1.94, 0.78); neck.rotation.x = 0.46; neck.castShadow = true; g.add(neck);
  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.86, 0.16), maneMat);
  mane.position.set(0, 2.02, 0.62); mane.rotation.x = 0.46; g.add(mane);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), horseMat);
  skull.scale.set(0.86, 0.94, 1.22); skull.position.set(0, 2.34, 1.04); g.add(skull);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.145, 0.44, 8), horseMat);
  muzzle.rotation.x = Math.PI / 2 + 0.38; muzzle.position.set(0, 2.22, 1.28); g.add(muzzle);
  [-0.085, 0.085].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.16, 6), horseMat);
    ear.position.set(ex, 2.54, 0.98); ear.rotation.x = 0.2; ear.rotation.z = -Math.sign(ex) * 0.14; g.add(ear);
  });
  // Gilded bridle & chest harness (鎏金马笼头与攀胸)
  const bridle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 6, 12), MAT.goldTrim);
  bridle.position.set(0, 2.20, 1.32); bridle.rotation.x = 0.38; g.add(bridle);
  const harness = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 6, 16, Math.PI), MAT.goldTrim);
  harness.position.set(0, 1.46, 0.66); harness.rotation.x = Math.PI / 2 + 0.25; g.add(harness);
  const chestTassel = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 6), laceMat);
  chestTassel.position.set(0, 1.24, 0.92); g.add(chestTassel);

  // Flowing multi-segment horsehair tail
  const tail1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.10, 0.56, 8), maneMat);
  tail1.position.set(0, 1.30, -0.96); tail1.rotation.x = 0.36; g.add(tail1);
  const tail2 = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.52, 8), maneMat);
  tail2.rotation.x = Math.PI - 0.12; tail2.position.set(0, 0.86, -1.08); g.add(tail2);

  // 4 Articulated legs with upper thigh, knee/hock, cannon bone & hooves
  [[-0.23, 0.56, 1], [0.23, 0.56, 1], [-0.24, -0.58, -1], [0.24, -0.58, -1]].forEach(([lx, lz, isFront]) => {
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.078, 0.54, 8), horseMat);
    upper.position.set(lx, 0.92, lz); upper.castShadow = true; g.add(upper);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 6), horseMat);
    knee.position.set(lx, 0.64, lz + (isFront > 0 ? 0.02 : -0.04)); g.add(knee);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.54, 8), horseMat);
    lower.position.set(lx, 0.35, lz); lower.castShadow = true; g.add(lower);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.072, 0.10, 8), hoofMat);
    hoof.position.set(lx, 0.05, lz + 0.02); g.add(hoof);
  });

  // Crimson embroidered Han saddle blanket, high-cantle saddle & gilded stirrups (障泥、高桥马鞍与马镫)
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.42, 0.92), MAT.crimson);
  blanket.position.set(0, 1.66, 0.0); g.add(blanket);
  const blanketTrim = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.05, 0.94), MAT.goldTrim);
  blanketTrim.position.set(0, 1.46, 0.0); g.add(blanketTrim);
  const saddleSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.62), leatherMat);
  saddleSeat.position.set(0, 1.88, 0.0); g.add(saddleSeat);
  const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.10, 10, 1, false, 0, Math.PI), MAT.goldTrim);
  pommel.rotation.z = Math.PI / 2; pommel.rotation.y = Math.PI / 2; pommel.position.set(0, 1.98, 0.28); g.add(pommel);
  const cantle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.10, 10, 1, false, 0, Math.PI), MAT.goldTrim);
  cantle.rotation.z = Math.PI / 2; cantle.rotation.y = Math.PI / 2; cantle.position.set(0, 2.02, -0.28); g.add(cantle);
  [-0.44, 0.44].forEach((sx) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.56, 0.05), leatherMat);
    strap.position.set(sx, 1.56, 0.04); g.add(strap);
    const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 6, 10), MAT.goldTrim);
    stirrup.rotation.y = Math.PI / 2; stirrup.position.set(sx, 1.24, 0.04); g.add(stirrup);
  });

  // 2. Armored Han Cavalryman (大汉玄甲骠骑武士)
  // Seated thighs, armored greaves & riding boots in stirrups
  [-1, 1].forEach((s) => {
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.44, 8), armorMat);
    thigh.position.set(s * 0.34, 1.82, 0.08); thigh.rotation.z = s * 0.42; thigh.rotation.x = -0.35; g.add(thigh);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.062, 0.46, 8), leatherMat);
    shin.position.set(s * 0.44, 1.48, 0.08); g.add(shin);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.20), hoofMat);
    boot.position.set(s * 0.44, 1.24, 0.12); g.add(boot);
  });

  // Lamellar cuirass with crimson silk lacing bands & belt buckle (玄铁扎甲与绛红甲带)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.62, 12), armorMat);
  torso.scale.set(1.08, 1, 0.8); torso.position.set(0, 2.26, 0.0); torso.castShadow = true; g.add(torso);
  [2.06, 2.22, 2.38].forEach((ly) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.018, 6, 14), laceMat);
    band.rotation.x = Math.PI / 2; band.scale.set(1.06, 0.8, 1); band.position.set(0, ly, 0); g.add(band);
  });
  const waistBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.23, 0.09, 12), leatherMat);
  waistBelt.scale.set(1.08, 1, 0.82); waistBelt.position.set(0, 1.98, 0); g.add(waistBelt);
  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.09, 0.04), MAT.goldTrim);
  beltBuckle.position.set(0, 1.98, 0.19); g.add(beltBuckle);

  // V15.2 Fitted lamellar pauldrons (札甲披膊) & flowing crimson battle cloak (绛红战袍披风)
  [-1, 1].forEach((s) => {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), armorMat);
    pauldron.scale.set(0.95, 0.78, 0.92);
    pauldron.position.set(s * 0.26, 2.47, 0); pauldron.rotation.z = -s * 0.35; g.add(pauldron);
    const pRim = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.013, 6, 12), MAT.goldTrim);
    pRim.rotation.x = Math.PI / 2; pRim.position.set(s * 0.27, 2.42, 0); g.add(pRim);
  });
  const cloakTop = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.09), MAT.crimson);
  cloakTop.position.set(0, 2.26, -0.23); cloakTop.rotation.x = 0.18; g.add(cloakTop);
  const cloakTail = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.07), MAT.crimson);
  cloakTail.position.set(0, 1.82, -0.34); cloakTail.rotation.x = 0.42; g.add(cloakTail);

  // V15.2 Continuous curved armored arms & sculpted hands gripping lance and reins
  [-1, 1].forEach((s) => {
    const isLance = (s === side);
    const pts = isLance
      ? [
          new THREE.Vector3(s * 0.26, 2.44, 0.01),
          new THREE.Vector3(s * 0.34, 2.24, 0.08),
          new THREE.Vector3(s * 0.36, 2.18, 0.21),
          new THREE.Vector3(s * 0.37, 2.26, 0.29)
        ]
      : [
          new THREE.Vector3(s * 0.26, 2.44, 0.01),
          new THREE.Vector3(s * 0.30, 2.22, 0.10),
          new THREE.Vector3(s * 0.22, 2.12, 0.26),
          new THREE.Vector3(s * 0.14, 2.10, 0.38)
        ];
    const armCurve = new THREE.CatmullRomCurve3(pts);
    const sleeve = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 12, 0.056, 10, false), armorMat);
    sleeve.castShadow = true; g.add(sleeve);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.012, 6, 10), MAT.goldTrim);
    cuff.position.copy(pts[3]); cuff.rotation.x = Math.PI / 2; g.add(cuff);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.040, 8, 8), skinMat);
    hand.scale.set(0.92, 0.88, 1.15); hand.position.copy(pts[3]).add(new THREE.Vector3(0, 0, 0.03)); g.add(hand);
  });

  // V15.2 Anatomical cavalryman sculpted head with warrior mustache & Han iron helmet (铁兜鍪)
  const rHead = createRealisticHead({
    skinHex: '#e2bc96',
    hasBeard: true,
    beardStyle: 'warrior',
    hairStyle: 'none'
  });
  rHead.scale.setScalar(1.10);
  rHead.position.set(0, 2.75, 0.02);
  g.add(rHead);
  const helmDome = new THREE.Mesh(new THREE.SphereGeometry(0.152, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.60), armorMat);
  helmDome.position.set(0, 2.79, 0.02); g.add(helmDome);
  const helmRim = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.018, 6, 14), MAT.goldTrim);
  helmRim.rotation.x = Math.PI / 2; helmRim.position.set(0, 2.80, 0.02); g.add(helmRim);
  const neckGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.19, 0.17, 10, 1, true, Math.PI * 0.65, Math.PI * 1.7), armorMat);
  neckGuard.position.set(0, 2.69, 0.0); g.add(neckGuard);
  const helmFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.12, 6), MAT.goldTrim);
  helmFinial.position.set(0, 3.01, 0.02); g.add(helmFinial);
  const plume = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 8), MAT.crimson);
  plume.position.set(0, 3.16, 0.0); plume.rotation.x = -0.25; g.add(plume);

  // Tall lacquered Han halberd-lance with gilded spearhead, side hook & twin-tailed crimson pennant
  const lance = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.030, 4.2, 8), MAT.darkWood);
  lance.position.set(side * 0.38, 2.76, 0.30); lance.rotation.x = 0.12; g.add(lance);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.44, 4), MAT.goldTrim);
  tip.position.set(side * 0.38, 4.86, 0.55); g.add(tip);
  const hookBlade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.24), MAT.goldTrim);
  hookBlade.position.set(side * 0.38, 4.54, 0.62); hookBlade.rotation.x = 0.32; g.add(hookBlade);
  const pennant = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.38), MAT.crimson);
  pennant.position.set(side * 0.38, 4.30, 0.10); pennant.rotation.y = Math.PI / 2; g.add(pennant);
  return g;
}

// V11.3 High-Poly Hexi Corridor Silk Road Trading Pavilion with Jade, Bronze & Silk Display (河西丝路互市锦棚货肆高模)
function createSilkRoadMarketStall(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const jadeMat = new THREE.MeshStandardMaterial({ color: 0x5fb896, roughness: 0.25, metalness: 0.15 });

  // Four lacquered timber corner posts with golden bases & tasseled crimson awning roof
  [[-2.2, -1.6], [2.2, -1.6], [-2.2, 1.6], [2.2, 1.6]].forEach(([px, pz]) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.32), MAT.stone);
    base.position.set(px, 0.11, pz); g.add(base);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.95, 8), MAT.crimson);
    post.position.set(px, 1.52, pz); post.castShadow = true; g.add(post);
    // V18.3 Gilded bronze base & capital collar rings on market stall corner posts (互市商铺朱柱上下鎏金铜箍)
    [0.26, 2.78].forEach((cy) => {
      const pRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.025, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
      pRing.position.set(px, cy, pz); g.add(pRing);
    });
  });
  // V13.1 Sweeping Concave Silk-Road Brocade Pavilion Canopy with Gilded Corner Ridges, Valance Tassels & Draped Curtains
  const roofPts = [
    new THREE.Vector2(3.55, 0.0), new THREE.Vector2(2.65, 0.22),
    new THREE.Vector2(1.42, 0.68), new THREE.Vector2(0.02, 1.38)
  ];
  const roofGeo = new THREE.LatheGeometry(roofPts, 4);
  roofGeo.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofGeo, MAT.crimson);
  roof.scale.set(1.06, 1.0, 0.82);
  roof.position.y = 2.94; roof.castShadow = true; g.add(roof);
  const finialOrb = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 8), MAT.goldTrim);
  finialOrb.position.y = 4.32; g.add(finialOrb);
  const roofFinial = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.46, 8), MAT.goldTrim);
  roofFinial.position.y = 4.66; g.add(roofFinial);
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(5.15, 0.22, 3.95), MAT.goldTrim);
  roofTrim.position.y = 2.92; g.add(roofTrim);
  // V16.8 Four sweeping gilded canopy hip ridges & corner upturned lotus finials
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const hipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 4.30, 0),
      new THREE.Vector3(sx * 1.45, 3.42, sz * 1.08),
      new THREE.Vector3(sx * 2.66, 2.98, sz * 2.04)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(hipCurve, 8, 0.048, 6, false), MAT.goldTrim));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), MAT.goldTrim);
    tip.position.set(sx * 2.66, 3.04, sz * 2.04); g.add(tip);
  });
  [[-2.2, -1.6], [2.2, -1.6], [-2.2, 1.6], [2.2, 1.6]].forEach(([cx, cz]) => {
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, 0.48, 6), MAT.goldTrim);
    tassel.position.set(cx * 1.12, 2.66, cz * 1.12); g.add(tassel);
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.85, 8), MAT.crimson);
    drape.position.set(cx * 0.94, 1.82, cz * 0.94); g.add(drape);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    tie.position.set(cx * 0.94, 1.62, cz * 0.94); g.add(tie);
  });

  // Wooden merchant counter displaying stacked silk bolts, jade bi-discs & bronze vessels
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.94, 1.22), MAT.warmWood);
  counter.position.set(0, 0.47, 0.72); counter.castShadow = true; g.add(counter);
  // V18.3 Gilded counter top edge trim & jade bi-disc stand (商铺柜台鎏金包边与玉璧木座)
  const counterTrim = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.055, 1.28), MAT.goldTrim);
  counterTrim.position.set(0, 0.95, 0.72); g.add(counterTrim);
  const biStand = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.16), MAT.crimson);
  biStand.position.set(1.38, 1.02, 0.95); g.add(biStand);
  const silkColors = [0xb63222, 0x266c64, 0xd49a2a, 0x3b4e7c, 0x8a3b68];
  silkColors.forEach((hex, idx) => {
    const boltMat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.48 });
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.76, 10).rotateZ(Math.PI / 2), boltMat);
    bolt.position.set(-1.35 + idx * 0.68, 1.10, 0.62); g.add(bolt);
    if (idx < 3) {
      const bolt2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.72, 10).rotateZ(Math.PI / 2), boltMat);
      bolt2.position.set(-1.02 + idx * 0.68, 1.36, 0.62); g.add(bolt2);
    }
  });
  // Carved Khotan jade bi-disc on wooden display stand (和田玉璧展架)
  const jadeBi = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.085, 8, 16), jadeMat);
  jadeBi.position.set(1.38, 1.24, 0.95); g.add(jadeBi);
  // Sculpted LatheGeometry slender-neck Silk Road ewers beside counter
  const ewerPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.18, 0.05),
    new THREE.Vector2(0.32, 0.42), new THREE.Vector2(0.12, 0.82),
    new THREE.Vector2(0.17, 1.02), new THREE.Vector2(0.10, 1.04)
  ];
  const ewerGeo = new THREE.LatheGeometry(ewerPts, 14);
  [[-1.95, 1.45], [1.95, 1.45], [1.62, 1.92]].forEach(([jx, jz]) => {
    const ewer = new THREE.Mesh(ewerGeo, MAT.goldTrim);
    ewer.position.set(jx, 0.02, jz); ewer.castShadow = true; g.add(ewer);
  });
  // V16.8 Warm hanging gilded-cap Silk Road palace lantern with crimson tassel
  const lan = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), MAT.lantern);
  lan.scale.set(1, 1.28, 1); lan.position.set(0, 2.38, 1.15); g.add(lan);
  const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.15, 6), MAT.goldTrim);
  lCap.position.set(0, 2.72, 1.15); g.add(lCap);
  const lTas = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), MAT.crimson);
  lTas.position.set(0, 1.98, 1.15); g.add(lTas);
  addGlowHalo(ctx, g, 0, 2.38, 1.15, 0xff9a38, 1.94, 0.31);
  return g;
}


// V23.9 Museum-Grade Eastern Han Bronze Galloping Horse Treading on a Flying Swallow (东汉雷台汉墓·铜奔马“马踏飞燕”精雕高模)
function createHanGallopingHorseMonument(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const patinaBronze = new THREE.MeshStandardMaterial({ color: 0x346256, roughness: 0.34, metalness: 0.78 });
  const darkPatina = new THREE.MeshStandardMaterial({ color: 0x22423a, roughness: 0.42, metalness: 0.72 });
  const carvedHanStone = new THREE.MeshStandardMaterial({ color: 0x564f46, roughness: 0.68, metalness: 0.06 });
  const hanAltarRed = new THREE.MeshStandardMaterial({ color: 0x5c241b, roughness: 0.62 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.14, metalness: 0.35 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0x3b1814, roughness: 0.65 });
  const toothMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.30 });

  // 1. Two-Tier Carved Han Bluestone & Bronze-Inlaid Ceremonial Altar Plinth (汉代错金石雕纪念坛)
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.52, 2.55), carvedHanStone);
  b1.position.y = 0.26; b1.castShadow = true; b1.receiveShadow = true; g.add(b1);
  const b1Trim = new THREE.Mesh(new THREE.BoxGeometry(3.88, 0.075, 2.63), MAT.goldTrim);
  b1Trim.position.y = 0.54; g.add(b1Trim);

  const b2 = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.86, 1.92), hanAltarRed);
  b2.position.y = 0.99; b2.castShadow = true; b2.receiveShadow = true; g.add(b2);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.12, 2.12), carvedHanStone);
  rim.position.y = 1.46; rim.castShadow = true; rim.receiveShadow = true; g.add(rim);
  const rimGold = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.036, 2.18), MAT.goldTrim);
  rimGold.position.y = 1.53; g.add(rimGold);

  [[-1.44, -0.92], [1.44, -0.92], [-1.44, 0.92], [1.44, 0.92]].forEach(([cx, cz]) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.86, 0.14), MAT.goldTrim);
    pil.position.set(cx, 0.99, cz); g.add(pil);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), MAT.goldTrim);
    orb.position.set(cx, 1.60, cz); g.add(orb);
  });

  // Gilded inscribed Han-seal bronze relief plaques on front & back altar faces
  [-0.98, 0.98].forEach((pz) => {
    const pFrame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.48, 0.05), MAT.goldTrim);
    pFrame.position.set(0, 0.99, pz); g.add(pFrame);
    const pInner = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.36, 0.065), darkPatina);
    pInner.position.set(0, 0.99, pz); g.add(pInner);
  });

  // 2. Sculpted Flying Swallow Turning Head in Surprise (展翅回首惊顾飞燕 + 祥云托座)
  const cloudBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 0.10, 16), darkPatina);
  cloudBase.position.set(-0.08, 1.59, 0.08); g.add(cloudBase);

  const swGrp = new THREE.Group();
  swGrp.position.set(-0.10, 1.72, 0.08);

  // Streamlined LatheGeometry swallow torso
  const swPts = [
    new THREE.Vector2(0.01, -0.46), new THREE.Vector2(0.10, -0.32),
    new THREE.Vector2(0.16, -0.04), new THREE.Vector2(0.15, 0.22),
    new THREE.Vector2(0.09, 0.38), new THREE.Vector2(0.01, 0.44)
  ];
  const swGeo = new THREE.LatheGeometry(swPts, 14);
  swGeo.rotateZ(-Math.PI / 2);
  const swBody = new THREE.Mesh(swGeo, MAT.goldTrim);
  swBody.scale.set(1.15, 0.72, 0.92);
  swBody.castShadow = true;
  swGrp.add(swBody);

  // Swallow head turned back in surprise looking up at the steed's hoof (回首惊顾)
  const swHead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), MAT.goldTrim);
  swHead.position.set(0.42, 0.10, 0.08);
  swGrp.add(swHead);
  const swBeak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.14, 6).rotateZ(Math.PI * 0.42), patinaBronze);
  swBeak.position.set(0.34, 0.14, 0.17);
  swBeak.rotation.y = 0.85;
  swGrp.add(swBeak);
  [-1, 1].forEach((s) => {
    const swEye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
    swEye.position.set(0.44, 0.13, 0.08 + s * 0.085);
    swGrp.add(swEye);
  });

  // Layered 4-feather sweeping crescent swallow wings & forked scissor-tail
  [-1, 1].forEach((ws) => {
    const leadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.16, 0.04, ws * 0.10),
      new THREE.Vector3(0.02, 0.08, ws * 0.56),
      new THREE.Vector3(-0.34, 0.02, ws * 1.04)
    ]);
    swGrp.add(new THREE.Mesh(new THREE.TubeGeometry(leadCurve, 10, 0.028, 6, false), MAT.goldTrim));
    for (let fi = 0; fi < 4; fi++) {
      const f = fi / 3;
      const feather = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), MAT.goldTrim);
      feather.scale.set(2.4 - f * 0.4, 0.18, 1.35 + f * 1.2);
      feather.position.set(-0.08 - f * 0.09, 0.03, ws * (0.28 + f * 0.18));
      feather.rotation.y = ws * (0.34 + f * 0.12);
      swGrp.add(feather);
    }
    // Deeply forked scissor tail feathers (剪刀尾羽)
    const tailFeather = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), MAT.goldTrim);
    tailFeather.scale.set(4.8, 0.18, 0.65);
    tailFeather.position.set(-0.62, 0.01, ws * 0.18);
    tailFeather.rotation.y = -ws * 0.34;
    swGrp.add(tailFeather);
  });
  g.add(swGrp);

  // 3. Anatomical Sculpted Han Bronze Heavenly Steed (东汉铜奔马高模)
  const horse = new THREE.Group();

  // Continuous anatomical LatheGeometry equine torso (deep chest, athletic waist, muscular croup)
  const torsoPts = [
    new THREE.Vector2(0.01, -1.12),
    new THREE.Vector2(0.24, -1.04),
    new THREE.Vector2(0.42, -0.76),
    new THREE.Vector2(0.39, -0.40),
    new THREE.Vector2(0.34, -0.02),
    new THREE.Vector2(0.40, 0.38),
    new THREE.Vector2(0.45, 0.72),
    new THREE.Vector2(0.34, 0.96),
    new THREE.Vector2(0.01, 1.08)
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 20);
  torsoGeo.rotateZ(-Math.PI / 2);
  const torso = new THREE.Mesh(torsoGeo, patinaBronze);
  torso.scale.set(1.0, 0.96, 0.78);
  torso.position.set(0, 2.86, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  horse.add(torso);

  // Sculpted equine withers (马肩隆), chest brisket & gilded Han breast-collar
  const withers = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), patinaBronze);
  withers.scale.set(1.15, 0.95, 0.72);
  withers.position.set(0.62, 3.12, 0);
  horse.add(withers);

  const chestCollar = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.024, 8, 20), MAT.goldTrim);
  chestCollar.scale.set(0.78, 1.0, 1.0);
  chestCollar.position.set(0.76, 2.90, 0);
  chestCollar.rotation.y = Math.PI / 2;
  chestCollar.rotation.x = 0.32;
  horse.add(chestCollar);

  // Tapered sculpted S-arched neck (variable-radius TubeGeometry)
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.74, 3.00, 0),
    new THREE.Vector3(1.00, 3.38, 0),
    new THREE.Vector3(1.14, 3.74, 0),
    new THREE.Vector3(1.16, 3.96, 0)
  ]);
  const neckGeo = new THREE.TubeGeometry(neckCurve, 16, 0.22, 12, false);
  const nPos = neckGeo.attributes.position;
  for (let i = 0; i < nPos.count; i++) {
    const ny = nPos.getY(i);
    const tNorm = THREE.MathUtils.clamp((ny - 3.00) / 0.96, 0, 1);
    const ctr = neckCurve.getPoint(tNorm);
    const taper = 1.24 - tNorm * 0.50;
    nPos.setX(i, ctr.x + (nPos.getX(i) - ctr.x) * taper);
    nPos.setZ(i, ctr.z + (nPos.getZ(i) - ctr.z) * taper * 0.72);
  }
  neckGeo.computeVertexNormals();
  const neckMesh = new THREE.Mesh(neckGeo, patinaBronze);
  neckMesh.castShadow = true;
  horse.add(neckMesh);

  // Flowing 9-tuft serrated bronze crest mane (replaces rectangular BoxGeometry mane!)
  for (let mi = 0; mi < 9; mi++) {
    const f = mi / 8;
    const pt = neckCurve.getPoint(0.12 + f * 0.84);
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.26 - f * 0.05, 6), darkPatina);
    tuft.scale.set(1.0, 1.0, 0.42);
    tuft.position.set(pt.x - 0.16, pt.y + 0.04, 0);
    tuft.rotation.z = 0.85 - f * 0.25;
    horse.add(tuft);
  }

  // Fierce Neighing Han Equine Head (昂首嘶鸣马首 + 张口齿舌 + 双目鼻孔 + 鎏金络头)
  const headGrp = new THREE.Group();
  headGrp.position.set(1.22, 3.98, 0);
  headGrp.rotation.z = -0.32;

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), patinaBronze);
  cranium.scale.set(1.25, 0.92, 0.82);
  cranium.castShadow = true;
  headGrp.add(cranium);

  // Muscular equine jowl/cheekbones
  [-1, 1].forEach((s) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), patinaBronze);
    cheek.scale.set(1.1, 0.95, 0.65);
    cheek.position.set(0.02, -0.09, s * 0.09);
    headGrp.add(cheek);
  });

  // Tapered upper muzzle & flared nostrils
  const upperMuzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.132, 0.38, 12).rotateZ(-Math.PI / 2), patinaBronze);
  upperMuzzle.scale.set(1.0, 0.82, 0.86);
  upperMuzzle.position.set(0.28, 0.01, 0);
  headGrp.add(upperMuzzle);

  [-1, 1].forEach((s) => {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), darkPatina);
    nostril.position.set(0.45, 0.035, s * 0.058);
    headGrp.add(nostril);
  });

  // Open neighing lower jaw, mouth cavity & ivory-gold teeth (张口嘶鸣)
  const mouthCav = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), mouthMat);
  mouthCav.scale.set(1.4, 0.65, 0.72);
  mouthCav.position.set(0.32, -0.075, 0);
  headGrp.add(mouthCav);

  const lowerJaw = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.082, 0.34, 10).rotateZ(-Math.PI / 2 - 0.24), patinaBronze);
  lowerJaw.scale.set(1.0, 0.72, 0.82);
  lowerJaw.position.set(0.26, -0.14, 0);
  headGrp.add(lowerJaw);

  const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.032, 0.08), toothMat);
  teeth.position.set(0.41, -0.055, 0);
  headGrp.add(teeth);

  // Expressive gold-rimmed dark equine eyes & alert pointed ears
  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), eyeMat);
    eye.position.set(0.11, 0.065, s * 0.135);
    headGrp.add(eye);
    const eyeRim = new THREE.Mesh(new THREE.TorusGeometry(0.039, 0.008, 6, 12), MAT.goldTrim);
    eyeRim.position.set(0.11, 0.065, s * 0.134);
    eyeRim.rotation.x = s * 0.12;
    headGrp.add(eyeRim);

    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.20, 8), patinaBronze);
    ear.scale.set(0.72, 1.0, 1.0);
    ear.position.set(-0.08, 0.22, s * 0.095);
    ear.rotation.set(s * 0.16, 0, 0.22);
    headGrp.add(ear);
  });

  // Gilded Han bridle noseband & cheek straps
  const noseBand = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.015, 6, 14).rotateY(Math.PI / 2), MAT.goldTrim);
  noseBand.position.set(0.32, -0.01, 0);
  headGrp.add(noseBand);
  const crownBand = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.014, 6, 16).rotateY(Math.PI / 2), MAT.goldTrim);
  crownBand.position.set(0.05, 0.01, 0);
  headGrp.add(crownBand);

  horse.add(headGrp);

  // Flowing Knotted Han War-Horse Tail with Fanned Horsehair Tip (束结飞扬长尾)
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.04, 2.96, 0),
    new THREE.Vector3(-1.42, 3.12, 0),
    new THREE.Vector3(-1.82, 2.98, 0),
    new THREE.Vector3(-2.14, 2.74, 0)
  ]);
  horse.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.064, 8, false), patinaBronze));
  const tailKnot = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.022, 8, 12).rotateY(Math.PI / 2), MAT.goldTrim);
  tailKnot.position.set(-1.38, 3.10, 0);
  horse.add(tailKnot);
  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.34, 8).rotateZ(2.25), darkPatina);
  tailTip.position.set(-2.22, 2.66, 0);
  horse.add(tailTip);

  // 4. Muscular Articulated Galloping Legs (三足腾空、右后蹄精准轻踏飞燕背部)
  const addArticulatedLeg = (x1, y1, z, a1, len1, a2, len2, isHind) => {
    const lg = new THREE.Group();
    lg.position.set(x1, y1, z);

    // Muscular upper thigh / shoulder bulge
    const thigh = new THREE.Mesh(new THREE.SphereGeometry(isHind ? 0.21 : 0.16, 10, 8), patinaBronze);
    thigh.scale.set(1.12, 1.32, 0.78);
    thigh.position.set(0, -0.06, 0);
    lg.add(thigh);

    const uWrap = new THREE.Group();
    uWrap.rotation.z = a1;
    const u = new THREE.Mesh(new THREE.CylinderGeometry(isHind ? 0.105 : 0.092, 0.068, len1, 10), patinaBronze);
    u.position.y = -len1 * 0.5;
    u.castShadow = true;
    uWrap.add(u);

    // Sculpted knee / hock joint
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), patinaBronze);
    knee.position.y = -len1;
    uWrap.add(knee);

    const lWrap = new THREE.Group();
    lWrap.position.y = -len1;
    lWrap.rotation.z = a2;
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.048, len2, 10), patinaBronze);
    l.position.y = -len2 * 0.5;
    l.castShadow = true;
    lWrap.add(l);

    // Fetlock joint & sculpted gilded bronze hoof
    const fetlock = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), patinaBronze);
    fetlock.position.y = -len2 + 0.04;
    lWrap.add(fetlock);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.078, 0.10, 10), MAT.goldTrim);
    hoof.position.y = -len2 - 0.02;
    lWrap.add(hoof);

    uWrap.add(lWrap);
    lg.add(uWrap);
    horse.add(lg);
  };

  // Rear right hoof planted cleanly ON TOP of the flying swallow's back (zero clipping!)
  addArticulatedLeg(-0.56, 2.70, 0.16, 0.36, 0.48, 0.12, 0.44, true);
  // Rear left leg kicked back dynamically
  addArticulatedLeg(-0.78, 2.72, -0.18, -0.74, 0.50, -0.26, 0.44, true);
  // Front right leg soaring forward & high
  addArticulatedLeg(0.76, 2.78, 0.16, 0.96, 0.50, -0.38, 0.46, false);
  // Front left leg tucked mid-stride
  addArticulatedLeg(0.68, 2.72, -0.16, -0.24, 0.48, -0.68, 0.44, false);

  g.add(horse);

  // 5. Flanking Han Bronze Oil-Lamp Stands Illuminating the Monument
  [-1.66, 1.66].forEach((lx) => {
    const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.14, 10), MAT.goldTrim);
    standBase.position.set(lx, 0.07, 1.02); g.add(standBase);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.088, 1.62, 10), MAT.bronze);
    stand.position.set(lx, 0.81, 1.02); g.add(stand);
    const standRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    standRing.position.set(lx, 0.92, 1.02); g.add(standRing);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 0.10, 12), MAT.goldTrim);
    dish.position.set(lx, 1.60, 1.02); g.add(dish);
    const dripTray = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.026, 6, 14).rotateX(Math.PI / 2), MAT.goldTrim);
    dripTray.position.set(lx, 1.54, 1.02); g.add(dripTray);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), MAT.lantern);
    flame.position.set(lx, 1.72, 1.02); g.add(flame);
    addGlowHalo(ctx, g, lx, 1.75, 1.02, 0xff9a38, 1.12, 0.26);
  });

  return g;
}

// V11.3 High-Poly Western Regions Sogdian Merchant Brocade Pavilion with Gilded Hu-Pitchers & Spice Baskets (西域粟特胡商宝顶彩帐高模)
function createWesternMerchantCamp(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const tentMat = new THREE.MeshStandardMaterial({ color: 0x8e2e1d, roughness: 0.76, side: THREE.DoubleSide });
  const carpetMat = new THREE.MeshStandardMaterial({ color: 0xa42b1c, roughness: 0.86 });
  const lapisMat = new THREE.MeshStandardMaterial({ color: 0x264878, roughness: 0.42 });

  // Raised wooden trader platform with Persian woven rug & golden brocade border
  const stage = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.28, 3.4), MAT.darkWood);
  stage.position.y = 0.14; stage.castShadow = true; stage.receiveShadow = true; g.add(stage);
  const border = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.05, 3.05), MAT.goldTrim);
  border.position.y = 0.30; g.add(border);
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.06, 2.8), carpetMat);
  carpet.position.y = 0.32; g.add(carpet);
  const centerMedallion = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.03, 8), lapisMat);
  centerMedallion.position.y = 0.35; g.add(centerMedallion);

  // 4 carved crimson canopy poles, gilded valance & tall conical Sogdian pavilion roof
  [[-2.0, -1.6], [2.0, -1.6], [-2.0, 1.6], [2.0, 1.6]].forEach(([px, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 2.9, 8), MAT.crimson);
    pole.position.set(px, 1.65, pz); pole.castShadow = true; g.add(pole);
    // V18.3 Gilded bronze plinth & capital rings on Sogdian pavilion poles (粟特商帐朱柱上下鎏金铜箍)
    [0.34, 2.78].forEach((cy) => {
      const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.024, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
      cRing.position.set(px, cy, pz); g.add(cRing);
    });
  });
  // V13.1 Sculpted Concave Sogdian Imperial Brocade Pavilion Roof with Corner Ridges, Draped Curtains & Crescent-Lotus Finial
  const valance = new THREE.Mesh(new THREE.BoxGeometry(4.42, 0.26, 3.62), MAT.goldTrim);
  valance.position.y = 2.92; g.add(valance);
  const tentPts = [
    new THREE.Vector2(3.38, 0.0), new THREE.Vector2(2.45, 0.28),
    new THREE.Vector2(1.28, 0.78), new THREE.Vector2(0.02, 1.56)
  ];
  const tentGeo = new THREE.LatheGeometry(tentPts, 4);
  tentGeo.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(tentGeo, tentMat);
  roof.scale.set(1.04, 1.0, 0.86);
  roof.position.y = 2.96; roof.castShadow = true; g.add(roof);
  const finialBase = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), MAT.goldTrim);
  finialBase.position.y = 4.58; g.add(finialBase);
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.44, 8), MAT.goldTrim);
  finial.position.y = 4.92; g.add(finial);
  [[-2.0, -1.6], [2.0, -1.6], [-2.0, 1.6], [2.0, 1.6]].forEach(([px, pz]) => {
    const rib = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(px * 1.14, 2.98, pz * 1.14),
        new THREE.Vector3(px * 0.62, 3.66, pz * 0.62),
        new THREE.Vector3(0, 4.52, 0)
      ]), 8, 0.045, 6, false),
      MAT.goldTrim
    );
    g.add(rib);
    // V18.3 Gilded corner lotus finial at Sogdian canopy corners (商帐四角鎏金翘角宝珠)
    const cTip = new THREE.Mesh(new THREE.SphereGeometry(0.092, 6, 6), MAT.goldTrim);
    cTip.position.set(px * 1.14, 3.04, pz * 1.14); g.add(cTip);
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.085, 0.46, 6), MAT.goldTrim);
    tassel.position.set(px * 1.10, 2.66, pz * 1.10); g.add(tassel);
    const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 1.95, 8), tentMat);
    curtain.position.set(px * 0.92, 1.85, pz * 0.92); g.add(curtain);
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    sash.position.set(px * 0.92, 1.62, pz * 0.92); g.add(sash);
  });

  // Sculpted Sogdian Gilded Slender-Neck Hu-Pitchers (粟特细颈鎏金胡瓶) replacing simple egg spheres
  const huPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.18, 0.04),
    new THREE.Vector2(0.13, 0.20), new THREE.Vector2(0.32, 0.56),
    new THREE.Vector2(0.11, 0.92), new THREE.Vector2(0.18, 1.15),
    new THREE.Vector2(0.12, 1.18)
  ];
  const huGeo = new THREE.LatheGeometry(huPts, 16);
  [[-1.05, -0.55, MAT.goldTrim], [-0.45, -0.78, MAT.bronze], [0.95, 0.45, MAT.goldTrim]].forEach(([ax, az, mat]) => {
    const pitcher = new THREE.Mesh(huGeo, mat);
    pitcher.position.set(ax, 0.34, az); pitcher.castShadow = true; g.add(pitcher);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 6, 12, Math.PI), mat);
    handle.position.set(ax + 0.18, 0.82, az); handle.rotation.z = -Math.PI / 2; g.add(handle);
  });

  // Layered colorful Silk Road brocade bolts & spice baskets
  [0.2, 0.55, 0.9].forEach((sx, idx) => {
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 1.02, 10),
      idx === 0 ? MAT.crimson : idx === 1 ? MAT.turquoiseTile : lapisMat
    );
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(0.45, 0.48 + idx * 0.24, -0.55); g.add(bolt);
  });
  // Woven spice basket filled with saffron-gold spices + V18.3 gilded basket rim hoop
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.42, 10), MAT.bamboo);
  basket.position.set(-0.85, 0.56, 0.65); g.add(basket);
  const bRim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.025, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
  bRim.position.set(-0.85, 0.77, 0.65); g.add(bRim);
  const spice = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 10), MAT.goldTrim);
  spice.position.set(-0.85, 0.84, 0.65); g.add(spice);

  // Warm hanging brass Sogdian lantern under tent ridge + V18.3 gilded cap & crimson tassel (粟特挂灯金顶朱穗)
  const lan = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), MAT.lantern);
  lan.scale.set(1, 1.32, 1); lan.position.set(0, 2.42, 1.15); g.add(lan);
  const lanCap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.14, 6), MAT.goldTrim);
  lanCap.position.set(0, 2.76, 1.15); g.add(lanCap);
  const lanTas = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.22, 6), MAT.crimson);
  lanTas.position.set(0, 2.02, 1.15); g.add(lanTas);
  addGlowHalo(ctx, g, 0, 2.42, 1.15, 0xff9a38, 1.84, 0.32);
  return g;
}


// V25.8 Museum-Grade Western Han Coiled-Dragon Bronze Pillar & Immortal Dew-Collecting Basin (西汉未央宫蟠龙金茎仙人承露盘高模精雕)
let _hanDewPlaqueTex = null;
function getHanDewPlaqueTex() {
  if (_hanDewPlaqueTex) return _hanDewPlaqueTex;
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const c = cv.getContext('2d');
  // Deep antique dark-bronze stone ground
  const bg = c.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#231c16');
  bg.addColorStop(0.5, '#191410');
  bg.addColorStop(1, '#261d16');
  c.fillStyle = bg;
  c.fillRect(0, 0, 512, 256);

  // Subtle carved stone grain
  for (let i = 0; i < 650; i++) {
    c.fillStyle = i % 2 === 0 ? 'rgba(255,220,160,0.035)' : 'rgba(0,0,0,0.08)';
    c.fillRect((i * 73) % 512, (i * 41) % 256, 3, 2);
  }

  // Double gilded Han cloud-fret border
  c.strokeStyle = '#e0b35a';
  c.lineWidth = 6;
  c.strokeRect(14, 14, 484, 228);
  c.strokeStyle = '#9e3222';
  c.lineWidth = 3;
  c.strokeRect(24, 24, 464, 208);
  c.strokeStyle = '#f2cf7e';
  c.lineWidth = 2;
  c.strokeRect(32, 32, 448, 192);

  // Corner Han ruyi-fret motifs
  [[32, 32], [480, 32], [32, 224], [480, 224]].forEach(([x, y]) => {
    c.fillStyle = '#e8be66';
    c.beginPath();
    c.arc(x, y, 7, 0, Math.PI * 2);
    c.fill();
  });

  // Main gilded calligraphy title: 承露金茎
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#f8d98c';
  c.shadowColor = 'rgba(255, 196, 86, 0.45)';
  c.shadowBlur = 10;
  c.font = 'bold 72px "Noto Serif SC", "Songti SC", "SimSun", serif';
  c.fillText('承 露 金 茎', 256, 112);

  // Subtitle from Ban Gu's Western Capital Rhapsody (班固《西都赋》)
  c.shadowBlur = 0;
  c.fillStyle = '#d8b472';
  c.font = '600 24px "Noto Serif SC", "Songti SC", "SimSun", serif';
  c.fillText('抗仙掌以承露 · 擢双立之金茎', 256, 184);

  // Small vermilion imperial seal on left
  c.fillStyle = '#a82218';
  c.fillRect(46, 158, 34, 46);
  c.strokeStyle = '#f3cc7a';
  c.lineWidth = 1.5;
  c.strokeRect(46, 158, 34, 46);
  c.fillStyle = '#f7d8a8';
  c.font = 'bold 14px "Songti SC", serif';
  c.fillText('汉武', 63, 173);
  c.fillText('御制', 63, 191);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  _hanDewPlaqueTex = tex;
  return tex;
}

let _dewPetalGeo = null;
function getDewLotusPetalGeo() {
  if (_dewPetalGeo) return _dewPetalGeo;
  // Sculpted curved concave lotus petal shape extruded & gently cupped
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.16, 0.06, 0.20, 0.28, 0.12, 0.46);
  shape.quadraticCurveTo(0.04, 0.56, 0, 0.60);
  shape.quadraticCurveTo(-0.04, 0.56, -0.12, 0.46);
  shape.bezierCurveTo(-0.20, 0.28, -0.16, 0.06, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.translate(0, 0, -0.016);
  // Subtle outward-cupping curvature along petal height
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const t = Math.max(0, Math.min(1, py / 0.60));
    const cupZ = Math.sin(t * Math.PI) * 0.075 - (px * px) * 0.55;
    pos.setZ(i, pz + cupZ);
  }
  geo.computeVertexNormals();
  _dewPetalGeo = geo;
  return geo;
}

function createV92HanDewBasinPillar(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const patinaBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x3b4a3e,
    roughness: 0.44,
    metalness: 0.72,
  });
  const warmBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x6e5434,
    roughness: 0.36,
    metalness: 0.78,
  });
  const giltDragonMat = new THREE.MeshStandardMaterial({
    color: 0xe6b858,
    roughness: 0.26,
    metalness: 0.88,
  });
  const crimsonLacquerMat = new THREE.MeshStandardMaterial({
    color: 0x8e2219,
    roughness: 0.42,
    metalness: 0.16,
  });
  const jadeDewMat = new THREE.MeshStandardMaterial({
    color: 0xaef2d8,
    emissive: 0xffe49c,
    emissiveIntensity: 0.52,
    roughness: 0.14,
    metalness: 0.18,
  });
  const plaqueMat = new THREE.MeshStandardMaterial({
    map: getHanDewPlaqueTex(),
    roughness: 0.42,
    metalness: 0.32,
  });

  // 1. Multi-Tier Han Carved Stone Sumeru Pedestal (汉画像石须弥座与“承露金茎”铭文碑额)
  const plinthFoot = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.20, 2.12), MAT.stone);
  plinthFoot.position.y = 0.10; plinthFoot.castShadow = true; plinthFoot.receiveShadow = true; g.add(plinthFoot);

  const plinthWaist = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.44, 1.76), MAT.stone);
  plinthWaist.position.y = 0.42; plinthWaist.castShadow = true; plinthWaist.receiveShadow = true; g.add(plinthWaist);

  // Recessed crimson-gold relief panels on all 4 sides + inscribed front plaque
  const frontPlaque = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.38, 0.06), plaqueMat);
  frontPlaque.position.set(0, 0.42, 0.89);
  g.add(frontPlaque);
  [-0.89, 0.89].forEach((sx) => {
    const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.30, 1.24), crimsonLacquerMat);
    sidePanel.position.set(sx, 0.42, 0);
    g.add(sidePanel);
    const sideFrame = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.34, 1.30), giltDragonMat);
    sideFrame.position.set(sx * 0.985, 0.42, 0);
    g.add(sideFrame);
  });
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.30, 0.05), crimsonLacquerMat);
  backPanel.position.set(0, 0.42, -0.89);
  g.add(backPanel);

  // Upper Sumeru cornice + 4 gilded corner lotus finials
  const plinthCap = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.14, 1.98), MAT.stone);
  plinthCap.position.y = 0.71; plinthCap.castShadow = true; plinthCap.receiveShadow = true; g.add(plinthCap);
  const capTrim = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.055, 2.04), giltDragonMat);
  capTrim.position.y = 0.79; g.add(capTrim);

  [[-0.88, -0.88], [0.88, -0.88], [-0.88, 0.88], [0.88, 0.88]].forEach(([cx, cz]) => {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, 0.12, 8), patinaBronzeMat);
    ped.position.set(cx, 0.86, cz); g.add(ped);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), giltDragonMat);
    finial.scale.set(1, 1.28, 1);
    finial.position.set(cx, 0.96, cz); g.add(finial);
  });

  // 8-petal upturned bronze lotus column-base (仰莲铜柱础)
  const drumBase = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.76, 0.28, 16), patinaBronzeMat);
  drumBase.position.y = 0.94; drumBase.castShadow = true; g.add(drumBase);
  const baseCollar = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.045, 8, 20).rotateX(Math.PI / 2), giltDragonMat);
  baseCollar.position.y = 1.07; g.add(baseCollar);
  const petalGeo = getDewLotusPetalGeo();
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const lp = new THREE.Mesh(petalGeo, giltDragonMat);
    lp.scale.set(0.66, 0.56, 0.72);
    lp.position.set(Math.cos(ang) * 0.62, 0.86, Math.sin(ang) * 0.62);
    lp.rotation.y = -ang + Math.PI / 2;
    lp.rotation.x = -0.35;
    g.add(lp);
  }

  // 2. Fluted Bronze Column & Full Sculpted 3D Coiling Gilded Dragon (高模蟠龙金茎铜柱)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 3.12, 16), patinaBronzeMat);
  shaft.position.y = 2.62; shaft.castShadow = true; g.add(shaft);

  // 12 vertical bronze flutes/ribs + 3 gilded cloud-band rings along the column
  for (let fi = 0; fi < 12; fi++) {
    const fa = (fi / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 3.04, 6), warmBronzeMat);
    rib.position.set(Math.cos(fa) * 0.27, 2.62, Math.sin(fa) * 0.27);
    g.add(rib);
  }
  [1.42, 2.62, 3.82].forEach((ry) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.295 - (ry - 1.4) * 0.015, 0.032, 8, 20).rotateX(Math.PI / 2), giltDragonMat);
    band.position.y = ry;
    g.add(band);
  });

  // Sculpted Coiling Gilded Bronze Dragon wrapping 2.25 turns upward
  const dragonPts = [];
  const steps = 42;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = -Math.PI * 0.35 + t * Math.PI * 4.55;
    const rad = 0.38 - t * 0.04 + Math.sin(t * Math.PI * 3) * 0.025;
    const py = 1.15 + t * 2.58;
    dragonPts.push(new THREE.Vector3(Math.cos(ang) * rad, py, Math.sin(ang) * rad));
  }
  const dragonCurve = new THREE.CatmullRomCurve3(dragonPts);
  const dragonBody = new THREE.Mesh(new THREE.TubeGeometry(dragonCurve, 64, 0.095, 10, false), giltDragonMat);
  dragonBody.castShadow = true;
  g.add(dragonBody);

  // Dorsal spine ridges & bronze scale collars along the dragon's back
  for (let i = 3; i < steps - 1; i += 2) {
    const pt = dragonPts[i];
    const radialOut = new THREE.Vector3(pt.x, 0, pt.z).normalize();
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.13, 4), warmBronzeMat);
    fin.position.copy(pt).addScaledVector(radialOut, 0.095);
    fin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), radialOut.clone().add(new THREE.Vector3(0, 0.35, 0)).normalize());
    g.add(fin);
  }

  // 4 sculpted dragon claws gripping the column
  [9, 17, 27, 35].forEach((idx, ci) => {
    const pt = dragonPts[idx];
    const out = new THREE.Vector3(pt.x, 0, pt.z).normalize();
    const side = new THREE.Vector3(-out.z, 0, out.x).multiplyScalar(ci % 2 === 0 ? 1 : -1);
    const legPos = pt.clone().addScaledVector(side, 0.10).add(new THREE.Vector3(0, -0.05, 0));
    const clawLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.18, 6), giltDragonMat);
    clawLeg.position.copy(legPos);
    clawLeg.rotation.z = side.x * 0.65;
    g.add(clawLeg);
    for (let ti = -1; ti <= 1; ti++) {
      const talon = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.08, 4), warmBronzeMat);
      talon.position.copy(legPos).addScaledVector(out, -0.04).add(new THREE.Vector3(ti * 0.025, -0.07, ti * 0.02));
      talon.rotation.x = Math.PI * 0.82;
      g.add(talon);
    }
  });

  // Sculpted Dragon Head projecting proudly forward-right toward viewer (+Z)
  const headEnd = dragonPts[dragonPts.length - 1];
  const dHead = new THREE.Group();
  dHead.position.set(headEnd.x * 1.15, headEnd.y + 0.05, Math.max(0.38, headEnd.z + 0.12));
  dHead.rotation.y = 0.24;
  g.add(dHead);

  const dSkull = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), giltDragonMat);
  dSkull.scale.set(0.95, 0.88, 1.28);
  dHead.add(dSkull);
  const dUpperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.26), giltDragonMat);
  dUpperJaw.position.set(0, 0.02, 0.20);
  dHead.add(dUpperJaw);
  const dLowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.065, 0.22), warmBronzeMat);
  dLowerJaw.position.set(0, -0.085, 0.18);
  dLowerJaw.rotation.x = 0.24;
  dHead.add(dLowerJaw);

  // Luminous crimson-gold Dragon Pearl (戏珠) held in open jaws
  const dPearl = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xff5a2a, emissive: 0xffaa38, emissiveIntensity: 1.1, roughness: 0.18 })
  );
  dPearl.position.set(0, -0.03, 0.30);
  dHead.add(dPearl);

  // Twin swept antlers (鹿角), glowing amber eyes & billowing whiskers
  [-0.08, 0.08].forEach((sx) => {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.34, 6), giltDragonMat);
    horn.position.set(sx * 1.3, 0.18, -0.10);
    horn.rotation.x = -0.68;
    horn.rotation.z = sx > 0 ? -0.32 : 0.32;
    dHead.add(horn);
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xffe478 })
    );
    eye.position.set(sx * 1.45, 0.055, 0.10);
    dHead.add(eye);
    const whiskerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 1.1, -0.01, 0.28),
      new THREE.Vector3(sx * 2.5, -0.06, 0.26),
      new THREE.Vector3(sx * 3.4, 0.06, 0.14),
    ]);
    dHead.add(new THREE.Mesh(new THREE.TubeGeometry(whiskerCurve, 10, 0.011, 5, false), giltDragonMat));
  });

  // Auspicious Swirling Cloud Capital (祥云托盘柱头) at y = 4.18
  const capDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.34, 0.22, 16), patinaBronzeMat);
  capDisk.position.y = 4.18; capDisk.castShadow = true; g.add(capDisk);
  const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.038, 8, 22).rotateX(Math.PI / 2), giltDragonMat);
  capRing.position.y = 4.28; g.add(capRing);
  for (let ci = 0; ci < 8; ci++) {
    const ca = (ci / 8) * Math.PI * 2;
    const cloud = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), giltDragonMat);
    cloud.scale.set(1.25, 0.58, 0.95);
    cloud.position.set(Math.cos(ca) * 0.48, 4.22, Math.sin(ca) * 0.48);
    g.add(cloud);
  }

  // 3. Sculpted Western Han Daoist Immortal Statue (西汉羽衣广袖金铜仙人高模)
  const immGroup = new THREE.Group();
  immGroup.position.y = 4.28;
  g.add(immGroup);

  // Flowing pleated Han quju/shenyi bronze robe
  const robePts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.36, 0.04),
    new THREE.Vector2(0.31, 0.28),
    new THREE.Vector2(0.24, 0.58),
    new THREE.Vector2(0.19, 0.84),
    new THREE.Vector2(0.22, 1.06),
    new THREE.Vector2(0.14, 1.18),
    new THREE.Vector2(0.07, 1.24),
  ];
  const immRobe = new THREE.Mesh(new THREE.LatheGeometry(robePts, 18), patinaBronzeMat);
  immRobe.castShadow = true;
  immGroup.add(immRobe);

  // Gilded robe hem trim, cross-collar lapel (交领右衽) & crimson-gold jade-pendant waist belt
  const hemRing = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.025, 8, 18).rotateX(Math.PI / 2), giltDragonMat);
  hemRing.position.y = 0.05; immGroup.add(hemRing);
  const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.34, 0.04), giltDragonMat);
  lapelL.position.set(-0.04, 1.04, 0.18); lapelL.rotation.z = -0.38; immGroup.add(lapelL);
  const lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.34, 0.04), giltDragonMat);
  lapelR.position.set(0.04, 1.04, 0.185); lapelR.rotation.z = 0.38; immGroup.add(lapelR);

  const sashBelt = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.036, 8, 18).rotateX(Math.PI / 2), crimsonLacquerMat);
  sashBelt.position.y = 0.78; immGroup.add(sashBelt);
  const beltBuckle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 6, 12), jadeDewMat);
  beltBuckle.position.set(0, 0.76, 0.24); immGroup.add(beltBuckle);
  [-0.06, 0.06].forEach((tx) => {
    const sashTail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.44, 0.02), giltDragonMat);
    sashTail.position.set(tx, 0.52, 0.25);
    sashTail.rotation.z = tx > 0 ? 0.10 : -0.10;
    immGroup.add(sashTail);
  });

  // Billowing Celestial Immortal Ribbon (飞天鎏金飘带) arching gracefully behind shoulders & down flanks
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.46, 0.28, -0.06),
    new THREE.Vector3(-0.56, 0.72, -0.16),
    new THREE.Vector3(-0.34, 1.24, -0.18),
    new THREE.Vector3(0.0, 1.56, -0.22),
    new THREE.Vector3(0.34, 1.24, -0.18),
    new THREE.Vector3(0.56, 0.72, -0.16),
    new THREE.Vector3(0.46, 0.28, -0.06),
  ]);
  const celestialRibbon = new THREE.Mesh(new THREE.TubeGeometry(ribbonCurve, 36, 0.028, 7, false), giltDragonMat);
  immGroup.add(celestialRibbon);

  // Sculpted Immortal Head, Serene Facial Features, Flowing Beard & Han Daoist Lotus Hair-Crown (莲花道冠)
  const immHead = new THREE.Group();
  immHead.position.set(0, 1.32, 0.02);
  immGroup.add(immHead);

  const face = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), warmBronzeMat);
  face.scale.set(0.88, 1.08, 0.94);
  immHead.add(face);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.065, 5), warmBronzeMat);
  nose.position.set(0, 0.0, 0.13); nose.rotation.x = 0.25; immHead.add(nose);
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.22, 8), giltDragonMat);
  beard.position.set(0, -0.17, 0.09); beard.rotation.x = Math.PI; immHead.add(beard);
  // High Daoist Lotus Hair-Crown & horizontal gilded jade hairpin (玉簪)
  const hairBun = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.095, 0.16, 10), patinaBronzeMat);
  hairBun.position.y = 0.16; immHead.add(hairBun);
  const lotusCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.062, 0.10, 8), giltDragonMat);
  lotusCrown.position.y = 0.22; immHead.add(lotusCrown);
  const hairPin = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.30, 6).rotateZ(Math.PI / 2), jadeDewMat);
  hairPin.position.y = 0.20; immHead.add(hairPin);

  // Articulated Raised Arms, Wide Drooping Han Sleeves (广袖) & Open Upturned Immortal Palms (仙掌)
  [-1, 1].forEach((side) => {
    const shX = side * 0.22;
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.064, 0.34, 8), patinaBronzeMat);
    upperArm.position.set(shX + side * 0.11, 1.12, 0.03);
    upperArm.rotation.z = side * -1.02;
    immGroup.add(upperArm);

    // Wide sculpted draping Han silk sleeve hanging below elbow
    const sleeve = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.42, 10), patinaBronzeMat);
    sleeve.scale.set(0.75, 1.0, 1.15);
    sleeve.position.set(shX + side * 0.24, 0.96, 0.02);
    sleeve.rotation.x = Math.PI;
    sleeve.rotation.z = side * 0.18;
    immGroup.add(sleeve);
    const sleeveHem = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 6, 12).rotateX(Math.PI / 2), giltDragonMat);
    sleeveHem.position.set(shX + side * 0.22, 1.13, 0.02);
    immGroup.add(sleeveHem);

    // Raised forearm reaching up to cradle the lotus dew basin
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.34, 8), warmBronzeMat);
    forearm.position.set(shX + side * 0.26, 1.32, 0.04);
    forearm.rotation.z = side * 0.28;
    immGroup.add(forearm);

    // Sculpted Open Upturned Immortal Palm (承露仙掌)
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.036, 0.16), giltDragonMat);
    palm.position.set(shX + side * 0.20, 1.48, 0.04);
    palm.rotation.z = side * -0.18;
    immGroup.add(palm);
  });

  // 4. Double-Tier Sculpted 16-Petal Gilded Lotus Dew-Collecting Basin (双层十六瓣鎏金莲花承露盘)
  const basinY = 5.76;
  const basinPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.32, 0.04),
    new THREE.Vector2(0.58, 0.14),
    new THREE.Vector2(0.88, 0.34),
    new THREE.Vector2(1.06, 0.50),
    new THREE.Vector2(0.96, 0.54),
    new THREE.Vector2(0.76, 0.40),
    new THREE.Vector2(0.01, 0.32),
  ];
  const basinBowl = new THREE.Mesh(new THREE.LatheGeometry(basinPts, 24), giltDragonMat);
  basinBowl.position.y = basinY;
  basinBowl.castShadow = true;
  g.add(basinBowl);

  // Crimson-bronze engraved rim collar
  const basinRim = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.036, 8, 28).rotateX(Math.PI / 2), warmBronzeMat);
  basinRim.position.y = basinY + 0.51;
  g.add(basinRim);

  // Outer tier: 16 sculpted curved gilded lotus petals
  for (let pi = 0; pi < 16; pi++) {
    const pa = (pi / 16) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, giltDragonMat);
    petal.scale.set(1.05, 1.10, 1.0);
    petal.position.set(Math.cos(pa) * 0.72, basinY + 0.18, Math.sin(pa) * 0.72);
    petal.rotation.y = -pa + Math.PI / 2;
    petal.rotation.x = 0.68;
    petal.castShadow = true;
    g.add(petal);
  }
  // Inner tier: 12 upturned shimmering warm-bronze lotus petals staggered between outer petals
  for (let pi = 0; pi < 12; pi++) {
    const pa = ((pi + 0.5) / 12) * Math.PI * 2;
    const petalIn = new THREE.Mesh(petalGeo, warmBronzeMat);
    petalIn.scale.set(0.82, 0.88, 0.9);
    petalIn.position.set(Math.cos(pa) * 0.78, basinY + 0.30, Math.sin(pa) * 0.78);
    petalIn.rotation.y = -pa + Math.PI / 2;
    petalIn.rotation.x = 0.36;
    g.add(petalIn);
  }

  // Luminous Celestial Dew Pool, Concentric Ripples & Hovering Jade Dewdrop Orb (甘露玉池与悬空甘露珠)
  const dewPool = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.80, 0.06, 24), jadeDewMat);
  dewPool.position.y = basinY + 0.48;
  g.add(dewPool);

  [0.34, 0.60].forEach((rr) => {
    const ripple = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.014, 6, 24).rotateX(Math.PI / 2), giltDragonMat);
    ripple.position.y = basinY + 0.52;
    g.add(ripple);
  });

  // Hovering luminous celestial jade dewdrop pearl above the pool
  const dewOrb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), jadeDewMat);
  dewOrb.scale.set(0.92, 1.24, 0.92);
  dewOrb.position.y = basinY + 0.76;
  g.add(dewOrb);
  const orbHaloRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.016, 6, 20), giltDragonMat);
  orbHaloRing.position.y = basinY + 0.76;
  orbHaloRing.rotation.x = 0.42;
  g.add(orbHaloRing);

  addGlowHalo(ctx, g, 0, basinY + 0.78, 0, 0xffe49c, 1.85, 0.28);

  return g;
}

// V12.5 High-Poly Silk Road Canopied Tribute Cart with Silk Bolts, Gilded Hubs & Lantern Guard (西汉蓬盖丝绸贡车与驿卒高模)
function createV92SilkTributeCart(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Heavy lacquered wooden cart bed, side rails & arched bamboo-ribbed weather hood
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.22, 3.18), MAT.darkWood);
  bed.position.y = 0.92; bed.castShadow = true; g.add(bed);
  [-0.99, 0.99].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.64, 3.06), MAT.crimson);
    rail.position.set(rx, 1.32, 0); rail.castShadow = true; g.add(rail);
    const railGold = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 3.10), MAT.goldTrim);
    railGold.position.set(rx, 1.66, 0); g.add(railGold);
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.68, 0.14), MAT.crimson);
  backWall.position.set(0, 1.34, -1.50); g.add(backWall);

  // Arched silk-road canvas rain hood over rear silk cargo
  const hoodMat = new THREE.MeshStandardMaterial({ color: 0xc8aa78, roughness: 0.86, side: THREE.DoubleSide });
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 1.75, 14, 1, true, -Math.PI * 0.5, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), hoodMat);
  hood.position.set(0, 1.64, -0.58); hood.castShadow = true; g.add(hood);
  [-1.42, -0.58, 0.26].forEach((hz) => {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.032, 6, 14, Math.PI), MAT.darkWood);
    hoop.position.set(0, 1.64, hz); g.add(hoop);
    const goldHoop = new THREE.Mesh(new THREE.TorusGeometry(1.11, 0.022, 6, 14, Math.PI), MAT.goldTrim);
    goldHoop.position.set(0, 1.64, hz); g.add(goldHoop);
  });
  const hoodRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.82, 6).rotateX(Math.PI / 2), MAT.goldTrim);
  hoodRidge.position.set(0, 2.74, -0.58); g.add(hoodRidge);

  // Twin pulling shafts extending forward with crossbar yoke
  [-0.68, 0.68].forEach((sx) => {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 2.25, 8), MAT.warmWood);
    shaft.rotation.x = Math.PI / 2; shaft.position.set(sx, 0.88, 2.48); g.add(shaft);
  });
  const frontBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.56, 8).rotateZ(Math.PI / 2), MAT.bronze);
  frontBar.position.set(0, 0.88, 3.45); g.add(frontBar);

  // Twin tall 12-spoke Han chariot wheels with gilded hub linchpins
  [-1.24, 1.24].forEach((wx) => {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.92, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.085, 8, 22), MAT.darkWood);
    rim.rotation.y = Math.PI / 2; rim.castShadow = true; wg.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.36, 10).rotateZ(Math.PI / 2), MAT.goldTrim);
    wg.add(hub);
    const tireGold = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.026, 6, 22), MAT.goldTrim);
    tireGold.rotation.y = Math.PI / 2; wg.add(tireGold);
    for (let si = 0; si < 12; si++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.72, 6), MAT.warmWood);
      spoke.rotation.x = (si / 12) * Math.PI; wg.add(spoke);
    }
    g.add(wg);
  });

  // Stacked rolled Imperial Han silk bolts & iron-bound treasure chest
  const silkColors = [0xb22820, 0x266c62, 0xd8a23e, 0x7c2d64, 0x2f5378];
  for (let i = 0; i < 5; i++) {
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 1.56, 12),
      new THREE.MeshStandardMaterial({ color: silkColors[i], roughness: 0.52 })
    );
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(0, 1.28 + (i >= 3 ? 0.38 : 0), -0.92 + (i % 3) * 0.48);
    bolt.castShadow = true; g.add(bolt);
  }
  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.68, 0.92), MAT.goldTrim);
  crate.position.set(0, 1.36, 0.88); g.add(crate);
  const crateLock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.08), MAT.crimson);
  crateLock.position.set(0, 1.42, 1.36); g.add(crateLock);
  const crateLid = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 0.98), MAT.crimson);
  crateLid.position.set(0, 1.72, 0.88); g.add(crateLid);

  // Standing Han post-station lantern guard beside the cart
  const guard = new THREE.Group();
  guard.position.set(1.68, 0, 1.15);
  const robe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.38, 1.26, 10),
    new THREE.MeshStandardMaterial({ color: 0x3b2c26, roughness: 0.74 })
  );
  robe.position.y = 0.64; robe.castShadow = true; guard.add(robe);
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 6, 12).rotateX(Math.PI / 2), MAT.crimson);
  sash.position.y = 0.88; guard.add(sash);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe2b896, roughness: 0.65 }));
  head.position.y = 1.44; guard.add(head);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.24), MAT.qinBlack);
  cap.position.y = 1.62; guard.add(cap);
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.98, 6), MAT.darkWood);
  staff.position.set(0.32, 0.98, 0.15); guard.add(staff);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.32, 6), MAT.lantern);
  lan.position.set(0.32, 1.84, 0.32); guard.add(lan);
  addGlowHalo(ctx, guard, 0.32, 1.84, 0.32, 0xff9434, 1.15, 0.27);
  g.add(guard);

  return g;
}

// V9.2 Frontier Wild Goose in V-Formation Flight (汉塞雁阵)
function createV92WildGoose() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x4b423b, roughness: 0.65 });
  const wingMat = new THREE.MeshStandardMaterial({ color: 0x2e2824, roughness: 0.7 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xd8cbb8, roughness: 0.6 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6), bodyMat);
  body.scale.set(0.7, 0.58, 1.8); g.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.55, 6), bellyMat);
  neck.rotation.x = Math.PI * 0.44; neck.position.set(0, 0.06, 0.62); g.add(neck);

  const wL = new THREE.Group(); wL.position.set(-0.14, 0.04, 0.05);
  const pL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.045, 0.44), wingMat);
  pL.position.set(-0.58, 0, -0.05); wL.add(pL); g.add(wL);

  const wR = new THREE.Group(); wR.position.set(0.14, 0.04, 0.05);
  const pR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.045, 0.44), wingMat);
  pR.position.set(0.58, 0, -0.05); wR.add(pR); g.add(wR);

  g.userData.wL = wL;
  g.userData.wR = wR;
  return g;
}

export function buildHallHan(ctx, root) {
  const { MAT, registerLantern, activeUpdaters } = ctx;

  // Undulating Golden Hexi Corridor Desert Dunes (河西走廊风纹沙丘)
  const sandGeo = new THREE.PlaneGeometry(280, 280, 64, 64).rotateX(-Math.PI / 2);
  const sPos = sandGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i), z = sPos.getZ(i);
    const roadClear = Math.min(1, Math.max(0, (Math.abs(x) - 12) / 16));
    const palaceClear = z < -16 && Math.abs(x) < 42 ? 0 : 1;
    const dune = (Math.sin(x * 0.04 + z * 0.035) * 3.4 + Math.cos(x * 0.075 - z * 0.05) * 1.6) * roadClear * palaceClear;
    sPos.setY(i, dune);
  }
  sandGeo.computeVertexNormals();
  const desert = new THREE.Mesh(sandGeo, MAT.desertSand);
  desert.receiveShadow = true; root.add(desert);

  // Flagstone Silk Road Imperial Highway (丝绸之路起点御道)
  const road = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.16, 130), createWetStreetMat(ctx, 0x5c4d3e));
  road.position.set(0, 0.08, 16); road.receiveShadow = true; root.add(road);

  // Two-Tiered Rammed-Earth Terrace & Grand Weiyang Palace (西汉未央宫高台正殿)
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(66, 4.4, 32), MAT.rammedEarth);
  t1.position.set(0, 2.2, -34); t1.castShadow = true; t1.receiveShadow = true; root.add(t1);
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(54, 3.8, 25), MAT.rammedEarth);
  t2.position.set(0, 6.3, -34); t2.castShadow = true; t2.receiveShadow = true; root.add(t2);
  const rg = new THREE.Group(); rg.position.set(0, 0, -34);
  addTerraceRailing(ctx, rg, 54, 25, 8.2, MAT.stone); root.add(rg);

  // V16.1 Monumental Western Han Weiyang Palace Grand Stairway with Carved Cloud-Phoenix Danbi Ramp, Crimson-Gold Balustrades & Bronze Braziers (西汉未央宫丹陛御道与青石朱栏阶陛)
  for (let s = 0; s < 14; s++) {
    const f = (s + 0.5) / 14;
    const h = 8.2 * f;
    const z = -6 - f * 15.5;
    const st = new THREE.Mesh(new THREE.BoxGeometry(12.5, h, 1.25), MAT.stone);
    st.position.set(0, h * 0.5, z); st.castShadow = true; st.receiveShadow = true; root.add(st);
    const nosing = new THREE.Mesh(new THREE.BoxGeometry(12.3, 0.06, 0.09), MAT.goldTrim);
    nosing.position.set(0, h + 0.02, z + 0.60); root.add(nosing);
    // Flanking Han stepped stone & crimson-gold cheek balustrades (阶侧青石朱漆护栏)
    [-6.55, 6.55].forEach((px) => {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.72, h + 0.95, 1.25), MAT.stone);
      cheek.position.set(px, (h + 0.95) * 0.5, z); cheek.castShadow = true; root.add(cheek);
      const cRail = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.16, 1.32), MAT.crimson);
      cRail.position.set(px, h + 1.00, z); cRail.rotation.x = 0.48; root.add(cRail);
      const gCap = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.055, 1.34), MAT.goldTrim);
      gCap.position.set(px, h + 1.09, z); gCap.rotation.x = 0.48; root.add(gCap);
      if (s === 0 || s === 5 || s === 9 || s === 13) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.72, 0.82), MAT.crimson);
        post.position.set(px, h + 1.24, z); root.add(post);
        const pRing = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.09, 0.88), MAT.goldTrim);
        pRing.position.set(px, h + 1.54, z); root.add(pRing);
        if (s === 0 || s === 13) {
          const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.22, 0.28, 10), MAT.bronze);
          bowl.position.set(px, h + 1.72, z); root.add(bowl);
          const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.48, 8), MAT.lantern);
          flame.position.set(px, h + 2.04, z); root.add(flame);
          addGlowHalo(ctx, root, px, h + 2.08, z, 0xff8c2c, 1.4, 0.27);
        } else {
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), MAT.goldTrim);
          orb.position.set(px, h + 1.72, z); root.add(orb);
        }
      }
    });
  }
  // Central Carved Western Han Cloud-Phoenix Crimson-Gold Danbi Ramp (未央宫中央朱漆鎏金云凤丹陛御路)
  const hRampDz = 15.5;
  const hRampDy = 8.2;
  const hRampLen = Math.hypot(hRampDz, hRampDy) + 0.6;
  const hRampAng = Math.atan2(hRampDy, hRampDz);
  const hanDanbi = new THREE.Group();
  hanDanbi.position.set(0, hRampDy * 0.5 + 0.28, -6 - hRampDz * 0.5);
  hanDanbi.rotation.x = hRampAng;
  const dSlab = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.26, hRampLen), MAT.crimson);
  dSlab.castShadow = true; dSlab.receiveShadow = true; hanDanbi.add(dSlab);
  [-1.84, 1.84].forEach((cx) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, hRampLen + 0.08), MAT.marble);
    curb.position.set(cx, 0.08, 0); hanDanbi.add(curb);
    const curbGold = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.46, hRampLen + 0.10), MAT.goldTrim);
    curbGold.position.set(cx, 0.09, 0); hanDanbi.add(curbGold);
  });
  for (let m = -1.5; m <= 1.5; m += 1.0) {
    const mz = m * (hRampLen * 0.22);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.08, 2.25), MAT.goldTrim);
    frame.position.set(0, 0.14, mz); hanDanbi.add(frame);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.10, 1.95), MAT.crimson);
    inner.position.set(0, 0.15, mz); hanDanbi.add(inner);
    const scrollRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.085, 6, 14), MAT.goldTrim);
    scrollRing.rotation.x = Math.PI / 2; scrollRing.position.set(0, 0.20, mz); hanDanbi.add(scrollRing);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), MAT.goldTrim);
    boss.position.set(0, 0.22, mz); hanDanbi.add(boss);
  }
  root.add(hanDanbi);

  const hall = createChineseHall(ctx, {
    w: 40, d: 18, floors: 2, floorH: 4.5,
    wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
    doubleEave: true, plinthH: 0.9, plinthMat: MAT.stone,
    plaque: '未央宫', plaqueBg: '#1f0f0a', plaqueFg: '#ffe59c'
  });
  hall.position.set(0, 8.2, -34); root.add(hall);
  registerLantern(root, 0, 15.5, -21, 2.6, 42, 0xff9a38);

  // V6.7 Flanking Weiyang Palace East & West Side-Halls (未央宫东西配殿) on Lower Terrace Wings
  [-30, 30].forEach((sx, si) => {
    const wingPlinth = new THREE.Mesh(new THREE.BoxGeometry(16, 4.4, 14), MAT.rammedEarth);
    wingPlinth.position.set(sx, 2.2, -31); wingPlinth.castShadow = true; wingPlinth.receiveShadow = true; root.add(wingPlinth);
    const wing = createChineseHall(ctx, {
      w: 13.5, d: 9.5, floors: 1, floorH: 4.2,
      wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
      doubleEave: false, plinthH: 0.5, plinthMat: MAT.stone, eaveLanterns: true,
      plaque: si === 0 ? '宣室殿' : '承明殿', plaqueBg: '#1f0f0a', plaqueFg: '#ffe59c'
    });
    wing.position.set(sx, 4.4, -31); root.add(wing);
  });

  // V6.7 Pair of Sculpted Western Han Stone Heavenly Horses (大汉天马石雕) flanking the Silk Road Gate
  [-9.2, 9.2].forEach((hx) => {
    const hg = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.05, 2.8), MAT.stone);
    ped.position.y = 0.525; ped.castShadow = true; ped.receiveShadow = true; hg.add(ped);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), MAT.stone);
    body.scale.set(0.75, 0.85, 1.65); body.position.set(0, 1.82, 0); body.castShadow = true; hg.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.95, 8), MAT.stone);
    neck.position.set(0, 2.38, 0.72); neck.rotation.x = 0.42; hg.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.65), MAT.stone);
    head.position.set(0, 2.72, 1.08); head.rotation.x = 0.25; hg.add(head);
    [[-0.25, 0.58], [0.25, 0.58], [-0.25, -0.58], [0.25, -0.58]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.92, 6), MAT.stone);
      leg.position.set(lx, 1.38, lz); hg.add(leg);
    });
    // V16.1 Pedestal cornice, gilded Han imperial saddle cloth, upright ears & arched tail (天马须弥座、鎏金鞍鞯与流云马尾)
    const pedCap = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.16, 3.05), MAT.marble);
    pedCap.position.y = 1.06; hg.add(pedCap);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.22, 0.85), MAT.goldTrim);
    saddle.position.set(0, 2.18, -0.04); hg.add(saddle);
    [-0.10, 0.10].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 6), MAT.stone);
      ear.position.set(ex, 2.94, 0.94); hg.add(ear);
    });
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.78, 6), MAT.stone);
    tail.position.set(0, 1.72, -0.96); tail.rotation.x = -0.45; hg.add(tail);
    hg.position.set(hx, 0, -3.5); root.add(hg);
  });

  // V6.7 Four Han Bronze Silk-Road Torch Pillars lining the Imperial Highway (大汉丝路青铜火炬柱)
  [14, 24].forEach((tz) => {
    [-9.2, 9.2].forEach((tx) => {
      const pg = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 0.48, 8), MAT.stone);
      base.position.y = 0.24; pg.add(base);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.4, 8), MAT.bronze);
      col.position.y = 2.15; col.castShadow = true; pg.add(col);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.22, 0.38, 10), MAT.goldTrim);
      bowl.position.y = 3.98; pg.add(bowl);
      const torchOuterMat = new THREE.MeshBasicMaterial({ color: 0xff6e1c, transparent: true, opacity: 0.88 });
      const torchInnerMat = new THREE.MeshBasicMaterial({ color: 0xffcf54, transparent: true, opacity: 0.94 });
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.68, 10), torchOuterMat);
      flame.position.y = 4.42; pg.add(flame);
      const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 8), torchInnerMat);
      flameCore.position.y = 4.30; pg.add(flameCore);
      addGlowHalo(ctx, pg, 0, 4.45, 0, 0xff8a2c, 1.94, 0.32);
      pg.position.set(tx, 0, tz); root.add(pg);
    });
  });

  // V12.0 High-Poly Gnarled Golden Hexi Desert Poplars with Multi-Tone Autumn Foliage Clusters (河西大漠苍劲胡杨高模)
  const popMats = [0xd4962a, 0xe8b238, 0xb86e1e, 0xc87f24].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.82 }));
  [[-26, 8, 1.18], [-33, -3, 1.05], [-24, 20, 0.96]].forEach(([px, pz, sc], ti) => {
    const tg = new THREE.Group();
    const trCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.28, 1.25, 0.16),
      new THREE.Vector3(0.18, 2.45, -0.12),
      new THREE.Vector3(-0.08, 3.35, 0.08)
    ]);
    const tr = new THREE.Mesh(new THREE.TubeGeometry(trCurve, 10, 0.24, 8, false), MAT.darkWood);
    tr.castShadow = true; tg.add(tr);
    const limbs = [
      [[0.05, 2.25, 0], [1.05, 3.05, 0.35], [1.75, 3.55, 0.45]],
      [[-0.08, 2.35, 0], [-1.02, 2.98, 0.42], [-1.68, 3.38, 0.58]],
      [[0.02, 2.55, -0.05], [0.45, 3.35, -0.88], [0.85, 3.85, -1.35]],
      [[-0.05, 2.65, 0.04], [-0.55, 3.42, -0.68], [-0.98, 3.92, -1.05]],
      [[-0.02, 3.05, 0.05], [0.22, 3.85, 0.35], [0.36, 4.25, 0.42]]
    ];
    limbs.forEach((pts, li) => {
      const lc = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
      const lm = new THREE.Mesh(new THREE.TubeGeometry(lc, 7, 0.085, 6, false), MAT.darkWood);
      lm.castShadow = true; tg.add(lm);
      for (let k = 0; k < 3; k++) {
        const pt = lc.getPoint(0.45 + k * 0.27);
        const cl = new THREE.Mesh(makeOrganicFoliageGeo(0.50 + (k === 1 ? 0.16 : 0.04), ti * 31 + li * 13 + k * 7), popMats[(ti + li + k) % popMats.length]);
        cl.scale.set(1.32, 0.58, 1.18);
        cl.position.set(pt.x + (k - 1) * 0.28, pt.y + 0.18 + (k % 2) * 0.14, pt.z + (1 - k) * 0.22);
        cl.rotation.set(k * 0.5, li * 0.7, 0.2);
        cl.castShadow = true; tg.add(cl);
      }
    });
    tg.position.set(px, 0.4, pz); tg.scale.setScalar(sc); root.add(tg);
  });

  // Twin Han Mother-and-Child Que Gate Towers (汉阙子母双观)
  [-13.5, 13.5].forEach((qx) => {
    const que = createHanQueTower(ctx, qx < 0 ? -1 : 1);
    que.position.set(qx, 0, 2); root.add(que);
    registerLantern(root, qx, 12.2, 5.5, 2.0, 28, 0xff8d2e);
    addGlowHalo(ctx, root, qx, 12.2, 5.5, 0xff8d2e, 2.27, 0.3);
  });

  // Han Imperial Banners flanking the Silk Road Gate
  const flags = [];
  [-9.5, 9.5].forEach((fx, idx) => {
    const wf = createWineFlag(ctx, idx === 0 ? '大汉' : '丝路', '#7d1c14', '#ffe59c');
    wf.group.position.set(fx, 0, 10); wf.group.scale.set(1.25, 1.35, 1.25); root.add(wf.group);
    flags.push({ cloth: wf.cloth, phase: idx * 1.4 });
  });

  // Hexi Corridor Han Great Wall Beacon Tower at [34, 0, 6] (matches curation pin!)
  const beacon = createHanBeaconTower(ctx);
  beacon.group.position.set(34, 0, 6);
  root.add(beacon.group);

  // Sculpted Silk Road Bactrian Camel Caravan + Envoys & Lantern Bearers
  const caravan = new THREE.Group();
  const camels = [];
  const cargoColors = [0xa43422, 0x266b64, 0x8a5c1c, 0x7c2238, 0x2a4f78, 0x9c3c1e];
  for (let i = 0; i < 6; i++) {
    const c = createSculptedCamel(ctx, cargoColors[i % cargoColors.length]);
    const xOff = (i % 2 === 0 ? -2.4 : 2.4) + Math.sin(i * 1.3) * 0.4;
    const zPos = 10 + i * 5.2;
    c.group.position.set(xOff, 0.16, zPos);
    c.group.rotation.y = Math.PI; // facing toward Weiyang Palace / Westward Gate
    caravan.add(c.group);
    camels.push({ ...c, phase: i * 1.1 });

    // Place a robed Silk Road merchant / Han envoy guide every 2 camels
    if (i % 2 === 0) {
      const guide = createCaravanMerchant(ctx, i === 0 ? 0x821e16 : 0x2e4a62, true);
      guide.position.set(xOff + (xOff < 0 ? -1.45 : 1.45), 0.16, zPos - 2.1);
      guide.rotation.y = Math.PI;
      caravan.add(guide);
    }
  }
  root.add(caravan);
  registerLantern(root, 0, 4.2, 20, 1.8, 28, 0xff9a38);

  activeUpdaters.push((t) => {
    caravan.position.z = Math.sin(t * 0.18) * 3.8;
    camels.forEach((c) => {
      c.legs.forEach((l) => { l.mesh.rotation.x = Math.sin(t * 2.8 + c.phase + l.phase) * 0.24; });
    });
    flags.forEach((f) => { f.cloth.rotation.y = Math.sin(t * 2.2 + f.phase) * 0.18; });
    beacon.fire.scale.y = 0.88 + Math.sin(t * 6.5) * 0.18;
    beacon.smokeWisps.forEach((w) => {
      const cyc = (t * 0.22 + w.phase) % 1;
      w.sp.position.y = 14.5 + cyc * 18.0;
      w.sp.position.x = Math.sin(t * 0.8 + w.phase * 6) * (0.6 + cyc * 2.2);
      w.sp.material.opacity = Math.sin(cyc * Math.PI) * 0.36;
    });
  });

  // V6.2 Solid Stepped Stone Stairway Balustrades flanking Weiyang Palace Steps (未央宫御道石阶护栏)
  for (let s = 0; s < 14; s++) {
    const f = (s + 0.5) / 14;
    const h = 8.2 * f;
    const z = -6 - f * 15.5;
    [-6.6, 6.6].forEach((px) => {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.72, h + 0.95, 1.25), MAT.stone);
      cheek.position.set(px, (h + 0.95) * 0.5, z); cheek.castShadow = true; root.add(cheek);
      if (s % 4 === 0 || s === 13) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), MAT.goldTrim);
        cap.position.set(px, h + 1.12, z); root.add(cap);
      }
    });
  }

  // V6.2 Twin Han Bronze Terrace Braziers on First Terrace Wings (未央宫高台青铜烽火盆)
  [-21, 21].forEach((bx, bi) => {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 2.2), MAT.stone);
    ped.position.set(bx, 4.4 + 0.42, -21); root.add(ped);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.72, 1.15, 12), MAT.bronze);
    bowl.position.set(bx, 4.4 + 1.4, -21); root.add(bowl);
    const emberBed = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.72, 0.16, 12), new THREE.MeshBasicMaterial({ color: 0xa62a10 }));
    emberBed.position.set(bx, 4.4 + 1.94, -21); root.add(emberBed);
    const fire = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.38, 10), new THREE.MeshBasicMaterial({ color: 0xff6a18, transparent: true, opacity: 0.86 }));
    fire.position.set(bx, 4.4 + 2.52, -21); root.add(fire);
    const fireCore = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.86, 8), new THREE.MeshBasicMaterial({ color: 0xffd158, transparent: true, opacity: 0.94 }));
    fireCore.position.set(bx, 4.4 + 2.34, -21); root.add(fireCore);
    addGlowHalo(ctx, root, bx, 4.4 + 2.6, -21, 0xff8228, 2.81, 0.33);
    registerLantern(root, bx, 4.4 + 3.0, -21, 1.8, 30, 0xff8c2c);
    activeUpdaters.push((t) => { fire.scale.y = 0.85 + Math.sin(t * 7.2 + bi * 2) * 0.2; });
  });

  // V6.2 Hexi Corridor Han Great Wall Rammed-Earth Rampart extending from Beacon Tower (河西汉长城边墙)
  const wallSeg = new THREE.Mesh(new THREE.BoxGeometry(46, 4.6, 2.6), MAT.rammedEarth);
  wallSeg.position.set(57, 2.1, 2); wallSeg.rotation.y = 0.16; wallSeg.castShadow = true; root.add(wallSeg);
  for (let m = 0; m < 12; m++) {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.95, 0.72), MAT.stone);
    merlon.position.set(39 + m * 3.4, 4.85, 4.8 - m * 0.55); root.add(merlon);
  }

  // V6.2 Drifting Silk Road Golden Desert Sand Motes (丝路大漠流沙微尘)
  const sandCount = 140;
  const sandPGeo = new THREE.BufferGeometry();
  const sandPPos = new Float32Array(sandCount * 3);
  for (let i = 0; i < sandCount; i++) {
    sandPPos[i * 3] = (Math.random() - 0.5) * 90;
    sandPPos[i * 3 + 1] = 0.8 + Math.random() * 18;
    sandPPos[i * 3 + 2] = -20 + Math.random() * 68;
  }
  sandPGeo.setAttribute('position', new THREE.BufferAttribute(sandPPos, 3));
  root.add(new THREE.Points(sandPGeo, new THREE.PointsMaterial({
    color: 0xffd088, map: MAT.glowTex, size: 0.56, transparent: true, opacity: 0.78,
    blending: THREE.AdditiveBlending, depthWrite: false
  })));
  activeUpdaters.push((t, dt) => {
    const sp = sandPGeo.attributes.position.array;
    for (let i = 0; i < sandCount; i++) {
      sp[i * 3] += dt * (1.2 + (i % 4) * 0.3);
      sp[i * 3 + 1] += Math.sin(t * 1.1 + i) * dt * 0.2;
      if (sp[i * 3] > 45) sp[i * 3] = -45;
    }
    sandPGeo.attributes.position.needsUpdate = true;
  });

  // V7.2 Imperial Crimson-Gold Carpeted Runner on Weiyang Palace Grand Staircase (未央宫赤金织锦御道)
  for (let s = 0; s < 14; s++) {
    const f = (s + 0.5) / 14;
    const h = 8.2 * f + 0.08;
    const z = -6 - f * 15.5;
    const runner = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 1.26), MAT.crimson);
    runner.position.set(0, h, z); root.add(runner);
    [-2.16, 2.16].forEach((rx) => {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 1.26), MAT.goldTrim);
      trim.position.set(rx, h + 0.01, z); root.add(trim);
    });
  }

  // V7.2 Four Han Yulin Imperial Halberd Guards flanking the Silk Road Gate (大汉羽林郎持戟仪仗)
  [[-7.2, 1.2], [7.2, 1.2], [-7.2, 6.2], [7.2, 6.2]].forEach(([gx, gz]) => {
    const hg = new THREE.Group();
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.32, 8), MAT.crimson);
    robe.position.y = 0.66; robe.castShadow = true; hg.add(robe);
    const armor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.54, 8), MAT.qinBlack);
    armor.position.y = 1.05; hg.add(armor);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshStandardMaterial({ color: 0xe2bc98, roughness: 0.78 }));
    head.position.y = 1.48; hg.add(head);
    const helm = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.24, 8), MAT.goldTrim);
    helm.position.y = 1.66; hg.add(helm);
    const halberd = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 3.2, 6), MAT.darkWood);
    halberd.position.set(gx < 0 ? 0.28 : -0.28, 1.6, 0.1); hg.add(halberd);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.42, 4), MAT.goldTrim);
    tip.position.set(gx < 0 ? 0.28 : -0.28, 3.25, 0.1); hg.add(tip);
    hg.position.set(gx, 0.15, gz);
    hg.rotation.y = gx < 0 ? Math.PI * 0.42 : -Math.PI * 0.42;
    root.add(hg);
  });

  // V12.0 High-Poly Silk Road Desert Post-Station Felt Yurt with Timber Doorframe, Toono Crown & Tripod Cauldron Campfire (丝路大漠驿站穹庐毡帐与篝火高模)
  const yurt = new THREE.Group();
  const yBase = new THREE.Mesh(new THREE.CylinderGeometry(2.92, 3.08, 0.22, 16), MAT.stone);
  yBase.position.y = 0.11; yurt.add(yBase);
  const yWall = new THREE.Mesh(new THREE.CylinderGeometry(2.64, 2.78, 1.76, 16), MAT.plaster);
  yWall.position.y = 1.06; yWall.castShadow = true; yurt.add(yWall);
  [0.52, 1.58, 1.88].forEach((by, bi) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(2.74 - bi * 0.04, bi === 1 ? 0.09 : 0.05, 6, 18).rotateX(Math.PI / 2), bi === 2 ? MAT.goldTrim : MAT.crimson);
    band.position.y = by; yurt.add(band);
  });
  const yRoof = new THREE.Mesh(new THREE.ConeGeometry(2.92, 1.62, 16), MAT.plaster);
  yRoof.position.y = 2.68; yRoof.castShadow = true; yurt.add(yRoof);
  const toono = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.08, 8, 16).rotateX(Math.PI / 2), MAT.crimson);
  toono.position.y = 3.24; yurt.add(toono);
  const toonoCap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), MAT.goldTrim);
  toonoCap.position.y = 3.58; yurt.add(toonoCap);
  // V17.2 Eight radiating crimson-gold yurt roof ribs (穹庐八道彩漆伞骨) & gilded doorway arch with flanking lanterns
  for (let ri = 0; ri < 8; ri++) {
    const a = (ri / 8) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.52, 3.24, sa * 0.52),
      new THREE.Vector3(ca * 1.76, 2.58, sa * 1.76),
      new THREE.Vector3(ca * 2.90, 1.88, sa * 2.90)
    ]);
    yurt.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 5, 0.042, 5, false), ri % 2 === 0 ? MAT.crimson : MAT.goldTrim));
  }
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.54, 1.28), MAT.crimson);
  doorFrame.position.set(2.64, 0.96, 0); yurt.add(doorFrame);
  const doorLintel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 1.52), MAT.goldTrim);
  doorLintel.position.set(2.68, 1.76, 0); yurt.add(doorLintel);
  const yDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.36), MAT.windowGlow);
  yDoor.position.set(2.79, 0.92, 0); yDoor.rotation.y = Math.PI / 2; yurt.add(yDoor);
  [-0.78, 0.78].forEach((dz) => {
    const dl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.22, 6), MAT.lantern);
    dl.position.set(2.86, 1.52, dz); yurt.add(dl);
    const dlCap = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.08, 6), MAT.goldTrim);
    dlCap.position.set(2.86, 1.66, dz); yurt.add(dlCap);
  });
  // Campfire ring with crossed timber logs, tripod & hanging bronze cauldron
  const fireBase = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.88, 0.24, 10), MAT.stone);
  fireBase.position.set(4.1, 0.12, 1.2); yurt.add(fireBase);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.95, 6), MAT.darkWood);
    pole.position.set(4.1 + Math.cos(a) * 0.42, 0.96, 1.2 + Math.sin(a) * 0.42);
    pole.rotation.set(Math.sin(a) * 0.34, 0, -Math.cos(a) * 0.34); yurt.add(pole);
  }
  const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), MAT.bronze);
  kettle.position.set(4.1, 1.05, 1.2); yurt.add(kettle);
  const campFlame = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.96, 8), MAT.lantern);
  campFlame.position.set(4.1, 0.62, 1.2); yurt.add(campFlame);
  addGlowHalo(ctx, yurt, 4.1, 0.85, 1.2, 0xff8a2c, 2.38, 0.34);
  yurt.position.set(-22.5, 0.35, 15.5); yurt.rotation.y = 0.25; root.add(yurt);
  registerLantern(root, -18.5, 2.2, 16.5, 1.6, 24, 0xff8a2c);

  // V7.7 Zhang Qian Imperial Envoy Chariot at Head of Caravan & East-Dune Oasis Well Station (张骞持节轺车与大漠甘泉井亭)
  const envoyChariot = createHanEnvoyChariot(ctx);
  envoyChariot.position.set(0, 0.16, 4.2);
  root.add(envoyChariot);

  const oasisWell = createHanOasisWellStation(ctx);
  oasisWell.position.set(18.5, 0.35, 15.2);
  oasisWell.rotation.y = -0.35;
  root.add(oasisWell);
  registerLantern(root, 18.5, 3.1, 15.8, 1.5, 22, 0xff9434);


  // V8.2 Weiyang Terrace Bronze Armillary Spheres, Han Cavalry Escorts & Silk Road Trading Stall (浑天仪、大汉骠骑与丝路互市)
  const armillarySpheres = [];
  [-11.5, 11.5].forEach((ax, ai) => {
    const hanArmillary = createHanBronzeArmillarySphere(ctx);
    hanArmillary.position.set(ax, 8.2, -23.2);
    root.add(hanArmillary);
    armillarySpheres.push({ rings: hanArmillary.rings, dir: ai === 0 ? 1 : -1 });
  });
  activeUpdaters.push((t) => {
    armillarySpheres.forEach((a) => { a.rings.rotation.y = t * 0.25 * a.dir; });
  });

  [[-6.4, 12.5, 1], [6.4, 12.5, -1], [-6.4, 20.5, 1], [6.4, 20.5, -1]].forEach(([cx, cz, side]) => {
    const hanCavalry = createHanCavalryEscort(ctx, side);
    hanCavalry.position.set(cx, 0.16, cz);
    hanCavalry.rotation.y = Math.PI + (side > 0 ? -0.15 : 0.15);
    root.add(hanCavalry);
  });

  const silkMarketStall = createSilkRoadMarketStall(ctx);
  const stallPlinth = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.8, 4.4), MAT.rammedEarth);
  stallPlinth.position.set(0, -0.90, 0);
  stallPlinth.receiveShadow = true;
  silkMarketStall.add(stallPlinth);
  const stallRim = new THREE.Mesh(new THREE.BoxGeometry(6.05, 0.18, 4.65), MAT.stone);
  stallRim.position.set(0, 0.02, 0);
  silkMarketStall.add(stallRim);
  silkMarketStall.position.set(16.2, 0.25, 22.8);
  silkMarketStall.rotation.y = -0.68;
  root.add(silkMarketStall);
  registerLantern(root, 16.2, 2.8, 22.8, 1.6, 24, 0xff9a38);


  // V8.7 Han Bronze Galloping Horse ("马踏飞燕") Monument & Western Regions Sogdian Merchant Camp
  const hanGallopingHorse = createHanGallopingHorseMonument(ctx);
  hanGallopingHorse.position.set(-13.2, 0.18, 10.5);
  hanGallopingHorse.rotation.y = 0.42;
  root.add(hanGallopingHorse);
  registerLantern(root, -13.2, 2.5, 11.2, 1.4, 22, 0xff9a38);

  const westernCamp = createWesternMerchantCamp(ctx);
  // Compute exact desert dune height at (24.2, 18.8) so tent sits flush on the dune crest
  const wx = 24.2, wz = 18.8;
  const wRoadClear = Math.min(1, Math.max(0, (Math.abs(wx) - 12) / 14));
  const wPalClear = Math.min(1, Math.max(0, (wz + 12) / 16));
  const wDuneY = (Math.sin(wx * 0.04 + wz * 0.035) * 3.4 + Math.cos(wx * 0.075 - wz * 0.05) * 1.6) * wRoadClear * wPalClear;
  const campPad = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.2, 3.8), MAT.rammedEarth);
  campPad.position.y = -0.56;
  westernCamp.add(campPad);
  westernCamp.position.set(wx, wDuneY + 0.12, wz);
  westernCamp.rotation.y = -0.52;
  root.add(westernCamp);
  registerLantern(root, wx, wDuneY + 2.8, wz + 0.8, 1.5, 22, 0xff9a38);


  // V9.2 Weiyang Terrace Twin Bronze Immortal Dew-Basin Pillars, Silk Tribute Cart & Frontier V-Formation Wild Geese
  [-16.8, 16.8].forEach((dx) => {
    const dewPillar = createV92HanDewBasinPillar(ctx);
    dewPillar.position.set(dx, 8.2, -23.0);
    root.add(dewPillar);
    addGlowHalo(ctx, root, dx, 14.3, -23.0, 0xffc864, 1.51, 0.23);
  });

  const v92SilkCart = createV92SilkTributeCart(ctx);
  v92SilkCart.position.set(-10.8, 0.16, 17.6);
  v92SilkCart.rotation.y = 0.24;
  root.add(v92SilkCart);
  registerLantern(root, -9.2, 2.2, 18.6, 1.4, 20, 0xff9a38);

  const v92HanGeese = [];
  for (let gi = 0; gi < 7; gi++) {
    const goose = createV92WildGoose();
    const rank = gi === 0 ? 0 : Math.ceil(gi / 2);
    const side = gi === 0 ? 0 : (gi % 2 === 1 ? -1 : 1);
    goose.scale.setScalar(1.05 - rank * 0.04);
    root.add(goose);
    v92HanGeese.push({
      mesh: goose,
      offX: side * rank * 2.2,
      offZ: -rank * 2.1,
      offY: rank * 0.35,
      phase: gi * 0.65
    });
  }

  activeUpdaters.push((t) => {
    const leadAngle = t * 0.14 + 0.55;
    const leadX = Math.cos(leadAngle) * 34;
    const leadZ = -22 + Math.sin(leadAngle) * 18;
    const leadY = 23.5 + Math.sin(t * 0.5) * 0.9;
    const dirX = -Math.sin(leadAngle) * 34;
    const dirZ = Math.cos(leadAngle) * 18;
    const yaw = Math.atan2(dirX, dirZ);
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    v92HanGeese.forEach((gItem) => {
      const gx = leadX + gItem.offX * cosY + gItem.offZ * sinY;
      const gz = leadZ - gItem.offX * sinY + gItem.offZ * cosY;
      const gy = leadY + gItem.offY + Math.sin(t * 1.4 + gItem.phase) * 0.25;
      gItem.mesh.position.set(gx, gy, gz);
      gItem.mesh.rotation.y = yaw;
      const flap = Math.sin(t * 5.2 + gItem.phase) * 0.42;
      gItem.mesh.userData.wL.rotation.z = flap;
      gItem.mesh.userData.wR.rotation.z = -flap;
    });
  });

  addSunShafts(ctx, root, 5, 76, 72);
  addLayeredMountains(root, 175, 235, 0x7c5c42, 52);
  addMistCloud(ctx, root, 10, 96, 96, 4.8);
}
