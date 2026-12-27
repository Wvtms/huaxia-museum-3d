import * as THREE from 'three';
import { createRealisticHead, createRealisticFigure } from '../assets/humanoid.js';
import { createShaderWater, addSunShafts } from '../engine/shaders.js';
import { createChineseHall, createCurvedChineseRoof, createPlaque, createWineFlag, addGlowHalo, addTerraceRailing } from '../assets/architecture.js';
import { addLayeredMountains, addMistCloud } from '../assets/nature.js';

// Procedural Sculpted Ming Fu-Ship Curved Hull (郑和宝船高翘曲面福船船体)
// V10.6 High-Poly Ming Treasure Ship Hull with Sculpted Pearl-Holding Dragon Bowsprit, Foredeck Zheng He Statue & Openwork Gunwales
function createSculptedTreasureHull(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const len = 54, maxW = 14.6, hullH = 6.8;
  const segZ = 28, segU = 14;
  const positions = [], uvs = [], indices = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const tz = iz / segZ; // 0 (stern) -> 1 (bow)
    const z = (tz - 0.5) * len;

    // Authentic Ming Fu-ship beam taper (wide midship, fuller transom stern, sharp rising prow)
    let halfW;
    if (tz > 0.65) {
      const f = (tz - 0.65) / 0.35;
      halfW = maxW * 0.5 * Math.pow(1 - f * 0.88, 0.72);
    } else if (tz < 0.2) {
      const f = (0.2 - tz) / 0.2;
      halfW = maxW * 0.5 * (1 - f * 0.22);
    } else {
      halfW = maxW * 0.5;
    }

    // Authentic sheer curve: prow sweeps high (+3.6m), stern rises (+2.2m)
    const sheer = Math.pow(Math.max(0, tz - 0.55) / 0.45, 1.9) * 3.6 + Math.pow(Math.max(0, 0.4 - tz) / 0.4, 1.8) * 2.2;
    const keelLift = Math.pow(Math.max(0, tz - 0.68) / 0.32, 2.0) * 2.6;

    for (let iu = 0; iu <= segU; iu++) {
      const tu = iu / segU;
      const angle = (tu - 0.5) * Math.PI;
      const x = Math.sin(angle) * halfW * (0.86 + 0.14 * Math.abs(Math.sin(angle)));
      const yBottom = 0.2 + keelLift;
      const yTop = hullH + sheer;
      const y = yBottom + (1 - Math.cos(angle)) * (yTop - yBottom);

      positions.push(x, y, z);
      uvs.push(tz * 6, tu * 2);
    }
  }
  const stride = segU + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iz * stride + iu, b = a + 1, c = a + stride, d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const hullGeo = new THREE.BufferGeometry();
  hullGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  hullGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  hullGeo.setIndex(indices);
  hullGeo.computeVertexNormals();

  const hullMat = MAT.darkWood.clone();
  hullMat.side = THREE.DoubleSide;
  const hullMesh = new THREE.Mesh(hullGeo, hullMat);
  hullMesh.castShadow = true; hullMesh.receiveShadow = true;
  g.add(hullMesh);

  // Main Planked Deck & Watertight Bulkhead Hatches (水密隔舱甲板与木格舱盖)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.35, 42), MAT.warmWood);
  deck.position.set(0, 6.65, -2.5); deck.receiveShadow = true; g.add(deck);

  // Foredeck raised forecastle with gilded balustrade (高翘艏楼与镂空栏杆)
  const foreDeck = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.35, 11), MAT.warmWood);
  foreDeck.position.set(0, 8.2, 20.5); foreDeck.rotation.x = -0.18; g.add(foreDeck);
  [-3.85, 3.85].forEach((fx) => {
    const fRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 10.6), MAT.goldTrim);
    fRail.position.set(fx, 9.28, 20.5); fRail.rotation.x = -0.18; g.add(fRail);
    for (let fz = 16; fz <= 24.5; fz += 2.1) {
      const fPost = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 1.05, 6), MAT.crimson);
      fPost.position.set(fx, 8.75 + (fz - 20.5) * 0.18, fz); g.add(fPost);
    }
    // Foredeck hanging glowing naval palace lanterns with gilded caps, base rings & crimson tassels (船艏航海宫灯)
    const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.35, 6), MAT.crimson);
    lPost.position.set(fx * 0.96, 10.1, 24.4); g.add(lPost);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.22, 6), MAT.goldTrim);
    lCap.position.set(fx * 0.96, 11.34, 24.4); g.add(lCap);
    const lGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.56, 6), MAT.lantern);
    lGlow.position.set(fx * 0.96, 10.95, 24.4); g.add(lGlow);
    const lBase = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.032, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    lBase.position.set(fx * 0.96, 10.67, 24.4); g.add(lBase);
    const lTas = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 6), MAT.crimson);
    lTas.position.set(fx * 0.96, 10.50, 24.4); g.add(lTas);
    addGlowHalo(ctx, g, fx * 0.96, 10.95, 24.4, 0xffaa42, 1.94, 0.3);
  });

  // Admiral Zheng He Centerpiece Statue on Foredeck overlooking the Sea (三宝太监郑和立像)
  const zh = new THREE.Group();
  const zhRobe = new THREE.MeshStandardMaterial({ color: 0xa81f18, roughness: 0.45, metalness: 0.22 });
  const zhCloak = new THREE.MeshStandardMaterial({ color: 0x1c283e, roughness: 0.58 });
  const zhSkin = new THREE.MeshStandardMaterial({ color: 0xe6be98, roughness: 0.68 });
  const zhSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 1.38, 14), zhRobe);
  zhSkirt.position.y = 0.69; zh.add(zhSkirt);
  const zhTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.88, 12), zhRobe);
  zhTorso.position.y = 1.72; zh.add(zhTorso);
  const zhBadge = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.36), MAT.goldTrim);
  zhBadge.position.set(0, 1.76, 0.06); zh.add(zhBadge);
  const zhBelt = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.055, 8, 16).rotateX(Math.PI / 2), MAT.goldTrim);
  zhBelt.position.y = 1.36; zh.add(zhBelt);
  const zhCape = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.58, 1.55, 10, 1, true, Math.PI * 0.65, Math.PI * 0.7), zhCloak);
  zhCape.position.set(0, 1.38, -0.06); zh.add(zhCape);
  // V16.2 Upgraded Zheng He sculpted realistic head + Ming official gauze cap (三宝太监郑和写实头雕与乌纱帽)
  const zhHead = createRealisticHead({ skinHex: '#c89e7c', hasBeard: false, isTerracotta: false });
  zhHead.position.set(0, 2.40, 0.02); zh.add(zhHead);
  const zhHat = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.30, 10), MAT.qinBlack);
  zhHat.position.set(0, 2.68, 0); zh.add(zhHat);
  const zhHatGold = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.028, 6, 12), MAT.goldTrim);
  zhHatGold.rotation.x = Math.PI / 2; zhHatGold.position.set(0, 2.55, 0); zh.add(zhHatGold);
  const zhHatFin = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.085, 0.09), MAT.qinBlack);
  zhHatFin.position.set(0, 2.64, -0.06); zh.add(zhHatFin);
  // Outstretched right arm holding gilded command baton pointing to horizon
  const zhRArm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.82, 8), zhRobe);
  zhRArm.position.set(0.38, 1.98, 0.32); zhRArm.rotation.x = 1.05; zhRArm.rotation.z = -0.22; zh.add(zhRArm);
  const baton = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.95, 6), MAT.goldTrim);
  baton.position.set(0.46, 2.24, 0.78); baton.rotation.x = 1.05; zh.add(baton);
  zh.position.set(0, 9.05, 22.8);
  g.add(zh);

  // Watertight compartment hatch coamings with timber planking slats & lashed cargo crates (水密隔舱盖与货箱)
  [-6, 4, 13].forEach((hz) => {
    const hatch = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.58, 3.7), MAT.darkWood);
    hatch.position.set(0, 7.06, hz); hatch.castShadow = true; g.add(hatch);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(4.78, 0.16, 3.98), MAT.crimson);
    rim.position.set(0, 7.38, hz); g.add(rim);
    for (let sx = -1.8; sx <= 1.8; sx += 0.9) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 3.65), MAT.goldTrim);
      slat.position.set(sx, 7.48, hz); g.add(slat);
    }
  });

  // V16.2 High-Poly Crimson-Gold Gunwale Railings, Gilded Hull Wales, Hinged Gunport Shutters & Naval Storm Lanterns (宝船朱漆鎏金船舷、护舷金带、炮窗盖板与走马宫灯)
  [-6.2, 6.2].forEach((rx) => {
    const sgn = Math.sign(rx);
    const lowerBulwark = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 38), MAT.crimson);
    lowerBulwark.position.set(rx, 7.05, -2); g.add(lowerBulwark);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 38), MAT.goldTrim);
    topRail.position.set(rx, 7.92, -2); g.add(topRail);
    // Twin gilded exterior hull wale strakes hugging the outer dark timber hull (船舷双道鎏金护舷带)
    [5.45, 6.42].forEach((wy) => {
      const wale = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 36.5), MAT.goldTrim);
      wale.position.set(rx + sgn * 0.72, wy, -2.2); g.add(wale);
    });
    for (let pz = -20; pz <= 16; pz += 3.0) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.18), MAT.crimson);
      post.position.set(rx, 7.58, pz); g.add(post);
      const pFin = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), MAT.goldTrim);
      pFin.position.set(rx, 8.06, pz); g.add(pFin);
    }
    // 5 pairs of warm Ming naval storm-lanterns mounted on gilded davits along the bulwarks (船舷防风走马宫灯)
    [-17, -8.5, 0, 8.5, 15.5].forEach((lz) => {
      const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.65, 6), MAT.crimson);
      lPole.position.set(rx, 8.72, lz); g.add(lPole);
      const lBody = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.44, 6), MAT.lantern);
      lBody.position.set(rx + sgn * 0.12, 9.36, lz); g.add(lBody);
      const lRoof = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 6), MAT.goldTrim);
      lRoof.position.set(rx + sgn * 0.12, 9.66, lz); g.add(lRoof);
      addGlowHalo(ctx, g, rx + sgn * 0.12, 9.36, lz, 0xff9a36, 1.4, 0.24);
    });
    for (let cz = -14; cz <= 12; cz += 6.5) {
      const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.34, 0.62), MAT.darkWood);
      carriage.position.set(rx - sgn * 0.42, 6.98, cz); g.add(carriage);
      const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.23, 2.05, 10).rotateZ(Math.PI / 2), MAT.bronze);
      cannon.position.set(rx + sgn * 0.58, 7.22, cz); g.add(cannon);
      const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 12).rotateY(Math.PI / 2), MAT.goldTrim);
      muzzleRing.position.set(rx + sgn * 1.56, 7.22, cz); g.add(muzzleRing);
      // Hinged crimson-and-gold Ming naval gunport shutter raised above each cannon (炮窗朱漆金边盖板)
      const shutterFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 1.05), MAT.crimson);
      shutterFrame.position.set(rx + sgn * 0.78, 5.95, cz); g.add(shutterFrame);
      const shutterGold = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.96, 1.12), MAT.goldTrim);
      shutterGold.position.set(rx + sgn * 0.75, 5.95, cz); g.add(shutterGold);
      const shutterLid = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.10, 0.98), MAT.crimson);
      shutterLid.position.set(rx + sgn * 1.08, 6.45, cz);
      shutterLid.rotation.z = sgn * 0.32; g.add(shutterLid);
    }
  });

  // Gilded Ming Ocean-Guarding Dragon Eyes (画龙点睛宝船眼)
  [-2.6, 2.6].forEach((ex) => {
    const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.15, 10, 20), MAT.goldTrim);
    eyeRing.position.set(ex, 6.95, 23.2);
    eyeRing.rotation.y = ex > 0 ? 0.45 : -0.45;
    g.add(eyeRing);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), MAT.qinBlack);
    pupil.position.set(ex * 1.02, 6.95, 23.25); g.add(pupil);
  });

  // V23.3 Museum-Grade Ming Imperial Carved Gilded Dragon-Head Bowsprit ("大明金龙戏珠船艏" 高模精雕)
  const dGoldMain = new THREE.MeshStandardMaterial({ color: 0xd4a442, roughness: 0.30, metalness: 0.86 });
  const dGoldDeep = new THREE.MeshStandardMaterial({ color: 0x9c6e26, roughness: 0.38, metalness: 0.82 });
  const dGoldBright = new THREE.MeshStandardMaterial({ color: 0xf2cb6c, roughness: 0.24, metalness: 0.90 });
  const dCrimson = new THREE.MeshStandardMaterial({ color: 0xa81f18, roughness: 0.48, metalness: 0.22 });
  const dMouthDark = new THREE.MeshStandardMaterial({ color: 0x4a0d0a, roughness: 0.65, metalness: 0.12 });
  const dIvory = new THREE.MeshStandardMaterial({ color: 0xfff3d8, roughness: 0.26, metalness: 0.14 });
  const dPupil = new THREE.MeshStandardMaterial({ color: 0x120a05, roughness: 0.12, metalness: 0.35 });

  // 1. Sinuous S-Curved Dragon Neck with Sculpted Cloud Collar, Ventral Belly Scales & Swept Flame Dorsal Fins
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 8.95, 25.0),
    new THREE.Vector3(0, 10.25, 26.8),
    new THREE.Vector3(0, 11.45, 28.4),
    new THREE.Vector3(0, 12.28, 29.55)
  ]);
  const dNeck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 22, 0.36, 14, false), dGoldMain);
  dNeck.castShadow = true; g.add(dNeck);

  // Carved crimson-gold cloud collar where dragon neck emerges from prow
  const prowCollar = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.12, 10, 18), dCrimson);
  prowCollar.position.set(0, 9.25, 25.45); prowCollar.rotation.x = -0.68; g.add(prowCollar);
  const prowCollarGold = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.055, 8, 18), dGoldBright);
  prowCollarGold.position.set(0, 9.35, 25.58); prowCollarGold.rotation.x = -0.68; g.add(prowCollarGold);

  // Overlapping ventral belly-scale plates (龙腹鳞甲) & swept flame dorsal fin blades (龙脊烈焰背鳍)
  for (let si = 0; si < 9; si++) {
    const t = 0.12 + si * 0.098;
    const pt = neckCurve.getPoint(t);
    const tang = neckCurve.getTangent(t);
    const pitch = Math.atan2(tang.y, tang.z);
    // Ventral gilded scale plate wrapping underside of neck
    const scalePlate = new THREE.Mesh(new THREE.TorusGeometry(0.375, 0.045, 8, 14, Math.PI * 1.1), dGoldDeep);
    scalePlate.position.copy(pt);
    scalePlate.rotation.x = -pitch + Math.PI / 2;
    scalePlate.rotation.z = Math.PI;
    g.add(scalePlate);
    // Swept crimson & gold flame dorsal fin along top ridge
    if (si < 8) {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.54, 6), si % 2 === 0 ? dCrimson : dGoldBright);
      fin.scale.set(0.45, 1.0, 1.25);
      fin.position.set(pt.x, pt.y + 0.38, pt.z - 0.18);
      fin.rotation.x = -0.92;
      g.add(fin);
    }
  }

  // 2. Sculpted Ming Imperial Dragon Head Group (彻底告别方块嘴，雕镂威严龙首)
  const dHead = new THREE.Group();
  dHead.position.set(0, 12.42, 29.75);
  dHead.rotation.x = -0.06;
  g.add(dHead);

  // Muscular imperial dragon cranium & sculpted cheekbones
  const dSkull = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 14), dGoldMain);
  dSkull.scale.set(0.92, 0.88, 1.18); dSkull.castShadow = true; dHead.add(dSkull);
  [-0.36, 0.36].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), dGoldDeep);
    cheek.scale.set(0.85, 0.82, 1.28); cheek.position.set(cx, -0.08, 0.22); dHead.add(cheek);
  });

  // Sculpted arched dragon nasal bridge + upturned Ruyi-cloud nose (如意云头龙鼻)
  const snoutBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.82, 14).rotateX(Math.PI / 2), dGoldMain);
  snoutBridge.scale.set(1.06, 0.72, 1.0);
  snoutBridge.position.set(0, 0.04, 0.68); snoutBridge.castShadow = true; dHead.add(snoutBridge);
  // Upturned Ruyi-cloud nose tip & twin flared nostrils
  const ruyiNose = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), dGoldBright);
  ruyiNose.scale.set(1.25, 0.88, 0.92); ruyiNose.position.set(0, 0.14, 1.04); dHead.add(ruyiNose);
  [-0.18, 0.18].forEach((nx) => {
    const flare = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.036, 8, 12), dGoldBright);
    flare.position.set(nx, 0.12, 1.08); flare.rotation.y = nx > 0 ? 0.55 : -0.55; dHead.add(flare);
    const hole = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), dMouthDark);
    hole.position.set(nx * 1.06, 0.12, 1.11); dHead.add(hole);
  });

  // Sculpted roaring open lower jaw, crimson mouth cavity & 4 curved ivory-gold fangs (张口露獠牙)
  const mouthCavity = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), dMouthDark);
  mouthCavity.scale.set(0.95, 0.65, 1.45); mouthCavity.position.set(0, -0.14, 0.60); dHead.add(mouthCavity);
  const lowerJaw = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.30, 0.78, 12).rotateX(Math.PI / 2), dGoldDeep);
  lowerJaw.scale.set(1.02, 0.54, 1.0);
  lowerJaw.position.set(0, -0.34, 0.62); lowerJaw.rotation.x = 0.32; lowerJaw.castShadow = true; dHead.add(lowerJaw);
  const chinLip = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), dGoldBright);
  chinLip.scale.set(1.18, 0.65, 0.95); chinLip.position.set(0, -0.46, 0.98); dHead.add(chinLip);

  // 4 curved fangs (upper pair + lower pair)
  [-0.19, 0.19].forEach((fx) => {
    const uFang = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.24, 8), dIvory);
    uFang.position.set(fx, -0.12, 0.95); uFang.rotation.x = Math.PI - 0.16; dHead.add(uFang);
    const lFang = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.20, 8), dIvory);
    lFang.position.set(fx * 0.86, -0.32, 0.88); lFang.rotation.x = 0.20; dHead.add(lFang);
  });

  // Fierce swirling flame-cloud eyebrow ridges & glowing dragon eyes with dark pupils (火焰云眉与炯炯龙目)
  [-1, 1].forEach((s) => {
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.14, 0.28, 0.46),
      new THREE.Vector3(s * 0.36, 0.38, 0.36),
      new THREE.Vector3(s * 0.50, 0.32, 0.10),
      new THREE.Vector3(s * 0.46, 0.42, -0.18),
    ]);
    dHead.add(new THREE.Mesh(new THREE.TubeGeometry(browCurve, 12, 0.068, 8, false), dGoldBright));
    const eyeSocket = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.035, 8, 14), dGoldDeep);
    eyeSocket.position.set(s * 0.34, 0.20, 0.38); eyeSocket.rotation.y = s * 0.72; dHead.add(eyeSocket);
    const dEye = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), MAT.lantern);
    dEye.position.set(s * 0.36, 0.20, 0.40); dHead.add(dEye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), dPupil);
    pupil.scale.set(0.55, 1.15, 0.65); pupil.position.set(s * 0.43, 0.20, 0.45); dHead.add(pupil);
  });

  // Sweeping Branched Stag-Antler Dragon Horns (双枝分叉鹿角龙角)
  [-1, 1].forEach((s) => {
    const mainHorn = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.22, 0.38, -0.06),
      new THREE.Vector3(s * 0.42, 0.78, -0.44),
      new THREE.Vector3(s * 0.52, 1.18, -0.92),
      new THREE.Vector3(s * 0.44, 1.48, -1.24),
    ]);
    dHead.add(new THREE.Mesh(new THREE.TubeGeometry(mainHorn, 14, 0.058, 8, false), dGoldBright));
    // Forward secondary antler tine
    const tine1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.40, 0.76, -0.42),
      new THREE.Vector3(s * 0.56, 1.04, -0.34),
      new THREE.Vector3(s * 0.62, 1.24, -0.22),
    ]);
    dHead.add(new THREE.Mesh(new THREE.TubeGeometry(tine1, 8, 0.036, 6, false), dGoldBright));
    // Upper rear antler tine
    const tine2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.50, 1.06, -0.78),
      new THREE.Vector3(s * 0.68, 1.28, -0.96),
    ]);
    dHead.add(new THREE.Mesh(new THREE.TubeGeometry(tine2, 6, 0.030, 6, false), dGoldBright));
    // Pointed swept-back dragon ear
    const dEar = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.38, 8), dGoldMain);
    dEar.scale.set(0.55, 1.0, 0.85);
    dEar.position.set(s * 0.44, 0.26, -0.24);
    dEar.rotation.set(-0.95, 0, -s * 0.52);
    dHead.add(dEar);
  });

  // Lush Layered Swept-Back Imperial Dragon Mane Locks (12缕层叠烈焰龙鬃)
  for (let mi = 0; mi < 12; mi++) {
    const ma = (mi / 12) * Math.PI * 2;
    const lockCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ma) * 0.42, Math.sin(ma) * 0.36, -0.18),
      new THREE.Vector3(Math.cos(ma) * 0.62, Math.sin(ma) * 0.52, -0.58),
      new THREE.Vector3(Math.cos(ma) * 0.52, Math.sin(ma) * 0.44 - 0.10, -0.96),
    ]);
    const lockMat = mi % 3 === 0 ? dCrimson : (mi % 2 === 0 ? dGoldBright : dGoldMain);
    dHead.add(new THREE.Mesh(new THREE.TubeGeometry(lockCurve, 10, 0.068, 7, false), lockMat));
  }

  // Long Undulating Double-Curve Gilded Dragon Whiskers (双弧长飘龙须)
  [-1, 1].forEach((s) => {
    const wCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.24, 0.04, 0.96),
      new THREE.Vector3(s * 0.82, 0.22, 0.72),
      new THREE.Vector3(s * 1.26, -0.06, 0.22),
      new THREE.Vector3(s * 1.48, 0.16, -0.45),
    ]);
    dHead.add(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 14, 0.030, 6, false), dGoldBright));
  });

  // Royal Crimson Silk Tassel beneath Dragon Jaw with Gilded Lotus Cap & Splayed Fringe
  const jawRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.032, 8, 12).rotateX(Math.PI / 2), dGoldBright);
  jawRing.position.set(0, -0.58, 0.58); dHead.add(jawRing);
  const bellCap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 10), dGoldMain);
  bellCap.position.set(0, -0.68, 0.58); dHead.add(bellCap);
  const jawTasCore = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.16, 0.95, 10), dCrimson);
  jawTasCore.position.set(0, -1.16, 0.58); dHead.add(jawTasCore);

  // Glowing Flaming Sea Pearl held in Dragon Jaws (金龙戏火焰夜明珠)
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), MAT.lantern);
  pearl.position.set(0, -0.14, 1.18); dHead.add(pearl);
  const pearlHaloRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 8, 18), dGoldBright);
  pearlHaloRing.position.set(0, -0.14, 1.18); pearlHaloRing.rotation.y = Math.PI / 2; dHead.add(pearlHaloRing);
  addGlowHalo(ctx, g, 0, 12.26, 30.92, 0xffe082, 1.85, 0.36);

  // Twin Heavy Ming Iron Fluke Anchors lashed to Bow Cheeks
  [-3.8, 3.8].forEach((ax) => {
    const ag = new THREE.Group();
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 8), MAT.qinBlack);
    ag.add(shank);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.18, 0.18), MAT.darkWood);
    stock.position.y = 0.85; ag.add(stock);
    const fluke = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.085, 8, 14, Math.PI), MAT.qinBlack);
    fluke.position.y = -0.95; fluke.rotation.z = Math.PI; ag.add(fluke);
    const aRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.048, 6, 12), MAT.goldTrim);
    aRing.position.y = 1.32; ag.add(aRing);
    ag.position.set(ax, 7.6, 21.8); ag.rotation.y = ax > 0 ? 0.5 : -0.5;
    g.add(ag);
    const chainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ax, 8.85, 21.8),
      new THREE.Vector3(ax * 1.04, 9.25, 22.1),
      new THREE.Vector3(Math.sign(ax) * 3.85, 9.48, 22.3)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 8, 0.045, 5, false), MAT.goldTrim));
  });

  return g;
}

// Curved Billowing Chinese Bamboo-Batten Junk Sail (蝠翼竹桁硬帆)
function createChineseBattenedSail(ctx, width, height, cantY = 0.22) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const segX = 10, segY = 12;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const xn = x / (width * 0.5); // -1..1
    const yn = (y + height * 0.5) / height; // 0..1
    // Authentic junk sail tapers slightly toward top and billows forward with the wind
    const topTaper = 1.0 - yn * 0.22;
    const belly = Math.cos(xn * Math.PI * 0.5) * Math.sin(yn * Math.PI) * 1.55;
    pos.setXYZ(i, x * topTaper, y, belly);
  }
  geo.computeVertexNormals();

  // V21.9 Ming Woven Crimson-Silk Sailcloth Texture with Panel Seams & Imperial "大明" Gilded Crest
  if (!ctx._mingSailMatCache) {
    const mkSailMat = (withCrest) => {
      const cv = document.createElement('canvas');
      cv.width = 512; cv.height = 512;
      const c = cv.getContext('2d');
      const gr = c.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, '#a82218');
      gr.addColorStop(0.5, '#961c14');
      gr.addColorStop(1, '#7a150f');
      c.fillStyle = gr;
      c.fillRect(0, 0, 512, 512);
      // Vertical stitched sailcloth seams
      c.strokeStyle = 'rgba(42, 8, 5, 0.28)';
      c.lineWidth = 2;
      for (let x = 64; x < 512; x += 64) {
        c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 512); c.stroke();
      }
      // Subtle horizontal batten fold shading
      for (let y = 0; y <= 512; y += 85) {
        const bg = c.createLinearGradient(0, y - 14, 0, y + 14);
        bg.addColorStop(0, 'rgba(35, 6, 4, 0)');
        bg.addColorStop(0.5, 'rgba(35, 6, 4, 0.26)');
        bg.addColorStop(1, 'rgba(35, 6, 4, 0)');
        c.fillStyle = bg;
        c.fillRect(0, y - 14, 512, 28);
      }
      if (withCrest) {
        // Gilded Ming imperial cloud-dragon medallion & "大明" calligraphy
        c.save();
        c.translate(256, 236);
        c.strokeStyle = '#e8bd62';
        c.lineWidth = 7;
        c.beginPath(); c.arc(0, 0, 96, 0, Math.PI * 2); c.stroke();
        c.lineWidth = 3;
        c.beginPath(); c.arc(0, 0, 82, 0, Math.PI * 2); c.stroke();
        // 8 gilded auspicious cloud dots around the ring
        c.fillStyle = '#f2cc74';
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          c.beginPath(); c.arc(Math.cos(a) * 89, Math.sin(a) * 89, 4.5, 0, Math.PI * 2); c.fill();
        }
        c.fillStyle = '#f5d484';
        c.font = 'bold 68px "Noto Serif SC", "Songti SC", "STSong", serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('大明', 0, 4);
        c.restore();
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.MeshStandardMaterial({
        map: tex, roughness: 0.78, metalness: 0.06, side: THREE.DoubleSide
      });
    };
    ctx._mingSailMatCache = { main: mkSailMat(true), plain: mkSailMat(false) };
  }
  const sailMesh = new THREE.Mesh(geo, width >= 7.5 ? ctx._mingSailMatCache.main : ctx._mingSailMatCache.plain);
  sailMesh.castShadow = true;
  g.add(sailMesh);

  // V11.2 7 Curved Billowing Bamboo Battens conforming flush to sail belly + Sheet Rigging Lines (贴帆曲面竹桁与缭绳索具)
  for (let b = 0; b <= 6; b++) {
    const yn = b / 6;
    const by = -height * 0.5 + yn * height;
    const halfW = (width * (1.0 - yn * 0.22)) * 0.5 + 0.18;
    const bPts = [];
    for (let s = 0; s <= 8; s++) {
      const xn = -1 + (s / 8) * 2;
      const bz = Math.cos(xn * Math.PI * 0.5) * Math.sin(yn * Math.PI) * 1.56 + 0.04;
      bPts.push(new THREE.Vector3(xn * halfW, by, bz));
    }
    const batten = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bPts), 12, 0.068, 6, false),
      MAT.bamboo
    );
    g.add(batten);
    // Brass sheet-line attachment rings & diagonal sail sheet lines (帆耳铜环与拉帆缭绳)
    if (b >= 1 && b <= 5) {
      const sheetPts = [
        new THREE.Vector3(halfW, by, 0.05),
        new THREE.Vector3(halfW + 0.85, by - 1.2, -0.8),
        new THREE.Vector3(halfW * 0.4, -height * 0.52, -1.6)
      ];
      const sheetLine = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sheetPts), 8, 0.024, 4, false),
        MAT.bamboo
      );
      g.add(sheetLine);
    }
  }
  // Vertical gilded leech trim strips along both curved sail edges
  [-1, 1].forEach((side) => {
    const edgePts = [];
    for (let s = 0; s <= 8; s++) {
      const yn = s / 8;
      const ey = -height * 0.5 + yn * height;
      const ex = side * (width * (1.0 - yn * 0.22)) * 0.5;
      edgePts.push(new THREE.Vector3(ex, ey, 0.04));
    }
    const trim = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edgePts), 10, 0.055, 5, false),
      MAT.goldTrim
    );
    g.add(trim);
  });

  // V21.9 Top-Yard Gilded End-Caps (emblem now woven flush onto the curved sailcloth)
  if (width >= 7.5) {
    const topHalfW = (width * 0.78) * 0.5 + 0.24;
    [-topHalfW, topHalfW].forEach((tx) => {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 6), MAT.goldTrim);
      cap.rotation.z = tx > 0 ? -Math.PI / 2 : Math.PI / 2;
      cap.position.set(tx, height * 0.5, 0.05);
      g.add(cap);
    });
  }

  g.rotation.y = cantY;
  return g;
}

// V11.2 High-Poly Ming Timber Shipbuilding Gantry Crane with X-Bracing, Winch Drum & Rigged Timber Load (明代龙江船坞桁架辘轳龙门吊高模)
function createTimberGantryCrane(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Four sturdy braced timber legs resting on carved stone pier footings (石磉柱础与四根大木立柱)
  [[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2], [3.2, 3.2]].forEach(([lx, lz]) => {
    const footing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 1.15), MAT.stone);
    footing.position.set(lx, 0.36, lz); footing.castShadow = true; g.add(footing);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.34, 16.5, 8), MAT.darkWood);
    leg.position.set(lx, 8.25, lz); leg.castShadow = true; g.add(leg);
    // V16.9 Forged bronze structural strap bands encircling gantry legs at each cross-beam tier
    [5.5, 11.0, 15.8].forEach((sy) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.32 - sy * 0.004, 0.04, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
      band.position.set(lx, sy, lz); g.add(band);
    });
  });

  // Horizontal framing beams + wooden worker walkway deck at y=11.0 with safety railings
  [5.5, 11.0, 15.8].forEach((by) => {
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.38, 0.38), MAT.warmWood);
    b1.position.set(0, by, -3.2); g.add(b1);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.38, 0.38), MAT.warmWood);
    b2.position.set(0, by, 3.2); g.add(b2);
    const b3 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 7.2), MAT.warmWood);
    b3.position.set(-3.2, by, 0); g.add(b3);
    const b4 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 7.2), MAT.warmWood);
    b4.position.set(3.2, by, 0); g.add(b4);
  });

  // Diagonal Timber X-Bracing Trusses across lower & middle bays (明代大木剪刀斜撑桁架)
  const addBrace = (p1, p2) => {
    const v1 = new THREE.Vector3(...p1), v2 = new THREE.Vector3(...p2);
    const dist = v1.distanceTo(v2);
    const mid = v1.clone().add(v2).multiplyScalar(0.5);
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, dist, 6), MAT.warmWood);
    brace.position.copy(mid);
    brace.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v2.clone().sub(v1).normalize());
    g.add(brace);
  };
  [[0.6, 5.5], [5.5, 11.0]].forEach(([y0, y1]) => {
    addBrace([-3.2, y0, 3.2], [3.2, y1, 3.2]);
    addBrace([3.2, y0, 3.2], [-3.2, y1, 3.2]);
    addBrace([-3.2, y0, -3.2], [3.2, y1, -3.2]);
    addBrace([3.2, y0, -3.2], [-3.2, y1, -3.2]);
    addBrace([-3.2, y0, -3.2], [-3.2, y1, 3.2]);
    addBrace([3.2, y0, -3.2], [3.2, y1, 3.2]);
  });

  // Upper Winch House Deck + Heavy Wooden Windlass Drum & Spoked Wheel (上层辘轳绞盘平台)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.24, 6.8), MAT.darkWood);
  deck.position.set(0, 11.2, 0); deck.castShadow = true; g.add(deck);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 3.8, 12).rotateX(Math.PI / 2), MAT.warmWood);
  drum.position.set(0, 12.6, 0); g.add(drum);
  const ropeCoil = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 2.2, 12).rotateX(Math.PI / 2), MAT.bamboo);
  ropeCoil.position.set(0, 12.6, 0); g.add(ropeCoil);
  // V13.6 Perimeter timber safety railings on winch deck (y=11.2) + spoked windlass wheels with bronze hubs
  [-3.25, 3.25].forEach((s) => {
    const rX = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.12, 0.12), MAT.warmWood);
    rX.position.set(0, 12.15, s); g.add(rX);
    const rZ = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 6.6), MAT.warmWood);
    rZ.position.set(s, 12.15, 0); g.add(rZ);
    // V18.2 Gilded bronze top handrail trim on winch-house safety railings (绞盘台护栏鎏金顶条)
    const rXg = new THREE.Mesh(new THREE.BoxGeometry(6.64, 0.045, 0.15), MAT.goldTrim);
    rXg.position.set(0, 12.23, s); g.add(rXg);
    const rZg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.045, 6.64), MAT.goldTrim);
    rZg.position.set(s, 12.23, 0); g.add(rZg);
    [-1.6, 0, 1.6].forEach((k) => {
      const pX = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.92, 0.10), MAT.darkWood);
      pX.position.set(k, 11.72, s); g.add(pX);
      const pZ = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.92, 0.10), MAT.darkWood);
      pZ.position.set(s, 11.72, k); g.add(pZ);
    });
  });
  [-2.05, 2.05].forEach((wz) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.085, 6, 16), MAT.darkWood);
    wheel.position.set(0, 12.6, wz); g.add(wheel);
    // V18.2 Gilded bronze outer hoop reinforcing windlass spoked wheels (辘轳大轮外沿鎏金包铁箍)
    const wRim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.032, 6, 18), MAT.goldTrim);
    wRim.position.set(0, 12.6, wz); g.add(wRim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.24, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    hub.position.set(0, 12.6, wz); g.add(hub);
    for (let sp = 0; sp < 4; sp++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.10, 0.09), MAT.warmWood);
      spoke.position.set(0, 12.6, wz); spoke.rotation.z = (sp / 4) * Math.PI; g.add(spoke);
    }
  });

  // Cantilevered Crane Jib Arm + Backstay Tension Cables + Dual Pulley Block & Rigged Nanmu Keel Log
  const jib = new THREE.Mesh(new THREE.BoxGeometry(15.8, 0.56, 0.56), MAT.darkWood);
  jib.position.set(4.2, 16.6, 0); jib.rotation.z = 0.16; jib.castShadow = true; g.add(jib);
  addBrace([3.2, 11.2, 0], [9.2, 17.4, 0]);
  // V16.9 Backstay guy-cable + stone counterweight anchor block & pulley-tip night-work lantern
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.15, 1.6), MAT.stone);
  counter.position.set(-4.2, 11.8, 0); g.add(counter);
  const backStay = new THREE.CatmullRomCurve3([
    new THREE.Vector3(10.8, 17.7, 0),
    new THREE.Vector3(0, 18.2, 0),
    new THREE.Vector3(-4.2, 12.2, 0)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(backStay, 8, 0.042, 5, false), MAT.bamboo));
  // V18.2 Forged gilded clamp bands along crane jib arm & gilded cap/tassel on tip lantern (吊臂铜铁包箍与臂端工灯金盖朱穗)
  [1.2, 5.2, 8.8].forEach((jx) => {
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.64, 0.64), MAT.goldTrim);
    clamp.position.set(jx, 16.6 + (jx - 4.2) * 0.16, 0); clamp.rotation.z = 0.16; g.add(clamp);
  });
  const tipLan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.36, 6), MAT.lantern);
  tipLan.position.set(11.6, 17.2, 0); g.add(tipLan);
  const tipCap = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.14, 6), MAT.goldTrim);
  tipCap.position.set(11.6, 17.44, 0); g.add(tipCap);
  const tipTas = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 6), MAT.crimson);
  tipTas.position.set(11.6, 16.92, 0); g.add(tipTas);
  addGlowHalo(ctx, g, 11.6, 17.2, 0, 0xff9a38, 1.51, 0.3);
  // Twin pulley sheaves & iron hook
  const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12).rotateX(Math.PI / 2), MAT.bronze);
  pulley.position.set(10.8, 17.5, 0); g.add(pulley);
  [-0.14, 0.14].forEach((rz) => {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 7.1, 6), MAT.bamboo);
    rope.position.set(10.8, 13.95, rz); g.add(rope);
  });
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 6, 12, Math.PI * 1.35), MAT.bronze);
  hook.position.set(10.8, 10.75, 0); hook.rotation.z = Math.PI * 0.85; g.add(hook);
  // Dual rope slings cradling giant nanmu keel beam
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 6.6, 10).rotateX(Math.PI / 2), MAT.warmWood);
  log.position.set(10.8, 10.15, 0); log.castShadow = true; g.add(log);
  [-1.6, 1.6].forEach((sz) => {
    const sling = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.055, 6, 12), MAT.bamboo);
    sling.position.set(10.8, 10.15, sz); g.add(sling);
  });

  // Warm Shipyard Work Lantern hanging beneath winch deck (船坞工棚暖光提灯)
  const lan = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), MAT.lantern);
  lan.scale.set(1, 1.32, 1);
  lan.position.set(0, 10.55, 3.25); g.add(lan);
  addGlowHalo(ctx, g, 0, 10.55, 3.35, 0xff9838, 1.84, 0.3);

  // V13.6 Stone pier bronze collars, gilded eave Queti braces & 4 hanging shipyard eave lanterns
  [[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2], [3.2, 3.2]].forEach(([lx, lz]) => {
    const sx = Math.sign(lx), sz = Math.sign(lz);
    const collar = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.12, 1.24), MAT.bronze);
    collar.position.set(lx, 0.76, lz); g.add(collar);
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.96), MAT.goldTrim);
    brace.position.set(lx + sx * 0.36, 15.85, lz + sz * 0.36);
    brace.rotation.y = Math.atan2(sx, sz); brace.rotation.x = 0.52; g.add(brace);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 5), MAT.goldTrim);
    cord.position.set(sx * 3.85, 15.92, sz * 3.85); g.add(cord);
    const cLan = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.46, 6), MAT.lantern);
    cLan.position.set(sx * 3.85, 15.48, sz * 3.85); g.add(cLan);
    const cCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.16, 6), MAT.goldTrim);
    cCap.position.set(sx * 3.85, 15.76, sz * 3.85); g.add(cCap);
    const cTas = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 6), MAT.crimson);
    cTas.position.set(sx * 3.85, 15.16, sz * 3.85); g.add(cTas);
  });
  // Protective small tile roof cap over winch house + V18.2 gilded bronze roof spire finial (龙门吊顶棚鎏金宝顶)
  const cap = createCurvedChineseRoof(ctx, 8.4, 8.4, 1.8, MAT.greyTile, MAT.goldTrim);
  cap.position.set(0, 16.2, 0); g.add(cap);
  const roofSpire = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), MAT.goldTrim);
  roofSpire.position.set(0, 18.08, 0); g.add(roofSpire);
  const roofTip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 8), MAT.goldTrim);
  roofTip.position.set(0, 18.42, 0); g.add(roofTip);

  return g;
}


// V12.3 High-Poly Ming Bronze Naval Cannon on Stepped Four-Wheel Carriage & Iron Shot Pile (大明水师四轮步架青铜火炮高模)
function createMingNavalCannon(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  // Stepped wooden naval gun carriage cheeks & transom
  const bed = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 1.24), MAT.darkWood);
  bed.position.y = 0.22; g.add(bed);
  [-0.30, 0.30].forEach((cx) => {
    const cheek1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 1.18), MAT.darkWood);
    cheek1.position.set(cx, 0.38, -0.02); cheek1.castShadow = true; g.add(cheek1);
    const cheek2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.20, 0.78), MAT.crimson);
    cheek2.position.set(cx, 0.56, 0.14); g.add(cheek2);
  });
  // Four solid wooden naval truck wheels with bronze hubs
  [[-0.42, 0.36], [0.42, 0.36], [-0.42, -0.38], [0.42, -0.38]].forEach(([wx, wz]) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.10, 12).rotateZ(Math.PI / 2), MAT.darkWood);
    wheel.position.set(wx, 0.18, wz); g.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.13, 8).rotateZ(Math.PI / 2), MAT.bronze);
    hub.position.set(wx, 0.18, wz); g.add(hub);
  });
  // Tapered LatheGeometry bronze cannon barrel with breech cascabel & reinforcing astragal rings
  const barrelPts = [
    new THREE.Vector2(0.01, -0.92), new THREE.Vector2(0.09, -0.84), new THREE.Vector2(0.06, -0.76),
    new THREE.Vector2(0.19, -0.70), new THREE.Vector2(0.17, -0.15), new THREE.Vector2(0.14, 0.42),
    new THREE.Vector2(0.16, 0.72), new THREE.Vector2(0.12, 0.80), new THREE.Vector2(0.07, 0.80)
  ];
  const barrel = new THREE.Mesh(new THREE.LatheGeometry(barrelPts, 14).rotateX(Math.PI / 2), MAT.bronze);
  barrel.position.set(0, 0.62, 0.18); barrel.castShadow = true; g.add(barrel);
  [-0.36, 0.18, 0.68].forEach((rz, idx) => {
    const rRad = [0.182, 0.156, 0.162][idx];
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rRad, 0.026, 6, 14), MAT.goldTrim);
    ring.position.set(0, 0.62, 0.18 + rz); g.add(ring);
  });
  // Trunnion bar & pyramid of 3 cast-iron cannonballs beside carriage
  const trunnion = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.82, 8).rotateZ(Math.PI / 2), MAT.bronze);
  trunnion.position.set(0, 0.62, 0.12); g.add(trunnion);
  [[0.62, 0.09, -0.22], [0.80, 0.09, -0.22], [0.71, 0.23, -0.22]].forEach(([bx, by, bz]) => {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), MAT.qinBlack);
    ball.position.set(bx, by, bz); g.add(ball);
  });
  return g;
}

// V10.0 High-Poly Ming Naval Officer & Shipyard Artisan Figure (大明水师官兵与船工高模)
function createMingCrewFigure(robeHex = 0x8e241b, hasHelm = false) {
  return createRealisticFigure({
    robeHex,
    style: hasHelm ? 'imperial_guard' : 'ming_admiral',
    scale: hasHelm ? 1.02 : 1.0
  });
}


// V24.3 Museum-Grade Ming 24-Azimuth Water-Compass Binnacle & Celestial Star-Sighting Armillary (郑和二十四向牵星过洋水罗盘浑仪台高模)
function createNavigationCompassTable(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe4b24e, roughness: 0.24, metalness: 0.88 });
  const bronzeDark = new THREE.MeshStandardMaterial({ color: 0x4b3824, roughness: 0.38, metalness: 0.74 });
  const lacquerRed = new THREE.MeshStandardMaterial({ color: 0x8e1b18, roughness: 0.42, metalness: 0.16 });
  const poolMat = new THREE.MeshStandardMaterial({ color: 0x165268, roughness: 0.14, metalness: 0.35 });

  // Procedural 512x512 Ming 24-Azimuth Compass Rose Dial CanvasTexture (二十四山向水罗盘盘面)
  const dialCanvas = document.createElement('canvas');
  dialCanvas.width = 512; dialCanvas.height = 512;
  const dc = dialCanvas.getContext('2d');
  dc.fillStyle = '#f2e3bf';
  dc.fillRect(0, 0, 512, 512);
  const cx = 256, cy = 256;
  // Concentric antique compass rings
  [244, 224, 174, 130, 88].forEach((r, idx) => {
    dc.beginPath();
    dc.arc(cx, cy, r, 0, Math.PI * 2);
    dc.fillStyle = idx === 4 ? '#154b60' : (idx % 2 === 0 ? '#ead6a4' : '#f6ead0');
    dc.fill();
    dc.lineWidth = idx === 0 ? 6 : 2.5;
    dc.strokeStyle = idx === 0 ? '#7a4b14' : '#8c241b';
    dc.stroke();
  });
  // 24 Chinese Azimuth Bearings (二十四山向)
  const bearings = ['子','癸','丑','艮','寅','甲','卯','乙','辰','巽','巳','丙','午','丁','未','坤','申','庚','酉','辛','戌','乾','亥','壬'];
  dc.textAlign = 'center';
  dc.textBaseline = 'middle';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
    dc.beginPath();
    dc.moveTo(cx + Math.cos(a) * 130, cy + Math.sin(a) * 130);
    dc.lineTo(cx + Math.cos(a) * 244, cy + Math.sin(a) * 244);
    dc.strokeStyle = i % 6 === 0 ? '#9c1c16' : 'rgba(92,58,24,0.65)';
    dc.lineWidth = i % 6 === 0 ? 2.5 : 1.2;
    dc.stroke();

    const mid = a + Math.PI / 24;
    dc.save();
    dc.translate(cx + Math.cos(mid) * 198, cy + Math.sin(mid) * 198);
    dc.rotate(mid + Math.PI / 2);
    dc.font = 'bold 24px serif';
    dc.fillStyle = i % 6 === 0 ? '#a81812' : '#2c1e12';
    dc.fillText(bearings[i], 0, 0);
    dc.restore();
  }
  // Inner Bagua 8-direction markers
  const bagua = ['坎','艮','震','巽','离','坤','兑','乾'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    dc.save();
    dc.translate(cx + Math.cos(a) * 108, cy + Math.sin(a) * 108);
    dc.rotate(a + Math.PI / 2);
    dc.font = 'bold 20px serif';
    dc.fillStyle = '#7c2218';
    dc.fillText(bagua[i], 0, 0);
    dc.restore();
  }
  // Heavenly Pool cardinal crosshair
  dc.strokeStyle = '#e8c468';
  dc.lineWidth = 2;
  dc.beginPath();
  dc.moveTo(cx - 72, cy); dc.lineTo(cx + 72, cy);
  dc.moveTo(cx, cy - 72); dc.lineTo(cx, cy + 72);
  dc.stroke();

  const dialTex = new THREE.CanvasTexture(dialCanvas);
  dialTex.colorSpace = THREE.SRGBColorSpace;
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex, roughness: 0.36, metalness: 0.14,
    emissive: 0x3a260a, emissiveIntensity: 0.22
  });

  // 1. Stepped Octagonal Timber & Bronze Plinth + Carved Crimson Binnacle Pedestal (八角须弥仪座)
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.04, 0.16, 8), MAT.darkWood);
  plinth.position.y = 0.08; plinth.receiveShadow = true; plinth.castShadow = true; g.add(plinth);
  const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.028, 6, 8).rotateX(Math.PI / 2), goldMat);
  plinthTrim.position.y = 0.16; g.add(plinthTrim);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.74, 0.78, 8), lacquerRed);
  base.position.y = 0.55; base.castShadow = true; g.add(base);
  const waist = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.044, 8, 16).rotateX(Math.PI / 2), goldMat);
  waist.position.y = 0.54; g.add(waist);

  // Four S-curved bronze dragon-scroll cabriole bracket legs with hanging crimson tassels (四足青铜螭龙卷草柱)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const dx = Math.cos(a), dz = Math.sin(a);
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dx * 0.86, 0.14, dz * 0.86),
      new THREE.Vector3(dx * 0.78, 0.48, dz * 0.78),
      new THREE.Vector3(dx * 0.64, 0.78, dz * 0.64),
      new THREE.Vector3(dx * 0.80, 0.98, dz * 0.80)
    ]);
    const leg = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 12, 0.056, 8, false), bronzeDark);
    leg.castShadow = true; g.add(leg);
    const scrollBoss = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), goldMat);
    scrollBoss.position.set(dx * 0.82, 0.96, dz * 0.82); g.add(scrollBoss);
    const tas = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.22, 6), lacquerRed);
    tas.position.set(dx * 0.84, 0.78, dz * 0.84); g.add(tas);
  }

  // 2. Sculpted Gilded-Bronze Compass Bowl, 24-Azimuth Dial & Floating Magnetic Fish-Needle (天池指南鱼磁针)
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.68, 0.20, 24), bronzeDark);
  bowl.position.y = 1.02; bowl.castShadow = true; g.add(bowl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.068, 10, 28).rotateX(Math.PI / 2), goldMat);
  rim.position.y = 1.12; g.add(rim);
  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.026, 8, 20).rotateX(Math.PI / 2), goldMat);
  innerRim.position.y = 1.14; g.add(innerRim);

  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.79, 32).rotateX(-Math.PI / 2), dialMat);
  dial.position.y = 1.13; g.add(dial);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20).rotateX(-Math.PI / 2), poolMat);
  pool.position.y = 1.136; g.add(pool);

  // Double-pointed Ming magnetic needle (red south tip + dark iron north tail + brass pivot cap)
  const southPtr = new THREE.Mesh(new THREE.ConeGeometry(0.046, 0.42, 4).rotateX(Math.PI / 2), lacquerRed);
  southPtr.position.set(0, 1.175, 0.21); g.add(southPtr);
  const northPtr = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.42, 4).rotateX(-Math.PI / 2), bronzeDark);
  northPtr.position.set(0, 1.175, -0.21); g.add(northPtr);
  const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), goldMat);
  pivot.position.set(0, 1.18, 0); g.add(pivot);

  // 3. Intersecting Gilded Celestial Armillary Meridian Arcs & Star-Sighting Alidade (牵星浑仪双环与窥衡)
  const meridianA = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.032, 8, 28, Math.PI), goldMat);
  meridianA.position.y = 1.12; g.add(meridianA);
  const meridianB = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.024, 8, 28, Math.PI), bronzeDark);
  meridianB.position.y = 1.12; meridianB.rotation.y = Math.PI / 2; g.add(meridianB);
  const zenithPearl = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), MAT.lantern);
  zenithPearl.position.set(0, 1.98, 0); g.add(zenithPearl);
  // Slanted sighting alidade bar (牵星窥管)
  const alidade = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.32, 8), goldMat);
  alidade.position.set(0, 1.48, 0); alidade.rotation.z = 0.62; g.add(alidade);
  [-0.64, 0.64].forEach((s) => {
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.04), goldMat);
    vane.position.set(-Math.sin(0.62) * s, 1.48 + Math.cos(0.62) * s, 0);
    vane.rotation.z = 0.62; g.add(vane);
  });

  addGlowHalo(ctx, g, 0, 1.48, 0, 0xffb84d, 1.15, 0.22);
  return g;
}

// V7.7 Ming Supply Tender Sampan loaded with Silk & Porcelain Crates (长江补给驳船舢板)
// V13.1 High-Poly Curved Ming Supply Lighter with Upturned Prows, Woven-Bamboo Awning & Porcelain Cargo (明代漕运补给驳船高模)
function createMingSupplySampan(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x422a1b, roughness: 0.86 });
  const porcelainMat = new THREE.MeshStandardMaterial({ color: 0xdfe8f4, roughness: 0.22, metalness: 0.12 });
  // Tapered curved boat hull with upturned bow & stern prows
  const midHull = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.88, 5.4), hullMat);
  midHull.position.y = 0.36; midHull.castShadow = true; g.add(midHull);
  [-1, 1].forEach((sz) => {
    const prow = new THREE.Mesh(new THREE.ConeGeometry(1.32, 2.4, 4).rotateY(Math.PI / 4).rotateX(sz * Math.PI / 2), hullMat);
    prow.scale.set(1.0, 0.44, 1.0);
    prow.position.set(0, 0.56, sz * 3.6); prow.rotation.x = sz * -0.18; g.add(prow);
  });
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.14, 5.6), MAT.goldTrim);
  trim.position.y = 0.82; g.add(trim);
  // Arched woven-bamboo cargo awning (乌篷货舱棚) + stacked cargo crates & porcelain jars
  const awning = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 3.2, 12, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), MAT.darkWood);
  awning.scale.set(1.0, 0.86, 1.0); awning.position.set(0, 0.86, 0.6); awning.castShadow = true; g.add(awning);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.88, 1.8), MAT.crimson);
  crate.position.set(0, 1.18, -1.6); g.add(crate);
  [-0.52, 0.52].forEach((jx) => {
    const jar = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), porcelainMat);
    jar.scale.set(1.0, 1.32, 1.0); jar.position.set(jx, 1.12, -2.9); g.add(jar);
  });
  // Bow navigation lantern pole
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.2, 6), MAT.darkWood);
  pole.position.set(0, 1.75, -3.5); g.add(pole);
  const lan = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), MAT.lantern);
  lan.scale.set(1, 1.32, 1); lan.position.set(0, 2.85, -3.5); g.add(lan);
  addGlowHalo(ctx, g, 0, 2.85, -3.5, 0xff9636, 1.73, 0.32);
  return g;
}

// V7.7 Heavy Ming Forged-Iron Ship Anchor & Timber Capstan Winch on Drydock Quay (龙江船坞铁锚与绞盘)
function createQuayAnchorCapstan(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const baseStone = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.18, 0.24, 10), MAT.stone);
  baseStone.position.y = 0.12; g.add(baseStone);
  const capstan = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.86, 1.55, 12), MAT.darkWood);
  capstan.position.y = 0.92; capstan.castShadow = true; g.add(capstan);
  // Coiled hemp hawser rope wound around capstan barrel
  for (let r = 0; r < 4; r++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.79 - r * 0.03, 0.065, 6, 16), MAT.bamboo);
    coil.rotation.x = Math.PI / 2; coil.position.y = 0.56 + r * 0.15; g.add(coil);
  }
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.90, 0.74, 0.26, 12), MAT.goldTrim);
  capTop.position.y = 1.76; g.add(capTop);
  // V19.2 Gilded stone-base coping ring, capstan crown rim & anchor stock reinforcement bands
  const stoneRim = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.038, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
  stoneRim.position.y = 0.25; g.add(stoneRim);
  const crownRim = new THREE.Mesh(new THREE.TorusGeometry(0.91, 0.036, 6, 14).rotateX(Math.PI / 2), MAT.crimson);
  crownRim.position.y = 1.89; g.add(crownRim);
  // V17.6 Gilded capstan crown boss, bronze handle end-caps & taut hawser line to iron anchor
  const capFinial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), MAT.bronze);
  capFinial.scale.set(1.0, 0.65, 1.0); capFinial.position.y = 1.94; g.add(capFinial);
  [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].forEach((a) => {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.3, 6).rotateZ(Math.PI / 2), MAT.warmWood);
    bar.position.y = 1.48; bar.rotation.y = a; g.add(bar);
    [-1.65, 1.65].forEach((d) => {
      const capEnd = new THREE.Mesh(new THREE.SphereGeometry(0.072, 6, 6), MAT.goldTrim);
      capEnd.position.set(Math.cos(a) * d, 1.48, -Math.sin(a) * d); g.add(capEnd);
    });
  });
  const hawser = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.76, 0.85, 0.15),
    new THREE.Vector3(1.52, 1.48, 0.25),
    new THREE.Vector3(2.22, 2.52, 0.30)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(hawser, 10, 0.042, 6, false), MAT.bamboo));
  // Giant leaning Ming forged-iron anchor with wooden stock & mooring ring
  const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.75, 8), MAT.qinBlack);
  shank.position.set(1.72, 1.22, 0.3); shank.rotation.z = 0.35; g.add(shank);
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.22, 1.45), MAT.darkWood);
  stock.position.set(2.08, 2.20, 0.3); stock.rotation.z = 0.35; g.add(stock);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 12), MAT.bronze);
  ring.position.set(2.22, 2.52, 0.3); g.add(ring);
  // V13.6 Bronze pawl-ring base, 8 vertical capstan whelp ribs, forged triangular anchor palm flukes & coiled deck rope
  const pawlRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.06, 6, 16).rotateX(Math.PI / 2), MAT.bronze);
  pawlRing.position.y = 0.28; g.add(pawlRing);
  for (let w = 0; w < 8; w++) {
    const a = (w / 8) * Math.PI * 2;
    const whelp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.25, 0.14), MAT.warmWood);
    whelp.position.set(Math.cos(a) * 0.78, 0.94, Math.sin(a) * 0.78);
    whelp.rotation.y = -a; g.add(whelp);
  }
  const flukes = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.10, 6, 14, Math.PI), MAT.qinBlack);
  flukes.position.set(1.28, 0.35, 0.3); flukes.rotation.z = Math.PI + 0.35; g.add(flukes);
  [-0.72, 0.72].forEach((fx) => {
    const palm = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 4), MAT.qinBlack);
    palm.position.set(1.28 + fx, 0.56, 0.3); palm.rotation.z = fx > 0 ? -0.4 : 0.4; g.add(palm);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), MAT.goldTrim);
    tip.position.set(1.28 + fx * 1.06, 0.74, 0.3); g.add(tip);
  });
  [-0.45, 0.45].forEach((sz) => {
    const sBand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.09), MAT.goldTrim);
    sBand.position.set(2.08, 2.20, 0.3 + sz); sBand.rotation.z = 0.35; g.add(sBand);
  });
  for (let cr = 0; cr < 3; cr++) {
    const stackCoil = new THREE.Mesh(new THREE.TorusGeometry(0.46 - cr * 0.05, 0.075, 6, 14).rotateX(Math.PI / 2), MAT.bamboo);
    stackCoil.position.set(-1.35, 0.08 + cr * 0.13, 0.65); g.add(stackCoil);
  }
  return g;
}


// V25.2 Museum-Grade Ming Tianfei Lingying Imperial Stele Pavilion: Carved 1024x1600 Calligraphy Stele, Twin-Dragon Arch Crown, Sculpted Bixi Tortoise & Xuande Bronze Censer Altar (大明宣德六年《天妃灵应之记》御碑亭高模精雕)
function createTianfeiStelePavilion(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b84c, roughness: 0.24, metalness: 0.88 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x4c3720, roughness: 0.36, metalness: 0.78 });
  const graniteMat = new THREE.MeshStandardMaterial({ color: 0x5c6266, roughness: 0.68, metalness: 0.14 });
  const bixiStoneMat = new THREE.MeshStandardMaterial({ color: 0x8f8a7d, roughness: 0.62, metalness: 0.10 });
  const crimsonLacquer = new THREE.MeshStandardMaterial({ color: 0x8a1a16, roughness: 0.42, metalness: 0.14 });
  const emberMat = new THREE.MeshStandardMaterial({ color: 0xff5a18, emissive: 0xff4810, emissiveIntensity: 1.6, roughness: 0.4 });
  const smokeMat = new THREE.MeshStandardMaterial({ color: 0xe8e4dc, transparent: true, opacity: 0.28, roughness: 0.9, depthWrite: false });

  // 1. Two-Tier Marble Platform & Front 3-Step Approach Stairway with Gilded Nosings
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.42, 6.0), MAT.marble);
  base1.position.y = 0.21; base1.castShadow = true; base1.receiveShadow = true; g.add(base1);
  const base2 = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.34, 5.3), MAT.marble);
  base2.position.y = 0.58; base2.receiveShadow = true; g.add(base2);
  for (let si = 0; si < 3; si++) {
    const sy = 0.12 + si * 0.24, sz = 3.65 - si * 0.38;
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 0.42), MAT.marble);
    step.position.set(0, sy, sz); step.receiveShadow = true; g.add(step);
    const nosing = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.045, 0.07), goldMat);
    nosing.position.set(0, sy + 0.11, sz + 0.19); g.add(nosing);
  }
  [-1.16, 1.16].forEach((sx) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 1.28), MAT.marble);
    cheek.position.set(sx, 0.36, 3.28); g.add(cheek);
    const cTop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), goldMat);
    cTop.position.set(sx, 0.80, 3.84); g.add(cTop);
  });

  // 2. Four Crimson Lacquered Pavilion Columns, Marble Drum Plinths, Collars & Gilded Lintels
  [[-2.15, -2.15], [2.15, -2.15], [-2.15, 2.15], [2.15, 2.15]].forEach(([cx, cz]) => {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.28, 12), MAT.marble);
    plinth.position.set(cx, 0.88, cz); g.add(plinth);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 4.05, 12), MAT.crimson);
    col.position.set(cx, 2.95, cz); col.castShadow = true; g.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.26, 0.52), goldMat);
    cap.position.set(cx, 4.86, cz); g.add(cap);
    [1.12, 4.48].forEach((cy) => {
      const colRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 8, 14), goldMat);
      colRing.rotation.x = Math.PI / 2; colRing.position.set(cx, cy, cz); g.add(colRing);
    });
  });
  [-2.15, 2.15].forEach((s) => {
    const bX = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.28, 0.22), MAT.crimson);
    bX.position.set(0, 4.66, s); g.add(bX);
    const bZ = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 4.5), MAT.crimson);
    bZ.position.set(s, 4.66, 0); g.add(bZ);
    const bXg = new THREE.Mesh(new THREE.BoxGeometry(4.54, 0.06, 0.25), goldMat);
    bXg.position.set(0, 4.82, s); g.add(bXg);
    const bZg = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 4.54), goldMat);
    bZg.position.set(s, 4.82, 0); g.add(bZg);
  });

  // 3. Sculpted Bixi Dragon-Tortoise Plinth (赑屃龙龟驮碑高模：六角龟甲、昂首龙须双角、四爪蟠尾与莲瓣碑座)
  const bixi = new THREE.Group();
  // Carapace dome + flared scalloped skirt rim + gilded lotus-petal stele saddle
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1.04, 18, 12), bixiStoneMat);
  shell.scale.set(0.96, 0.54, 1.32); shell.position.y = 0.44; shell.castShadow = true; bixi.add(shell);
  const shellRim = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.11, 8, 20).rotateX(Math.PI / 2), MAT.marble);
  shellRim.scale.set(0.96, 1.30, 1.0); shellRim.position.y = 0.26; bixi.add(shellRim);
  const bixiGoldRim = new THREE.Mesh(new THREE.TorusGeometry(0.99, 0.036, 8, 20).rotateX(Math.PI / 2), goldMat);
  bixiGoldRim.scale.set(0.96, 1.30, 1.0); bixiGoldRim.position.y = 0.34; bixi.add(bixiGoldRim);
  // Sculpted dorsal carapace ridge plates (龟甲脊纹)
  for (let ri = -2; ri <= 2; ri++) {
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.08, 6), MAT.stone);
    ridge.scale.set(1.25, 1.0, 0.95);
    ridge.position.set(0, 0.72 - Math.abs(ri) * 0.075, ri * 0.36);
    bixi.add(ridge);
  }
  [-0.56, 0.56].forEach((rx) => {
    for (let rz = -1; rz <= 1; rz++) {
      const scute = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.07, 6), MAT.stone);
      scute.position.set(rx, 0.58 - Math.abs(rz) * 0.06, rz * 0.42);
      scute.rotation.z = rx > 0 ? -0.38 : 0.38;
      bixi.add(scute);
    }
  });
  // Carved lotus-petal saddle socket cradling stele base (莲瓣碑座)
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.24, 0.58), MAT.marble);
  saddle.position.y = 0.84; bixi.add(saddle);
  const saddleGold = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.06, 0.64), goldMat);
  saddleGold.position.y = 0.97; bixi.add(saddleGold);

  // S-curved scaly neck, sculpted dragon head, snout, open jaw, twin curling horns, mane & whiskers
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.42, 0.98),
    new THREE.Vector3(0, 0.58, 1.28),
    new THREE.Vector3(0, 0.86, 1.46),
    new THREE.Vector3(0, 0.98, 1.60)
  ]);
  const bNeck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 12, 0.20, 10, false), bixiStoneMat);
  bNeck.castShadow = true; bixi.add(bNeck);
  const bHead = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.52), bixiStoneMat);
  bHead.position.set(0, 0.98, 1.66); bHead.castShadow = true; bixi.add(bHead);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.20, 0.30), bixiStoneMat);
  snout.position.set(0, 0.96, 1.98); bixi.add(snout);
  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.10, 0.28), MAT.stone);
  lowerJaw.position.set(0, 0.80, 1.92); lowerJaw.rotation.x = 0.18; bixi.add(lowerJaw);
  const noseBridge = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), goldMat);
  noseBridge.scale.set(1.3, 0.75, 0.9); noseBridge.position.set(0, 1.07, 2.04); bixi.add(noseBridge);
  [-1, 1].forEach((side) => {
    // Swept-back twin dragon horns
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.14, 1.13, 1.56),
      new THREE.Vector3(side * 0.22, 1.30, 1.38),
      new THREE.Vector3(side * 0.28, 1.40, 1.18)
    ]);
    bixi.add(new THREE.Mesh(new THREE.TubeGeometry(hornCurve, 8, 0.042, 6, false), goldMat));
    // Glowing golden eyes & brow ridges
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), goldMat);
    eye.position.set(side * 0.18, 1.04, 1.88); bixi.add(eye);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.12), bixiStoneMat);
    brow.position.set(side * 0.18, 1.12, 1.86); brow.rotation.z = side * -0.25; bixi.add(brow);
    // Flowing dragon whiskers
    const whiskCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.17, 0.94, 2.02),
      new THREE.Vector3(side * 0.34, 0.84, 2.08),
      new THREE.Vector3(side * 0.44, 0.72, 1.96)
    ]);
    bixi.add(new THREE.Mesh(new THREE.TubeGeometry(whiskCurve, 8, 0.018, 6, false), goldMat));
    // Sculpted stone mane tuft
    const mane = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.32, 6), MAT.stone);
    mane.position.set(side * 0.24, 0.96, 1.46); mane.rotation.set(-0.9, 0, side * 0.35); bixi.add(mane);
  });
  // Four muscular clawed legs gripping the terrace + curled rear tail
  [[-0.82, 0.74], [0.82, 0.74], [-0.82, -0.78], [0.82, -0.78]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.36, 10), bixiStoneMat);
    leg.position.set(lx, 0.18, lz); leg.castShadow = true; bixi.add(leg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), MAT.stone);
    paw.scale.set(1.0, 0.45, 1.25); paw.position.set(lx, 0.08, lz + (lz > 0 ? 0.12 : -0.06)); bixi.add(paw);
    for (let ci = -1; ci <= 1; ci++) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.12, 5), goldMat);
      claw.position.set(lx + ci * 0.08, 0.06, lz + (lz > 0 ? 0.34 : -0.26));
      claw.rotation.x = lz > 0 ? Math.PI / 2 : -Math.PI / 2; bixi.add(claw);
    }
  });
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.28, -1.24),
    new THREE.Vector3(0.18, 0.22, -1.48),
    new THREE.Vector3(0.32, 0.34, -1.56)
  ]);
  bixi.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 8, 0.08, 6, false), bixiStoneMat));
  bixi.position.y = 0.75;
  g.add(bixi);

  // 4. Procedural 1024x1600 Imperial Ming Stele Calligraphy CanvasTexture (大明宣德六年《天妃灵应之记》碑文精刻)
  const stCanvas = document.createElement('canvas');
  stCanvas.width = 1024; stCanvas.height = 1600;
  const sc = stCanvas.getContext('2d');
  // Weathered dark Fujian granite base with subtle mineral grain
  const grad = sc.createLinearGradient(0, 0, 0, 1600);
  grad.addColorStop(0, '#3a3f42');
  grad.addColorStop(0.5, '#2d3236');
  grad.addColorStop(1, '#25292c');
  sc.fillStyle = grad;
  sc.fillRect(0, 0, 1024, 1600);
  for (let i = 0; i < 2400; i++) {
    const gx = (i * 197) % 1024, gy = (i * 353) % 1600;
    sc.fillStyle = i % 2 === 0 ? 'rgba(255,245,220,0.035)' : 'rgba(10,12,14,0.08)';
    sc.fillRect(gx, gy, 3 + (i % 5), 2 + (i % 4));
  }
  // Double gilded cloud-dragon border frame
  sc.strokeStyle = '#d8aa4a';
  sc.lineWidth = 14;
  sc.strokeRect(36, 36, 952, 1528);
  sc.strokeStyle = '#a87d2e';
  sc.lineWidth = 5;
  sc.strokeRect(58, 58, 908, 1484);
  // Corner fret ornaments
  [[68, 68], [916, 68], [68, 1492], [916, 1492]].forEach(([fx, fy]) => {
    sc.strokeStyle = '#e4bc5e';
    sc.lineWidth = 5;
    sc.strokeRect(fx, fy, 40, 40);
  });

  // Top imperial header cartouche (天妃灵应之记)
  sc.fillStyle = '#5c1814';
  sc.fillRect(150, 92, 724, 156);
  sc.strokeStyle = '#ebc466';
  sc.lineWidth = 7;
  sc.strokeRect(150, 92, 724, 156);
  sc.font = 'bold 88px "Noto Serif CJK SC", "Songti SC", "STSong", serif';
  sc.fillStyle = '#f8d982';
  sc.textAlign = 'center';
  sc.textBaseline = 'middle';
  sc.fillText('天妃灵应之记', 512, 174);

  // Horizontal divider under title
  sc.strokeStyle = '#d8aa4a';
  sc.lineWidth = 4;
  sc.beginPath();
  sc.moveTo(96, 286); sc.lineTo(928, 286);
  sc.stroke();

  // Authentic vertical right-to-left classical inscription columns (9 columns, traditional ruling lines)
  const columns = [
    '皇明宣德六年岁次辛亥仲春吉日',
    '钦差正使太监郑和王景弘等敬立',
    '敕封护国庇民妙灵昭应弘仁普济',
    '自永乐三年奉使西洋迄宣德六年',
    '凡七次统率官校旗军数万余人',
    '乘巨舶百余艘涉沧溟十万余里',
    '观夫鲸波接天云帆高张昼夜星驰',
    '皆赖天妃神灵默佑化险为夷平澜',
    '建静海寺于龙江谨勒贞珉永垂万世'
  ];
  const colStartX = 876;
  const colStep = 91;
  sc.strokeStyle = 'rgba(216,170,74,0.34)';
  sc.lineWidth = 2.5;
  for (let c = 0; c <= columns.length; c++) {
    const lx = colStartX + colStep * 0.5 - c * colStep;
    sc.beginPath();
    sc.moveTo(lx, 312); sc.lineTo(lx, 1485);
    sc.stroke();
  }
  sc.font = 'bold 54px "Noto Serif CJK SC", "Songti SC", "STSong", serif';
  sc.textAlign = 'center';
  sc.textBaseline = 'middle';
  columns.forEach((text, ci) => {
    const x = colStartX - ci * colStep;
    const chars = Array.from(text);
    const stepY = 1110 / Math.max(chars.length, 1);
    chars.forEach((ch, ri) => {
      const y = 356 + ri * stepY;
      sc.fillStyle = 'rgba(18,12,6,0.65)';
      sc.fillText(ch, x + 2, y + 2);
      sc.fillStyle = ci < 2 ? '#f6d884' : '#e6c87a';
      sc.fillText(ch, x, y);
    });
  });

  const steleTex = new THREE.CanvasTexture(stCanvas);
  steleTex.colorSpace = THREE.SRGBColorSpace;
  const steleFaceMat = new THREE.MeshStandardMaterial({
    map: steleTex, roughness: 0.48, metalness: 0.22,
    emissive: 0x3a2a10, emissiveIntensity: 0.22
  });

  // Sculpted chamfered imperial stele slab with inscribed front/back faces & gilded bronze border trim
  const steleMats = [graniteMat, graniteMat, graniteMat, graniteMat, steleFaceMat, steleFaceMat];
  const stele = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.58, 0.34), steleMats);
  stele.position.y = 2.94; stele.castShadow = true; g.add(stele);
  const steleSideTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.62, 0.38), goldMat);
  steleSideTrimL.position.set(-0.71, 2.94, 0); g.add(steleSideTrimL);
  const steleSideTrimR = steleSideTrimL.clone();
  steleSideTrimR.position.x = 0.71; g.add(steleSideTrimR);
  const steleTopLintel = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.14, 0.44), MAT.marble);
  steleTopLintel.position.y = 4.26; g.add(steleTopLintel);

  // 5. Sculpted Twin-Dragon Intertwined Arch Crown & Flaming Pearl (双龙戏珠蟠螭首碑额高模)
  const crownGroup = new THREE.Group();
  crownGroup.position.y = 4.30;
  // Arched carved stone backing tablet
  const crownBacking = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.32, 20, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), graniteMat);
  crownBacking.scale.set(1.02, 0.84, 1.0);
  crownGroup.add(crownBacking);
  // Central gilded seal-script imperial cartouche (御制)
  const sealPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.50, 0.38), crimsonLacquer);
  sealPlaque.position.set(0, 0.28, 0); crownGroup.add(sealPlaque);
  const sealFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.35), goldMat);
  sealFrame.position.set(0, 0.28, 0); crownGroup.add(sealFrame);
  // Twin coiling gilded relief dragons arching from both shoulders to the central flaming pearl
  [-1, 1].forEach((side) => {
    const dragonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.76, -0.02, 0.12),
      new THREE.Vector3(side * 0.80, 0.30, 0.18),
      new THREE.Vector3(side * 0.54, 0.62, 0.18),
      new THREE.Vector3(side * 0.24, 0.68, 0.14)
    ]);
    const dBody = new THREE.Mesh(new THREE.TubeGeometry(dragonCurve, 14, 0.082, 8, false), goldMat);
    crownGroup.add(dBody);
    const dBodyBack = dBody.clone();
    dBodyBack.scale.z = -1; crownGroup.add(dBodyBack);
    const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), goldMat);
    dHead.scale.set(1.15, 0.85, 1.25);
    dHead.position.set(side * 0.20, 0.68, 0.15); crownGroup.add(dHead);
  });
  // Apex flaming pearl (火珠)
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), MAT.lantern);
  pearl.position.set(0, 0.76, 0.12); crownGroup.add(pearl);
  const pearlFlame = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 6), goldMat);
  pearlFlame.position.set(0, 0.92, 0.12); crownGroup.add(pearlFlame);
  g.add(crownGroup);

  // 6. Marble Perimeter Balustrade, Gilded Queti Brackets & Curved Ming Hip Roof with Spire
  addTerraceRailing(ctx, g, 5.4, 5.4, 0.76, MAT.marble, { frontGap: 2.1 });
  [[-2.15, -2.15], [2.15, -2.15], [-2.15, 2.15], [2.15, 2.15]].forEach(([cx, cz]) => {
    const q1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.18, 0.14), goldMat);
    q1.position.set(cx * 0.84, 4.46, cz); g.add(q1);
    const q2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.75), goldMat);
    q2.position.set(cx, 4.46, cz * 0.84); g.add(q2);
  });
  const roof = createCurvedChineseRoof(ctx, 7.3, 7.3, 2.35, MAT.goldTile, goldMat);
  roof.position.y = 4.92; g.add(roof);
  const tfSpire = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), goldMat);
  tfSpire.position.y = 7.32; g.add(tfSpire);
  const tfTip = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.44, 8), goldMat);
  tfTip.position.y = 7.66; g.add(tfTip);

  // 7. Carved Xumizuo Stone Offering Altar, Ming Xuande Tripod Bronze Censer & Lotus Candlesticks (须弥座供案、宣德三足香炉与莲花烛台)
  const altarGrp = new THREE.Group();
  altarGrp.position.set(0, 0.75, 2.32);
  const aBase = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 0.74), MAT.marble);
  aBase.position.y = 0.07; altarGrp.add(aBase);
  const aWaist = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.34, 0.56), MAT.marble);
  aWaist.position.y = 0.31; aWaist.castShadow = true; altarGrp.add(aWaist);
  const aRelief = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 0.59), crimsonLacquer);
  aRelief.position.y = 0.31; altarGrp.add(aRelief);
  const aReliefRim = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.26, 0.575), goldMat);
  aReliefRim.position.y = 0.31; altarGrp.add(aReliefRim);
  const aTop = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.10, 0.78), MAT.marble);
  aTop.position.y = 0.53; aTop.castShadow = true; altarGrp.add(aTop);
  const aTopTrim = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.03, 0.80), goldMat);
  aTopTrim.position.y = 0.585; altarGrp.add(aTopTrim);

  // LatheGeometry Ming Xuande bronze tripod incense burner (宣德三足冲天耳铜香炉)
  const censerPts = [
    new THREE.Vector2(0.01, 0.00), new THREE.Vector2(0.16, 0.02),
    new THREE.Vector2(0.24, 0.10), new THREE.Vector2(0.26, 0.18),
    new THREE.Vector2(0.21, 0.26), new THREE.Vector2(0.24, 0.31),
    new THREE.Vector2(0.20, 0.31), new THREE.Vector2(0.18, 0.24)
  ];
  const censer = new THREE.Mesh(new THREE.LatheGeometry(censerPts, 20), bronzeMat);
  censer.position.set(0, 0.68, 0); censer.castShadow = true; altarGrp.add(censer);
  const censerRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.024, 8, 20).rotateX(Math.PI / 2), goldMat);
  censerRim.position.set(0, 0.99, 0); altarGrp.add(censerRim);
  for (let fi = 0; fi < 3; fi++) {
    const fa = (fi / 3) * Math.PI * 2 + Math.PI / 6;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.024, 0.14, 8), bronzeMat);
    leg.position.set(Math.cos(fa) * 0.16, 0.65, Math.sin(fa) * 0.16); altarGrp.add(leg);
  }
  [-1, 1].forEach((side) => {
    const earCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.22, 0.95, 0),
      new THREE.Vector3(side * 0.28, 1.07, 0),
      new THREE.Vector3(side * 0.21, 1.13, 0),
      new THREE.Vector3(side * 0.19, 1.00, 0)
    ]);
    altarGrp.add(new THREE.Mesh(new THREE.TubeGeometry(earCurve, 10, 0.020, 6, false), goldMat));
  });
  // Burning incense sticks with glowing embers & subtle rising smoke wisps
  [-0.055, 0, 0.055].forEach((ix, idx) => {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.26, 6), crimsonLacquer);
    stick.position.set(ix, 1.06, 0); stick.rotation.z = ix * -0.8; altarGrp.add(stick);
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), emberMat);
    ember.position.set(ix * 1.3, 1.19, 0); altarGrp.add(ember);
    const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.045 + idx * 0.008, 8, 6), smokeMat);
    smoke.scale.set(0.75, 2.2, 0.75);
    smoke.position.set(ix * 1.4, 1.36 + idx * 0.05, 0); altarGrp.add(smoke);
  });
  // Flanking gilded bronze lotus candlesticks with crimson candles
  [-0.50, 0.50].forEach((cx) => {
    const cPts = [
      new THREE.Vector2(0.01, 0.00), new THREE.Vector2(0.10, 0.02),
      new THREE.Vector2(0.06, 0.08), new THREE.Vector2(0.03, 0.18),
      new THREE.Vector2(0.085, 0.24), new THREE.Vector2(0.04, 0.26)
    ];
    const holder = new THREE.Mesh(new THREE.LatheGeometry(cPts, 14), goldMat);
    holder.position.set(cx, 0.59, 0); altarGrp.add(holder);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.034, 0.24, 10), crimsonLacquer);
    candle.position.set(cx, 0.95, 0); altarGrp.add(candle);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.085, 8), MAT.lantern);
    flame.position.set(cx, 1.11, 0); altarGrp.add(flame);
    addGlowHalo(ctx, altarGrp, cx, 1.12, 0, 0xffa638, 0.42, 0.34);
  });
  g.add(altarGrp);

  // 8. Four Hanging Hexagonal Eave Palace Lanterns
  [[0, 2.12], [0, -2.12], [2.12, 0], [-2.12, 0]].forEach(([lx, lz], idx) => {
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.16, 6), goldMat);
    cap.position.set(lx, 4.46, lz); g.add(cap);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.52, 6), MAT.lantern);
    lan.position.set(lx, 4.14, lz); g.add(lan);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 6), MAT.crimson);
    tassel.position.set(lx, 3.74, lz); g.add(tassel);
    if (idx < 2) addGlowHalo(ctx, g, lx, 4.14, lz, 0xff9a38, 1.94, 0.3);
  });
  return g;
}

// V11.8 High-Poly Under-Construction Ming Treasure Ship Nanmu Keel, Watertight Bulkhead Beams & Drydock Scaffolding (龙江作塘在建宝船楠木龙骨水密隔舱船架高模)
function createShipyardKeelFrame(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Heavy stepped stone-and-timber keel blocks & longitudinal nanmu keel spine
  const keel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.92, 22.8), MAT.darkWood);
  keel.position.y = 1.02; keel.castShadow = true; g.add(keel);
  for (let kz = -9.6; kz <= 9.6; kz += 3.2) {
    const stonePad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 1.15), MAT.stone);
    stonePad.position.set(0, 0.12, kz); g.add(stonePad);
    const block = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.48, 0.92), MAT.warmWood);
    block.position.set(0, 0.48, kz); g.add(block);
    // V18.7 Gilded bronze keel-clamp ironwork strap across each slipway crib block
    const clampStrap = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.10, 0.28), MAT.goldTrim);
    clampStrap.position.set(0, 0.74, kz); g.add(clampStrap);
  }

  // Sweeping upturned Nanmu Stempost (高昂船首艏柱) & Sternpost (艉柱)
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.0, 11.2),
    new THREE.Vector3(0, 3.2, 12.6),
    new THREE.Vector3(0, 6.2, 13.8)
  ]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 10, 0.34, 8, false), MAT.darkWood);
  stem.castShadow = true; g.add(stem);
  const sternCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.0, -11.2),
    new THREE.Vector3(0, 3.4, -12.4),
    new THREE.Vector3(0, 5.8, -13.1)
  ]);
  const stern = new THREE.Mesh(new THREE.TubeGeometry(sternCurve, 10, 0.32, 8, false), MAT.darkWood);
  stern.castShadow = true; g.add(stern);
  // V18.7 Gilded bronze prow & sternpost finial caps with collar rings
  [[0, 6.24, 13.82, 0.42], [0, 5.84, -13.12, 0.38]].forEach(([fx, fy, fz, fr]) => {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(fr, 10, 8), MAT.goldTrim);
    cap.scale.set(0.95, 1.15, 1.15); cap.position.set(fx, fy, fz); g.add(cap);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(fr * 0.92, 0.055, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    ring.position.set(fx, fy - 0.36, fz * 0.985); g.add(ring);
  });

  // 9 pairs of curved sculpted wooden hull ribs + Ming watertight bulkhead deck cross-beams (明代水密隔舱横梁)
  for (let i = 0; i < 9; i++) {
    const rz = -9.6 + i * 2.4;
    const widthFactor = 1.0 - Math.abs(i - 4) * 0.1;
    const topW = 3.92 * widthFactor;
    [-1, 1].forEach((side) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.18, rz),
        new THREE.Vector3(side * 2.15 * widthFactor, 1.68, rz),
        new THREE.Vector3(side * 3.55 * widthFactor, 3.32, rz),
        new THREE.Vector3(side * topW, 5.28, rz)
      ]);
      const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.17, 6, false), MAT.warmWood);
      rib.castShadow = true; g.add(rib);
    });
    // Watertight bulkhead cross-beams at lower & main deck levels
    const lowBeam = new THREE.Mesh(new THREE.BoxGeometry(topW * 1.48, 0.24, 0.24), MAT.darkWood);
    lowBeam.position.set(0, 2.85, rz); g.add(lowBeam);
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(topW * 1.96, 0.28, 0.28), MAT.warmWood);
    topBeam.position.set(0, 4.95, rz); topBeam.castShadow = true; g.add(topBeam);
  }

  // Dual curved hull strakes (双道朱漆护舷船壳板)
  [-1, 1].forEach((s) => {
    [2.65, 3.85, 5.05].forEach((sy, idx) => {
      const sx = s * (3.15 + idx * 0.34);
      const strake = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 20.4), idx === 1 ? MAT.crimson : MAT.warmWood);
      strake.position.set(sx, sy, 0); g.add(strake);
    });
  });

  // Flanking double-tier shipwright scaffolding catwalks, ladders & 4 warm work lanterns (双层造船脚手架与工灯)
  [-4.85, 4.85].forEach((px) => {
    for (let pz = -7.5; pz <= 7.5; pz += 5.0) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 6.4, 6), MAT.darkWood);
      pole.position.set(px, 3.2, pz); g.add(pole);
    }
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.14, 16.2), MAT.warmWood);
    walkway.position.set(px, 3.45, 0); walkway.castShadow = true; g.add(walkway);
    const guardRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 16.2), MAT.warmWood);
    guardRail.position.set(px + (px > 0 ? 0.45 : -0.45), 4.32, 0); g.add(guardRail);
    const railGold = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 16.25), MAT.goldTrim);
    railGold.position.set(px + (px > 0 ? 0.45 : -0.45), 4.38, 0); g.add(railGold);
    [-6.5, 6.5].forEach((lz) => {
      const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.42, 6), MAT.lantern);
      lan.position.set(px, 6.05, lz); g.add(lan);
      const lanCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.18, 6), MAT.goldTrim);
      lanCap.position.set(px, 6.34, lz); g.add(lanCap);
      const lanTassel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.055, 0.28, 5), MAT.crimson);
      lanTassel.position.set(px, 5.70, lz); g.add(lanTassel);
      addGlowHalo(ctx, g, px, 6.05, lz, 0xff9438, 1.73, 0.29);
    });
  });
  return g;
}

// V24.3 Museum-Grade Ming Treasure Ship Foredeck Mazu Sea-Goddess Shrine & Seated Phoenix-Crown Statue (宝船四柱飞檐天妃妈祖祭海神龛与凤冠坐像高模)
function createMazuDeckShrine(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe4b24e, roughness: 0.24, metalness: 0.88 });
  const goldBright = new THREE.MeshStandardMaterial({ color: 0xf6cf72, roughness: 0.18, metalness: 0.90 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x941b18, roughness: 0.42, metalness: 0.16 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x523c24, roughness: 0.36, metalness: 0.74 });
  const jadeMat = new THREE.MeshStandardMaterial({ color: 0x72c4a6, roughness: 0.28, metalness: 0.18 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf0c9a2, roughness: 0.48, metalness: 0.06 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.20 });

  // Procedural Imperial Shrine Plaque "护国天妃" (天妃宫御赐匾额)
  const plCanvas = document.createElement('canvas');
  plCanvas.width = 512; plCanvas.height = 160;
  const pc = plCanvas.getContext('2d');
  pc.fillStyle = '#781412';
  pc.fillRect(0, 0, 512, 160);
  pc.strokeStyle = '#e8be58';
  pc.lineWidth = 12;
  pc.strokeRect(10, 10, 492, 140);
  pc.strokeStyle = '#c49434';
  pc.lineWidth = 3;
  pc.strokeRect(22, 22, 468, 116);
  pc.fillStyle = '#ffe082';
  pc.font = 'bold 74px serif';
  pc.textAlign = 'center';
  pc.textBaseline = 'middle';
  pc.fillText('护 国 天 妃', 256, 84);
  const plTex = new THREE.CanvasTexture(plCanvas);
  plTex.colorSpace = THREE.SRGBColorSpace;
  const plaqueMat = new THREE.MeshStandardMaterial({ map: plTex, roughness: 0.34, metalness: 0.22 });

  // 1. Stepped Deck Plinth & Carved Crimson Lacquer Ming Altar Table (须弥神案与鎏金云纹裙板)
  const deckPad = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.22, 1.88), MAT.darkWood);
  deckPad.position.y = 0.11; deckPad.receiveShadow = true; deckPad.castShadow = true; g.add(deckPad);
  const altar = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.94, 1.48), crimsonMat);
  altar.position.y = 0.69; altar.castShadow = true; g.add(altar);
  // Recessed gilded relief front panel & corner pilasters
  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.56, 0.05), goldMat);
  frontPanel.position.set(0, 0.68, 0.74); g.add(frontPanel);
  const frontInner = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.40, 0.06), crimsonMat);
  frontInner.position.set(0, 0.68, 0.75); g.add(frontInner);
  const frontMedallion = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.026, 8, 18), goldBright);
  frontMedallion.position.set(0, 0.68, 0.79); g.add(frontMedallion);
  const topCornice = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.12, 1.72), goldMat);
  topCornice.position.y = 1.22; topCornice.castShadow = true; g.add(topCornice);

  // 2. Four Gilded-Cap Crimson Columns, Lattice Side Screens, Lintels & "护国天妃" Plaque (四柱神龛与御赐匾额)
  [[-0.96, -0.58], [0.96, -0.58], [-0.96, 0.24], [0.96, 0.24]].forEach(([px, pz]) => {
    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.14, 10), goldMat);
    cBase.position.set(px, 1.35, pz); g.add(cBase);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, 1.56, 10), crimsonMat);
    col.position.set(px, 2.16, pz); col.castShadow = true; g.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.22), goldMat);
    cap.position.set(px, 2.94, pz); g.add(cap);
  });
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.66, 0.08), crimsonMat);
  backPanel.position.set(0, 2.12, -0.58); g.add(backPanel);
  const backFrame = new THREE.Mesh(new THREE.BoxGeometry(2.04, 1.74, 0.05), goldMat);
  backFrame.position.set(0, 2.12, -0.61); g.add(backFrame);
  // Front lintel beam & imperial gilded plaque
  const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.14, 0.14), goldMat);
  frontBeam.position.set(0, 2.90, 0.24); g.add(frontBeam);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.38, 0.07), plaqueMat);
  plaque.position.set(0, 2.74, 0.30); plaque.rotation.x = 0.14; g.add(plaque);

  // 3. Museum-Grade Seated Mazu Sea-Goddess Statue on 12-Petal Lotus Throne (凤冠霞帔天妃妈祖坐像)
  const mazu = new THREE.Group();
  mazu.position.set(0, 1.28, -0.22);

  // 12-petal gilded upturned lotus throne
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.14, 16), crimsonMat);
  lBase.position.y = 0.07; mazu.add(lBase);
  for (let pi = 0; pi < 12; pi++) {
    const a = (pi / 12) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), goldBright);
    petal.scale.set(0.82, 1.22, 0.36);
    petal.position.set(Math.cos(a) * 0.39, 0.16, Math.sin(a) * 0.39);
    petal.rotation.y = -a + Math.PI / 2;
    petal.rotation.x = 0.35;
    mazu.add(petal);
  }

  // Draped ceremonial empress skirt & layered crimson-and-gold imperial robe (霞帔礼服)
  const skirtPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.36, 0.04),
    new THREE.Vector2(0.33, 0.26), new THREE.Vector2(0.24, 0.56),
    new THREE.Vector2(0.22, 0.78), new THREE.Vector2(0.13, 0.90)
  ];
  const robe = new THREE.Mesh(new THREE.LatheGeometry(skirtPts, 20), crimsonMat);
  robe.position.y = 0.16; robe.castShadow = true; mazu.add(robe);
  // Gilded xiapei ceremonial stole & jade waist belt
  const stole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.68, 0.34), goldBright);
  stole.position.set(0, 0.60, 0.08); mazu.add(stole);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 6, 16).rotateX(Math.PI / 2), jadeMat);
  belt.position.set(0, 0.64, 0.02); mazu.add(belt);
  // Wide ceremonial sleeves & hands holding jade ceremonial tablet (玉圭)
  [-1, 1].forEach((s) => {
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.125, 0.38, 10), goldMat);
    sleeve.position.set(s * 0.22, 0.74, 0.10);
    sleeve.rotation.set(0.55, 0, -s * 0.42);
    mazu.add(sleeve);
  });
  const jadeTablet = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.03), jadeMat);
  jadeTablet.position.set(0, 0.78, 0.26); jadeTablet.rotation.x = -0.18; mazu.add(jadeTablet);

  // Sculpted serene face, Ming Phoenix Crown (凤冠) & pearl veil tassels (珠帘流苏)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), skinMat);
  head.scale.set(0.92, 1.06, 0.96);
  head.position.set(0, 1.12, 0.02); mazu.add(head);
  [-0.048, 0.048].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), eyeMat);
    eye.position.set(ex, 1.13, 0.145); mazu.add(eye);
  });
  // Ornate gilded phoenix crown
  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.14, 12), goldBright);
  crownBase.position.set(0, 1.26, 0.01); mazu.add(crownBase);
  [-0.10, -0.05, 0, 0.05, 0.10].forEach((cx, idx) => {
    const ph = idx === 2 ? 0.18 : 0.13;
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.032, ph, 5), idx === 2 ? jadeMat : goldBright);
    plume.position.set(cx, 1.36 + ph * 0.32, 0.08 - Math.abs(cx) * 0.3);
    mazu.add(plume);
  });
  [-0.15, 0.15].forEach((tx) => {
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.24, 6), goldBright);
    tassel.position.set(tx, 1.12, 0.05); mazu.add(tassel);
  });

  // Double-ring radiant lotus mandorla halo (背光莲轮)
  const haloOuter = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.028, 8, 24), MAT.lantern);
  haloOuter.position.set(0, 1.04, -0.14); mazu.add(haloOuter);
  const haloInner = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.020, 6, 20), goldBright);
  haloInner.position.set(0, 1.12, -0.12); mazu.add(haloInner);
  g.add(mazu);

  // 4. Concave Swept Gilded Pyramidal Shrine Roof with Corner Ridges, Finial & Wind-Bells (攒尖琉璃金顶与风铃)
  const roofPts = [
    new THREE.Vector2(1.72, 0.0), new THREE.Vector2(1.20, 0.24),
    new THREE.Vector2(0.62, 0.56), new THREE.Vector2(0.18, 0.86), new THREE.Vector2(0.02, 0.98)
  ];
  const roofGeo = new THREE.LatheGeometry(roofPts, 4);
  roofGeo.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofGeo, MAT.goldTile);
  roof.position.set(0, 2.98, -0.18); roof.castShadow = true; g.add(roof);
  const finialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.14, 12), goldMat);
  finialBase.position.set(0, 3.98, -0.18); g.add(finialBase);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), goldBright);
  finial.position.set(0, 4.16, -0.18); g.add(finial);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.20, 8), goldBright);
  spire.position.set(0, 4.36, -0.18); g.add(spire);
  for (let mk = 0; mk < 4; mk++) {
    const ma = (mk / 4) * Math.PI * 2 + Math.PI / 4;
    const mx = Math.sin(ma) * 1.62, mz = -0.18 + Math.cos(ma) * 1.62;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), goldBright);
    tip.position.set(mx, 3.06, mz); g.add(tip);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.17, 6), goldMat);
    bell.position.set(mx, 2.86, mz); g.add(bell);
  }

  // 5. Sculpted Bronze Tripod Ding Censer, Burning Incense & Twin Lotus Candlesticks (三足双耳铜香鼎与莲花烛台)
  const dingPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.18, 0.04),
    new THREE.Vector2(0.24, 0.18), new THREE.Vector2(0.20, 0.30), new THREE.Vector2(0.25, 0.35)
  ];
  const censer = new THREE.Mesh(new THREE.LatheGeometry(dingPts, 18), bronzeMat);
  censer.position.set(0, 1.38, 0.52); censer.castShadow = true; g.add(censer);
  for (let li = 0; li < 3; li++) {
    const la = (li / 3) * Math.PI * 2 + Math.PI / 6;
    const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.024, 0.18, 8), bronzeMat);
    cLeg.position.set(Math.cos(la) * 0.14, 1.35, 0.52 + Math.sin(la) * 0.14); g.add(cLeg);
  }
  const cRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 6, 16).rotateX(Math.PI / 2), goldMat);
  cRim.position.set(0, 1.72, 0.52); g.add(cRim);
  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 6, 12, Math.PI * 1.25), goldMat);
    ear.position.set(s * 0.25, 1.72, 0.52); ear.rotation.z = s > 0 ? -0.35 : 0.35; g.add(ear);
  });
  [-0.07, 0, 0.07].forEach((ix, ii) => {
    const inc = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.34, 5), crimsonMat);
    inc.position.set(ix, 1.84, 0.52); g.add(inc);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), MAT.lantern);
    tip.position.set(ix, 2.02 + (ii === 1 ? 0.03 : 0), 0.52); g.add(tip);
  });
  [-0.68, 0.68].forEach((cx) => {
    const cFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.14, 10), goldMat);
    cFoot.position.set(cx, 1.35, 0.52); g.add(cFoot);
    const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.034, 0.26, 8), goldMat);
    cStem.position.set(cx, 1.54, 0.52); g.add(cStem);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.22, 8), crimsonMat);
    candle.position.set(cx, 1.74, 0.52); g.add(candle);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), MAT.lantern);
    flame.scale.set(0.85, 1.35, 0.85);
    flame.position.set(cx, 1.90, 0.52); g.add(flame);
  });

  addGlowHalo(ctx, g, 0, 2.28, 0.05, 0xffaa42, 1.55, 0.26);
  return g;
}


// V8.7 Ming Nanmu Timber Yard & Pitch-Caulking Furnace (川滇巨型楠木料垛与桐油熬胶灶)
function createNanmuTimberYard(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const nanmuMat = new THREE.MeshStandardMaterial({ color: 0x6b3e24, roughness: 0.86 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x56595e, roughness: 0.88 });

  // Pyramid of 6 massive debarked Sichuan nanmu keel logs
  const logRows = [
    [[-1.1, 0.42], [0, 0.42], [1.1, 0.42]],
    [[-0.55, 1.18], [0.55, 1.18]],
    [[0, 1.94]]
  ];
  logRows.forEach((row) => {
    row.forEach(([lx, ly]) => {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 7.6, 10), nanmuMat);
      log.rotation.x = Math.PI / 2;
      log.position.set(lx, ly, 0);
      log.castShadow = true; log.receiveShadow = true;
      g.add(log);
    });
  });

  // Twin bronze-iron binding chains across the timber stack
  [-2.2, 2.2].forEach((cz) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.14, 0.16), MAT.goldTrim);
    strap.position.set(0, 0.88, cz); g.add(strap);
    [-1.62, 1.62].forEach((wx) => {
      const chock = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.36), MAT.darkWood);
      chock.position.set(wx, 0.18, cz); chock.rotation.z = wx > 0 ? 0.28 : -0.28; g.add(chock);
    });
  });

  // Brick tung-oil & pitch caulking furnace (桐油熬胶灶) next to logs
  const stove = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.85, 0.95, 10), brickMat);
  stove.position.set(-2.65, 0.475, 2.2); stove.castShadow = true; g.add(stove);
  const cauldron = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.48, 0.36, 12), MAT.bronze);
  cauldron.position.set(-2.65, 1.05, 2.2); g.add(cauldron);
  const caulRim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 6, 14).rotateX(Math.PI / 2), MAT.goldTrim);
  caulRim.position.set(-2.65, 1.22, 2.2); g.add(caulRim);
  const ember = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), MAT.lantern);
  ember.scale.set(1, 0.45, 1);
  ember.position.set(-2.65, 1.24, 2.2); g.add(ember);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.62, 7), MAT.windowGlow);
  flame.position.set(-2.65, 1.56, 2.2); g.add(flame);
  addGlowHalo(ctx, g, -2.65, 1.48, 2.2, 0xff842c, 1.73, 0.33);
  return g;
}

// V12.3 High-Poly Ming Naval Departure War-Drum & Dragon-Finial Brass Gong Stand (大明水师启航龙首架战鼓铜锣高模)
function createMingNavalDrumStand(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6d2a8, roughness: 0.72 });

  // Stepped timber platform with gilded corner brackets
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.26, 1.48), MAT.darkWood);
  base.position.y = 0.13; base.castShadow = true; base.receiveShadow = true; g.add(base);
  const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.08, 1.54), MAT.goldTrim);
  baseTrim.position.y = 0.28; g.add(baseTrim);

  // Twin crimson lacquer columns with carved plinths, crossbar & upturned dragon-head finials
  [-0.86, 0.86].forEach((px) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.88), MAT.crimson);
    foot.position.set(px, 0.38, 0); g.add(foot);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 2.22, 10), MAT.crimson);
    post.position.set(px, 1.44, 0); post.castShadow = true; g.add(post);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.024, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    collar.position.set(px, 1.42, 0); g.add(collar);
  });
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.16, 0.18), MAT.crimson);
  topBar.position.y = 2.48; g.add(topBar);
  const topGold = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.06, 0.22), MAT.goldTrim);
  topGold.position.y = 2.58; g.add(topGold);
  [-1.24, 1.24].forEach((fx) => {
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), MAT.goldTrim);
    finial.scale.set(1.3, 0.9, 0.8); finial.position.set(fx, 2.56, 0); g.add(finial);
  });

  // Barrel-bellied LatheGeometry Ming war-drum with twin brass rivet rings & stretched hide faces
  const drumPts = [
    new THREE.Vector2(0.56, -0.46), new THREE.Vector2(0.68, -0.22),
    new THREE.Vector2(0.72, 0.0), new THREE.Vector2(0.68, 0.22), new THREE.Vector2(0.56, 0.46)
  ];
  const drumBody = new THREE.Mesh(new THREE.LatheGeometry(drumPts, 18).rotateX(Math.PI / 2), MAT.crimson);
  drumBody.position.set(0, 1.38, 0); drumBody.castShadow = true; g.add(drumBody);
  [-0.45, 0.45].forEach((dz) => {
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.56, 18), skinMat);
    face.position.set(0, 1.38, dz);
    if (dz < 0) face.rotation.y = Math.PI;
    g.add(face);
    const rivetRing = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.032, 6, 18), MAT.goldTrim);
    rivetRing.position.set(0, 1.38, dz * 0.96); g.add(rivetRing);
  });
  // Hanging crimson silk cords & drumsticks
  [-0.58, 0.58].forEach((sx) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.58, 6), MAT.goldTrim);
    cord.position.set(sx, 2.12, 0); g.add(cord);
  });

  // Side brass signal gong suspended from extended gilded arm
  const gongArm = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.10, 0.12), MAT.goldTrim);
  gongArm.position.set(1.22, 2.18, 0); g.add(gongArm);
  const gongCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 6), MAT.crimson);
  gongCord.position.set(1.36, 1.98, 0); g.add(gongCord);
  const gong = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 18).rotateX(Math.PI / 2), MAT.goldTrim);
  gong.position.set(1.36, 1.46, 0); g.add(gong);
  const gongBoss = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), MAT.bronze);
  gongBoss.scale.set(1, 1, 0.5); gongBoss.position.set(1.36, 1.46, 0.05); g.add(gongBoss);
  // V14.1 Hanging crimson tassel under gong arm & curved grey-tile canopy roof over Ming naval drum stand
  const gTas = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.055, 0.34, 5), MAT.crimson);
  gTas.position.set(1.52, 1.98, 0); g.add(gTas);
  for (let rv = 0; rv < 12; rv++) {
    const ra = (rv / 12) * Math.PI * 2;
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.028, 5, 5), MAT.goldTrim);
    stud.position.set(Math.cos(ra) * 0.58, 1.38 + Math.sin(ra) * 0.58, 0.44); g.add(stud);
  }
  const ndRoof = createCurvedChineseRoof(ctx, 2.95, 1.48, 0.58, MAT.greyTile, MAT.goldTrim);
  ndRoof.position.set(0, 2.66, 0); g.add(ndRoof);
  // V18.7 Gilded canopy ridge pearl, corner plinth plates, topBar bosses & crossed gilded-tip drumsticks
  const ridgePearl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), MAT.goldTrim);
  ridgePearl.position.set(0, 3.30, 0); g.add(ridgePearl);
  [[-1.36, -0.68], [1.36, -0.68], [-1.36, 0.68], [1.36, 0.68]].forEach(([cx, cz]) => {
    const cornerPlate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.18), MAT.goldTrim);
    cornerPlate.position.set(cx, 0.33, cz); g.add(cornerPlate);
  });
  [-0.42, 0.42].forEach((bx) => {
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), MAT.goldTrim);
    boss.position.set(bx, 2.48, 0.11); g.add(boss);
  });
  [-1, 1].forEach((ds) => {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.72, 6).rotateZ(Math.PI / 2), MAT.warmWood);
    stick.position.set(0, 0.36, 0.52); stick.rotation.y = ds * 0.34; g.add(stick);
    const tipBall = new THREE.Mesh(new THREE.SphereGeometry(0.052, 6, 6), MAT.goldTrim);
    tipBall.position.set(ds * 0.34, 0.36, 0.52 + ds * 0.12); g.add(tipBall);
  });
  return g;
}


// V12.3 High-Poly Ming Escort Naval War-Junk with Billowed Battened Sails & Tapered Fu-Chuan Hull (郑和船队伴航福船战座船高模)
function createV92MingEscortJunk(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({ color: 0x4c2818, roughness: 0.74 });

  // Multi-section tapered upturned Fu-chuan hull (福船尖底翘首船体)
  const hullSegs = [
    [-7.4, 1.15, 1.85, 3.65], [-3.8, 0.72, 1.85, 4.35], [0.4, 0.62, 1.82, 4.45],
    [4.6, 0.78, 1.78, 3.65], [7.8, 1.28, 1.52, 1.85]
  ];
  for (let i = 0; i < hullSegs.length - 1; i++) {
    const [z0, y0, h0, w0] = hullSegs[i];
    const [z1, y1, h1, w1] = hullSegs[i + 1];
    const len = z1 - z0;
    const sec = new THREE.Mesh(new THREE.BoxGeometry((w0 + w1) * 0.5, (h0 + h1) * 0.5, len + 0.25), hullMat);
    sec.position.set(0, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
    sec.rotation.x = -Math.atan2(y1 - y0, len) * 0.45;
    sec.castShadow = true; g.add(sec);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(4.52, 0.34, 13.8), MAT.crimson);
  rail.position.set(0, 1.68, -0.4); g.add(rail);
  const railGold = new THREE.Mesh(new THREE.BoxGeometry(4.62, 0.10, 13.9), MAT.goldTrim);
  railGold.position.set(0, 1.88, -0.4); g.add(railGold);

  // Twin gilded guardian eyes on bow planks (福船画眼)
  [-1.35, 1.35].forEach((ex) => {
    const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 6, 12).rotateY(Math.PI / 2), MAT.goldTrim);
    eyeRing.position.set(ex, 1.55, 6.45); g.add(eyeRing);
  });

  // Stern helm cabin with glowing lattice windows & curved roof
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.65, 2.25, 4.35), MAT.palaceWall);
  cabin.position.set(0, 2.72, -4.5); cabin.castShadow = true; g.add(cabin);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 1.18), MAT.windowGlow);
  win.position.set(0, 2.78, -2.31); g.add(win);
  [-0.85, 0, 0.85].forEach((mx) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.22, 0.08), MAT.crimson);
    mullion.position.set(mx, 2.78, -2.30); g.add(mullion);
  });
  const roof = createCurvedChineseRoof(ctx, 4.45, 5.05, 0.98, MAT.greyTile, MAT.goldTrim);
  roof.position.set(0, 3.82, -4.5); g.add(roof);

  // Two billowed curved Ming battened sails (foremast & mainmast) reusing high-poly createChineseBattenedSail
  [
    { z: 3.9, mh: 9.6, sw: 4.8, sh: 6.2 },
    { z: -0.6, mh: 11.8, sw: 5.8, sh: 7.4 }
  ].forEach((m) => {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, m.mh, 10), MAT.darkWood);
    mast.position.set(0, 1.5 + m.mh * 0.5, m.z); mast.castShadow = true; g.add(mast);
    const sail = createChineseBattenedSail(ctx, m.sw, m.sh, 0.18);
    sail.position.set(0, 2.8 + m.sh * 0.5, m.z + 0.22);
    g.add(sail);
    // Twin taut mast shrouds
    [-1.95, 1.95].forEach((sx) => {
      const shCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 1.75, m.z - 0.5),
        new THREE.Vector3(0, 1.5 + m.mh * 0.86, m.z)
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(shCurve, 4, 0.025, 5, false), MAT.darkWood));
    });
    const pennant = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 0.05), MAT.goldTrim);
    pennant.position.set(0.88, 1.5 + m.mh - 0.35, m.z); g.add(pennant);
  });

  // Bow signal lantern on upturned prow post
  const prowPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.35, 6), MAT.crimson);
  prowPost.position.set(0, 2.15, 7.65); g.add(prowPost);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.44, 6), MAT.lantern);
  lan.position.set(0, 2.88, 7.65); g.add(lan);
  addGlowHalo(ctx, g, 0, 2.88, 7.65, 0xff9a38, 1.84, 0.31);

  // White bow-wave wake ring
  const wake = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 3.4, 20),
    new THREE.MeshBasicMaterial({ color: 0xe8f0f4, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })
  );
  wake.rotation.x = -Math.PI / 2;
  wake.scale.set(1.0, 2.8, 1.0);
  wake.position.set(0, 0.05, 0);
  g.add(wake);

  return g;
}

// V12.3 High-Poly Left-Quay Ming Export Porcelain Meiping Vases, Iron-Bound Crates & Maritime Water-Compass Pedestal (下西洋景德镇梅瓶青花瓷与水罗盘仪台高模)
function createV92MaritimeCargoAndCompass(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Octagonal carved bluestone maritime compass plinth with lotus collar
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.34, 0.95, 8), MAT.stone);
  plinth.position.y = 0.475; plinth.castShadow = true; plinth.receiveShadow = true; g.add(plinth);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.11, 8, 18), MAT.goldTrim);
  rim.rotation.x = Math.PI / 2; rim.position.y = 1.02; g.add(rim);
  // V19.2 Gilded compass plinth base collar & 8 cardinal direction studs around compass rim
  const cPlinthGold = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.042, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  cPlinthGold.position.y = 0.06; g.add(cPlinthGold);
  for (let cd = 0; cd < 8; cd++) {
    const ca = (cd / 8) * Math.PI * 2;
    const cStud = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), cd % 2 === 0 ? MAT.crimson : MAT.goldTrim);
    cStud.position.set(Math.cos(ca) * 0.92, 1.12, Math.sin(ca) * 0.92); g.add(cStud);
  }
  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 0.86, 0.12, 18),
    new THREE.MeshStandardMaterial({ color: 0x1e4d63, roughness: 0.22, metalness: 0.35 })
  );
  basin.position.y = 0.98; g.add(basin);

  // Rotating magnetized bronze compass pointer
  const needle = new THREE.Group();
  needle.position.y = 1.08;
  const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.32, 4), MAT.goldTrim);
  ptr.rotation.x = Math.PI / 2; ptr.position.z = 0.15; needle.add(ptr);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.45), MAT.crimson);
  tail.position.z = -0.55; needle.add(tail);
  g.add(needle);

  // Stacked Ming export porcelain crates with iron corner straps & crimson imperial seal strips
  const cratePositions = [
    [-2.1, 0.55, -0.4, 1.55, 1.1, 1.35, MAT.warmWood],
    [-2.2, 1.52, -0.3, 1.25, 0.85, 1.1, MAT.crimson],
    [-3.5, 0.45, 0.35, 1.25, 0.9, 1.15, MAT.darkWood]
  ];
  cratePositions.forEach(([x, y, z, w, h, d, m]) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    box.position.set(x, y, z); box.castShadow = true; g.add(box);
    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.12, d + 0.04), MAT.bronze);
    band.position.set(x, y, z); g.add(band);
    const lidGold = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.05, d + 0.06), MAT.goldTrim);
    lidGold.position.set(x, y + h * 0.5 + 0.02, z); g.add(lidGold);
  });

  // Sculpted LatheGeometry Jingdezhen blue-and-white Meiping porcelain vases (景德镇永乐青花梅瓶高模)
  const porcelainWhite = new THREE.MeshStandardMaterial({ color: 0xf0f4f8, roughness: 0.20, metalness: 0.12 });
  const cobaltBlue = new THREE.MeshStandardMaterial({ color: 0x1f4994, roughness: 0.26 });
  const vasePts = [
    new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.18, 0.02),
    new THREE.Vector2(0.22, 0.26), new THREE.Vector2(0.32, 0.62),
    new THREE.Vector2(0.24, 0.78), new THREE.Vector2(0.10, 0.86), new THREE.Vector2(0.13, 0.94)
  ];
  const vaseGeo = new THREE.LatheGeometry(vasePts, 16);
  [[-1.65, 0.0, 0.95], [-2.45, 0.0, 1.15]].forEach(([vx, vy, vz]) => {
    const vase = new THREE.Mesh(vaseGeo, porcelainWhite);
    vase.position.set(vx, vy, vz); vase.castShadow = true; g.add(vase);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.27, 0.22, 16), cobaltBlue);
    band.position.set(vx, vy + 0.52, vz); g.add(band);
    const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 6, 14).rotateX(Math.PI / 2), cobaltBlue);
    neckRing.position.set(vx, vy + 0.85, vz); g.add(neckRing);
    const lipGold = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 6, 14).rotateX(Math.PI / 2), MAT.goldTrim);
    lipGold.position.set(vx, vy + 0.94, vz); g.add(lipGold);
  });

  g.userData.needle = needle;
  return g;
}

// V9.2 Yangtze Gliding Seagull (江天白鸥)
function createV92YangtzeSeagull() {
  const g = new THREE.Group();
  const wMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.45 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0x353c45, roughness: 0.55 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), wMat);
  body.scale.set(0.65, 0.55, 1.8); g.add(body);

  const wL = new THREE.Group(); wL.position.set(-0.12, 0.04, 0);
  const bL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.36), wMat);
  bL.position.set(-0.48, 0, -0.04); wL.add(bL);
  const tL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 0.26), tipMat);
  tL.position.set(-1.12, 0, -0.08); wL.add(tL);
  g.add(wL);

  const wR = new THREE.Group(); wR.position.set(0.12, 0.04, 0);
  const bR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.36), wMat);
  bR.position.set(0.48, 0, -0.04); wR.add(bR);
  const tR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 0.26), tipMat);
  tR.position.set(1.12, 0, -0.08); wR.add(tR);
  g.add(wR);

  g.userData.wL = wL;
  g.userData.wR = wR;
  return g;
}

export function buildHallShipyard(ctx, root) {
  const { MAT, registerLantern, activeUpdaters } = ctx;

  // Shimmering GLSL Yangtze River & Drydock Basin Water
  root.add(createShaderWater(ctx, 280, 280, 0x152c3b, 0x2d5366));

  // Stepped Granite Drydock Quays (龙江作塘条石船坞码头)
  [-21, 21].forEach((qx) => {
    const quay = new THREE.Mesh(new THREE.BoxGeometry(18, 3.6, 110), MAT.stone);
    quay.position.set(qx, 0.8, -2); quay.receiveShadow = true; quay.castShadow = true; root.add(quay);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.28, 110.5), MAT.marble);
    coping.position.set(qx, 2.62, -2); root.add(coping);

    // Mooring bollards & dockside lantern posts
    const edgeX = qx < 0 ? qx + 8.2 : qx - 8.2;
    for (let bz = -36; bz <= 32; bz += 17) {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 1.1, 8), MAT.darkWood);
      bollard.position.set(edgeX, 3.15, bz); root.add(bollard);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.2, 6), MAT.darkWood);
      post.position.set(edgeX + (qx < 0 ? -1.4 : 1.4), 5.2, bz); root.add(post);
      const lan = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), MAT.lantern);
      lan.scale.set(1, 1.32, 1); lan.position.set(edgeX + (qx < 0 ? -1.4 : 1.4), 7.6, bz); root.add(lan);
      addGlowHalo(ctx, root, edgeX + (qx < 0 ? -1.4 : 1.4), 7.6, bz, 0xff9438, 1.84, 0.29);
    }
  });
  registerLantern(root, -13, 8, 15, 1.8, 32, 0xff9438);
  registerLantern(root, 13, 8, 15, 1.8, 32, 0xff9438);
  registerLantern(root, -13, 8, -16, 1.8, 32, 0xff9438);
  registerLantern(root, 13, 8, -16, 1.8, 32, 0xff9438);

  // Towering Ming Timber Gantry Cranes on Both Quays
  const craneL = createTimberGantryCrane(ctx);
  craneL.position.set(-18.5, 2.6, 14); root.add(craneL);
  const craneR = createTimberGantryCrane(ctx);
  craneR.position.set(18.5, 2.6, -6); craneR.rotation.y = Math.PI; root.add(craneR);

  // Shipwright Administration Hall & Timber Workshops along Quays
  const adminHall = createChineseHall(ctx, {
    w: 14, d: 9, floors: 2, floorH: 3.4,
    wallMat: MAT.plaster, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
    doubleEave: true, plinthH: 0.6, plaque: '龙江宝船厂', plaqueBg: '#1c110b', plaqueFg: '#ffe496'
  });
  adminHall.position.set(-22, 2.6, -18); adminHall.rotation.y = Math.PI / 2; root.add(adminHall);

  const forgeHall = createChineseHall(ctx, {
    w: 12, d: 8, floors: 1, floorH: 3.8,
    wallMat: MAT.palaceWall, colMat: MAT.darkWood, roofMat: MAT.greyTile,
    plinthH: 0.5, plaque: '船木作坊', plaqueBg: '#1f120b', plaqueFg: '#ffd98a'
  });
  forgeHall.position.set(22, 2.6, 20); forgeHall.rotation.y = -Math.PI / 2; root.add(forgeHall);

  // V25.2 Relocated Stacked Nanmu Timber Logs on Quays (clear of Tianfei Stele Pavilion & Keel Frame)
  [-21, 21].forEach((tx, idx) => {
    const tz = idx === 0 ? 37.5 : -36.5;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4 - row; col++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 7.2, 8).rotateX(Math.PI / 2), MAT.warmWood);
        log.position.set(tx - 1.5 + col * 0.9 + row * 0.45, 3.05 + row * 0.72, tz);
        log.castShadow = true; root.add(log);
      }
    }
  });

  // === ZHENG HE'S MASSIVE SCULPTED TREASURE SHIP (郑和下西洋巨型旗舰宝船) ===
  const ship = new THREE.Group();
  ship.add(createSculptedTreasureHull(ctx));

  // Soaring 3-Tier Ming Admiral's Stern Castle (三层彩绘艉楼)
  const stern = createChineseHall(ctx, {
    w: 11.8, d: 11.5, floors: 3, floorH: 2.9,
    wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.goldTile, ridgeMat: MAT.goldTrim,
    doubleEave: true, plinthH: 0.4, plaque: '大明宝船', plaqueBg: '#1d0d08', plaqueFg: '#ffe79e'
  });
  stern.position.set(0, 7.6, -19.5); ship.add(stern);

  // 6 Staggered Masts + Curved Bamboo-Batten Hard Sails + Crow's Nests + Swaying Ming Pennants
  const mastConfigs = [
    { x: 0,    z: 22.0, h: 16.5, sw: 7.4,  sh: 10.5, tiltX: 0.24, cantY: 0.16 },
    { x: 0,    z: 11.5, h: 25.0, sw: 11.4, sh: 15.6, tiltX: 0.04, cantY: 0.22 },
    { x: -2.2, z: 2.0,  h: 29.5, sw: 12.8, sh: 18.2, tiltX: 0.0,  cantY: 0.24 },
    { x: 2.2,  z: -4.5, h: 26.5, sw: 11.6, sh: 16.2, tiltX: -0.02, cantY: 0.20 },
    { x: 0,    z: -12.0, h: 22.0, sw: 9.8, sh: 13.5, tiltX: -0.05, cantY: 0.18 }
  ];
  const animatedSails = [];
  const animatedFlags = [];
  mastConfigs.forEach((m, idx) => {
    const mastGroup = new THREE.Group();
    mastGroup.position.set(m.x, 6.7, m.z);
    mastGroup.rotation.x = m.tiltX;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, m.h, 10), MAT.darkWood);
    pole.position.y = m.h * 0.5; pole.castShadow = true; mastGroup.add(pole);

    // Wooden Mast-Top Crow's Nest (桅斗)
    const nest = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.58, 0.72, 10), MAT.crimson);
    nest.position.y = m.h * 0.86; mastGroup.add(nest);

    // Curved Bamboo-Batten Sail
    const sail = createChineseBattenedSail(ctx, m.sw, m.sh, m.cantY);
    sail.position.set(0, m.h * 0.48, 0.45);
    mastGroup.add(sail);
    animatedSails.push({ sail, baseY: m.cantY, phase: idx * 1.1 });

    // Fluttering Vermilion Ming Pennant at Masthead
    const pennant = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.85), MAT.sailRed);
    pennant.position.set(1.9, m.h - 0.5, 0);
    mastGroup.add(pennant);
    animatedFlags.push({ flag: pennant, phase: idx * 1.7 });

    ship.add(mastGroup);
  });

  // Bow & Stern Glowing Admiral Lanterns
  registerLantern(ship, 0, 11.5, 24.5, 2.4, 34, 0xff9a38);
  addGlowHalo(ctx, ship, 0, 11.5, 24.5, 0xff9a38, 2.81, 0.32);
  registerLantern(ship, 0, 16.5, -13.5, 2.5, 36, 0xffaa42);

  // Ming Imperial Fleet Banners along Both Quays ("大明水师" & "郑" Admiral Flags)
  const dockFlags = [];
  [[-14.5, 24, '大明水师'], [14.5, 22, '郑和宝船'], [14.5, 4, '永乐通海']].forEach(([fx, fz, flabel], fi) => {
    const flagObj = createWineFlag(ctx, flabel, fi % 2 === 0 ? '#821c14' : '#1b3552', '#ffe79e');
    flagObj.group.position.set(fx, 2.6, fz); flagObj.group.scale.set(1.3, 1.4, 1.3);
    if (fx > 0) flagObj.group.rotation.y = Math.PI;
    root.add(flagObj.group);
    dockFlags.push({ cloth: flagObj.cloth, phase: fi * 1.4 });
  });
  const wf = dockFlags[0];

  // V6.7 Sloped Wooden Boarding Gangplanks connecting Quays to Treasure Ship Gunwales (登船跳板栈桥)
  [-1, 1].forEach((side) => {
    const gang = new THREE.Group();
    const plank = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.24, 2.1), MAT.warmWood);
    plank.castShadow = true; plank.receiveShadow = true; gang.add(plank);
    [-0.95, 0.95].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.1, 0.1), MAT.crimson);
      rail.position.set(0, 0.85, rz); gang.add(rail);
      for (let p = -3; p <= 3; p += 2) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), MAT.darkWood);
        post.position.set(p, 0.45, rz); gang.add(post);
      }
    });
    gang.position.set(side * 9.5, 4.75, 7.5);
    gang.rotation.z = side * -0.52;
    root.add(gang);
  });

  // V6.7 Blue-and-White Ming Export Porcelain Jars clustered on Right Quay (外销青花瓷坛)
  const porcMat = new THREE.MeshStandardMaterial({ color: 0xe6eef6, roughness: 0.22, metalness: 0.08 });
  const blueBandMat = new THREE.MeshStandardMaterial({ color: 0x1e4c8a, roughness: 0.28 });
  [[15.8, 14.5], [16.9, 15.2], [16.1, 16.2], [-15.8, 12.2], [-16.6, 13.1]].forEach(([jx, jz]) => {
    const jar = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), porcMat);
    jar.scale.set(1, 1.32, 1); jar.position.set(jx, 3.15, jz); jar.castShadow = true; root.add(jar);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 6, 14).rotateX(Math.PI / 2), blueBandMat);
    band.position.set(jx, 3.22, jz); root.add(band);
  });

  // V6.7 Gliding Yangtze River Seagulls circling over the Shipyard Horizon (长江白鸥)
  const gullMat = new THREE.MeshBasicMaterial({ color: 0xf4f7fa, side: THREE.DoubleSide });
  const gulls = [];
  for (let gi = 0; gi < 6; gi++) {
    const gg = new THREE.Group();
    const lw = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.24), gullMat);
    lw.position.x = -0.42; lw.rotation.x = Math.PI / 2; gg.add(lw);
    const rw = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.24), gullMat);
    rw.position.x = 0.42; rw.rotation.x = Math.PI / 2; gg.add(rw);
    gg.position.set(-28 + gi * 11, 24 + (gi % 3) * 2.5, -26 - gi * 6);
    root.add(gg);
    gulls.push({ group: gg, lw, rw, phase: gi * 1.15, bx: gg.position.x, by: gg.position.y });
  }

  // V6.1 Ming Naval Bronze Cannons along both Treasure Ship gunwales (两舷青铜火炮)
  [-8, -1, 6, 13].forEach((cz) => {
    [-5.2, 5.2].forEach((cx) => {
      const can = createMingNavalCannon(ctx);
      can.position.set(cx, 6.75, cz);
      can.rotation.y = cx > 0 ? Math.PI / 2 : -Math.PI / 2;
      ship.add(can);
    });
  });

  // V6.1 Taut Mast Shroud & Stay Rigging Cables (宝船桅杆揽绳索具)
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: 0.92 });
  mastConfigs.forEach((m) => {
    [-1, 1].forEach((side) => {
      const pTop = new THREE.Vector3(m.x, 6.7 + m.h * 0.84, m.z);
      const pBot = new THREE.Vector3(side * 5.8, 7.1, m.z - 2.2);
      const rLen = pTop.distanceTo(pBot);
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, rLen, 5), ropeMat);
      rope.position.copy(pTop).add(pBot).multiplyScalar(0.5);
      rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pBot.clone().sub(pTop).normalize());
      ship.add(rope);
    });
  });

  // V6.1 Ming Sailors & Admiral Crew on Treasure Ship Deck (甲板大明水师官兵)
  [[-2.4, 7.82, 17.5, 0x8e241b, true], [2.4, 7.82, 17.5, 0x8e241b, true],
   [-3.2, 6.82, 7.5, 0x2c465e, false], [3.2, 6.82, -2.5, 0x2c465e, false],
   [0, 8.78, 22.8, 0xb88628, true]].forEach(([sx, sy, sz, scol, sh]) => {
    const crew = createMingCrewFigure(scol, sh);
    crew.position.set(sx, sy, sz); ship.add(crew);
  });

  // V6.1 Quay Shipwrights & Porcelain/Silk Treasure Chests awaiting loading (船坞工匠与下西洋宝匣)
  [[-15.2, 2.6, 18.5], [-16.0, 2.6, 20.0], [15.4, 2.6, 10.5], [16.2, 2.6, 12.2]].forEach(([cx, cy, cz], ci) => {
    const chest = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.82), ci % 2 === 0 ? MAT.crimson : MAT.darkWood);
    chest.position.set(cx, cy + 0.36, cz); chest.castShadow = true; root.add(chest);
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.1, 0.85), MAT.goldTrim);
    band.position.set(cx, cy + 0.56, cz); root.add(band);
  });
  [[-15.5, 2.6, 16.5], [15.2, 2.6, 8.5], [16.5, 2.6, -2.0], [-16.2, 2.6, -10.5]].forEach(([wx, wy, wz], wi) => {
    const worker = createMingCrewFigure(wi % 2 === 0 ? 0x3b4e60 : 0x7c5838, wi === 0);
    worker.position.set(wx, wy, wz);
    worker.rotation.y = wx < 0 ? Math.PI / 2 : -Math.PI / 2;
    root.add(worker);
  });

  // V6.1 Two Distant Escort Ming Fleet Vessels anchored in Yangtze River (远景大明护航舰队)
  [[-56, -78, 0.25, 0.52], [62, -92, -0.32, 0.48]].forEach(([ex, ez, ery, esc]) => {
    const escort = new THREE.Group();
    const eHull = new THREE.Mesh(new THREE.BoxGeometry(7.5, 3.6, 24), MAT.darkWood);
    eHull.position.y = 1.6; escort.add(eHull);
    [-4, 4].forEach((mz) => {
      const mPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 16, 6), MAT.darkWood);
      mPole.position.set(0, 9.5, mz); escort.add(mPole);
      const eSail = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 9.5), MAT.sailRed);
      eSail.position.set(0, 10.2, mz + 0.25); escort.add(eSail);
    });
    addGlowHalo(ctx, escort, 0, 5.5, 10.5, 0xff9a38, 2.27, 0.27);
    escort.position.set(ex, 0, ez); escort.rotation.y = ery; escort.scale.setScalar(esc);
    root.add(escort);
  });

  root.add(ship);

  // Gentle ship bobbing on Yangtze tide + billowing sails & pennants
  activeUpdaters.push((t) => {
    ship.position.y = Math.sin(t * 0.85) * 0.16;
    ship.rotation.z = Math.sin(t * 0.62) * 0.014;
    animatedSails.forEach((s) => { s.sail.rotation.y = s.baseY + Math.sin(t * 1.3 + s.phase) * 0.035; });
    animatedFlags.forEach((f) => { f.flag.rotation.y = Math.sin(t * 3.2 + f.phase) * 0.25; });
    dockFlags.forEach((df) => { df.cloth.rotation.y = Math.sin(t * 2.4 + df.phase) * 0.18; });
    gulls.forEach((gl) => {
      const fl = Math.sin(t * 5.2 + gl.phase) * 0.42;
      gl.lw.rotation.z = fl; gl.rw.rotation.z = -fl;
      gl.group.position.x = gl.bx + Math.sin(t * 0.35 + gl.phase) * 10;
      gl.group.position.y = gl.by + Math.sin(t * 1.2 + gl.phase) * 0.65;
    });
  });

  // V7.2 Mid-Ground Ming Escort Warships anchored on Yangtze Flanks (大明下西洋护航战座船舰队)
  [[-46, -34, 0.34, 0.68], [48, -40, -0.38, 0.64]].forEach(([ex, ez, ery, esc]) => {
    const escort = new THREE.Group();
    const eHull = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 22), MAT.darkWood);
    eHull.position.y = 1.6; eHull.castShadow = true; escort.add(eHull);
    const eTrim = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.3, 22.4), MAT.goldTrim);
    eTrim.position.y = 3.45; escort.add(eTrim);
    const eStern = new THREE.Mesh(new THREE.BoxGeometry(6.2, 4.2, 5.8), MAT.palaceWall);
    eStern.position.set(0, 5.4, -7.8); escort.add(eStern);
    const eWin = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.2), MAT.windowGlow);
    eWin.position.set(0, 5.5, -4.85); escort.add(eWin);
    [-4.2, 4.2].forEach((mz) => {
      const mPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 17, 8), MAT.darkWood);
      mPole.position.set(0, 10.2, mz); escort.add(mPole);
      const eSail = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 10.5), MAT.sailRed);
      eSail.position.set(0, 11.0, mz + 0.3); escort.add(eSail);
    });
    addGlowHalo(ctx, escort, 0, 5.8, 10.2, 0xff9a38, 2.59, 0.3);
    escort.position.set(ex, 0, ez); escort.rotation.y = ery; escort.scale.setScalar(esc);
    root.add(escort);
  });

  // V7.2 Dockside Silk & Spice Cargo Stacks + Brass Signal Brazier Pillars (船坞丝绸宝货垛与出航烽火台)
  [[-19.5, 3.5], [19.5, -15.5], [19.5, 6.5]].forEach(([cx, cz]) => {
    const cg = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 1.8), MAT.crimson);
    b1.position.set(0, 0.58, 0); b1.castShadow = true; cg.add(b1);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.95, 1.45), MAT.goldTrim);
    b2.position.set(0.1, 1.62, 0); b2.rotation.y = 0.22; cg.add(b2);
    const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 6), MAT.darkWood);
    lampPost.position.set(1.6, 1.8, 0); cg.add(lampPost);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), MAT.lantern);
    lamp.position.set(1.6, 3.72, 0); cg.add(lamp);
    addGlowHalo(ctx, cg, 1.6, 3.72, 0, 0xff9a38, 1.73, 0.29);
    cg.position.set(cx, 2.6, cz); root.add(cg);
  });

  // V7.7 Treasure Ship Celestial Compass Binnacle, Quay Capstan/Anchors & Yangtze Supply Sampans (罗盘仪台、铁锚绞盘与补给驳船)
  const compassTable = createNavigationCompassTable(ctx);
  compassTable.position.set(0, 7.46, 13.0);
  ship.add(compassTable);

  [[-15.5, 25.5, 0.2], [15.5, 25.5, -0.2]].forEach(([ax, az, arot]) => {
    const ac = createQuayAnchorCapstan(ctx);
    ac.position.set(ax, 2.6, az); ac.rotation.y = arot; root.add(ac);
  });

  const supplySampans = [];
  [[8.5, 34.5, -0.55], [-9.2, 36.2, 0.48]].forEach(([sx, sz, srot], si) => {
    const sp = createMingSupplySampan(ctx);
    sp.position.set(sx, 0, sz); sp.rotation.y = srot; root.add(sp);
    registerLantern(root, sx, 2.8, sz, 1.4, 20, 0xff9636);
    supplySampans.push({ mesh: sp, phase: si * 2.0 });
  });
  activeUpdaters.push((t) => {
    supplySampans.forEach((s) => {
      s.mesh.position.y = Math.sin(t * 1.45 + s.phase) * 0.08;
      s.mesh.rotation.z = Math.sin(t * 1.1 + s.phase) * 0.024;
    });
  });


  // V8.2 Tianfei Stele Pavilion on Left Quay, Under-Construction Nanmu Keel Frame on Right Quay & Mazu Deck Shrine (天妃碑亭、龙骨船架与祭海神龛)
  const tianfeiPavilion = createTianfeiStelePavilion(ctx);
  tianfeiPavilion.position.set(-21.2, 2.6, 26.2);
  root.add(tianfeiPavilion);
  registerLantern(root, -21.2, 6.8, 28.0, 1.6, 24, 0xff9a38);

  const shipyardKeelFrame = createShipyardKeelFrame(ctx);
  shipyardKeelFrame.position.set(21.2, 2.6, -24.5);
  root.add(shipyardKeelFrame);

  const mazuShrine = createMazuDeckShrine(ctx);
  mazuShrine.position.set(0, 7.86, 18.2);
  ship.add(mazuShrine);


  // V8.7 Animated Yangtze Hull Tide Ripples, Nanmu Timber Yard, Naval Departure Drum & Treasure Ship Lantern Festoon
  const shipyardNanmuYard = createNanmuTimberYard(ctx);
  shipyardNanmuYard.position.set(20.6, 2.6, -4.5);
  root.add(shipyardNanmuYard);
  registerLantern(root, 18.0, 4.4, -2.3, 1.5, 22, 0xff8c2e);

  const navalDrumStand = createMingNavalDrumStand(ctx);
  navalDrumStand.position.set(15.2, 2.6, 14.5);
  navalDrumStand.rotation.y = -0.45;
  root.add(navalDrumStand);

  // Draped festive Ming naval lantern festoon between foremast and mainmast + gilded bow dragon crest
  for (let li = 0; li < 7; li++) {
    const f = li / 6;
    const lz = 18.5 - f * 14.5;
    const ly = 15.8 - Math.sin(f * Math.PI) * 2.2;
    const sLan = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), MAT.lantern);
    sLan.scale.set(1, 1.28, 1);
    sLan.position.set(0, ly, lz);
    ship.add(sLan);
    addGlowHalo(ctx, ship, 0, ly, lz, 0xff9a38, 1.4, 0.29);
  }
  const bowCrest = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.14, 8, 16, Math.PI * 1.4), MAT.goldTrim);
  bowCrest.position.set(0, 9.1, 25.4);
  bowCrest.rotation.y = Math.PI / 2;
  ship.add(bowCrest);

  // V21.9 Feathered Yangtze Water Tide Shimmer around the Treasure Ship Hull (柔化长江船坞水波)
  const tideCanvas = document.createElement('canvas');
  tideCanvas.width = 128; tideCanvas.height = 128;
  const tdCtx = tideCanvas.getContext('2d');
  const tdGrad = tdCtx.createRadialGradient(64, 64, 24, 64, 64, 62);
  tdGrad.addColorStop(0.0, 'rgba(255, 224, 176, 0.0)');
  tdGrad.addColorStop(0.58, 'rgba(255, 224, 176, 0.24)');
  tdGrad.addColorStop(0.84, 'rgba(255, 212, 160, 0.10)');
  tdGrad.addColorStop(1.0, 'rgba(255, 212, 160, 0.0)');
  tdCtx.fillStyle = tdGrad;
  tdCtx.fillRect(0, 0, 128, 128);
  const tideTex = new THREE.CanvasTexture(tideCanvas);
  const tideRipples = [];
  const tideGeo = new THREE.PlaneGeometry(1.4, 1.4);
  for (let ti = 0; ti < 18; ti++) {
    const tMat = new THREE.MeshBasicMaterial({
      map: tideTex, transparent: true, opacity: 0.26, side: THREE.DoubleSide,
      depthWrite: false, blending: THREE.AdditiveBlending
    });
    const ring = new THREE.Mesh(tideGeo, tMat);
    ring.rotation.x = -Math.PI / 2;
    const side = ti % 2 === 0 ? 1 : -1;
    const tx = side * (7.2 + (ti % 3) * 1.4);
    const tz = -14 + ti * 2.4;
    ring.position.set(tx, 0.045, tz);
    root.add(ring);
    tideRipples.push({ mesh: ring, mat: tMat, phase: (ti / 18), speed: 0.34 + (ti % 4) * 0.05 });
  }
  activeUpdaters.push((t) => {
    tideRipples.forEach((r) => {
      const p = (t * r.speed + r.phase) % 1.0;
      const sc = 0.5 + p * 3.4;
      r.mesh.scale.set(sc, sc, 1);
      r.mat.opacity = (1.0 - p) * (1.0 - p) * 0.42;
    });
  });


  // V9.2 Escort Ming Naval Junks on Open Yangtze, Left-Quay Porcelain Cargo & Compass Pedestal, and Gliding Seagulls
  const v92EscortShips = [];
  [
    [-46, 0, 4, 0.35, 0.95],
    [38, 0, -38, -0.42, 0.92]
  ].forEach(([sx, sy, sz, ry, sc], idx) => {
    const escort = createV92MingEscortJunk(ctx);
    escort.position.set(sx, sy, sz);
    escort.rotation.y = ry;
    escort.scale.setScalar(sc);
    root.add(escort);
    v92EscortShips.push({ mesh: escort, baseY: sy, phase: idx * 1.9 });
  });

  const v92CargoCompass = createV92MaritimeCargoAndCompass(ctx);
  v92CargoCompass.position.set(-16.2, 2.76, 23.2);
  v92CargoCompass.rotation.y = 0.35;
  root.add(v92CargoCompass);
  registerLantern(root, -16.2, 4.5, 23.2, 1.3, 18, 0xff9e3c);

  const v92Seagulls = [];
  for (let si = 0; si < 6; si++) {
    const gull = createV92YangtzeSeagull();
    gull.scale.setScalar(0.95 + (si % 3) * 0.14);
    root.add(gull);
    v92Seagulls.push({
      mesh: gull,
      rx: 26 + (si % 3) * 8.5,
      rz: 20 + (si % 2) * 9.0,
      cy: 21.5 + (si % 3) * 2.4,
      speed: 0.21 + (si % 3) * 0.03,
      phase: (si / 6) * Math.PI * 2
    });
  }

  activeUpdaters.push((t) => {
    v92EscortShips.forEach((es) => {
      es.mesh.position.y = es.baseY + Math.sin(t * 1.15 + es.phase) * 0.18;
      es.mesh.rotation.z = Math.sin(t * 0.95 + es.phase) * 0.032;
      es.mesh.rotation.x = Math.cos(t * 0.8 + es.phase) * 0.02;
    });
    v92CargoCompass.userData.needle.rotation.y = Math.sin(t * 0.8) * 0.22;
    v92Seagulls.forEach((sg, idx) => {
      const a = t * sg.speed + sg.phase;
      const gx = Math.cos(a) * sg.rx;
      const gz = -4 + Math.sin(a) * sg.rz;
      const gy = sg.cy + Math.sin(t * 1.3 + idx) * 0.7;
      sg.mesh.position.set(gx, gy, gz);
      sg.mesh.rotation.y = Math.atan2(-Math.sin(a) * sg.rx, Math.cos(a) * sg.rz);
      sg.mesh.rotation.z = -0.16;
      const flap = Math.sin(t * 4.8 + idx * 1.2) * 0.42;
      sg.mesh.userData.wL.rotation.z = flap;
      sg.mesh.userData.wR.rotation.z = -flap;
    });
  });

  addSunShafts(ctx, root, 4, 72, 72);
  addLayeredMountains(root, 185, 240, 0x384a58, 42);
  addMistCloud(ctx, root, 10, 95, 95, 5.0);
}
