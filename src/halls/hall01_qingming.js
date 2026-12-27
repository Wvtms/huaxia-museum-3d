import * as THREE from 'three';
import { makePlaqueTex } from '../engine/textures.js';
import { createRealisticHead, createDrapedArm, createRealisticFigure } from '../assets/humanoid.js';
import { createShaderWater, createWetStreetMat, addSunShafts } from '../engine/shaders.js';
import { createChineseHall, createCurvedChineseRoof, createWineFlag, addGlowHalo } from '../assets/architecture.js';
import { createSongBoat } from '../assets/sculptures.js';
import { createOrganicTree, createFigure, addLayeredMountains, addMistCloud } from '../assets/nature.js';

// V25.5 Museum-Grade Bustling Song Bianhe Night-Market Stall: Scalloped Cloth Awning, Calligraphy Signboard, Inscribed Wine Pennant, Celadon Wares & Stools (北宋汴河夜市精雕商摊高模)
function createSongMarketStall(ctx, canopyHex = 0x8f3324, plaqueTxt = '汴京酒肆', flagTxt = '美酒') {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b94c, roughness: 0.25, metalness: 0.86 });
  const celadonMat = new THREE.MeshStandardMaterial({ color: 0x7ea69c, roughness: 0.22, metalness: 0.12 });
  const porcelainMat = new THREE.MeshStandardMaterial({ color: 0xeae5d8, roughness: 0.26, metalness: 0.08 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x5c4224, roughness: 0.34, metalness: 0.82 });
  const lacquerRed = new THREE.MeshStandardMaterial({ color: 0x8e1e18, roughness: 0.42, metalness: 0.14 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: canopyHex, roughness: 0.72, side: THREE.DoubleSide });
  const silkBlue = new THREE.MeshStandardMaterial({ color: 0x264b68, roughness: 0.56 });
  const silkGold = new THREE.MeshStandardMaterial({ color: 0xcf9b3a, roughness: 0.48 });

  // 1. Framed Song Wooden Stall Counter with Recessed Crimson-Gold Front Apron Panels & Base Plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.10, 1.30), MAT.stone);
  plinth.position.y = 0.05; plinth.receiveShadow = true; g.add(plinth);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.76, 1.16), MAT.warmWood);
  counter.position.y = 0.48; counter.castShadow = true; counter.receiveShadow = true; g.add(counter);
  [-0.74, 0, 0.74].forEach((px) => {
    const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.52, 0.04), goldMat);
    pFrame.position.set(px, 0.49, 0.585); g.add(pFrame);
    const pInlay = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.055), lacquerRed);
    pInlay.position.set(px, 0.49, 0.585); g.add(pInlay);
    const pBoss = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 6, 12), goldMat);
    pBoss.position.set(px, 0.49, 0.616); g.add(pBoss);
  });
  const topBoard = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.075, 1.34), MAT.darkWood);
  topBoard.position.y = 0.895; topBoard.castShadow = true; g.add(topBoard);
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.03, 1.36), goldMat);
  topTrim.position.y = 0.935; g.add(topTrim);

  // 2. Curated Song Market Wares on Counter: Celadon Bowls, Wine Jars with Silk Collars, Brass Ewer & Bamboo Steamer
  const jarPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.11, 0.02),
    new THREE.Vector2(0.18, 0.14), new THREE.Vector2(0.14, 0.28),
    new THREE.Vector2(0.09, 0.34), new THREE.Vector2(0.11, 0.38)
  ];
  const jarGeo = new THREE.LatheGeometry(jarPts, 16);
  [[-0.86, 0.94, -0.06, bronzeMat], [-0.46, 0.94, 0.12, celadonMat], [0.84, 0.94, -0.04, porcelainMat]].forEach(([gx, gy, gz, mat]) => {
    const jar = new THREE.Mesh(jarGeo, mat);
    jar.position.set(gx, gy, gz); jar.castShadow = true; g.add(jar);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.016, 6, 14).rotateX(Math.PI / 2), lacquerRed);
    collar.position.set(gx, gy + 0.32, gz); g.add(collar);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.07, 10), lacquerRed);
    lid.position.set(gx, gy + 0.39, gz); g.add(lid);
  });
  // Central brass Song wine ewer (注子) on circular lacquer tray
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.03, 16), lacquerRed);
  tray.position.set(0.08, 0.955, 0.16); g.add(tray);
  const trayRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 6, 16).rotateX(Math.PI / 2), goldMat);
  trayRim.position.set(0.08, 0.97, 0.16); g.add(trayRim);
  const ewerPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.08, 0.02),
    new THREE.Vector2(0.11, 0.10), new THREE.Vector2(0.06, 0.20),
    new THREE.Vector2(0.08, 0.24), new THREE.Vector2(0.03, 0.27)
  ];
  const ewer = new THREE.Mesh(new THREE.LatheGeometry(ewerPts, 14), goldMat);
  ewer.position.set(0.08, 0.97, 0.16); g.add(ewer);
  // Stacked Song celadon tea bowls
  for (let bi = 0; bi < 3; bi++) {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.055, 0.06, 14), celadonMat);
    bowl.position.set(0.46, 0.97 + bi * 0.055, 0.18); g.add(bowl);
  }
  // Stacked woven bamboo steamer baskets (蒸笼)
  for (let si = 0; si < 2; si++) {
    const steamer = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.11, 16), MAT.bamboo);
    steamer.position.set(-0.08, 1.00 + si * 0.115, -0.26); g.add(steamer);
    const sBand = new THREE.Mesh(new THREE.TorusGeometry(0.192, 0.012, 6, 16).rotateX(Math.PI / 2), MAT.darkWood);
    sBand.position.set(-0.08, 1.05 + si * 0.115, -0.26); g.add(sBand);
  }
  const sLid = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.08, 16), MAT.bamboo);
  sLid.position.set(-0.08, 1.21, -0.26); g.add(sLid);

  // 3. Four Timber Corner Posts with Stone Plinths & Rear Stepped Display Shelf with Silk Bolts
  [[-1.16, -0.50], [1.16, -0.50], [-1.16, 0.50], [1.16, 0.50]].forEach(([px, pz]) => {
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.12, 8), MAT.stone);
    pBase.position.set(px, 0.14, pz); g.add(pBase);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 2.52, 10), MAT.darkWood);
    post.position.set(px, 1.36, pz); post.castShadow = true; g.add(post);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.014, 6, 10).rotateX(Math.PI / 2), goldMat);
    collar.position.set(px, 2.38, pz); g.add(collar);
  });
  const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.065, 0.34), MAT.warmWood);
  shelfBoard.position.set(0, 1.56, -0.44); g.add(shelfBoard);
  [-0.82, -0.28, 0.28, 0.82].forEach((sx, si) => {
    const boltMat = [lacquerRed, silkGold, silkBlue, celadonMat][si];
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.38, 12).rotateZ(Math.PI / 2), boltMat);
    bolt.position.set(sx, 1.67, -0.42); g.add(bolt);
    [-0.19, 0.19].forEach((ex) => {
      const cap = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.012, 6, 12).rotateY(Math.PI / 2), goldMat);
      cap.position.set(sx + ex, 1.67, -0.42); g.add(cap);
    });
  });

  // 4. Pitched Layered Cloth Awning with Bamboo Eave Purlin, Under-Rafters & Scalloped Crimson-Gold Valance
  const awningGrp = new THREE.Group();
  awningGrp.position.set(0, 2.66, 0.06);
  awningGrp.rotation.x = 0.21;
  const awning = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.06, 1.98), canopyMat);
  awning.castShadow = true; awningGrp.add(awning);
  const ridgeBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.16, 10).rotateZ(Math.PI / 2), MAT.darkWood);
  ridgeBeam.position.set(0, 0.04, -0.96); awningGrp.add(ridgeBeam);
  const frontPurlin = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 3.14, 10).rotateZ(Math.PI / 2), MAT.bamboo);
  frontPurlin.position.set(0, -0.02, 0.96); awningGrp.add(frontPurlin);
  [-1.58, 1.58].forEach((ex) => {
    const capR = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), goldMat);
    capR.position.set(ex, 0.04, -0.96); awningGrp.add(capR);
    const capF = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), goldMat);
    capF.position.set(ex, -0.02, 0.96); awningGrp.add(capF);
  });
  for (let ri = -3; ri <= 3; ri++) {
    const rafter = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.94, 6).rotateX(Math.PI / 2), MAT.darkWood);
    rafter.position.set(ri * 0.44, -0.045, 0); awningGrp.add(rafter);
  }
  g.add(awningGrp);

  // Scalloped crimson-gold fabric valance across front eaves (波浪纹绣金帷幔)
  const valStrip = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.12, 0.04), lacquerRed);
  valStrip.position.set(0, 2.48, 1.00); g.add(valStrip);
  for (let vi = -5; vi <= 5; vi++) {
    const scallop = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.042, 10, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI), lacquerRed);
    scallop.position.set(vi * 0.27, 2.42, 1.00); g.add(scallop);
    const vTrim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.015, 6, 10, Math.PI).rotateZ(Math.PI), goldMat);
    vTrim.position.set(vi * 0.27, 2.42, 1.01); g.add(vTrim);
  }

  // 5. Framed Calligraphy Shop Signboard under Front Eaves (宋式鎏金木雕招牌匾额)
  const pqTex = makePlaqueTex(plaqueTxt, '#1f1008', '#ffe18c');
  const pqMat = new THREE.MeshStandardMaterial({ map: pqTex, roughness: 0.42, emissive: 0x2c1808, emissiveIntensity: 0.22 });
  const signFrame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.46, 0.07), goldMat);
  signFrame.position.set(0, 2.04, 0.98); g.add(signFrame);
  const signFace = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.36, 0.09), pqMat);
  signFace.position.set(0, 2.04, 0.98); g.add(signFace);

  // 6. Side Inscribed Song Wine/Tea Pennant Banner (题字望子酒旗)
  const fCanvas = document.createElement('canvas');
  fCanvas.width = 192; fCanvas.height = 420;
  const fc = fCanvas.getContext('2d');
  fc.fillStyle = '#8e1e18';
  fc.fillRect(0, 0, 192, 420);
  fc.strokeStyle = '#e8be5a';
  fc.lineWidth = 10;
  fc.strokeRect(12, 12, 168, 396);
  fc.font = 'bold 104px "Noto Serif CJK SC", "Songti SC", serif';
  fc.fillStyle = '#fde28c';
  fc.textAlign = 'center'; fc.textBaseline = 'middle';
  const fChars = Array.from(flagTxt);
  fChars.forEach((ch, idx) => {
    const fy = fChars.length === 1 ? 210 : 128 + idx * (164 / (fChars.length - 1));
    fc.fillText(ch, 96, fy);
  });
  const fTex = new THREE.CanvasTexture(fCanvas);
  fTex.colorSpace = THREE.SRGBColorSpace;
  const fMat = new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.62, side: THREE.DoubleSide });

  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.48, 8).rotateZ(0.42), MAT.darkWood);
  flagPole.position.set(-1.38, 2.52, 0.72); g.add(flagPole);
  const flagBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 8).rotateZ(Math.PI / 2), goldMat);
  flagBar.position.set(-1.74, 2.86, 0.72); g.add(flagBar);
  const flagCloth = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.92, 0.025), fMat);
  flagCloth.position.set(-1.74, 2.40, 0.72); g.add(flagCloth);

  // 7. Dual Balanced Hexagonal Palace Lanterns at Front Eave Corners + Two Wooden Street Stools
  [-1.08, 1.08].forEach((lx) => {
    const lanCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.10, 6), goldMat);
    lanCap.position.set(lx, 2.26, 0.94); g.add(lanCap);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.30, 6), MAT.lantern);
    lan.position.set(lx, 2.06, 0.94); g.add(lan);
    const lanTas = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.14, 6), lacquerRed);
    lanTas.position.set(lx, 1.84, 0.94); g.add(lanTas);
    addGlowHalo(ctx, g, lx, 2.06, 0.94, 0xff9232, 1.65, 0.48);
  });
  [-0.78, 0.78].forEach((sx) => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.30), MAT.warmWood);
    seat.position.set(sx, 0.44, 0.98); seat.castShadow = true; g.add(seat);
    [[-0.14, -0.10], [0.14, -0.10], [-0.14, 0.10], [0.14, 0.10]].forEach(([dx, dz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.020, 0.44, 6), MAT.darkWood);
      leg.position.set(sx + dx, 0.22, 0.98 + dz); g.add(leg);
    });
  });
  return g;
}

// V6.9 Song Dynasty Black-Awning Tea Sampan moored at Bianhe Quay (汴河码头乌篷茶舫)
// V10.7 High-Poly Song Dynasty Bianhe Wupeng Commercial Sampan (北宋汴河乌篷商船高模)
function createSongSampan(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 1.9), MAT.darkWood);
  hull.position.y = 0.25; hull.castShadow = true; g.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.98, 1.5, 4).rotateZ(-Math.PI / 2).rotateY(Math.PI / 4), MAT.darkWood);
  bow.scale.set(1, 0.56, 1.15); bow.position.set(3.42, 0.38, 0); g.add(bow);
  const stern = new THREE.Mesh(new THREE.ConeGeometry(0.98, 1.4, 4).rotateZ(Math.PI / 2).rotateY(Math.PI / 4), MAT.darkWood);
  stern.scale.set(1, 0.56, 1.15); stern.position.set(-3.38, 0.38, 0); g.add(stern);
  // V16.6 Planked fore/stern deck, crimson-gold gunwale top rails & stern rudder blade
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.08, 1.74), MAT.warmWood);
  deck.position.set(0, 0.58, 0); g.add(deck);
  [-0.94, 0.94].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.14, 0.08), MAT.crimson);
    rail.position.set(0, 0.62, rz); g.add(rail);
    const gCap = new THREE.Mesh(new THREE.BoxGeometry(5.52, 0.045, 0.10), MAT.goldTrim);
    gCap.position.set(0, 0.71, rz); g.add(gCap);
  });
  const rudder = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.58, 0.08), MAT.crimson);
  rudder.position.set(-3.75, 0.42, 0); g.add(rudder);
  // V18.5 Gilded bow stempost ornament, rudder hinge strap & stern crimson-gold pennant (船艏金饰、舵箍与船尾锦旗)
  const bowTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), MAT.goldTrim);
  bowTip.position.set(4.15, 0.52, 0); g.add(bowTip);
  const rudStrap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.12), MAT.goldTrim);
  rudStrap.position.set(-3.42, 0.42, 0); g.add(rudStrap);
  const sMast = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 1.55, 6), MAT.crimson);
  sMast.position.set(-2.78, 1.32, -0.45); sMast.rotation.z = 0.18; g.add(sMast);
  const sFlag = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.30, 0.025), MAT.crimson);
  sFlag.position.set(-3.22, 1.88, -0.45); g.add(sFlag);
  const sFlagTrim = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.045, 0.035), MAT.goldTrim);
  sFlagTrim.position.set(-3.22, 2.04, -0.45); g.add(sFlagTrim);

  // Curved arched woven-bamboo canopy with 4 sculpted bamboo arch ribs (弧形竹骨乌篷)
  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.94, 0.94, 2.9, 14, 1, true, 0, Math.PI).rotateZ(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x2c241d, roughness: 0.88, side: THREE.DoubleSide })
  );
  canopy.position.set(-0.2, 0.62, 0); canopy.castShadow = true; g.add(canopy);
  [-1.35, -0.45, 0.45, 1.35].forEach((rx) => {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.038, 6, 14, Math.PI).rotateY(Math.PI / 2), MAT.goldTrim);
    rib.position.set(-0.2 + rx, 0.62, 0); g.add(rib);
  });
  // V16.6 Warm backlit cabin interior with carved multi-mullion front/rear Suzhou lattice doors (隔扇舱门)
  const glow = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.68, 1.24), MAT.windowGlow);
  glow.position.set(-0.2, 0.84, 0); g.add(glow);
  [-1.39, 0.99].forEach((mx) => {
    [-0.58, 0, 0.58].forEach((mz) => {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.72, 0.055), MAT.crimson);
      vBar.position.set(mx, 0.86, mz); g.add(vBar);
    });
    [0.54, 0.86, 1.18].forEach((my) => {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 1.26), MAT.crimson);
      hBar.position.set(mx, my, 0); g.add(hBar);
    });
  });

  // Crimson canopy ridge pole, gilded-cap twin cabin-eave lanterns & foredeck cargo baskets
  const cRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.05, 6).rotateZ(Math.PI / 2), MAT.crimson);
  cRidge.position.set(-0.2, 1.58, 0); g.add(cRidge);
  [-0.78, 0.78].forEach((lz) => {
    const cLan = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.085, 0.22, 6), MAT.lantern);
    cLan.position.set(1.22, 1.05, lz); g.add(cLan);
    const cCap = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.07, 6), MAT.goldTrim);
    cCap.position.set(1.22, 1.19, lz); g.add(cCap);
    const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 5, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    cRing.position.set(1.22, 0.94, lz); g.add(cRing);
  });
  const cargo = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.42, 8), MAT.bamboo);
  cargo.position.set(1.78, 0.78, -0.35); g.add(cargo);
  const cargoRim = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.02, 5, 10).rotateX(Math.PI / 2), MAT.goldTrim);
  cargoRim.position.set(1.78, 0.99, -0.35); g.add(cargoRim);
  const ropeCoil = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.045, 6, 10).rotateX(Math.PI / 2), MAT.bamboo);
  ropeCoil.position.set(2.22, 0.62, -0.32); g.add(ropeCoil);

  // Bow oil-paper lantern on curved bamboo davit with gilded cap & crimson tassel
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.78, 6), MAT.warmWood);
  pole.position.set(2.38, 1.28, 0.42); pole.rotation.z = -0.22; g.add(pole);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.38, 6), MAT.lantern);
  lan.position.set(2.6, 2.02, 0.42); g.add(lan);
  const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.12, 6), MAT.goldTrim);
  lCap.position.set(2.6, 2.26, 0.42); g.add(lCap);
  const lTas = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.20, 6), MAT.crimson);
  lTas.position.set(2.6, 1.74, 0.42); g.add(lTas);
  addGlowHalo(ctx, g, 2.6, 2.02, 0.42, 0xff9434, 2.7, 0.76);

  // Boatman standing at stern with bamboo punting pole
  const boatman = createFigure(0x4b5e4c, false, true);
  boatman.position.set(-2.05, 0.58, 0); boatman.rotation.y = Math.PI / 2; g.add(boatman);
  const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.85, 6), MAT.warmWood);
  oar.position.set(-2.15, 1.25, 0.55); oar.rotation.x = 0.42; oar.rotation.z = 0.25; g.add(oar);
  return g;
}

// V12.5 High-Poly Bianhe Dockside Cargo Crates, Lathe Wine Jars & Curved-Eave Quay Lantern Arch (汴河码头飞檐灯架与货栈高模)
function createQuayLanternRack(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  [-1.38, 1.38].forEach((px) => {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.26, 0.34, 8), MAT.stone);
    plinth.position.set(px, 0.17, 0); g.add(plinth);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 3.72, 10), MAT.crimson);
    col.position.set(px, 2.02, 0); col.castShadow = true; g.add(col);
    const dg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.34), MAT.dougong);
    dg.position.set(px, 3.72, 0); g.add(dg);
    // V14.3 Gilded pillar base/neck collars & diagonal Queti brace (鎏金柱箍与雀替斜撑)
    [0.44, 3.42].forEach((cy) => {
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.024, 6, 12), MAT.goldTrim);
      collar.rotation.x = Math.PI / 2; collar.position.set(px, cy, 0); g.add(collar);
    });
    const queti = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.075, 0.09), MAT.goldTrim);
    queti.position.set(px * 0.80, 3.36, 0);
    queti.rotation.z = px < 0 ? 0.68 : -0.68; g.add(queti);
  });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.24, 0.24), MAT.crimson);
  beam.position.set(0, 3.62, 0); g.add(beam);
  const beamGold = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.08, 0.28), MAT.goldTrim);
  beamGold.position.set(0, 3.76, 0); g.add(beamGold);
  const roof = createCurvedChineseRoof(ctx, 3.95, 1.65, 0.72, MAT.greyTile, MAT.goldTrim);
  roof.position.set(0, 3.82, 0); g.add(roof);
  // V18.5 Gilded roof spire finial atop Bianhe quay lantern arch (码头灯架飞檐鎏金宝顶)
  const qOrb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), MAT.goldTrim);
  qOrb.position.set(0, 4.58, 0); g.add(qOrb);
  const qTip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 6), MAT.goldTrim);
  qTip.position.set(0, 4.78, 0); g.add(qTip);

  [-0.78, 0, 0.78].forEach((lx, i) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 5), MAT.goldTrim);
    cord.position.set(lx, 3.48, 0); g.add(cord);
    const lanCap = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.06, 6), MAT.goldTrim);
    lanCap.position.set(lx, 3.38, 0); g.add(lanCap);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.42, 6), MAT.lantern);
    lan.position.set(lx, 3.16, 0); g.add(lan);
    const lanBot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.05, 6), MAT.goldTrim);
    lanBot.position.set(lx, 2.94, 0); g.add(lanBot);
    const lanTassel = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.22, 6), MAT.crimson);
    lanTassel.position.set(lx, 2.81, 0); g.add(lanTassel);
    if (i === 1) addGlowHalo(ctx, g, 0, 3.16, 0, 0xff8f2e, 3.4, 0.78);
  });

  // Stacked iron-bound Song cargo crates & LatheGeometry wine jars beside the quay arch
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.72, 0.86), MAT.warmWood);
  crate.position.set(1.95, 0.36, 0.2); crate.castShadow = true; g.add(crate);
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.10, 0.90), MAT.bronze);
  strap.position.set(1.95, 0.36, 0.2); g.add(strap);
  const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.62, 0.72), MAT.darkWood);
  crate2.position.set(1.95, 1.02, 0.15); crate2.rotation.y = 0.28; g.add(crate2);
  // V18.5 Forged bronze band around upper stacked Song cargo crate (上层货箱青铜包箍)
  const strap2 = new THREE.Mesh(new THREE.BoxGeometry(0.79, 0.085, 0.76), MAT.goldTrim);
  strap2.position.set(1.95, 1.02, 0.15); strap2.rotation.y = 0.28; g.add(strap2);
  const jarPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.16, 0.04),
    new THREE.Vector2(0.25, 0.28), new THREE.Vector2(0.18, 0.50), new THREE.Vector2(0.12, 0.58)
  ];
  const jarGeo = new THREE.LatheGeometry(jarPts, 12);
  [[-1.85, 0.0, 0.35], [-2.28, 0.0, -0.1]].forEach(([jx, jy, jz]) => {
    const jar = new THREE.Mesh(jarGeo, MAT.plaster);
    jar.position.set(jx, jy, jz); jar.castShadow = true; g.add(jar);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 10), MAT.crimson);
    lid.position.set(jx, jy + 0.60, jz); g.add(lid);
    const jarRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.018, 6, 12), MAT.goldTrim);
    jarRing.rotation.x = Math.PI / 2; jarRing.position.set(jx, jy + 0.44, jz); g.add(jarRing);
  });
  return g;
}


// V10.7 High-Poly Song Dynasty Lowering-Mast Grain Barge passing under Rainbow Bridge (汴河落桅过桥大漕船高模)
function createLoweringMastBarge(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe4be98, roughness: 0.74 });
  const sackMat = new THREE.MeshStandardMaterial({ color: 0xbda47c, roughness: 0.92 });
  const softWinMat = new THREE.MeshStandardMaterial({ color: 0xffc878, emissive: 0xff8c28, emissiveIntensity: 0.78, roughness: 0.38 });

  // Heavy Song planked wooden hull with upturned prow, stern rudder house & crimson-gold sheer rails
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.18, 11.6), MAT.darkWood);
  hull.position.y = 0.46; hull.castShadow = true; g.add(hull);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.12, 11.2), MAT.warmWood);
  deck.position.y = 1.08; g.add(deck);
  const prow = new THREE.Mesh(new THREE.ConeGeometry(1.9, 2.75, 4).rotateY(Math.PI / 4).rotateX(-Math.PI / 2), MAT.darkWood);
  prow.scale.set(0.95, 0.55, 1); prow.position.set(0, 0.74, -6.65); g.add(prow);
  // Crimson-gold side gunwale railings with timber stanchions (双侧朱漆金边船舷栏杆)
  [-1.72, 1.72].forEach((gx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 11.2), MAT.crimson);
    rail.position.set(gx, 1.48, 0); g.add(rail);
    const gTrim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 11.2), MAT.goldTrim);
    gTrim.position.set(gx, 1.58, 0); g.add(gTrim);
    for (let gz = -4.8; gz <= 4.8; gz += 1.6) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.1), MAT.darkWood);
      post.position.set(gx, 1.26, gz); g.add(post);
    }
  });

  // V12.1 High-Poly Sculpted Stern Helm Cabin with Curved Song Tile Roof, Corner Brackets, Lattice Window & Twin Stern Lanterns (船尾歇山青瓦舵楼与双灯)
  const sternCabin = new THREE.Mesh(new THREE.BoxGeometry(2.96, 1.32, 2.28), MAT.darkWood);
  sternCabin.position.set(0, 1.66, 4.75); sternCabin.castShadow = true; g.add(sternCabin);
  [[-1.46, 3.64], [1.46, 3.64], [-1.46, 5.86], [1.46, 5.86]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.36, 8), MAT.crimson);
    col.position.set(px, 1.68, pz); g.add(col);
  });
  const sternRoof = createCurvedChineseRoof(ctx, 3.65, 2.95, 0.72, MAT.greyTile, MAT.goldTrim);
  sternRoof.position.set(0, 2.34, 4.75); g.add(sternRoof);
  // Rear glowing lattice cabin window facing the viewer camera + flanking Song hanging palace lanterns
  const rearFrame = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.86, 0.1), MAT.crimson);
  rearFrame.position.set(0, 1.68, 5.86); g.add(rearFrame);
  const rearGlow = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.72, 0.08), softWinMat);
  rearGlow.position.set(0, 1.68, 5.9); g.add(rearGlow);
  [-0.64, 0, 0.64].forEach((mx) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.76, 0.12), MAT.crimson);
    mullion.position.set(mx, 1.68, 5.92); g.add(mullion);
  });
  const hMullion = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.055, 0.12), MAT.crimson);
  hMullion.position.set(0, 1.68, 5.92); g.add(hMullion);
  // V17.4 Gilded stern window cornice lintel, corner rosettes & capped flanking palace lanterns
  const rearLintel = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.11, 0.16), MAT.goldTrim);
  rearLintel.position.set(0, 2.15, 5.90); g.add(rearLintel);
  const rearSill = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.08, 0.14), MAT.goldTrim);
  rearSill.position.set(0, 1.23, 5.90); g.add(rearSill);
  [[-1.08, 2.12], [1.08, 2.12], [-1.08, 1.25], [1.08, 1.25]].forEach(([rx, ry]) => {
    const ros = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), MAT.goldTrim);
    ros.position.set(rx, ry, 5.95); g.add(ros);
  });
  [-1.62, 1.62].forEach((lx) => {
    const lanCap = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.13, 6), MAT.goldTrim);
    lanCap.position.set(lx, 2.24, 5.98); g.add(lanCap);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.34, 6), MAT.lantern);
    lan.position.set(lx, 2.02, 5.98); g.add(lan);
    const lanRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    lanRing.position.set(lx, 1.85, 5.98); g.add(lanRing);
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.2, 6), MAT.crimson);
    tassel.position.set(lx, 1.74, 5.98); g.add(tassel);
    addGlowHalo(ctx, g, lx, 2.02, 5.98, 0xff9432, 1.8, 0.56);
  });
  // Sweeping Song stern rudder blade & tiller bar
  const rudder = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 1.18), MAT.darkWood);
  rudder.position.set(0, 0.45, 6.24); rudder.rotation.x = 0.25; g.add(rudder);

  // Curved Woven-Bamboo & Timber Arched Cabin with 5 Sculpted Bamboo Ribs, Ridgepole & Glowing Side Windows
  const cabin = new THREE.Mesh(new THREE.CylinderGeometry(1.46, 1.56, 5.1, 16, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), MAT.darkWood);
  cabin.position.set(0, 1.14, 1.05); cabin.castShadow = true; g.add(cabin);
  const ridgePole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 5.35, 8).rotateX(Math.PI / 2), MAT.crimson);
  ridgePole.position.set(0, 2.64, 1.05); g.add(ridgePole);
  [-2.2, -1.1, 0, 1.1, 2.2].forEach((rz) => {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.065, 8, 18, Math.PI), MAT.goldTrim);
    rib.position.set(0, 1.14, 1.05 + rz); g.add(rib);
  });
  [-1.52, 1.52].forEach((wx) => {
    [-0.85, 1.05, 2.95].forEach((wz) => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.72), softWinMat);
      w.position.set(wx, 1.4, wz); g.add(w);
    });
  });

  // Stacked Hemp Grain Sacks & Windlass Capstan on Foredeck (甲板粮袋与绞盘)
  [[-0.85, -3.2], [0.85, -3.1], [-0.4, -3.8]].forEach(([sx, sz]) => {
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), sackMat);
    sack.scale.set(1.25, 0.72, 1.45); sack.position.set(sx, 1.32, sz); g.add(sack);
  });

  // Iconic Lowering Main Mast tilted backward at 52 deg to clear the Rainbow Bridge arch
  const mastPivot = new THREE.Group();
  mastPivot.position.set(0, 1.45, -2.4);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 10), MAT.darkWood);
  mast.position.set(0, 3.6, 0); mastPivot.add(mast);
  // V19.0 Gilded bronze mast reinforcement hoops along lowering main mast
  [2.2, 4.4].forEach((my) => {
    const mBand = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.026, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    mBand.position.set(0, my, 0); mastPivot.add(mBand);
  });
  const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.9, 8).rotateZ(Math.PI / 2), MAT.darkWood);
  yard.position.set(0, 5.6, 0); mastPivot.add(yard);
  const furledSail = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 3.6, 10).rotateZ(Math.PI / 2), MAT.plaster);
  furledSail.position.set(0, 5.35, 0); mastPivot.add(furledSail);
  // V17.4 Crimson-gold sail binding straps & Song masthead pennant (收帆束带与桅顶赤金长旗)
  [-1.25, 0, 1.25].forEach((bx) => {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.032, 6, 12).rotateY(Math.PI / 2), MAT.crimson);
    strap.position.set(bx, 5.35, 0); mastPivot.add(strap);
    const buckle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), MAT.goldTrim);
    buckle.position.set(bx, 5.35, 0.26); mastPivot.add(buckle);
  });
  const mastFinial = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8), MAT.goldTrim);
  mastFinial.position.set(0, 7.55, 0); mastPivot.add(mastFinial);
  const pennant = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 1.48), MAT.crimson);
  pennant.position.set(0, 7.12, 0.78); pennant.rotation.x = -0.14; mastPivot.add(pennant);
  const pennantTrim = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 1.50), MAT.goldTrim);
  pennantTrim.position.set(0, 7.32, 0.78); pennantTrim.rotation.x = -0.14; mastPivot.add(pennantTrim);
  // Taut Song shrouds & halyard rigging ropes secured to deck cleats (双侧绷紧桅索)
  [-1.35, 1.35].forEach((rx) => {
    const ropeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 6.2, 0),
      new THREE.Vector3(rx * 0.55, 3.1, 0.15),
      new THREE.Vector3(rx, 0.2, 0.35)
    ]);
    mastPivot.add(new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 8, 0.022, 5, false), MAT.warmWood));
  });
  mastPivot.rotation.x = 0.88;
  g.add(mastPivot);
  // V17.4 Mast tabernacle cheek brackets, gilded windlass capstan & twin bow mooring bollards (桅座夹木、绞盘与船首系缆桩)
  [-0.24, 0.24].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.92, 0.46), MAT.crimson);
    cheek.position.set(cx, 1.56, -2.4); g.add(cheek);
    const cheekCap = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 0.50), MAT.goldTrim);
    cheekCap.position.set(cx, 2.04, -2.4); g.add(cheekCap);
  });
  const capstan = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.62, 10), MAT.goldTrim);
  capstan.position.set(0, 1.45, -3.55); g.add(capstan);
  const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.032, 6, 12).rotateX(Math.PI / 2), MAT.crimson);
  capRing.position.set(0, 1.77, -3.55); g.add(capRing);
  const capBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 6).rotateZ(Math.PI / 2), MAT.darkWood);
  capBar.position.set(0, 1.66, -3.55); g.add(capBar);
  [-1.08, 1.08].forEach((bx) => {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.44, 8), MAT.goldTrim);
    bollard.position.set(bx, 1.36, -4.65); g.add(bollard);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.042, 6, 12).rotateX(Math.PI / 2), MAT.warmWood);
    coil.position.set(bx, 1.18, -4.65); g.add(coil);
  });

  // High-Poly Articulated Song Boatmen on Bow & Stern Roof (船头撑篙与船尾掌舵船工高模)
  [[-0.78, 1.14, -4.0, 0x9c2e1e], [0.78, 1.14, -3.7, 0x3b4d5e], [0, 2.42, 4.65, 0x4b5c42]].forEach(([bx, by, bz, col], idx) => {
    const bg = new THREE.Group();
    const rMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.78 });
    [-0.1, 0.1].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.48, 6), MAT.darkWood);
      leg.position.set(lx, 0.24, 0); bg.add(leg);
    });
    const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.62, 10), rMat);
    tunic.position.y = 0.72; bg.add(tunic);
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    sash.position.y = 0.56; bg.add(sash);
    // V15.5 Continuous curved boatman sleeves & anatomical sculpted head
    [-1, 1].forEach((s) => {
      const pts = [
        new THREE.Vector3(s * 0.19, 0.94, 0.0),
        new THREE.Vector3(s * 0.24, 0.80, -0.08),
        new THREE.Vector3(s * 0.18, 0.72, -0.22),
        new THREE.Vector3(s * 0.12, 0.74, -0.32)
      ];
      bg.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.046, 8, false), rMat));
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), skinMat);
      hand.position.copy(pts[3]); bg.add(hand);
    });
    const head = createRealisticHead({
      skinHex: '#e4be98',
      hasBeard: idx === 2,
      beardStyle: 'warrior',
      hairStyle: 'none'
    });
    head.scale.setScalar(1.04);
    head.rotation.y = Math.PI;
    head.position.set(0, 1.17, 0);
    bg.add(head);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.17, 10), MAT.goldTile);
    hat.position.y = 1.32; bg.add(hat);
    bg.position.set(bx, by, bz);
    g.add(bg);
  });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 4.75, 6), MAT.goldTrim);
  pole.position.set(-1.35, 1.88, -4.65); pole.rotation.z = 0.42; pole.rotation.x = -0.35; g.add(pole);

  // V13.3 Carved Stern Gallery Balustrade + Gilded Cabin Crest + Song Silk Palace Lanterns at Bow & Stern
  const sternRail = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.09, 0.09), MAT.crimson);
  sternRail.position.set(0, 2.02, 5.28); g.add(sternRail);
  const sternGold = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.045, 0.11), MAT.goldTrim);
  sternGold.position.set(0, 2.09, 5.28); g.add(sternGold);
  [-1.56, 1.56].forEach((fx) => {
    const sFin = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), MAT.goldTrim);
    sFin.position.set(fx, 2.14, 5.28); g.add(sFin);
  });
  [-1.48, -0.74, 0, 0.74, 1.48].forEach((rx) => {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.08), MAT.goldTrim);
    sp.position.set(rx, 1.72, 5.28); g.add(sp);
  });
  [-1.25, 1.25].forEach((cx) => {
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 6), MAT.goldTrim);
    crest.position.set(cx, 2.52, 3.45); crest.rotation.z = cx > 0 ? -0.25 : 0.25; g.add(crest);
  });
  [[0, 1.12, -5.35, 1.25], [0, 2.42, 5.45, 1.05]].forEach(([lx, baseY, lz, h]) => {
    const davit = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, h, 6), MAT.crimson);
    davit.position.set(lx, baseY + h * 0.5, lz); g.add(davit);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.48, 6), MAT.lantern);
    lan.position.set(lx, baseY + h, lz); g.add(lan);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.18, 6), MAT.goldTrim);
    lCap.position.set(lx, baseY + h + 0.3, lz); g.add(lCap);
    const lTassel = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 6), MAT.crimson);
    lTassel.position.set(lx, baseY + h - 0.36, lz); g.add(lTassel);
    addGlowHalo(ctx, g, lx, baseY + h, lz, 0xff9432, 2.4, 0.65);
  });
  registerLantern(g, 0, 2.5, -5.35, 1.8, 22);

  return { group: g, mastPivot };
}


// V10.2 High-Poly Song Dynasty Official Lacquered Sedan Chair with Carved Canopy & Bearers (北宋虹桥朱漆官轿高模)
function createSongSedanChair(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  // V23.7 High-Poly Northern Song Official Lacquered Sedan Chair with Song Lattice, Parted Silk Curtains, Lantern Arm & Shoulder Yokes (北宋朱漆鎏金官轿精雕高模)
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x7e1c16, roughness: 0.46, metalness: 0.14 });
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x56120e, roughness: 0.54, metalness: 0.12 });
  const curtainMat = new THREE.MeshStandardMaterial({ color: 0x223b52, roughness: 0.72 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xc29e62, roughness: 0.85 });

  // 1. Stepped Molded Rosewood Base Plinth & Brass Corner Brackets (须弥轿底与包铜角叶)
  const plinthLow = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.10, 1.24), MAT.darkWood);
  plinthLow.position.y = 0.40; plinthLow.castShadow = true; g.add(plinthLow);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.12, 1.16), MAT.darkWood);
  plinth.position.y = 0.50; plinth.castShadow = true; g.add(plinth);
  const plinthGold = new THREE.Mesh(new THREE.BoxGeometry(1.29, 0.032, 1.19), MAT.goldTrim);
  plinthGold.position.y = 0.56; g.add(plinthGold);

  // 2. Crimson Lacquered Cabin with Recessed Carved Skirt Panels (朱漆轿厢与描金裙板)
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.14, 1.32, 1.04), bodyMat);
  cabin.position.y = 1.22; cabin.castShadow = true; g.add(cabin);

  // Recessed lower carved skirt panels framed in gold trim on all 4 sides
  [-0.53, 0.53].forEach((sz) => {
    const skirtFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.36, 0.03), MAT.goldTrim);
    skirtFrame.position.set(0, 0.78, sz); g.add(skirtFrame);
    const skirtIn = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.28, 0.042), panelMat);
    skirtIn.position.set(0, 0.78, sz); g.add(skirtIn);
  });
  [-0.58, 0.58].forEach((sx) => {
    const skirtFrame = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.36, 0.82), MAT.goldTrim);
    skirtFrame.position.set(sx, 0.78, 0); g.add(skirtFrame);
    const skirtIn = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.28, 0.74), panelMat);
    skirtIn.position.set(sx, 0.78, 0); g.add(skirtIn);
  });

  // Four gilded corner pillars with lotus ring collars
  [[-0.56, -0.51], [0.56, -0.51], [-0.56, 0.51], [0.56, 0.51]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 1.38, 10), MAT.goldTrim);
    col.position.set(px, 1.24, pz); g.add(col);
    [0.62, 1.82].forEach((ry) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
      ring.position.set(px, ry, pz); g.add(ring);
    });
  });

  // 3. Song Multi-Bar Lattice Side Windows (宋式步步锦透光窗棂)
  const winGlow = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.54, 1.07), MAT.windowGlow);
  winGlow.position.y = 1.30; g.add(winGlow);
  // Outer window frame
  [-0.31, 0.31].forEach((wx) => {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.58, 1.10), MAT.darkWood);
    st.position.set(wx, 1.30, 0); g.add(st);
  });
  [-0.27, 0.27].forEach((wy) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.038, 1.10), MAT.darkWood);
    rail.position.set(0, 1.30 + wy, 0); g.add(rail);
  });
  // Fine 3x3 Song lattice mullions
  [-0.14, 0, 0.14].forEach((wx) => {
    const mV = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.54, 1.105), MAT.darkWood);
    mV.position.set(wx, 1.30, 0); g.add(mV);
  });
  [-0.11, 0.11].forEach((wy) => {
    const mH = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.022, 1.105), MAT.darkWood);
    mH.position.set(0, 1.30 + wy, 0); g.add(mH);
  });

  // 4. Embroidered Indigo Brocade Upper Valance & Parted Front Silk Curtains (蓝锦金穗幔帐与双开卷帘)
  const curtain = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.24, 1.10), curtainMat);
  curtain.position.y = 1.78; g.add(curtain);
  const goldTrimBand = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.045, 1.12), MAT.goldTrim);
  goldTrimBand.position.y = 1.66; g.add(goldTrimBand);

  // Scalloped gilded fringe tassels along upper brocade valance
  for (let ti = -2; ti <= 2; ti++) {
    [-0.56, 0.56].forEach((tz) => {
      const fr = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.09, 5), MAT.goldTrim);
      fr.position.set(ti * 0.22, 1.61, tz); g.add(fr);
    });
  }
  // Parted front doorway curtains with gilded tiebacks (front face +x)
  [-1, 1].forEach((cs) => {
    const drapeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.59, 1.66, cs * 0.10),
      new THREE.Vector3(0.60, 1.30, cs * 0.36),
      new THREE.Vector3(0.59, 0.90, cs * 0.42)
    ]);
    const drape = new THREE.Mesh(new THREE.TubeGeometry(drapeCurve, 10, 0.055, 8, false), curtainMat);
    drape.scale.set(0.42, 1.0, 1.45);
    g.add(drape);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 10), MAT.goldTrim);
    tie.position.set(0.60, 1.24, cs * 0.38); g.add(tie);
  });

  // 5. Sweeping Curved Upturned Song Sedan Canopy Roof & Lotus Finial (攒尖起翘轿顶)
  const roofPts = [
    new THREE.Vector2(0.01, 0.58),
    new THREE.Vector2(0.32, 0.36),
    new THREE.Vector2(0.76, 0.12),
    new THREE.Vector2(1.04, 0.04),
    new THREE.Vector2(1.12, 0.14)
  ];
  const roof = new THREE.Mesh(new THREE.LatheGeometry(roofPts, 4).rotateY(Math.PI / 4), MAT.greyTile);
  roof.position.y = 1.86; roof.castShadow = true; g.add(roof);

  for (let r = 0; r < 4; r++) {
    const a = (r / 4) * Math.PI * 2 + Math.PI / 4;
    const ca = Math.cos(a), sa = Math.sin(a);
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.12, 2.40, sa * 0.12),
      new THREE.Vector3(ca * 0.66, 1.98, sa * 0.66),
      new THREE.Vector3(ca * 1.10, 2.00, sa * 1.10)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 8, 0.026, 6, false), MAT.goldTrim));
    const cTas = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.20, 6), MAT.crimson);
    cTas.position.set(ca * 1.06, 1.82, sa * 1.06); g.add(cTas);
    const cBead = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), MAT.goldTrim);
    cBead.position.set(ca * 1.06, 1.94, sa * 1.06); g.add(cBead);
  }
  const finCollar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.028, 8, 14).rotateX(Math.PI / 2), MAT.crimson);
  finCollar.position.y = 2.40; g.add(finCollar);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), MAT.goldTrim);
  finial.position.y = 2.48; g.add(finial);
  const finialTip = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.18, 8), MAT.goldTrim);
  finialTip.position.y = 2.64; g.add(finialTip);

  // 6. Twin Lacquered Carrying Poles, Transverse Shoulder Yokes & Suspension Ropes (双抬轿杠与肩担)
  [-0.58, 0.58].forEach((pz) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 4.1, 10).rotateZ(Math.PI / 2), MAT.darkWood);
    pole.position.set(0, 0.92, pz); pole.castShadow = true; g.add(pole);
    [-2.06, 2.06].forEach((ex) => {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), MAT.goldTrim);
      cap.scale.set(1.35, 0.95, 0.95);
      cap.position.set(ex, 0.92, pz); g.add(cap);
    });
    // Suspension straps linking poles to cabin frame
    [-0.50, 0.50].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.015, 6, 10).rotateY(Math.PI / 2), ropeMat);
      strap.position.set(sx, 0.92, pz); g.add(strap);
    });
  });
  // Transverse shoulder yokes connecting twin poles at front & rear bearer positions
  [-1.55, 1.55].forEach((bx) => {
    const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.24, 8).rotateX(Math.PI / 2), MAT.darkWood);
    yoke.position.set(bx, 1.06, 0); g.add(yoke);
    [-0.58, 0.58].forEach((pz) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), ropeMat);
      cord.position.set(bx, 0.99, pz); g.add(cord);
    });
  });

  // Front & rear sedan bearers
  [-1.55, 1.55].forEach((bx) => {
    const b = createFigure(0x3b4d5e, false, false);
    b.position.set(bx, 0, 0); b.rotation.y = Math.PI / 2; g.add(b);
  });

  // 7. Curved Gooseneck Gilded Lantern Bracket Arm & Octagonal Palace Lantern (挑檐金钩提灯)
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.56, 1.88, 0.52),
    new THREE.Vector3(0.76, 2.02, 0.66),
    new THREE.Vector3(0.88, 1.92, 0.72)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.016, 6, false), MAT.goldTrim));
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 5), MAT.goldTrim);
  cord.position.set(0.88, 1.86, 0.72); g.add(cord);
  const lanCap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.08, 8), MAT.goldTrim);
  lanCap.position.set(0.88, 1.78, 0.72); g.add(lanCap);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.22, 8), MAT.lantern);
  lan.position.set(0.88, 1.63, 0.72); g.add(lan);
  const lanBot = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.07, 0.04, 8), MAT.goldTrim);
  lanBot.position.set(0.88, 1.50, 0.72); g.add(lanBot);
  const lanTas = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.15, 6), MAT.crimson);
  lanTas.position.set(0.88, 1.40, 0.72); g.add(lanTas);
  addGlowHalo(ctx, g, 0.88, 1.63, 0.72, 0xff9636, 1.15, 0.34);
  return g;
}

// V12.5 High-Poly Cantilevered Bianhe Waterside Tea Balcony with Sweeping Curved Roof & Carved Balustrade (汴河临水悬挑飞檐观河茶台高模)
function createWatersideTeaBalcony(ctx, side) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x4c2f1f, roughness: 0.88, metalness: 0.04 });

  // Timber deck jutting over the stone embankment with under-deck diagonal brackets
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.22, 4.9), deckMat);
  deck.position.set(0, 0.14, 0); deck.receiveShadow = true; deck.castShadow = true; g.add(deck);
  [-1.65, 0, 1.65].forEach((bz) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.65, 0.18), MAT.darkWood);
    strut.position.set(-side * 0.65, -0.55, bz); strut.rotation.z = side * 0.52; g.add(strut);
  });

  // V13.8 Corner crimson columns with carved marble drum plinths, dougong caps & gilded Queti brackets
  [[-1.35, -2.15], [1.35, -2.15], [-1.35, 2.15], [1.35, 2.15]].forEach(([px, pz]) => {
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.24, 8), MAT.marble);
    pBase.position.set(px, 0.36, pz); g.add(pBase);
    const pRing = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.024, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    pRing.position.set(px, 0.48, pz); g.add(pRing);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 3.02, 8), MAT.crimson);
    col.position.set(px, 1.72, pz); col.castShadow = true; g.add(col);
    const dg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.34), MAT.dougong);
    dg.position.set(px, 3.12, pz); g.add(dg);
    const qBrace = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.36), MAT.goldTrim);
    qBrace.position.set(px, 2.86, pz - Math.sign(pz) * 0.20); g.add(qBrace);
  });
  // Carved Song river-facing balustrade with balusters & V18.0 gilded handrail cap + deck fascia molding
  const deckFascia = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 4.94), MAT.goldTrim);
  deckFascia.position.set(-side * 1.66, 0.22, 0); g.add(deckFascia);
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 4.42), MAT.crimson);
  railTop.position.set(-side * 1.35, 1.08, 0); g.add(railTop);
  const railGold = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 4.46), MAT.goldTrim);
  railGold.position.set(-side * 1.35, 1.15, 0); g.add(railGold);
  const railMid = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 4.38), MAT.warmWood);
  railMid.position.set(-side * 1.35, 0.68, 0); g.add(railMid);
  for (let bz = -1.8; bz <= 1.8; bz += 0.6) {
    const bal = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.82, 0.06), MAT.crimson);
    bal.position.set(-side * 1.35, 0.66, bz); g.add(bal);
  }

  // Sweeping curved Song grey-tile roof with gilded ridge & finials
  const canopy = createCurvedChineseRoof(ctx, 3.85, 5.45, 0.96, MAT.greyTile, MAT.goldTrim);
  canopy.position.set(0, 3.18, 0); g.add(canopy);

  // Low tea table, porcelain teapot, twin teacups & two Song guests
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.62, 1.28), MAT.warmWood);
  table.position.set(0, 0.55, 0); g.add(table);
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), MAT.plaster);
  pot.position.set(0, 0.96, 0); g.add(pot);
  [-0.32, 0.32].forEach((cz) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.08, 8), MAT.jade);
    cup.position.set(0, 0.90, cz); g.add(cup);
  });
  [-1.08, 1.08].forEach((gz, gi) => {
    const guest = createFigure(gi === 0 ? 0x7c3428 : 0x38525e, false, false);
    guest.position.set(-side * 0.25, 0.24, gz);
    guest.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    g.add(guest);
  });
  // V13.8 Gilded tea-house signboard & hanging hexagonal silk lanterns with gold caps & crimson tassels
  const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.25, 6).rotateZ(Math.PI / 2), MAT.goldTrim);
  signPole.position.set(-side * 1.75, 2.88, 0); g.add(signPole);
  const teaFlag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.88, 0.42), MAT.crimson);
  teaFlag.position.set(-side * 2.15, 2.42, 0); g.add(teaFlag);
  const teaFlagTrim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.44), MAT.goldTrim);
  teaFlagTrim.position.set(-side * 2.15, 2.02, 0); g.add(teaFlagTrim);
  const teaFlagTop = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.46), MAT.goldTrim);
  teaFlagTop.position.set(-side * 2.15, 2.84, 0); g.add(teaFlagTop);
  const signFinial = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), MAT.goldTrim);
  signFinial.position.set(-side * 2.40, 2.88, 0); g.add(signFinial);
  [-1.62, 1.62].forEach((lz) => {
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.42, 6), MAT.lantern);
    lan.position.set(-side * 1.44, 2.74, lz); g.add(lan);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.12, 6), MAT.goldTrim);
    lCap.position.set(-side * 1.44, 3.00, lz); g.add(lCap);
    const lTas = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), MAT.crimson);
    lTas.position.set(-side * 1.44, 2.44, lz); g.add(lTas);
    addGlowHalo(ctx, g, -side * 1.44, 2.74, lz, 0xff9030, 2.7, 0.74);
  });
  return g;
}


// V10.2 High-Poly Song Dynasty Spoked Cargo Handcart & Merchant Crossing Rainbow Bridge (北宋虹桥辐轮货车高模)
function createSongBridgeCart(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  // V23.7 High-Poly Song Rainbow Bridge Cargo Handcart with 12-Spoke Iron-Rimmed Wheels, Rope-Bound Silk Bales, Celadon Wine Jars & Bamboo Lantern Pole (宋代虹桥商旅货车高模)
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x2c2a28, roughness: 0.48, metalness: 0.65 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xc2a268, roughness: 0.88 });
  const celadonMat = new THREE.MeshStandardMaterial({ color: 0x6f9888, roughness: 0.24, metalness: 0.12 });

  // Planked timber cart bed with transverse framing ribs & through-axle
  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.18, 1.08), MAT.warmWood);
  bed.position.y = 0.64; bed.castShadow = true; g.add(bed);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.32, 8).rotateX(Math.PI / 2), ironMat);
  axle.position.set(0, 0.48, 0); g.add(axle);

  // Side wooden cargo stakes (车帮木栏)
  [-0.51, 0.51].forEach((rz) => {
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.055, 0.055), MAT.darkWood);
    topRail.position.set(0, 1.08, rz); g.add(topRail);
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.04, 0.04), MAT.darkWood);
    midRail.position.set(0, 0.88, rz); g.add(midRail);
    [-0.70, -0.24, 0.24, 0.70].forEach((rx) => {
      const stake = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.44, 0.055), MAT.darkWood);
      stake.position.set(rx, 0.88, rz); g.add(stake);
    });
  });

  // 12-spoke carved timber wheels with iron outer rims & brass hubs (十二辐铁箍木轮)
  [-0.60, 0.60].forEach((wz) => {
    const wg = new THREE.Group();
    wg.position.set(0, 0.48, wz);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.048, 8, 20), MAT.darkWood);
    wg.add(wheel);
    const ironRim = new THREE.Mesh(new THREE.TorusGeometry(0.495, 0.018, 6, 24), ironMat);
    wg.add(ironRim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.18, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    wg.add(hub);
    for (let si = 0; si < 6; si++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.88, 6), MAT.warmWood);
      spoke.rotation.z = (si / 6) * Math.PI;
      wg.add(spoke);
    }
    g.add(wg);
  });

  // Rope-bound crimson silk bales & gold-brocade roll (麻绳捆扎丝绸货包)
  const bale1 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.48, 0.84), MAT.crimson);
  bale1.position.set(-0.16, 0.98, 0); bale1.castShadow = true; g.add(bale1);
  [-0.38, 0.06].forEach((rx) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.51, 0.87), ropeMat);
    band.position.set(rx, 0.98, 0); g.add(band);
  });
  const bale2 = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.84, 14).rotateX(Math.PI / 2), MAT.goldTile);
  bale2.position.set(0.48, 0.96, 0); bale2.castShadow = true; g.add(bale2);

  // Two sculpted LatheGeometry Song celadon wine jars with red cloth seals (宋代青瓷红封酒坛)
  const jarPts = [
    new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.11, 0.02),
    new THREE.Vector2(0.18, 0.18), new THREE.Vector2(0.16, 0.34),
    new THREE.Vector2(0.085, 0.42), new THREE.Vector2(0.11, 0.48)
  ];
  const jarGeo = new THREE.LatheGeometry(jarPts, 14);
  [[-0.22, 1.22, 0.16], [0.12, 1.22, -0.14]].forEach(([jx, jy, jz]) => {
    const jar = new THREE.Mesh(jarGeo, celadonMat);
    jar.position.set(jx, jy, jz); jar.castShadow = true; g.add(jar);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.115, 0.07, 10), MAT.crimson);
    seal.position.set(jx, jy + 0.49, jz); g.add(seal);
    const neckCord = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.012, 6, 12).rotateX(Math.PI / 2), ropeMat);
    neckCord.position.set(jx, jy + 0.44, jz); g.add(neckCord);
  });

  // Twin pulling shafts with cross-bar & merchant driver
  [-0.42, 0.42].forEach((sz) => {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 1.42, 8).rotateZ(Math.PI / 2), MAT.darkWood);
    shaft.position.set(-1.18, 0.72, sz); g.add(shaft);
  });
  const driver = createFigure(0x5c4632, false, true);
  driver.position.set(-1.55, 0, 0); driver.rotation.y = -Math.PI / 2; g.add(driver);

  // Curved bamboo lantern pole rising from rear stake holding cart lantern (挑灯弯竹竿)
  const poleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.70, 1.06, 0.51),
    new THREE.Vector3(0.76, 1.48, 0.52),
    new THREE.Vector3(0.92, 1.66, 0.52)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(poleCurve, 10, 0.018, 6, false), MAT.darkWood));
  const lanCap = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.06, 8), MAT.goldTrim);
  lanCap.position.set(0.92, 1.56, 0.52); g.add(lanCap);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.085, 0.22, 8), MAT.lantern);
  lan.position.set(0.92, 1.42, 0.52); g.add(lan);
  addGlowHalo(ctx, g, 0.92, 1.42, 0.52, 0xff9434, 1.10, 0.34);
  return g;
}

// V8.4 Bianhe Bankside Rain-Night Spectators & Mooring Rope-Tenders (汴河雨夜观潮伞客与纤夫)
function createBankWatchingGroup(ctx, side) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  // Low timber riverside safety rail
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 4.4), MAT.crimson);
  rail.position.set(-side * 0.45, 0.95, 0); g.add(rail);
  [-2.0, 0, 2.0].forEach((pz) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 0.14), MAT.crimson);
    post.position.set(-side * 0.45, 0.52, pz); g.add(post);
  });
  // Three townsfolk with oil-paper umbrellas watching the lowering-mast barge
  [[-1.25, 0x3b4f62, true], [0.15, 0x8a3a2c, true], [1.45, 0x5c5240, false]].forEach(([fz, col, umb]) => {
    const fig = createFigure(col, false, umb);
    fig.position.set(0, 0, fz);
    fig.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    g.add(fig);
  });
  return g;
}

// V21.2 Soft Feathered Water Shimmer + Floating Song Silk Lotus River Lanterns (汴河柔光水韵与浮水莲花河灯)
function createRainWaterRipples(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const rings = [];

  const rc = document.createElement('canvas'); rc.width = 64; rc.height = 64;
  const rctx = rc.getContext('2d');
  const rg = rctx.createRadialGradient(32, 32, 10, 32, 32, 30);
  rg.addColorStop(0.0, 'rgba(255, 224, 168, 0.0)');
  rg.addColorStop(0.55, 'rgba(255, 224, 168, 0.18)');
  rg.addColorStop(0.82, 'rgba(255, 210, 140, 0.05)');
  rg.addColorStop(1.0, 'rgba(255, 210, 140, 0.0)');
  rctx.fillStyle = rg; rctx.fillRect(0, 0, 64, 64);
  const softRingTex = new THREE.CanvasTexture(rc);

  for (let i = 0; i < 10; i++) {
    const rx = ((i * 6.3) % 18) - 9;
    const rz = -15 + ((i * 3.7) % 30);
    const mat = new THREE.MeshBasicMaterial({
      map: softRingTex, transparent: true, opacity: 0.12, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(rx, 0.07, rz);
    g.add(mesh);
    rings.push({ mesh, phase: (i / 10) });
  }

  // 6 Sculpted Song Dynasty Floating Lotus River Lanterns (汴河莲花河灯)
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xf4b6b0, emissive: 0xc84e38, emissiveIntensity: 0.45, roughness: 0.52 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x2f543a, roughness: 0.72 });
  [[-6.2, 6.4], [-2.1, 11.2], [3.6, 8.8], [6.8, -4.5], [-4.8, -7.2], [1.4, -10.4]].forEach(([lx, lz]) => {
    const lan = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.03, 12), padMat);
    pad.position.y = 0.04; lan.add(pad);
    for (let pi = 0; pi < 6; pi++) {
      const a = (pi / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 5), petalMat);
      petal.position.set(Math.cos(a) * 0.14, 0.14, Math.sin(a) * 0.14);
      petal.rotation.z = -Math.cos(a) * 0.42;
      petal.rotation.x = Math.sin(a) * 0.42;
      lan.add(petal);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), MAT.lantern);
    core.position.y = 0.16; lan.add(core);
    lan.position.set(lx, 0.04, lz);
    g.add(lan);
  });

  return { group: g, rings };
}

// V11.3 High-Poly Song Rainbow-Bridge Night Market Tea & Wine Stall (虹桥岸边北宋竹棚茶酒货摊高模)
// V24.5 Museum-Grade Northern Song Bianjing Bridge-Approach Tavern & Tea Stall (北宋虹桥「十千脚店 / 汴河茶肆」高模摊铺)
function createSongBankStall(ctx, side = 1) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const awningMat = new THREE.MeshStandardMaterial({
    color: side < 0 ? 0x264b68 : 0x8a221c, roughness: 0.78, side: THREE.DoubleSide
  });
  const celadonMat = new THREE.MeshStandardMaterial({ color: 0x7cb5a8, roughness: 0.22, metalness: 0.14 });
  const jianMat = new THREE.MeshStandardMaterial({ color: 0x26201e, roughness: 0.28, metalness: 0.26 });
  const jarMat = new THREE.MeshStandardMaterial({ color: 0x8e4c28, roughness: 0.48, metalness: 0.10 });
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0xb69358, roughness: 0.84 });
  const lacquerMat = new THREE.MeshStandardMaterial({ color: 0x7a1816, roughness: 0.36, metalness: 0.16 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe2b24e, roughness: 0.28, metalness: 0.82 });

  // Procedural Northern Song Shop Signboard & Vertical Wine/Tea Pennant CanvasTextures
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512; signCanvas.height = 128;
  const sc = signCanvas.getContext('2d');
  sc.fillStyle = side > 0 ? '#5c1412' : '#1b384c';
  sc.fillRect(0, 0, 512, 128);
  sc.strokeStyle = '#e4b85a';
  sc.lineWidth = 8;
  sc.strokeRect(8, 8, 496, 112);
  sc.fillStyle = '#ffdf88';
  sc.font = 'bold 54px serif';
  sc.textAlign = 'center';
  sc.textBaseline = 'middle';
  sc.fillText(side > 0 ? '十千脚店 · 汴京新酒' : '汴河茶肆 · 建溪茗茶', 256, 66);
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.42, metalness: 0.18 });

  const flagCanvas = document.createElement('canvas');
  flagCanvas.width = 160; flagCanvas.height = 320;
  const fc = flagCanvas.getContext('2d');
  fc.fillStyle = '#f2e4c4';
  fc.fillRect(0, 0, 160, 320);
  fc.fillStyle = side > 0 ? '#9c1e18' : '#224a66';
  fc.fillRect(0, 0, 160, 36);
  fc.fillRect(0, 284, 160, 36);
  fc.strokeStyle = side > 0 ? '#9c1e18' : '#224a66';
  fc.lineWidth = 10;
  fc.strokeRect(10, 10, 140, 300);
  fc.fillStyle = '#241812';
  fc.font = 'bold 88px serif';
  fc.textAlign = 'center';
  fc.textBaseline = 'middle';
  fc.fillText(side > 0 ? '酒' : '茶', 80, 126);
  fc.font = 'bold 46px serif';
  fc.fillStyle = '#9c1e18';
  fc.fillText(side > 0 ? '新酿' : '点茶', 80, 226);
  const flagTex = new THREE.CanvasTexture(flagCanvas);
  flagTex.colorSpace = THREE.SRGBColorSpace;
  const flagMat = new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.78, side: THREE.DoubleSide });

  // 1. Carved Northern Song Timber Counter with Recessed Three-Bay Framed Panels (北宋三格木雕柜台)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.12, 1.18), MAT.darkWood);
  plinth.position.y = 0.06; plinth.receiveShadow = true; g.add(plinth);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.80, 1.08), MAT.warmWood);
  counter.position.y = 0.52; counter.castShadow = true; counter.receiveShadow = true; g.add(counter);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.70, 0.09, 1.22), MAT.darkWood);
  counterTop.position.y = 0.94; counterTop.castShadow = true; g.add(counterTop);
  // 3 recessed crimson-and-gold framed apron panels along the front
  [-0.78, 0, 0.78].forEach((px) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.60, 0.06), goldMat);
    frame.position.set(px, 0.52, 0.54); g.add(frame);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.50, 0.07), lacquerMat);
    panel.position.set(px, 0.52, 0.55); g.add(panel);
    const med = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 6, 12), goldMat);
    med.position.set(px, 0.52, 0.59); g.add(med);
  });

  // 2. Four Mortised Timber Corner Posts, Exposed Bamboo Rafters, Pitched Awning & Signboard (木构竹椽布棚与招牌)
  [[-1.18, -0.46], [1.18, -0.46], [-1.18, 0.46], [1.18, 0.46]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 2.66, 8), MAT.darkWood);
    post.position.set(px, 1.33, pz); post.castShadow = true; g.add(post);
    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 8), MAT.stone);
    baseRing.position.set(px, 0.07, pz); g.add(baseRing);
  });
  // Diagonal corner knee-braces under front eave beam
  const eaveBeam = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.10, 0.10), MAT.darkWood);
  eaveBeam.position.set(0, 2.52, 0.48); g.add(eaveBeam);
  [-1, 1].forEach((s) => {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.06), MAT.darkWood);
    brace.position.set(s * 0.98, 2.36, 0.48); brace.rotation.z = s * 0.65; g.add(brace);
  });

  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.08, 1.94), awningMat);
  roof.position.set(0, 2.64, 0.06); roof.rotation.x = 0.16; roof.castShadow = true; g.add(roof);
  for (let ri = -3; ri <= 3; ri++) {
    const rafter = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 2.02, 6).rotateX(Math.PI / 2), bambooMat);
    rafter.position.set(ri * 0.44, 2.58, 0.06); rafter.rotation.x = 0.16; g.add(rafter);
  }
  // Scalloped front valance & wooden shop fascia signboard
  const valance = new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.18, 0.04), lacquerMat);
  valance.position.set(0, 2.40, 0.98); g.add(valance);
  const valanceTrim = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.04, 0.05), goldMat);
  valanceTrim.position.set(0, 2.30, 0.98); g.add(valanceTrim);
  const signboard = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.42, 0.07), signMat);
  signboard.position.set(0, 2.36, 1.02); signboard.rotation.x = 0.12; g.add(signboard);

  // Projecting bamboo wine-flag pole & Song calligraphy pennant (挑帘酒幌)
  const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 3.25, 8), bambooMat);
  fPole.position.set(1.38, 1.62, 0.55); fPole.rotation.z = -0.15; g.add(fPole);
  const crossArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.64, 6).rotateZ(Math.PI / 2), bambooMat);
  crossArm.position.set(1.66, 3.04, 0.55); g.add(crossArm);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.92, 0.025), flagMat);
  flag.position.set(1.70, 2.56, 0.55); g.add(flag);

  // 3. Sculpted Northern Song Countertop Props (泥封老酒坛、龙泉青瓷执壶、建盏漆盘与竹蒸笼)
  const jarPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.14, 0.02),
    new THREE.Vector2(0.22, 0.18), new THREE.Vector2(0.20, 0.36),
    new THREE.Vector2(0.11, 0.46), new THREE.Vector2(0.13, 0.51)
  ];
  const jarGeo = new THREE.LatheGeometry(jarPts, 16);
  [-0.92, -0.46].forEach((jx, idx) => {
    const jar = new THREE.Mesh(jarGeo, jarMat);
    jar.position.set(jx, 0.98, 0.04 + idx * 0.06); jar.castShadow = true; g.add(jar);
    // Bamboo belly hoop & crimson cloth mouth seal tied with gold cord
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.016, 6, 14).rotateX(Math.PI / 2), bambooMat);
    hoop.position.set(jx, 1.18, 0.04 + idx * 0.06); g.add(hoop);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.145, 0.11, 10), lacquerMat);
    seal.position.set(jx, 1.49, 0.04 + idx * 0.06); g.add(seal);
    const cord = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.014, 6, 12).rotateX(Math.PI / 2), goldMat);
    cord.position.set(jx, 1.45, 0.04 + idx * 0.06); g.add(cord);
  });

  // Lacquered serving tray with sculpted Longquan Celadon Ewer & 3 Tea Bowls (朱漆茶盘、青瓷执壶与建盏)
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.035, 0.50), lacquerMat);
  tray.position.set(0.38, 1.00, 0.14); g.add(tray);
  const trayRim = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.045, 0.52), goldMat);
  trayRim.position.set(0.38, 0.99, 0.14); g.add(trayRim);

  // Sculpted Song Celadon Wine/Tea Ewer (with spout, handle & domed finial lid)
  const ewerPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.08, 0.02),
    new THREE.Vector2(0.135, 0.12), new THREE.Vector2(0.11, 0.24),
    new THREE.Vector2(0.055, 0.30), new THREE.Vector2(0.075, 0.35)
  ];
  const ewer = new THREE.Mesh(new THREE.LatheGeometry(ewerPts, 16), celadonMat);
  ewer.position.set(0.18, 1.02, 0.12); ewer.castShadow = true; g.add(ewer);
  const eLid = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), celadonMat);
  eLid.scale.set(1, 0.65, 1); eLid.position.set(0.18, 1.38, 0.12); g.add(eLid);
  const eKnob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), goldMat);
  eKnob.position.set(0.18, 1.43, 0.12); g.add(eKnob);
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.06, 1.14, 0.12),
    new THREE.Vector3(-0.02, 1.24, 0.12),
    new THREE.Vector3(-0.05, 1.36, 0.12)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 10, 0.018, 6, false), celadonMat));
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.28, 1.30, 0.12),
    new THREE.Vector3(0.38, 1.24, 0.12),
    new THREE.Vector3(0.34, 1.10, 0.12),
    new THREE.Vector3(0.29, 1.08, 0.12)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 10, 0.016, 6, false), celadonMat));

  // 3 sculpted Song tea bowls (2 celadon + 1 Jian black-glaze)
  [[0.50, 0.08, celadonMat], [0.68, 0.12, jianMat], [0.58, 0.28, celadonMat]].forEach(([bx, bz, bMat]) => {
    const bowlPts = [new THREE.Vector2(0.01, 0), new THREE.Vector2(0.045, 0.01), new THREE.Vector2(0.082, 0.075), new THREE.Vector2(0.074, 0.08)];
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 12), bMat);
    bowl.position.set(bx, 1.02, bz); g.add(bowl);
  });

  // Stacked woven bamboo dim-sum steamer baskets on right end of counter (竹编蒸笼)
  [1.06, 1.20].forEach((sy) => {
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.13, 14), bambooMat);
    tier.position.set(1.02, sy, -0.08); tier.castShadow = true; g.add(tier);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.014, 6, 14).rotateX(Math.PI / 2), MAT.darkWood);
    band.position.set(1.02, sy + 0.05, -0.08); g.add(band);
  });
  const sLid = new THREE.Mesh(new THREE.SphereGeometry(0.195, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), bambooMat);
  sLid.scale.set(1, 0.55, 1); sLid.position.set(1.02, 1.26, -0.08); g.add(sLid);

  // 4. Sculpted Hexagonal Timber-Framed Song Paper Lantern with Upturned Cap & Crimson Tassel (六角木框宫灯)
  const lanGrp = new THREE.Group();
  lanGrp.position.set(-0.92, 1.98, 0.78);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), MAT.darkWood);
  cord.position.y = 0.36; lanGrp.add(cord);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.13, 6), MAT.darkWood);
  cap.position.y = 0.22; lanGrp.add(cap);
  const capRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 6, 6).rotateX(Math.PI / 2), goldMat);
  capRim.position.y = 0.16; lanGrp.add(capRim);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.36, 6), MAT.lantern);
  lanGrp.add(body);
  for (let ri = 0; ri < 6; ri++) {
    const ra = (ri / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 5), MAT.darkWood);
    rib.position.set(Math.cos(ra) * 0.175, 0, Math.sin(ra) * 0.175); lanGrp.add(rib);
  }
  const botRing = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.018, 6, 6).rotateX(Math.PI / 2), goldMat);
  botRing.position.y = -0.18; lanGrp.add(botRing);
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.22, 6), lacquerMat);
  tassel.position.y = -0.32; lanGrp.add(tassel);
  g.add(lanGrp);
  addGlowHalo(ctx, g, -0.92, 1.98, 0.78, 0xff9a38, 2.2, 0.56);
  return g;
}

// V11.3 High-Poly Bian River Wooden Cargo Wharf with Davit Hoist, Crates, Wine Jars & Mooring Bollards (汴河漕运吊货码头高模)
function createBianCargoWharf(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const sackMat = new THREE.MeshStandardMaterial({ color: 0xb69b6c, roughness: 0.90 });
  const jarMat = new THREE.MeshStandardMaterial({ color: 0x7c4828, roughness: 0.48 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 5.6), MAT.darkWood);
  deck.position.y = 1.25; deck.castShadow = true; deck.receiveShadow = true; g.add(deck);
  // V19.0 Gilded wharf deck curb rails along canal-side perimeter
  [-1.70, 1.70].forEach((dx) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 5.64), MAT.goldTrim);
    curb.position.set(dx, 1.39, 0); g.add(curb);
  });
  // Perimeter curb beams + sturdy mooring bollards
  [[-1.4, -2.4], [1.4, -2.4], [-1.4, 2.4], [1.4, 2.4]].forEach(([px, pz]) => {
    const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 2.8, 8), MAT.darkWood);
    pile.position.set(px, 0.82, pz); g.add(pile);
    const ropeRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 6, 12), MAT.bamboo);
    ropeRing.rotation.x = Math.PI / 2; ropeRing.position.set(px, 1.62, pz); g.add(ropeRing);
    // V14.3 Gilded bronze bollard caps (系缆桩鎏金铜帽)
    const bCap = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.07, 8), MAT.goldTrim);
    bCap.position.set(px, 2.24, pz); g.add(bCap);
    const bFin = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), MAT.goldTrim);
    bFin.position.set(px, 2.31, pz); g.add(bFin);
  });

  // Wooden cargo hoist davit crane with pulley, V17.9 bronze base collar & diagonal strut (码头木构单臂吊货架)
  const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.26, 8), MAT.goldTrim);
  mastBase.position.set(-1.1, 1.48, -1.6); g.add(mastBase);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 3.6, 8), MAT.darkWood);
  mast.position.set(-1.1, 3.05, -1.6); mast.castShadow = true; g.add(mast);
  const mastStrut = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.08), MAT.crimson);
  mastStrut.position.set(-0.75, 2.02, -1.6); mastStrut.rotation.z = -0.78; g.add(mastStrut);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 2.8, 8), MAT.warmWood);
  boom.position.set(-0.2, 4.15, -1.6); boom.rotation.z = -0.72; g.add(boom);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.85, 5), MAT.bamboo);
  rope.position.set(0.75, 3.85, -1.6); g.add(rope);
  const hangCrate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.68, 0.75), MAT.warmWood);
  hangCrate.position.set(0.75, 2.82, -1.6); hangCrate.castShadow = true; g.add(hangCrate);
  const hangStrap = new THREE.Mesh(new THREE.BoxGeometry(0.79, 0.08, 0.79), MAT.bronze);
  hangStrap.position.set(0.75, 2.82, -1.6); g.add(hangStrap);

  // Stacked silk-tribute wooden crates + hemp grain sacks + sealed wine jars
  const crate1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.88), MAT.warmWood);
  crate1.position.set(0.55, 1.72, -0.55); crate1.castShadow = true; g.add(crate1);
  const strap1 = new THREE.Mesh(new THREE.BoxGeometry(0.99, 0.08, 0.92), MAT.bronze);
  strap1.position.set(0.55, 1.72, -0.55); g.add(strap1);
  const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.62, 0.78), MAT.warmWood);
  crate2.position.set(0.58, 2.38, -0.52); crate2.rotation.y = 0.18; g.add(crate2);
  const strap2 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.07, 0.82), MAT.bronze);
  strap2.position.set(0.58, 2.38, -0.52); strap2.rotation.y = 0.18; g.add(strap2);
  // V14.3 Coiled hemp mooring rope stack on wharf deck (码头盘绕麻绳缆圈)
  [0, 0.075, 0.15].forEach((ry, ri) => {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.32 - ri * 0.045, 0.042, 6, 14), MAT.bamboo);
    coil.rotation.x = Math.PI / 2; coil.position.set(-0.92, 1.41 + ry, 0.85); g.add(coil);
  });
  [[-0.35, 1.56, 0.55], [0.35, 1.56, 0.65], [0.02, 1.92, 0.62]].forEach(([sx, sy, sz], idx) => {
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), sackMat);
    sack.scale.set(1.22, 0.66, 0.92);
    sack.rotation.y = idx * 0.45;
    sack.position.set(sx, sy, sz); g.add(sack);
  });
  [[-0.78, 1.65], [-0.42, 1.95]].forEach(([jx, jz]) => {
    const jar = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), jarMat);
    jar.scale.set(0.88, 1.32, 0.88); jar.position.set(jx, 1.66, jz); g.add(jar);
    const jBand = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.022, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    jBand.position.set(jx, 1.76, jz); g.add(jBand);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.12, 8), MAT.crimson);
    cap.position.set(jx, 1.98, jz); g.add(cap);
  });

  // V13.3 Bronze Hoist Pulley Wheel + Song Curved-Eave Quay Rain-Lantern Post (码头青铜滑轮与飞檐风雨灯柱)
  const pulley = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 6, 12), MAT.bronze);
  pulley.position.set(0.75, 4.78, -1.6); g.add(pulley);
  const postBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.34, 8), MAT.stone);
  postBase.position.set(-1.28, 1.48, 2.15); g.add(postBase);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 3.35, 8), MAT.darkWood);
  post.position.set(-1.28, 3.05, 2.15); post.castShadow = true; g.add(post);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.08), MAT.crimson);
  arm.position.set(-0.92, 4.58, 2.15); g.add(arm);
  const brace = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.06), MAT.goldTrim);
  brace.position.set(-1.08, 4.30, 2.15); brace.rotation.z = 0.78; g.add(brace);
  const miniRoof = createCurvedChineseRoof(ctx, 1.18, 0.96, 0.44, MAT.greyTile, MAT.goldTrim);
  miniRoof.position.set(-0.76, 4.62, 2.15); g.add(miniRoof);
  // V19.0 Gilded hoist-mast finial, pulley hub boss & quay rain-lantern roof pearl
  const mastTopFin = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), MAT.goldTrim);
  mastTopFin.position.set(-1.1, 4.88, -1.6); g.add(mastTopFin);
  const pulleyHub = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), MAT.goldTrim);
  pulleyHub.position.set(0.75, 4.78, -1.6); g.add(pulleyHub);
  const qRoofPearl = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), MAT.goldTrim);
  qRoofPearl.position.set(-0.76, 5.10, 2.15); g.add(qRoofPearl);
  const lanTop = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.14, 6), MAT.goldTrim);
  lanTop.position.set(-0.76, 4.48, 2.15); g.add(lanTop);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.48, 6), MAT.lantern);
  lan.position.set(-0.76, 4.18, 2.15); g.add(lan);
  const lanBot = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.028, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
  lanBot.position.set(-0.76, 3.94, 2.15); g.add(lanBot);
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), MAT.crimson);
  tassel.position.set(-0.76, 3.80, 2.15); g.add(tassel);
  addGlowHalo(ctx, g, -0.76, 4.18, 2.15, 0xff9a38, 3.4, 0.80);
  return g;
}


// V9.4 Song Dynasty Rain-Night Stroller with Oiled-Paper Umbrella & Peddler (北宋雨夜撑伞观船行人与货郎)
function createV94SongUmbrellaPair(ctx, side = 1) {
  return createRealisticFigure({
    robeHex: side > 0 ? 0x3b5c74 : 0x9c362e,
    style: side > 0 ? 'song_scholar' : 'tang_lady',
    hasUmbrella: true,
    goldMat: ctx.MAT.goldTrim,
    crimsonMat: ctx.MAT.crimson,
    darkWoodMat: ctx.MAT.darkWood
  });
}

// V9.4 Song Sky Kongming Lantern (汴京夜市孔明祈福灯)
function createV94KongmingLantern(ctx) {
  const g = new THREE.Group();
  const paperMat = new THREE.MeshBasicMaterial({ color: 0xffa442, transparent: true, opacity: 0.88 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.26, 0.78, 8), paperMat);
  g.add(body);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfff0b0 }));
  core.position.y = -0.22; g.add(core);
  addGlowHalo(ctx, g, 0, 0, 0, 0xff9834, 2.8, 0.55);
  return g;
}

export function buildHallQingming(ctx, root) {
  const { MAT, registerLantern, activeUpdaters } = ctx;
  const riverW = 28, riverLen = 260;
  root.add(createShaderWater(ctx, riverW + 4, riverLen, 0x16262a, 0x2a454a));

  const wetAve = createWetStreetMat(ctx, 0x3b414c);
  const wetOuter = createWetStreetMat(ctx, 0x282d36);

  [-1, 1].forEach((side) => {
    const street = new THREE.Mesh(new THREE.BoxGeometry(12, 3.25, riverLen), wetAve);
    street.position.set(side * (riverW / 2 + 6.5), 0.22, 0); street.receiveShadow = true; root.add(street);
    const outer = new THREE.Mesh(new THREE.BoxGeometry(40, 3.15, riverLen), wetOuter);
    outer.position.set(side * (riverW / 2 + 32), 0.18, 0); outer.receiveShadow = true; root.add(outer);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.45, riverLen), MAT.stone);
    wall.position.set(side * (riverW / 2 + 0.5), 0.26, 0); wall.receiveShadow = true; root.add(wall);

    [-32, -14, 16, 36].forEach((dz) => {
      for (let s = 0; s < 4; s++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(1.1 + s * 0.4, 0.36, 5.2), MAT.stone);
        step.position.set(side * (riverW / 2 - 0.3 - s * 0.2), 1.5 - s * 0.42, dz); root.add(step);
      }
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.9, 8), MAT.darkWood);
      bollard.position.set(side * (riverW / 2 + 0.3), 2.35, dz + 2.2); root.add(bollard);
    });
  });

  // ACT I (东郊春景): 农家茅舍、垂柳
  for (let i = 0; i < 5; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const cot = createChineseHall(ctx, { w: 6.8, d: 5.2, floors: 1, floorH: 2.6, wallMat: MAT.plaster, roofMat: MAT.bamboo, plinthH: 0.35, eaveLanterns: false });
    cot.position.set(side * (22 + (i % 2) * 4), 1.85, 48 + i * 11);
    cot.rotation.y = side * (Math.PI / 2 - 0.18); root.add(cot);
  }
  for (let i = 0; i < 14; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tr = createOrganicTree(ctx, 'willow', 1.05 + Math.random() * 0.45);
    tr.mesh.position.set(side * (15.6 + Math.random() * 14), 1.82, 32 + i * 5.6); root.add(tr.mesh);
    activeUpdaters.push((t) => { tr.crown.rotation.z = Math.sin(t * 1.1 + i) * 0.04; });
  }

  // ACT II (汴河贯木拱虹桥 + 桥头望柱 + 行人油纸伞 + 商摊 + 漕船群)
  const span = 31, bW = 6.8, archH = 6.0, baseY = 2.08;
  const bY = (x) => baseY + archH * Math.max(0, 1 - Math.pow(x / (span / 2), 2) * 0.92);
  [-1, 1].forEach((s) => {
    const ab = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.6, bW + 1.8), MAT.stone);
    ab.position.set(s * (span / 2 + 0.9), 1.2, 0); ab.castShadow = true; root.add(ab);
    // V11.3 Carved Song Bridge-Head Biaomu Pillars with Stone Plinths, Dougong Brackets & Hanging Lanterns (虹桥四隅雕花表木)
    [-1, 1].forEach((zs) => {
      const px = s * (span / 2 - 0.3);
      const pz = zs * (bW / 2 - 0.18);
      const baseStone = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.56), MAT.stone);
      baseStone.position.set(px, bY(px) + 0.24, pz); root.add(baseStone);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 3.9, 8), MAT.crimson);
      pillar.position.set(px, bY(px) + 2.1, pz); root.add(pillar);
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.54), MAT.dougong);
      bracket.position.set(px, bY(px) + 3.72, pz); root.add(bracket);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.38, 6), MAT.goldTrim);
      cap.position.set(px, bY(px) + 4.08, pz); root.add(cap);
    });
  });

  const segs = 28;
  for (let i = 0; i < segs; i++) {
    const x0 = -span / 2 + (i / segs) * span, x1 = -span / 2 + ((i + 1) / segs) * span;
    const xm = (x0 + x1) * 0.5, ym = (bY(x0) + bY(x1)) * 0.5;
    const segL = Math.hypot(x1 - x0, bY(x1) - bY(x0));
    const ang = Math.atan2(bY(x1) - bY(x0), x1 - x0);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(segL + 0.08, 0.26, bW), MAT.warmWood);
    deck.position.set(xm, ym, 0); deck.rotation.z = ang; deck.castShadow = true; deck.receiveShadow = true; root.add(deck);

    // Interlocking Timber-Arch Ribs & Transverse Cross-Struts (贯木拱纵横编木结构)
    [-2.5, -1.25, 0, 1.25, 2.5].forEach((rz) => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(segL + 0.16, 0.34, 0.28), MAT.darkWood);
      rib.position.set(xm, ym - 0.38, rz); rib.rotation.z = ang; root.add(rib);
      if (i > 1 && i < segs - 2) {
        const sub = new THREE.Mesh(new THREE.BoxGeometry(segL + 0.22, 0.24, 0.22), MAT.darkWood);
        sub.position.set(xm, ym - 0.92, rz); sub.rotation.z = ang * 1.08; root.add(sub);
      }
    });
    if (i % 3 === 1 && i > 1 && i < segs - 2) {
      const tieBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, bW - 0.5, 8).rotateX(Math.PI / 2), MAT.warmWood);
      tieBeam.position.set(xm, ym - 0.65, 0); root.add(tieBeam);
    }

    [-1, 1].forEach((s) => {
      const zR = s * (bW / 2 - 0.18);
      // Double-bar Song vermilion bridge railing with golden Wangzhu lotus finials (北宋双寻杖朱漆栏杆与金顶望柱)
      const rail = new THREE.Mesh(new THREE.BoxGeometry(segL + 0.05, 0.13, 0.14), MAT.crimson);
      rail.position.set(xm, ym + 1.04, zR); rail.rotation.z = ang; root.add(rail);
      const midRail = new THREE.Mesh(new THREE.BoxGeometry(segL + 0.05, 0.08, 0.10), MAT.warmWood);
      midRail.position.set(xm, ym + 0.54, zR); midRail.rotation.z = ang; root.add(midRail);
      const curb = new THREE.Mesh(new THREE.BoxGeometry(segL + 0.05, 0.14, 0.16), MAT.darkWood);
      curb.position.set(xm, ym + 0.16, zR); curb.rotation.z = ang; root.add(curb);
      if (i % 2 === 0) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.28, 0.15), MAT.crimson);
        post.position.set(x0, bY(x0) + 0.64, zR); root.add(post);
        const pCollar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.022, 6, 10), MAT.goldTrim);
        pCollar.rotation.x = Math.PI / 2; pCollar.position.set(x0, bY(x0) + 1.26, zR); root.add(pCollar);
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.10, 6, 6), MAT.goldTrim);
        finial.position.set(x0, bY(x0) + 1.36, zR); root.add(finial);
      }
      // V15.9 Woven-Timber Diagonal Arch Truss Struts & Iron-Gold Strap Collars (贯木拱编木斜撑与铁箍)
      if (i > 2 && i < segs - 3) {
        const strutAng = ang + (i % 2 === 0 ? 0.58 : -0.58);
        const strut = new THREE.Mesh(new THREE.BoxGeometry(segL * 1.05, 0.13, 0.14), MAT.warmWood);
        strut.position.set(xm, ym - 0.64, s * (bW * 0.5 - 0.24));
        strut.rotation.z = strutAng; root.add(strut);
        if (i % 2 === 0) {
          const strap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.18), MAT.goldTrim);
          strap.position.set(xm, ym - 0.42, s * (bW * 0.5 - 0.16));
          strap.rotation.z = ang; root.add(strap);
        }
      }
    });
  }

  // Pedestrians on Rainbow Bridge (with Glowing Rain-Night Oil-Paper Umbrellas!)
  const robeColors = [0x3d4f60, 0x8a4236, 0x6b6048, 0x4b5e4c, 0xa17c50];
  for (let p = 0; p < 14; p++) {
    const fig = createFigure(robeColors[p % robeColors.length], p % 3 === 0, p % 2 === 0);
    const zLane = (p % 2 === 0 ? 1 : -1) * (1.82 + (p % 3) * 0.34);
    const dir = p % 2 === 0 ? 1 : -1;
    let px = -12 + p * 1.9;
    fig.position.set(px, bY(px) + 0.12, zLane); root.add(fig);
    activeUpdaters.push((t, dt) => {
      px += dir * dt * 1.15;
      if (px > 14.5) px = -14.5;
      if (px < -14.5) px = 14.5;
      fig.position.set(px, bY(px) + 0.12 + Math.abs(Math.sin(t * 5 + p)) * 0.06, zLane);
    });
  }

  [-10.2, -5.8, 5.8, 10.2].forEach((ux, idx) => {
    const uy = bY(ux), zs = (idx % 2 === 0 ? 1 : -1) * 2.15;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.3, 6), MAT.darkWood);
    pole.position.set(ux, uy + 1.15, zs); root.add(pole);
    const umb = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.42, 12, 1, true), MAT.umbrella);
    umb.position.set(ux, uy + 2.3, zs); root.add(umb);
  });

  [-11, -3.5, 3.5, 11].forEach((lx) => {
    const ly = bY(lx);
    [-1, 1].forEach((s) => {
      const lan = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), MAT.lantern);
      lan.scale.set(1, 1.32, 1); lan.position.set(lx, ly + 1.55, s * (bW / 2 - 0.18)); root.add(lan);
      addGlowHalo(ctx, root, lx, ly + 1.55, s * (bW / 2 - 0.18), 0xff8d2e, 3.2, 0.78);
    });
    registerLantern(root, lx, ly + 1.7, 0, 1.5, 18);
  });

  // High-Poly Curved-Sheer Song Dynasty Canal Boats (汴河漕船群)
  const boats = [
    { len: 12.2, beam: 3.1, x: -7.8, z: 17, ry: 0.12, mast: true },
    { len: 10.8, beam: 2.7, x: 5.2, z: -13, ry: -0.06, mast: true },
    { len: 9.2, beam: 2.4, x: -3.2, z: -26, ry: 0.04, mast: false },
    { len: 11.4, beam: 2.8, x: 2.4, z: 32, ry: -0.08, mast: true }
  ];
  boats.forEach((bc, bi) => {
    const boat = createSongBoat(ctx, { len: bc.len, beam: bc.beam, hasMast: bc.mast, hasLantern: true });
    boat.position.set(bc.x, 0, bc.z); boat.rotation.y = bc.ry; root.add(boat);
    registerLantern(root, bc.x, 2.5, bc.z + bc.len * 0.38, 1.3, 14);
    activeUpdaters.push((t) => { boat.position.y = Math.sin(t * 1.4 + bi) * 0.06; });
  });

  // High-Density Illuminated Song Riverside Shops & Taverns with Calligraphy Plaques & Wine Flags
  const shops = [
    { x: -24, z: -15, w: 12.5, d: 8.5, fl: 2, ry: Math.PI / 2, txt: '孙羊正店', flag: '太白遗风', g: true },
    { x: 24, z: -15, w: 11.5, d: 8.2, fl: 2, ry: -Math.PI / 2, txt: '十千脚店', flag: '新酒初开', g: true },
    { x: -24, z: 16, w: 11.0, d: 7.6, fl: 2, ry: Math.PI / 2, txt: '香饮子', flag: '饮子茶坊', g: true },
    { x: 24, z: 16, w: 11.2, d: 7.8, fl: 2, ry: -Math.PI / 2, txt: '赵太丞家', flag: '名医汤药', g: true },
    { x: -24, z: -32, w: 10.5, d: 7.4, fl: 2, ry: Math.PI / 2, txt: '王员外家', flag: '久住客栈', g: false },
    { x: 24, z: -32, w: 10.5, d: 7.4, fl: 2, ry: -Math.PI / 2, txt: '彩楼欢门', flag: '正店美酒', g: false }
  ];
  shops.forEach((s, si) => {
    const b = createChineseHall(ctx, { w: s.w, d: s.d, floors: s.fl, floorH: 3.25, wallMat: MAT.plaster, roofMat: MAT.greyTile, plinthH: 0.45, plaque: s.txt });
    b.position.set(s.x, 1.85, s.z); b.rotation.y = s.ry; root.add(b);
    if (s.flag) {
      const wf = createWineFlag(ctx, s.flag, si % 2 === 0 ? '#8c2419' : '#1b384a', '#ffe8ae');
      wf.group.position.set(s.x > 0 ? s.x - s.d * 0.68 : s.x + s.d * 0.68, 1.85, s.z + 2.4);
      root.add(wf.group);
      activeUpdaters.push((t) => { wf.cloth.rotation.y = Math.sin(t * 2.2 + si) * 0.18; });
    }
    if (s.g) registerLantern(root, s.x * 0.7, 6.2, s.z, 1.8, 22);
  });

  // Bustling Bianhe Riverside Night-Market Stalls & Umbrella Pedestrians (汴河夜市摊位与行人)
  [
    [-17.4, 11.4, Math.PI / 2, 0x8f3324, '汴京香饮子', '饮子'], [17.4, 11.4, -Math.PI / 2, 0x264860, '赵记药铺', '良药'],
    [-17.4, -7.5, Math.PI / 2, 0x9b6424, '汴河酒肆', '新酒'], [17.4, -7.5, -Math.PI / 2, 0x8f3324, '官窑青瓷', '青瓷'],
    [-17.4, -24.5, Math.PI / 2, 0x264860, '蜀锦绸庄', '锦缎'], [17.4, -24.5, -Math.PI / 2, 0x9b6424, '清明茶茗', '香茶']
  ].forEach(([sx, sz, sry, scol, pTxt, fTxt], si) => {
    const stall = createSongMarketStall(ctx, scol, pTxt, fTxt);
    stall.position.set(sx, 1.85, sz); stall.rotation.y = sry; root.add(stall);
    const shopper = createFigure(robeColors[(si + 2) % robeColors.length], false, si % 2 === 0);
    shopper.position.set(sx + (sx < 0 ? 1.75 : -1.75), 1.85, sz + 1.55);
    shopper.rotation.y = sx < 0 ? -Math.PI / 2 : Math.PI / 2;
    root.add(shopper);
  });

  // ACT III (东京城门楼、青石拱券门洞、女墙垛口、东西敌楼与内城大街)
  const gateWallL = new THREE.Mesh(new THREE.BoxGeometry(56, 11.5, 7), MAT.stone);
  gateWallL.position.set(-34, 5.75, -56); gateWallL.castShadow = true; gateWallL.receiveShadow = true; root.add(gateWallL);
  const gateWallR = new THREE.Mesh(new THREE.BoxGeometry(56, 11.5, 7), MAT.stone);
  gateWallR.position.set(34, 5.75, -56); gateWallR.castShadow = true; gateWallR.receiveShadow = true; root.add(gateWallR);
  const gateArchTop = new THREE.Mesh(new THREE.BoxGeometry(16, 4.2, 7.2), MAT.stone);
  gateArchTop.position.set(0, 9.4, -56); root.add(gateArchTop);

  // Carved Stone Semicircular City Gate Archway (青石券拱城门洞) + Open Crimson Gate Doors
  const archRing = new THREE.Mesh(new THREE.TorusGeometry(6.0, 0.65, 8, 20, Math.PI), MAT.marble);
  archRing.position.set(0, 1.8, -52.45); root.add(archRing);
  const archRingBack = new THREE.Mesh(new THREE.TorusGeometry(6.0, 0.65, 8, 20, Math.PI), MAT.marble);
  archRingBack.position.set(0, 1.8, -59.55); root.add(archRingBack);
  [-1, 1].forEach((side) => {
    const door = new THREE.Mesh(new THREE.BoxGeometry(3.2, 6.2, 0.28), MAT.crimson);
    door.position.set(side * 5.2, 4.8, -54.8);
    door.rotation.y = side * 0.45; root.add(door);
    const gateLan = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), MAT.lantern);
    gateLan.scale.set(1, 1.35, 1); gateLan.position.set(side * 6.8, 7.8, -52.1); root.add(gateLan);
    addGlowHalo(ctx, root, side * 6.8, 7.8, -52.1, 0xff8c2c, 3.8, 0.78);
  });

  // Crenellated Song City Wall Battlements (城墙女墙垛口) across full wall crest
  for (let cx = -58; cx <= 58; cx += 2.6) {
    if (Math.abs(cx) < 11.5) continue;
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 0.68), MAT.stone);
    merlon.position.set(cx, 12.18, -52.85); root.add(merlon);
  }

  // Twin Flanking Song Bastion Watchtowers (东京城东西敌楼)
  [-36, 36].forEach((bx) => {
    const bastion = new THREE.Mesh(new THREE.BoxGeometry(11.5, 11.6, 11.2), MAT.stone);
    bastion.position.set(bx, 5.8, -55); bastion.castShadow = true; root.add(bastion);
    const bTower = createChineseHall(ctx, {
      w: 9.2, d: 8.4, floors: 1, floorH: 3.4,
      wallMat: MAT.palaceWall, roofMat: MAT.greyTile, doubleEave: true, plinthH: 0.4,
      eaveLanterns: true
    });
    bTower.position.set(bx, 11.6, -55); root.add(bTower);
    registerLantern(root, bx, 14.2, -50, 1.8, 26);
  });

  const gateHouse = createChineseHall(ctx, {
    w: 22, d: 10, floors: 2, floorH: 3.6,
    wallMat: MAT.palaceWall, roofMat: MAT.greyTile, doubleEave: true, plinthH: 0.5,
    plaque: '东京城', plaqueBg: '#1d120c', plaqueFg: '#ffe49e'
  });
  gateHouse.position.set(0, 11.5, -56); root.add(gateHouse);
  registerLantern(root, 0, 14.5, -51, 2.3, 28);

  // Inner City Street
  const innerRoad = new THREE.Mesh(new THREE.BoxGeometry(16, 0.22, 68), wetAve);
  innerRoad.position.set(0, 1.82, -92); root.add(innerRoad);
  [-13, 13].forEach((ix) => [-72, -88, -104].forEach((iz, idx) => {
    const shop = createChineseHall(ctx, { w: 10.5, d: 7.4, floors: 2, floorH: 3.1, wallMat: MAT.plaster, roofMat: MAT.greyTile, plinthH: 0.4, plaque: idx === 0 ? '正店酒楼' : '东京茶肆' });
    shop.position.set(ix, 1.85, iz); shop.rotation.y = ix < 0 ? Math.PI / 2 : -Math.PI / 2; root.add(shop);
  }));

  // V6.9 Draped Silk Lantern Festoons along Rainbow Bridge Mid-Span (虹桥中段悬灯彩链)
  [-8.2, -5.4, -2.0, 2.0, 5.4, 8.2].forEach((fx) => {
    const fy = bY(fx);
    [-1, 1].forEach((side) => {
      const fz = side * (bW / 2 + 0.08);
      const miniLan = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), MAT.lantern);
      miniLan.scale.set(1, 1.25, 1); miniLan.position.set(fx, fy + 0.62, fz); root.add(miniLan);
      addGlowHalo(ctx, root, fx, fy + 0.62, fz, 0xff9230, 1.75, 0.6);
    });
  });

  // V6.9 Foreground Bianhe Dockside Lantern Racks, Cargo & Umbrella Pedestrians (前景码头灯架与货栈市井)
  [
    [-15.4, 15.8, Math.PI / 2],
    [15.4, 15.8, -Math.PI / 2],
    [-15.4, -14.2, Math.PI / 2],
    [15.4, -14.2, -Math.PI / 2]
  ].forEach(([qx, qz, qry], qi) => {
    const rack = createQuayLanternRack(ctx);
    rack.position.set(qx, 1.85, qz); rack.rotation.y = qry; root.add(rack);
    registerLantern(root, qx * 0.88, 5.1, qz, 1.45, 18);
    const porter = createFigure(robeColors[(qi + 1) % robeColors.length], qi % 2 === 0, true);
    porter.position.set(qx + (qx < 0 ? 1.15 : -1.15), 1.85, qz - 1.6);
    porter.rotation.y = qx < 0 ? Math.PI / 2 : -Math.PI / 2;
    root.add(porter);
  });

  // V6.9 Moored Foreground Song Black-Awning Tea Sampans (前景系缆乌篷茶舫)
  const sampans = [];
  [[9.8, 12.2, -1.42], [-10.2, 23.5, 1.38]].forEach(([sx, sz, sry], si) => {
    const sp = createSongSampan(ctx);
    sp.position.set(sx, 0, sz); sp.rotation.y = sry; root.add(sp);
    registerLantern(root, sx, 2.1, sz, 1.15, 14);
    sampans.push({ mesh: sp, phase: si * 1.9 });
  });
  activeUpdaters.push((t) => {
    sampans.forEach((s) => {
      s.mesh.position.y = Math.sin(t * 1.65 + s.phase) * 0.05;
      s.mesh.rotation.z = Math.sin(t * 1.2 + s.phase) * 0.02;
    });
  });

  // V7.4 Rainbow Bridge Underside Cross-Tie Timber Beams & Quay Fender Pilings (虹桥贯木拱肋与护桥木排桩)
  for (let bx = -10.5; bx <= 10.5; bx += 2.1) {
    const by = bY(bx) - 0.48;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, bW + 0.35), MAT.darkWood);
    rib.position.set(bx, by, 0); rib.castShadow = true; root.add(rib);
    [-1, 1].forEach((side) => {
      const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.24), MAT.goldTrim);
      bolt.position.set(bx, by, side * (bW * 0.5 + 0.14)); root.add(bolt);
    });
  }
  // V21.2 Carved Song Bridge-Center Calligraphy Plaque ("汴 河 虹 桥" 朱漆描金拱额匾)
  const bridgePlaqueTex = makePlaqueTex('汴 河 虹 桥', '#6b1912', '#ffe7a0', '#e6bd5c');
  const bridgePlaqueMat = new THREE.MeshStandardMaterial({
    map: bridgePlaqueTex, roughness: 0.48, metalness: 0.16,
    emissive: 0x3a1208, emissiveIntensity: 0.25
  });
  [-1, 1].forEach((side) => {
    const zF = side * (bW * 0.5 + 0.24);
    const crestTrim = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.88, 0.10), MAT.goldTrim);
    crestTrim.position.set(0, bY(0) - 0.44, zF - side * 0.03); root.add(crestTrim);
    const crestFrame = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.74, 0.12), MAT.crimson);
    crestFrame.position.set(0, bY(0) - 0.44, zF); root.add(crestFrame);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.64, 0.66), bridgePlaqueMat);
    face.position.set(0, bY(0) - 0.44, zF + side * 0.07);
    if (side < 0) face.rotation.y = Math.PI;
    root.add(face);
    [-1.34, 1.34].forEach((cx) => {
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), MAT.goldTrim);
      boss.position.set(cx, bY(0) - 0.44, zF + side * 0.06); root.add(boss);
    });
  });

  // V15.9 Sculpted Song Quay Fender Pilings with Horizontal Waler Beams, Gilded Iron Cap Bands & Draped Mooring Ropes (护桥排桩连梁、桩头铁箍与系船麻缆)
  const quayRopeMat = new THREE.MeshStandardMaterial({ color: 0xb89662, roughness: 0.90 });
  [-12.2, 12.2].forEach((px) => {
    const pileZs = [];
    for (let pz = -5.2; pz <= 5.2; pz += 1.7) {
      pileZs.push(pz);
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.23, 3.3, 10), MAT.darkWood);
      pile.position.set(px, 0.88, pz); pile.castShadow = true; root.add(pile);
      const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.032, 6, 12), MAT.goldTrim);
      capRing.rotation.x = Math.PI / 2; capRing.position.set(px, 2.38, pz); root.add(capRing);
      const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), MAT.warmWood);
      capTop.scale.set(1, 0.45, 1); capTop.position.set(px, 2.54, pz); root.add(capTop);
    }
    // Upper & lower horizontal mortised timber waler beams tying the fender pilings together (上下横贯穿枋)
    [1.15, 2.05].forEach((wy) => {
      const waler = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.20, 11.1), MAT.warmWood);
      waler.position.set(px - Math.sign(px) * 0.14, wy, 0); root.add(waler);
    });
    // Draped catenary hemp mooring ropes between adjacent pilings (排桩垂挂系船麻缆)
    for (let k = 0; k < pileZs.length - 1; k++) {
      const z0 = pileZs[k], z1 = pileZs[k + 1], zm = (z0 + z1) * 0.5;
      const rx = px - Math.sign(px) * 0.16;
      const rCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(rx, 2.34, z0),
        new THREE.Vector3(rx - Math.sign(px) * 0.08, 1.82, zm),
        new THREE.Vector3(rx, 2.34, z1)
      ]);
      const rope = new THREE.Mesh(new THREE.TubeGeometry(rCurve, 8, 0.036, 5, false), quayRopeMat);
      root.add(rope);
    }
  });

  // V7.4 Iconic Lowering-Mast Grain Barge approaching Rainbow Bridge (虹桥落桅过桥名场面)
  const mastBarge = createLoweringMastBarge(ctx);
  mastBarge.group.position.set(-2.4, 0, 4.2);
  mastBarge.group.rotation.y = 0.14;
  root.add(mastBarge.group);
  activeUpdaters.push((t) => {
    mastBarge.group.position.y = Math.sin(t * 1.45) * 0.07;
    mastBarge.group.rotation.z = Math.sin(t * 1.1) * 0.025;
    mastBarge.mastPivot.rotation.x = 0.86 + Math.sin(t * 0.8) * 0.08;
  });

  // V7.4 East-Bank Illuminated Cailou Huanmen Archway (十千脚店彩楼欢门与左岸对称呼应)
  const huanmenE = new THREE.Group();
  huanmenE.position.set(16.2, 1.85, -15);
  huanmenE.rotation.y = -Math.PI / 2;
  [-3.2, 3.2].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 8.2, 8), MAT.crimson);
    col.position.set(px, 4.1, 0); huanmenE.add(col);
  });
  [5.4, 7.6].forEach((by, bi) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(7.6 - bi * 0.8, 0.36, 0.42), MAT.crimson);
    beam.position.set(0, by, 0); huanmenE.add(beam);
    for (let li = -2; li <= 2; li++) {
      const lan = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), MAT.lantern);
      lan.scale.set(1, 1.35, 1); lan.position.set(li * 1.25, by - 0.55, 0.18); huanmenE.add(lan);
      if (bi === 0 && Math.abs(li) === 2) addGlowHalo(ctx, huanmenE, li * 1.25, by - 0.55, 0.28, 0xff8d2e, 2.8, 0.72);
    }
  });
  root.add(huanmenE);


  // V7.9 Official Sedan Chair on Rainbow Bridge & Symmetrical Waterside Tea Balconies
  const bridgeSedan = createSongSedanChair(ctx);
  bridgeSedan.position.set(-4.6, bY(-4.6) + 0.14, 0.35);
  bridgeSedan.rotation.z = Math.atan2(bY(-3.6) - bY(-5.6), 2.0);
  root.add(bridgeSedan);

  [-1, 1].forEach((side) => {
    const teaBalcony = createWatersideTeaBalcony(ctx, side);
    teaBalcony.position.set(side * 14.3, 1.85, 7.6);
    root.add(teaBalcony);
    registerLantern(root, side * 12.8, 4.4, 7.6, 1.35, 18);
  });


  // V8.4 Rainbow Bridge Song Cargo Handcart, Bankside Umbrella Spectators & Animated Rain-Night Water Ripples (虹桥商旅货车、岸边伞客与雨夜涟漪)
  const bridgeCart = createSongBridgeCart(ctx);
  bridgeCart.position.set(5.2, bY(5.2) + 0.14, -0.35);
  bridgeCart.rotation.z = Math.atan2(bY(6.2) - bY(4.2), 2.0);
  root.add(bridgeCart);

  [-1, 1].forEach((side) => {
    const bankCrowd = createBankWatchingGroup(ctx, side);
    bankCrowd.position.set(side * 14.5, 1.85, 11.8);
    root.add(bankCrowd);
  });

  const rainRipples = createRainWaterRipples(ctx);
  root.add(rainRipples.group);
  activeUpdaters.push((t) => {
    rainRipples.rings.forEach((r) => {
      const cyc = (t * 0.55 + r.phase) % 1.0;
      const sc = 0.5 + cyc * 2.8;
      r.mesh.scale.set(sc, sc, 1);
      r.mesh.material.opacity = Math.sin(cyc * Math.PI) * 0.14;
    });
  });


  // V8.9 Rainbow Bridge Rescue Ropes ("虹桥垂绳救船"), Bank Night-Market Stalls & Bian River Cargo Wharf
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xc8a86e, roughness: 0.9 });
  const qmRescueRopes = [];
  [-2.8, -1.3].forEach((rx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx, bY(rx) + 1.05, 2.45),
      new THREE.Vector3(rx + 0.15, bY(rx) - 1.4, 3.05),
      new THREE.Vector3(rx - 0.12, 2.15, 3.55)
    ]);
    const ropeMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.042, 6, false), ropeMat);
    root.add(ropeMesh);
    qmRescueRopes.push(ropeMesh);
  });

  // Flanking Rainbow-Bridge approach night-market stalls
  [-1, 1].forEach((side) => {
    const stall = createSongBankStall(ctx, side);
    stall.position.set(side * 14.15, 1.85, 4.45);
    stall.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    root.add(stall);
  });

  // East-bank foreground Bian River cargo wharf with stacked grain sacks
  const cargoWharf = createBianCargoWharf(ctx);
  cargoWharf.position.set(11.3, 0, 9.2);
  root.add(cargoWharf);


  // V9.4 Rain-Night Umbrella Strollers, Rainbow-Bridge Under-Arch Channel Lanterns & Ascending Kongming Sky Lanterns
  [[-12.6, 1.85, 6.2, -1], [12.8, 1.85, 6.4, 1]].forEach(([ux, uy, uz, sgn]) => {
    const pair = createV94SongUmbrellaPair(ctx, sgn);
    pair.position.set(ux, uy, uz);
    pair.rotation.y = sgn < 0 ? 1.15 : -1.15;
    root.add(pair);
  });

  // Hanging navigation lanterns beneath the wooden Rainbow Bridge arch
  const v94BridgeUnderLanterns = [];
  [-6.2, 0, 6.2].forEach((bx, bi) => {
    const archY = 2.08 + 6.0 * Math.max(0, 1 - Math.pow(bx / 15.5, 2) * 0.92);
    const lg = new THREE.Group();
    lg.position.set(bx, archY - 0.35, 3.2);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 6), MAT.darkWood);
    cord.position.y = -0.38; lg.add(cord);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), MAT.lantern);
    bulb.scale.set(1, 1.32, 1); bulb.position.y = -0.88; lg.add(bulb);
    addGlowHalo(ctx, lg, 0, -0.88, 0, 0xff8a2c, 2.4, 0.66);
    root.add(lg);
    v94BridgeUnderLanterns.push({ mesh: lg, phase: bi * 1.3 });
  });

  // Gently rising Song night-market Kongming sky lanterns over Bianjing skyline
  const v94SkyLanterns = [];
  for (let ki = 0; ki < 10; ki++) {
    const kl = createV94KongmingLantern(ctx);
    const kx = -22 + ((ki * 47) % 440) / 10;
    const kz = -28 + ((ki * 23) % 240) / 10;
    const ky = 15.5 + (ki % 5) * 2.4;
    kl.position.set(kx, ky, kz);
    root.add(kl);
    v94SkyLanterns.push({ mesh: kl, bx: kx, bz: kz, y: ky, speed: 0.32 + (ki % 3) * 0.08, phase: ki * 0.9 });
  }

  activeUpdaters.push((t, dt) => {
    v94BridgeUnderLanterns.forEach((bl) => {
      bl.mesh.rotation.z = Math.sin(t * 1.9 + bl.phase) * 0.09;
    });
    v94SkyLanterns.forEach((sk) => {
      sk.y += dt * sk.speed;
      if (sk.y > 28.5) sk.y = 14.5;
      sk.mesh.position.set(
        sk.bx + Math.sin(t * 0.55 + sk.phase) * 0.85,
        sk.y,
        sk.bz + Math.cos(t * 0.45 + sk.phase) * 0.55
      );
    });
  });

  addSunShafts(ctx, root, 4, 48, 80);
  addLayeredMountains(root, 180, 240, 0x26323e, 46);
  addMistCloud(ctx, root, 16, 80, 140, 3.8);

  // Song Dynasty Illuminated Cailou Huanmen Archway (孙羊正店彩楼欢门) & Floating River Lanterns (汴河河灯)
  const huanmen = new THREE.Group();
  huanmen.position.set(-16.2, 1.85, -15);
  huanmen.rotation.y = Math.PI / 2;
  [-3.2, 3.2].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 8.2, 8), MAT.crimson);
    col.position.set(px, 4.1, 0); huanmen.add(col);
  });
  [5.4, 7.6].forEach((by, bi) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(7.6 - bi * 0.8, 0.36, 0.42), MAT.crimson);
    beam.position.set(0, by, 0); huanmen.add(beam);
    for (let li = -2; li <= 2; li++) {
      const lan = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), MAT.lantern);
      lan.scale.set(1, 1.35, 1); lan.position.set(li * 1.25, by - 0.55, 0.18); huanmen.add(lan);
      if (bi === 0 && Math.abs(li) === 2) addGlowHalo(ctx, huanmen, li * 1.25, by - 0.55, 0.28, 0xff8d2e, 2.8, 0.72);
    }
  });
  root.add(huanmen);

  // Glowing Floating Lotus River Lanterns drifting gently along Bian River (汴河放河灯)
  const riverLanterns = [];
  for (let i = 0; i < 18; i++) {
    const rl = new THREE.Group();
    const rx = (Math.sin(i * 2.3) * 0.72) * 11.5;
    const rz = -22 + i * 3.1;
    const petal = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.14, 6), MAT.lotusPink);
    petal.position.y = 0.08; rl.add(petal);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), MAT.lantern);
    flame.position.y = 0.22; rl.add(flame);
    addGlowHalo(ctx, rl, 0, 0.24, 0, 0xffa438, 1.65, 0.65);
    rl.position.set(rx, 0.02, rz);
    root.add(rl);
    riverLanterns.push({ mesh: rl, baseX: rx, z: rz, phase: i * 1.1 });
  }
  activeUpdaters.push((t, dt) => {
    riverLanterns.forEach((r) => {
      r.z += dt * 0.55;
      if (r.z > 36) r.z = -24;
      r.mesh.position.set(r.baseX + Math.sin(t * 0.8 + r.phase) * 0.45, 0.04 + Math.sin(t * 2.2 + r.phase) * 0.03, r.z);
    });
  });
}
