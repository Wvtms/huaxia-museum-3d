import * as THREE from 'three';
import { createShaderWater, createWetStreetMat, addSunShafts } from '../engine/shaders.js';
import {
  createChineseHall, createCurvedChineseRoof, createStoneArchBridge,
  createPagoda, createWineFlag, addGlowHalo
} from '../assets/architecture.js';
import { makePlaqueTex } from '../engine/textures.js';
import { createOrganicTree, createFigure, addMistCloud, addLayeredMountains, makeOrganicFoliageGeo } from '../assets/nature.js';
import { createRealisticHead } from '../assets/humanoid.js';

// Sculpted Jiangnan Black-Awning Wupeng Boat (江南乌篷船与江枫渔火)
// V23.1 Museum-Grade Parametric Lofted Smooth-Sheer Wupeng Boat with Authentic 3-Tier Arched Black-Bamboo Canopy,
// Curved Gunwale Rails, Joined Stern Sculling Oar, Curved Bamboo Fishing-Fire Davit & Sculpted Celadon Tea Service
function buildWupengHullGeo(len, beam) {
  const segZ = 24;
  const profN = 11;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const u = iz / segZ; // 0 (stern) -> 1 (bow)
    const tm = u - 0.5;
    const z = tm * len;
    const wFrac = Math.pow(Math.max(0.04, Math.cos(tm * Math.PI * 0.96)), 0.72);
    const halfW = beam * 0.5 * wFrac;
    const sheerLift = Math.pow(Math.abs(tm) * 2.0, 2.35) * 0.68;
    const keelY = -0.14 + sheerLift * 0.72;
    const gunwaleY = 0.60 + sheerLift;

    for (let ip = 0; ip < profN; ip++) {
      const s = (ip / (profN - 1)) * 2.0 - 1.0; // -1 (port) .. 0 (keel) .. +1 (starboard)
      const absS = Math.abs(s);
      // Authentic flat-bottomed flared Jiangnan canal boat cross-section
      const x = Math.sign(s) * halfW * Math.pow(absS, 0.68);
      const y = keelY + (gunwaleY - keelY) * Math.pow(absS, 1.85);
      positions.push(x, y, z);
      uvs.push(u * 4.0, (s + 1.0) * 0.5);
    }
  }
  for (let iz = 0; iz < segZ; iz++) {
    for (let ip = 0; ip < profN - 1; ip++) {
      const a = iz * profN + ip;
      const b = (iz + 1) * profN + ip;
      const c = (iz + 1) * profN + (ip + 1);
      const d = iz * profN + (ip + 1);
      indices.push(a, b, d, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildWupengDeckGeo(len, beam) {
  const segZ = 20;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let iz = 0; iz <= segZ; iz++) {
    const u = iz / segZ;
    const tm = (u - 0.5) * 0.88;
    const z = tm * len;
    const wFrac = Math.pow(Math.max(0.08, Math.cos(tm * Math.PI * 0.96)), 0.72);
    const halfW = beam * 0.44 * wFrac;
    const sheerLift = Math.pow(Math.abs(tm) * 2.0, 2.35) * 0.68;
    const yEdge = 0.50 + sheerLift * 0.92;
    const yMid = yEdge + 0.045;
    positions.push(-halfW, yEdge, z, 0, yMid, z, halfW, yEdge, z);
    uvs.push(0, u * 4, 0.5, u * 4, 1, u * 4);
  }
  for (let iz = 0; iz < segZ; iz++) {
    const r0 = iz * 3;
    const r1 = (iz + 1) * 3;
    indices.push(r0, r1, r0 + 1, r1, r1 + 1, r0 + 1);
    indices.push(r0 + 1, r1 + 1, r0 + 2, r1 + 1, r1 + 2, r0 + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Explicit upright arched bamboo canopy shell (guaranteed convex UP over +Y!)
function buildUprightArchGeo(radiusX, radiusY, lengthZ, radialSegs = 20) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const zSegs = 4;
  for (let iz = 0; iz <= zSegs; iz++) {
    const v = iz / zSegs;
    const z = (v - 0.5) * lengthZ;
    for (let ir = 0; ir <= radialSegs; ir++) {
      const u = ir / radialSegs;
      const ang = -Math.PI * 0.52 + u * Math.PI * 1.04; // -93deg .. +93deg over top (+Y)
      const x = Math.sin(ang) * radiusX;
      const y = Math.cos(ang) * radiusY;
      positions.push(x, y, z);
      uvs.push(u * 2.0, v * 2.0);
    }
  }
  const stride = radialSegs + 1;
  for (let iz = 0; iz < zSegs; iz++) {
    for (let ir = 0; ir < radialSegs; ir++) {
      const a = iz * stride + ir;
      const b = (iz + 1) * stride + ir;
      const c = (iz + 1) * stride + (ir + 1);
      const d = iz * stride + (ir + 1);
      indices.push(a, d, b, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createWupengBoat(ctx, opts = {}) {
  const { MAT } = ctx;
  const len = opts.len || 8.6;
  const beam = opts.beam || 2.15;
  const hasScholar = opts.hasScholar || false;
  const g = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.78, metalness: 0.08, side: THREE.DoubleSide });
  const awningDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.86, metalness: 0.06, side: THREE.DoubleSide });
  const awningEdgeMat = new THREE.MeshStandardMaterial({ color: 0x30261e, roughness: 0.82, metalness: 0.08, side: THREE.DoubleSide });
  const celadonMat = new THREE.MeshStandardMaterial({ color: 0x5c9a8d, roughness: 0.24, metalness: 0.16 });

  // 1. Continuous Parametric Lofted Smooth-Sheer Hull & Cambered Planked Deck
  const hullMesh = new THREE.Mesh(buildWupengHullGeo(len, beam), hullMat);
  hullMesh.castShadow = true; hullMesh.receiveShadow = true;
  g.add(hullMesh);

  const deckMesh = new THREE.Mesh(buildWupengDeckGeo(len, beam), MAT.warmWood);
  deckMesh.receiveShadow = true;
  g.add(deckMesh);

  // Continuous sheer-hugging crimson-and-gold gunwale rails (沿船舷贴合曲线朱漆金边扶手)
  [-1, 1].forEach((side) => {
    const railPts = [];
    for (let i = 0; i <= 14; i++) {
      const tm = (i / 14 - 0.5) * 0.90;
      const wFrac = Math.pow(Math.max(0.08, Math.cos(tm * Math.PI * 0.96)), 0.72);
      const sheerLift = Math.pow(Math.abs(tm) * 2.0, 2.35) * 0.68;
      railPts.push(new THREE.Vector3(side * beam * 0.495 * wFrac, 0.62 + sheerLift, tm * len));
    }
    const railCurve = new THREE.CatmullRomCurve3(railPts);
    const rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 22, 0.048, 8, false), MAT.crimson);
    rail.castShadow = true; g.add(rail);
    const goldRailPts = railPts.map((pt) => new THREE.Vector3(pt.x, pt.y + 0.055, pt.z));
    const goldRail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(goldRailPts), 22, 0.022, 6, false), MAT.goldTrim);
    g.add(goldRail);
  });

  // 2. Authentic 3-Tier Overlapping Woven Black-Bamboo Arched Wupeng Canopy (三叠竹骨乌篷)
  const canopyZ = -0.38;
  const canopyLen = len * 0.48;
  const tiers = [
    { rx: beam * 0.48, ry: beam * 0.49, lz: canopyLen * 0.40, zOff: -canopyLen * 0.28, mat: awningEdgeMat },
    { rx: beam * 0.50, ry: beam * 0.515, lz: canopyLen * 0.42, zOff: 0.0, mat: awningDarkMat },
    { rx: beam * 0.48, ry: beam * 0.49, lz: canopyLen * 0.40, zOff: canopyLen * 0.28, mat: awningEdgeMat },
  ];
  tiers.forEach((tier) => {
    const hood = new THREE.Mesh(buildUprightArchGeo(tier.rx, tier.ry, tier.lz, 20), tier.mat);
    hood.position.set(0, 0.62, canopyZ + tier.zOff);
    hood.castShadow = true; hood.receiveShadow = true;
    g.add(hood);
  });

  // 7 Sculpted Curved Golden-Bamboo Arch Ribs hugging the outside of the black bamboo canopy
  for (let r = -3; r <= 3; r++) {
    const ribRad = Math.abs(r) <= 1 ? beam * 0.515 : beam * 0.495;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(ribRad, 0.028, 8, 22, Math.PI), MAT.goldTrim);
    rib.position.set(0, 0.62, canopyZ + r * (canopyLen * 0.155));
    g.add(rib);
  }
  // Crimson lacquered ridgepole with gilded end-caps
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, canopyLen * 1.04, 8).rotateX(Math.PI / 2), MAT.crimson);
  ridge.position.set(0, 0.62 + beam * 0.525, canopyZ); g.add(ridge);
  [-1, 1].forEach((rs) => {
    const rCap = new THREE.Mesh(new THREE.SphereGeometry(0.064, 8, 6), MAT.goldTrim);
    rCap.position.set(0, 0.62 + beam * 0.525, canopyZ + rs * canopyLen * 0.52); g.add(rCap);
  });

  // Rear dark-wood cabin transom bulkhead closing the stern end of the canopy
  const rearBulkhead = new THREE.Mesh(new THREE.CircleGeometry(beam * 0.47, 16, 0, Math.PI), hullMat);
  rearBulkhead.position.set(0, 0.62, canopyZ - canopyLen * 0.48);
  rearBulkhead.rotation.y = Math.PI;
  g.add(rearBulkhead);

  // 3. Backlit Suzhou Lattice Cabin Door Panel with Arched Gilded Lintel & Twin Eave Lanterns
  const doorZ = canopyZ + canopyLen * 0.47;
  const cabinGlow = new THREE.Mesh(new THREE.CircleGeometry(beam * 0.44, 18, 0, Math.PI), MAT.windowGlow);
  cabinGlow.position.set(0, 0.64, doorZ); g.add(cabinGlow);
  [-beam * 0.24, 0, beam * 0.24].forEach((mx) => {
    const barH = Math.sqrt(Math.max(0.04, (beam * 0.44) ** 2 - mx * mx));
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.042, barH, 0.048), MAT.crimson);
    vBar.position.set(mx, 0.64 + barH * 0.5, doorZ + 0.02); g.add(vBar);
  });
  [0.84, 1.08, 1.32].forEach((my) => {
    const dy = my - 0.64;
    const halfSpan = Math.sqrt(Math.max(0.01, (beam * 0.44) ** 2 - dy * dy));
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(halfSpan * 2.0, 0.040, 0.048), MAT.crimson);
    hBar.position.set(0, my, doorZ + 0.02); g.add(hBar);
  });
  const doorArch = new THREE.Mesh(new THREE.TorusGeometry(beam * 0.46, 0.032, 8, 18, Math.PI), MAT.goldTrim);
  doorArch.position.set(0, 0.64, doorZ + 0.04); g.add(doorArch);

  [-beam * 0.43, beam * 0.43].forEach((lx) => {
    const eLan = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.24, 6), MAT.lantern);
    eLan.position.set(lx, 1.16, doorZ + 0.16); g.add(eLan);
    const eCap = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.08, 6), MAT.goldTrim);
    eCap.position.set(lx, 1.31, doorZ + 0.16); g.add(eCap);
    const eTas = new THREE.Mesh(new THREE.ConeGeometry(0.030, 0.14, 6), MAT.crimson);
    eTas.position.set(lx, 0.98, doorZ + 0.16); g.add(eTas);
  });

  // 4. Carved Bow Tea Table with Sculpted Celadon Teapot, Teacups & Poetry Scroll (船头品茗诗案)
  const tableZ = len * 0.24;
  const teaTable = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.48), MAT.crimson);
  teaTable.position.set(0.28, 0.70, tableZ); g.add(teaTable);
  const tableTrim = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.52), MAT.goldTrim);
  tableTrim.position.set(0.28, 0.84, tableZ); g.add(tableTrim);
  // Sculpted celadon teapot with curved spout, handle & lid knob
  const potBody = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), celadonMat);
  potBody.scale.set(1.0, 0.86, 1.0); potBody.position.set(0.20, 0.92, tableZ); g.add(potBody);
  const potLid = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), MAT.goldTrim);
  potLid.position.set(0.20, 1.00, tableZ); g.add(potLid);
  const potSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.10, 6), celadonMat);
  potSpout.position.set(0.29, 0.94, tableZ); potSpout.rotation.z = -0.85; g.add(potSpout);
  const potHandle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.011, 6, 10, Math.PI), celadonMat);
  potHandle.position.set(0.12, 0.93, tableZ); potHandle.rotation.z = Math.PI / 2; g.add(potHandle);
  // Unrolled poetry scroll with wooden rollers
  const scroll = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.18), MAT.plaster);
  scroll.position.set(0.44, 0.87, tableZ); g.add(scroll);
  [-0.14, 0.14].forEach((sx) => {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.21, 6).rotateX(Math.PI / 2), MAT.goldTrim);
    roller.position.set(0.44 + sx, 0.875, tableZ); g.add(roller);
  });

  // 5. Curved Bamboo Fishing-Fire Davit & Hexagonal Suzhou Oil-Paper Lantern (弯竹挑灯 · 江枫渔火)
  const davitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.82, len * 0.36),
    new THREE.Vector3(0, 1.75, len * 0.42),
    new THREE.Vector3(0, 2.52, len * 0.48),
    new THREE.Vector3(0, 2.68, len * 0.56),
  ]);
  const pole = new THREE.Mesh(new THREE.TubeGeometry(davitCurve, 14, 0.032, 8, false), hullMat);
  pole.castShadow = true; g.add(pole);
  const lanZ = len * 0.56;
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 6), MAT.goldTrim);
  cord.position.set(0, 2.56, lanZ); g.add(cord);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.17, 0.46, 6), MAT.lantern);
  lantern.position.set(0, 2.22, lanZ); g.add(lantern);
  const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.15, 6), MAT.goldTrim);
  lCap.position.set(0, 2.52, lanZ); g.add(lCap);
  const lBotRing = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.024, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
  lBotRing.position.set(0, 1.99, lanZ); g.add(lBotRing);
  const lTassel = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 6), MAT.crimson);
  lTassel.position.set(0, 1.88, lanZ); g.add(lTassel);
  addGlowHalo(ctx, g, 0, 2.22, lanZ, 0xff8b2c, 2.13, 0.35);

  // Gilded prow scroll ornament & coiled hemp mooring rope
  const prowOrn = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.036, 8, 14, Math.PI * 1.4), MAT.goldTrim);
  prowOrn.position.set(0, 1.14, len * 0.49); prowOrn.rotation.y = Math.PI / 2; g.add(prowOrn);
  const bowCoil = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.044, 6, 14).rotateX(Math.PI / 2), MAT.bamboo);
  bowCoil.position.set(-0.34, 0.72, len * 0.34); g.add(bowCoil);

  // 6. Physically Joined Stern Sculling Oar (船尾连体摇橹 — 彻底消除脱离浮桨)
  const oarGrp = new THREE.Group();
  oarGrp.position.set(0.28, 1.02, -len * 0.42);
  oarGrp.rotation.set(-1.18, 0.12, 0.14);
  const oarShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.044, 3.1, 8), hullMat);
  oarShaft.position.y = -0.55;
  oarGrp.add(oarShaft);
  const oarBlade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.05, 0.038), MAT.warmWood);
  oarBlade.position.y = -2.25;
  oarGrp.add(oarBlade);
  const oarCollar = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.016, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
  oarCollar.position.y = -1.72;
  oarGrp.add(oarCollar);
  g.add(oarGrp);

  if (hasScholar) {
    const scholar = createFigure(0x2d4054, true, false);
    scholar.scale.setScalar(0.96);
    scholar.position.set(-0.24, 0.56, len * 0.24);
    scholar.rotation.y = Math.PI;
    g.add(scholar);
  }
  return g;
}

// Sculpted Hanshan Temple Bell Pavilion housing Hanging Bronze Bell (寒山寺钟楼与夜半古钟)
function createHanshanBellPavilion(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // V16.5 Stepped Sumeru stone plinth with marble coping & cheek-walled temple approach steps
  const baseFoot = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.32, 8.6), MAT.stone);
  baseFoot.position.y = 0.16; baseFoot.receiveShadow = true; g.add(baseFoot);
  const base = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.6, 8.2), MAT.stone);
  base.position.y = 0.8; base.castShadow = true; base.receiveShadow = true; g.add(base);
  const baseCoping = new THREE.Mesh(new THREE.BoxGeometry(8.46, 0.18, 8.46), MAT.marble);
  baseCoping.position.y = 1.62; g.add(baseCoping);
  for (let si = 0; si < 4; si++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.38, 2.2), MAT.stone);
    step.position.set(4.25 + si * 0.38, 1.38 - si * 0.36, 0); g.add(step);
  }
  [-1.22, 1.22].forEach((sz) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.15, 0.22), MAT.marble);
    cheek.position.set(4.85, 0.58, sz); g.add(cheek);
  });

  const templeWallMat = new THREE.MeshStandardMaterial({ color: 0xc99c4e, roughness: 0.84 });
  const lower = new THREE.Mesh(new THREE.BoxGeometry(6.6, 3.2, 6.6), templeWallMat);
  lower.position.y = 3.2; lower.castShadow = true; g.add(lower);
  // V18.0 Gilded sanctuary frieze band & 4 crimson corner pilasters on Hanshan Bell Pavilion lower hall
  const lowerFrieze = new THREE.Mesh(new THREE.BoxGeometry(6.74, 0.14, 6.74), MAT.goldTrim);
  lowerFrieze.position.y = 4.62; g.add(lowerFrieze);
  [[-3.30, -3.30], [3.30, -3.30], [-3.30, 3.30], [3.30, 3.30]].forEach(([px, pz]) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.22, 0.24), MAT.crimson);
    pil.position.set(px, 3.2, pz); g.add(pil);
  });

  // V16.5 Carved dark-wood framed Suzhou lattice sanctuary door with gilded transom & mullions
  const archDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.2), MAT.windowGlow);
  archDoor.position.set(3.32, 2.8, 0); archDoor.rotation.y = Math.PI / 2; g.add(archDoor);
  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2.02), MAT.darkWood);
  doorFrameTop.position.set(3.35, 3.94, 0); g.add(doorFrameTop);
  const doorSill = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 2.10), MAT.marble);
  doorSill.position.set(3.36, 1.72, 0); g.add(doorSill);
  [-0.92, 0, 0.92].forEach((dz) => {
    const stile = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.24, dz === 0 ? 0.06 : 0.10), MAT.crimson);
    stile.position.set(3.34, 2.8, dz); g.add(stile);
  });
  [2.25, 2.80, 3.35].forEach((dy) => {
    const hMul = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 1.84), MAT.crimson);
    hMul.position.set(3.34, dy, 0); g.add(hMul);
  });
  [-0.45, 0.45].forEach((dz) => {
    const dia = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.18), MAT.goldTrim);
    dia.rotation.x = Math.PI / 4; dia.position.set(3.35, 3.62, dz); g.add(dia);
  });

  const roof1 = createCurvedChineseRoof(ctx, 9.2, 9.2, 1.5, MAT.greyTile, MAT.goldTrim);
  roof1.position.y = 4.75; g.add(roof1);

  const belfryY = 5.2;
  const belfryH = 3.8;
  const railFloor = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.22, 6.4), MAT.darkWood);
  railFloor.position.y = belfryY; g.add(railFloor);
  // V16.5 Full 4-sided crimson-and-gold belfry balustrade with 24 vertical balusters, lower rails & corner lotus finials
  [-3.0, 3.0].forEach((rx) => {
    const railZ = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.14, 6.14), MAT.crimson);
    railZ.position.set(rx, belfryY + 0.90, 0); g.add(railZ);
    const lowZ = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 6.10), MAT.darkWood);
    lowZ.position.set(rx, belfryY + 0.26, 0); g.add(lowZ);
    const goldZ = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 6.14), MAT.goldTrim);
    goldZ.position.set(rx, belfryY + 0.99, 0); g.add(goldZ);

    const railX = new THREE.Mesh(new THREE.BoxGeometry(6.14, 0.14, 0.13), MAT.crimson);
    railX.position.set(0, belfryY + 0.90, rx); g.add(railX);
    const lowX = new THREE.Mesh(new THREE.BoxGeometry(6.10, 0.10, 0.10), MAT.darkWood);
    lowX.position.set(0, belfryY + 0.26, rx); g.add(lowX);
    const goldX = new THREE.Mesh(new THREE.BoxGeometry(6.14, 0.04, 0.14), MAT.goldTrim);
    goldX.position.set(0, belfryY + 0.99, rx); g.add(goldX);

    for (let bi = -2; bi <= 2; bi++) {
      const bo = bi * 1.12;
      const balZ = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), MAT.crimson);
      balZ.position.set(rx, belfryY + 0.56, bo); g.add(balZ);
      const balX = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), MAT.crimson);
      balX.position.set(bo, belfryY + 0.56, rx); g.add(balX);
    }
  });
  [[-3.0, -3.0], [-3.0, 3.0], [3.0, -3.0], [3.0, 3.0]].forEach(([cx, cz]) => {
    const cPost = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.06, 0.18), MAT.crimson);
    cPost.position.set(cx, belfryY + 0.56, cz); g.add(cPost);
    const cFin = new THREE.Mesh(new THREE.SphereGeometry(0.10, 6, 6), MAT.goldTrim);
    cFin.position.set(cx, belfryY + 1.16, cz); g.add(cFin);
  });
  [[-2.4, -2.4], [-2.4, 2.4], [2.4, -2.4], [2.4, 2.4]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, belfryH, 10), MAT.crimson);
    col.position.set(px, belfryY + belfryH * 0.5, pz); col.castShadow = true; g.add(col);
    const colBase = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.042, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    colBase.position.set(px, belfryY + 0.14, pz); g.add(colBase);
    // Carved dougong eave bracket atop each belfry column
    const dg1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.56), MAT.dougong);
    dg1.position.set(px, belfryY + belfryH - 0.22, pz); g.add(dg1);
    const dg2 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.16, 0.82), MAT.goldTrim);
    dg2.position.set(px, belfryY + belfryH - 0.04, pz); g.add(dg2);
    // Gilded-cap hanging palace corner lanterns with crimson tassels
    const lx = px * 1.24, ly = belfryY + belfryH - 0.65, lz = pz * 1.24;
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.34, 8), MAT.lantern);
    lan.position.set(lx, ly, lz); g.add(lan);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.12, 8), MAT.goldTrim);
    lCap.position.set(lx, ly + 0.22, lz); g.add(lCap);
    const lTassel = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 6), MAT.crimson);
    lTassel.position.set(lx, ly - 0.26, lz); g.add(lTassel);
  });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.26, 0.28), MAT.crimson);
  beam.position.set(0, belfryY + belfryH - 0.35, 0); g.add(beam);
  // Suspended horizontal bell-striking timber log with gilded bronze end-caps (寒山寺撞钟悬木)
  const striker = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.4, 8).rotateZ(Math.PI / 2), MAT.warmWood);
  striker.position.set(1.65, belfryY + 1.55, 0); g.add(striker);
  [0.45, 2.85].forEach((sx) => {
    const sCap = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.12, 8).rotateZ(Math.PI / 2), MAT.goldTrim);
    sCap.position.set(sx, belfryY + 1.55, 0); g.add(sCap);
  });
  [1.05, 2.25].forEach((cx) => {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.9, 6), MAT.goldTrim);
    chain.position.set(cx, belfryY + 2.50, 0); g.add(chain);
  });

  const bellPts = [
    new THREE.Vector2(0.01, 1.85),
    new THREE.Vector2(0.28, 1.8),
    new THREE.Vector2(0.45, 1.45),
    new THREE.Vector2(0.56, 0.85),
    new THREE.Vector2(0.72, 0.2),
    new THREE.Vector2(0.84, 0.0)
  ];
  const bell = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 18), MAT.bronze);
  bell.position.set(0, belfryY + 1.05, 0);
  bell.castShadow = true;
  g.add(bell);
  const bellRim = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.055, 8, 20).rotateX(Math.PI / 2), MAT.goldTrim);
  bellRim.position.set(0, belfryY + 1.08, 0);
  g.add(bellRim);
  // V16.5 Sculpted Pulao dragon-loop crown (蒲牢钟钮), gilded waist bands & bronze acoustic bosses (钟带乳钉)
  const bellCrown = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 8, 14, Math.PI), MAT.goldTrim);
  bellCrown.position.set(0, belfryY + 2.88, 0); g.add(bellCrown);
  const bellWaist = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.036, 6, 18).rotateX(Math.PI / 2), MAT.goldTrim);
  bellWaist.position.set(0, belfryY + 1.92, 0); g.add(bellWaist);
  for (let nb = 0; nb < 12; nb++) {
    const ba = (nb / 12) * Math.PI * 2;
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), MAT.goldTrim);
    boss.position.set(Math.cos(ba) * 0.52, belfryY + 2.28, Math.sin(ba) * 0.52); g.add(boss);
  }
  addGlowHalo(ctx, g, 0, belfryY + 1.85, 0, 0xffa63e, 2.91, 0.27);

  const roof2 = createCurvedChineseRoof(ctx, 8.6, 8.6, 2.35, MAT.greyTile, MAT.goldTrim);
  roof2.position.y = belfryY + belfryH - 0.1; g.add(roof2);
  return { group: g, bell };
}

// V12.0 High-Poly Jiangnan Double-Eave Concave Hexagonal Riverside Pavilion (枫桥重檐飞角江枫亭高模)
function createJiangfengPavilion(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.55, 0.68, 6), MAT.stone);
  base.position.y = 0.34; base.castShadow = true; base.receiveShadow = true; g.add(base);
  // V18.5 Gilded hexagonal coping ring on Jiangfeng Pavilion stone plinth (江枫亭六角台基鎏金压边)
  const baseGold = new THREE.Mesh(new THREE.TorusGeometry(3.26, 0.045, 6, 6).rotateX(Math.PI / 2), MAT.goldTrim);
  baseGold.position.y = 0.69; g.add(baseGold);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const cx = Math.cos(a) * 2.55, cz = Math.sin(a) * 2.55;
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.18, 8), MAT.marble);
    plinth.position.set(cx, 0.74, cz); g.add(plinth);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.2, 8), MAT.crimson);
    col.position.set(cx, 2.34, cz); col.castShadow = true; g.add(col);
    // V18.5 Gilded bronze base & capital collar rings on Jiangfeng Pavilion columns (江枫亭朱柱上下鎏金铜箍)
    [0.92, 3.62].forEach((cy) => {
      const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.024, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
      cRing.position.set(cx, cy, cz); g.add(cRing);
    });
    const na = ((i + 1) / 6) * Math.PI * 2;
    const mx = (cx + Math.cos(na) * 2.55) * 0.5, mz = (cz + Math.sin(na) * 2.55) * 0.5;
    const rotY = -Math.atan2(Math.sin(na) - Math.sin(a), Math.cos(na) - Math.cos(a));
    // Upper carved architrave lintel & gilded-crimson Guoluo eave fretwork frieze (额枋与鎏金雀替挂落)
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.22, 0.16), MAT.darkWood);
    lintel.position.set(mx, 3.74, mz); lintel.rotation.y = rotY; g.add(lintel);
    const guoluo = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.20, 0.08), MAT.crimson);
    guoluo.position.set(mx, 3.52, mz); guoluo.rotation.y = rotY; g.add(guoluo);
    const guoluoTrim = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.05, 0.10), MAT.goldTrim);
    guoluoTrim.position.set(mx, 3.41, mz); guoluoTrim.rotation.y = rotY; g.add(guoluoTrim);
    // Meirenkao bench between outer columns
    if (i !== 0) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.12, 0.42), MAT.warmWood);
      bench.position.set(mx, 0.96, mz); bench.rotation.y = rotY; g.add(bench);
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.48, 0.08), MAT.darkWood);
      back.position.set(mx * 1.06, 1.24, mz * 1.06); back.rotation.y = rotY; g.add(back);
      // V18.5 Gilded top handrail cap along Meirenkao backrest (美人靠靠背鎏金扶手压条)
      const backGold = new THREE.Mesh(new THREE.BoxGeometry(2.40, 0.045, 0.11), MAT.goldTrim);
      backGold.position.set(mx * 1.06, 1.50, mz * 1.06); backGold.rotation.y = rotY; g.add(backGold);
    }
  }
  // V16.5 Concave swept Jiangnan double-eave hexagonal roof + 6 gilded hip ridges, corner finials & hanging wind-bells
  const lowPts = [
    new THREE.Vector2(4.25, 0.0), new THREE.Vector2(3.35, 0.24),
    new THREE.Vector2(2.45, 0.68), new THREE.Vector2(1.85, 1.28)
  ];
  const roofLower = new THREE.Mesh(new THREE.LatheGeometry(lowPts, 6), MAT.greyTile);
  roofLower.position.y = 3.82; roofLower.castShadow = true; g.add(roofLower);
  const upPts = [
    new THREE.Vector2(2.75, 0.0), new THREE.Vector2(1.92, 0.26),
    new THREE.Vector2(0.96, 0.72), new THREE.Vector2(0.04, 1.48)
  ];
  const roofUpper = new THREE.Mesh(new THREE.LatheGeometry(upPts, 6), MAT.greyTile);
  roofUpper.position.y = 5.02; roofUpper.castShadow = true; g.add(roofUpper);
  for (let ri = 0; ri < 6; ri++) {
    // LatheGeometry vertices for 6 segments lie at angles (ri/6)*2PI in (sin, cos)
    const ra = (ri / 6) * Math.PI * 2;
    const sx = Math.sin(ra), cz = Math.cos(ra);
    const lowRidge = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 1.85, 5.10, cz * 1.85),
      new THREE.Vector3(sx * 3.15, 4.18, cz * 3.15),
      new THREE.Vector3(sx * 4.28, 3.88, cz * 4.28)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lowRidge, 6, 0.055, 5, false), MAT.goldTrim));
    const lowBell = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 6), MAT.goldTrim);
    lowBell.position.set(sx * 4.20, 3.68, cz * 4.20); g.add(lowBell);

    const upRidge = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.08, 6.50, cz * 0.08),
      new THREE.Vector3(sx * 1.45, 5.52, cz * 1.45),
      new THREE.Vector3(sx * 2.78, 5.08, cz * 2.78)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(upRidge, 6, 0.05, 5, false), MAT.goldTrim));
    const upTip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), MAT.goldTrim);
    upTip.position.set(sx * 2.78, 5.14, cz * 2.78); g.add(upTip);
  }
  // Multi-tier gilded lotus-gourd pagoda finial (鎏金莲座葫芦宝顶)
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.16, 8), MAT.goldTrim);
  fBase.position.y = 6.54; g.add(fBase);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), MAT.goldTrim);
  finial.position.y = 6.76; g.add(finial);
  const fTop = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8), MAT.goldTrim);
  fTop.position.y = 7.10; g.add(fTop);

  // Gilded-cap octagonal palace lantern with crimson tassel
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.56, 6), MAT.lantern);
  lantern.position.y = 3.25; g.add(lantern);
  const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.16, 6), MAT.goldTrim);
  lCap.position.y = 3.60; g.add(lCap);
  const lTassel = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), MAT.crimson);
  lTassel.position.y = 2.84; g.add(lTassel);
  addGlowHalo(ctx, g, 0, 3.25, 0, 0xff9a38, 2.46, 0.33);
  return g;
}

// V12.0 High-Poly Hanshan Temple Carved Stone Archway Gate with Drum Plinths & Brackets (寒山古刹抱鼓石牌坊高模)
function createHanshanGateArchway(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  [-2.6, 2.6].forEach((px) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.68, 1.18), MAT.stone);
    base.position.set(px, 0.34, 0); g.add(base);
    [-0.58, 0.58].forEach((dz) => {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.26, 12).rotateZ(Math.PI / 2), MAT.marble);
      drum.position.set(px, 0.56, dz); g.add(drum);
    });
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.23, 4.65, 10), MAT.stone);
    col.position.set(px, 2.68, 0); col.castShadow = true; g.add(col);
  });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.48, 0.56), MAT.stone);
  beam.position.set(0, 4.48, 0); g.add(beam);
  const subBeam = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.22, 0.36), MAT.marble);
  subBeam.position.set(0, 3.88, 0); g.add(subBeam);
  const roof = createCurvedChineseRoof(ctx, 7.4, 2.35, 1.22, MAT.greyTile, MAT.goldTrim);
  roof.position.set(0, 4.94, 0); g.add(roof);
  const pqTex = makePlaqueTex('寒山古刹', '#1d140e', '#ffe496');
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.78, 0.14), new THREE.MeshStandardMaterial({ map: pqTex, roughness: 0.45 }));
  plaque.position.set(0, 4.48, 0.32); g.add(plaque);
  [-1.95, 1.95].forEach((lx) => {
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.44, 6), MAT.lantern);
    lan.position.set(lx, 3.56, 0.22); g.add(lan);
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 0.26, 6), MAT.crimson);
    tassel.position.set(lx, 3.22, 0.22); g.add(tassel);
    addGlowHalo(ctx, g, lx, 3.56, 0.22, 0xff8e2c, 1.62, 0.3);
  });
  return g;
}

// V11.5 High-Poly Suzhou Hexagonal Carved Stone Bridge-Head Lantern Pillar (姑苏六角宝盖青石灯幢高模)
function createBridgeStoneLantern(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 0.42, 6), MAT.stone);
  base.position.y = 0.21; base.castShadow = true; g.add(base);
  const baseGold = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.024, 6, 6).rotateX(Math.PI / 2), MAT.goldTrim);
  baseGold.position.y = 0.42; g.add(baseGold);
  const lotus = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.18, 6), MAT.marble);
  lotus.position.y = 0.50; g.add(lotus);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.25, 6), MAT.stone);
  shaft.position.y = 1.16; shaft.castShadow = true; g.add(shaft);
  // V14.2 Gilded middle shaft collar & tray rim trim
  const sRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
  sRing.position.y = 1.16; g.add(sRing);
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.22, 0.16, 6), MAT.stone);
  tray.position.y = 1.82; g.add(tray);
  const chamber = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.46, 6), MAT.lantern);
  chamber.position.y = 2.12; g.add(chamber);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 5), MAT.stone);
    rib.position.set(Math.cos(a) * 0.26, 2.12, Math.sin(a) * 0.26); g.add(rib);
  }
  const capPts = [
    new THREE.Vector2(0.54, 0.0), new THREE.Vector2(0.38, 0.16),
    new THREE.Vector2(0.18, 0.34), new THREE.Vector2(0.02, 0.48)
  ];
  const cap = new THREE.Mesh(new THREE.LatheGeometry(capPts, 6), MAT.stone);
  cap.position.y = 2.34; g.add(cap);
  // V17.9 6 curved gilded hip-ridge ribs & bronze eave wind-bells on stone bridge lantern
  for (let c = 0; c < 6; c++) {
    const ca = (c / 6) * Math.PI * 2;
    const cx = Math.cos(ca), sz = Math.sin(ca);
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx * 0.08, 2.78, sz * 0.08),
      new THREE.Vector3(cx * 0.34, 2.52, sz * 0.34),
      new THREE.Vector3(cx * 0.52, 2.36, sz * 0.52)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 5, 0.018, 5, false), MAT.goldTrim));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.038, 5, 5), MAT.goldTrim);
    tip.position.set(cx * 0.52, 2.36, sz * 0.52); g.add(tip);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 5), MAT.goldTrim);
    bell.position.set(cx * 0.50, 2.25, sz * 0.50); g.add(bell);
  }
  const tRim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.022, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
  tRim.position.y = 1.90; g.add(tRim);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), MAT.goldTrim);
  finial.position.y = 2.86; g.add(finial);
  addGlowHalo(ctx, g, 0, 2.12, 0, 0xff9a38, 1.68, 0.3);
  return g;
}

// Authentic Suzhou Stepped Horse-Head Firewall (苏式粉墙黛瓦马头墙民居)
function createSuzhouCanalHouse(ctx, w, d, floors, plaqueText = '') {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const hall = createChineseHall(ctx, {
    w, d, floors, floorH: 3.0,
    wallMat: MAT.whiteWall, colMat: MAT.darkWood, roofMat: MAT.greyTile, ridgeMat: MAT.stone,
    plinthH: 0.45, plinthMat: MAT.stone, eaveLanterns: true,
    plaque: plaqueText, plaqueBg: '#1c120d', plaqueFg: '#ffe496'
  });
  g.add(hall);

  const totalH = 0.45 + floors * 3.0;
  [-1, 1].forEach((sx) => {
    const gx = sx * (w * 0.5 + 0.12);
    const gable = new THREE.Mesh(new THREE.BoxGeometry(0.32, totalH + 1.4, d + 0.3), MAT.whiteWall);
    gable.position.set(gx, (totalH + 1.4) * 0.5, 0); g.add(gable);
    [
      { dz: d * 0.42, y: totalH + 0.55, len: d * 0.32 },
      { dz: 0, y: totalH + 1.45, len: d * 0.52 },
      { dz: -d * 0.42, y: totalH + 0.55, len: d * 0.32 }
    ].forEach((step) => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, step.len), MAT.greyTile);
      cap.position.set(gx, step.y, step.dz); g.add(cap);
    });
  });
  return g;
}


// V12.6 High-Poly Jiangnan Rain-Night Lakeside Tea Shelter with Meirenkao Railings, Tea Pennant & Hexagonal Lanterns (姑苏水埠雨夜飞檐茶棚高模)
function createSuzhouTeaShelter(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.16, 2.15), MAT.stone);
  deck.position.y = 0.08; deck.receiveShadow = true; g.add(deck);
  [[-1.4, -0.9], [1.4, -0.9], [-1.4, 0.9], [1.4, 0.9]].forEach(([px, pz]) => {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.20, 8), MAT.stone);
    plinth.position.set(px, 0.24, pz); g.add(plinth);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.68, 8), MAT.darkWood);
    post.position.set(px, 1.54, pz); post.castShadow = true; g.add(post);
  });
  // Back & side wooden Suzhou bench railings
  const backRail = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.10, 0.10), MAT.crimson);
  backRail.position.set(0, 0.95, -0.9); g.add(backRail);
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.12, 0.38), MAT.warmWood);
  bench.position.set(0, 0.54, -0.74); g.add(bench);

  const roof = createCurvedChineseRoof(ctx, 3.85, 2.75, 0.92, MAT.greyTile, MAT.stone);
  roof.position.y = 2.84; g.add(roof);

  // Tea table with LatheGeometry clay teapot & twin celadon teacups
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.72, 0.86), MAT.warmWood);
  table.position.set(0, 0.52, 0.08); g.add(table);
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), MAT.bronze);
  teapot.position.set(0.15, 0.98, 0.08); g.add(teapot);
  [-0.28, 0.42].forEach((cx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.08, 8), MAT.jade);
    cup.position.set(cx, 0.92, 0.14); g.add(cup);
  });
  // Hanging Suzhou indigo tea pennant
  const banner = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.78, 0.03), new THREE.MeshStandardMaterial({ color: 0x26486b, roughness: 0.78 }));
  banner.position.set(-1.56, 2.15, 0.92); g.add(banner);

  [-1.08, 1.08].forEach((lx) => {
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.40, 6), MAT.lantern);
    lan.position.set(lx, 2.38, 0.92); g.add(lan);
    addGlowHalo(ctx, g, lx, 2.38, 0.92, 0xff9230, 1.46, 0.31);
  });
  return g;
}


// V10.1 High-Poly Night-Fishing Skiff, Layered Straw-Cloak Angler & Perched Cormorant (江枫渔火蓑衣渔翁与鸬鹚扁舟)
function createFishingFireSkiff(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.86, metalness: 0.05 });
  const plankMat = new THREE.MeshStandardMaterial({ color: 0x543822, roughness: 0.82 });
  const cloakMat = new THREE.MeshStandardMaterial({ color: 0x765e3c, roughness: 0.94 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdca880, roughness: 0.76 });
  const beardMat = new THREE.MeshStandardMaterial({ color: 0xe6e2dc, roughness: 0.90 });
  const birdMat = new THREE.MeshStandardMaterial({ color: 0x181c20, roughness: 0.52 });

  // Sculpted Jiangnan wooden skiff with tapered bow & stern, raised gunwales & deck slats
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.52, 5.8), hullMat);
  hull.position.y = 0.22; hull.castShadow = true; g.add(hull);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 5.5), plankMat);
  deck.position.y = 0.49; g.add(deck);
  [-0.84, 0.84].forEach((gx) => {
    const gunwale = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.22, 5.9), hullMat);
    gunwale.position.set(gx, 0.54, 0); g.add(gunwale);
  });
  // Tapered upturned prow & stern
  const prow = new THREE.Mesh(new THREE.ConeGeometry(1.06, 1.8, 4).rotateY(Math.PI / 4).rotateX(-Math.PI / 2), hullMat);
  prow.scale.set(0.86, 0.46, 1); prow.position.set(0, 0.42, -3.72); prow.rotation.x = 0.12; g.add(prow);
  const stern = new THREE.Mesh(new THREE.ConeGeometry(1.02, 1.4, 4).rotateY(Math.PI / 4).rotateX(Math.PI / 2), hullMat);
  stern.scale.set(0.86, 0.44, 1); stern.position.set(0, 0.38, 3.55); stern.rotation.x = -0.1; g.add(stern);

  // Curved bamboo fishing lantern pole & hexagonal iron-framed fishing fire ("江枫渔火")
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.044, 3.0, 8), MAT.darkWood);
  rod.position.set(0.20, 1.56, -2.52); rod.rotation.x = -0.34; g.add(rod);
  const lanRoof = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.14, 6), MAT.qinBlack);
  lanRoof.position.set(0.20, 2.74, -3.04); g.add(lanRoof);
  const fLan = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.18, 0.44, 6), MAT.lantern);
  fLan.position.set(0.20, 2.46, -3.04); g.add(fLan);
  const lanFinial = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), MAT.goldTrim);
  lanFinial.position.set(0.20, 2.84, -3.04); g.add(lanFinial);
  const lanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.08, 6), MAT.qinBlack);
  lanBase.position.set(0.20, 2.20, -3.04); g.add(lanBase);
  const lanTassel = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 6), MAT.crimson);
  lanTassel.position.set(0.20, 2.05, -3.04); g.add(lanTassel);
  addGlowHalo(ctx, g, 0.20, 2.46, -3.04, 0xff8d2e, 2.13, 0.35);
  registerLantern(g, 0.20, 2.5, -3.04, 1.8, 22, 0xff9230);

  // Perched black fishing cormorant on port bow gunwale (捕鱼鸬鹚)
  const corm = new THREE.Group();
  corm.position.set(-0.74, 0.72, -2.25); corm.rotation.y = 0.38;
  const cBody = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), birdMat);
  cBody.scale.set(0.82, 1.35, 0.95); cBody.position.y = 0.18; corm.add(cBody);
  const cNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.26, 6), birdMat);
  cNeck.position.set(0, 0.42, 0.05); cNeck.rotation.x = 0.18; corm.add(cNeck);
  const cHead = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), birdMat);
  cHead.position.set(0, 0.56, 0.08); corm.add(cHead);
  const cBeak = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.14, 5).rotateX(Math.PI / 2), MAT.goldTrim);
  cBeak.position.set(0, 0.55, 0.18); corm.add(cBeak);
  g.add(corm);

  // High-Poly Jiangnan Fisherman in 3-tier layered woven straw rain-cloak & bamboo Douli hat (多层蓑衣斗笠渔翁)
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 0.44), plankMat);
  seat.position.set(0, 0.56, 0.68); g.add(seat);
  const angler = new THREE.Group();
  angler.position.set(0, 0.62, 0.68);
  // 3-tier layered straw cloak (三层蓑衣)
  const cloak1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 0.36, 12), cloakMat);
  cloak1.position.y = 0.18; cloak1.castShadow = true; angler.add(cloak1);
  const cloak2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 0.34, 12), cloakMat);
  cloak2.position.y = 0.44; cloak2.castShadow = true; angler.add(cloak2);
  const cloak3 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 0.28, 12), cloakMat);
  cloak3.position.y = 0.68; angler.add(cloak3);

  // V15.4 Continuous curved straw-cloak sleeves & sculpted hands gripping the bamboo fishing rod
  [-1, 1].forEach((s) => {
    const pts = [
      new THREE.Vector3(s * 0.20, 0.72, -0.02),
      new THREE.Vector3(s * 0.25, 0.58, -0.12),
      new THREE.Vector3(s * 0.18 + 0.12, 0.54, -0.25),
      new THREE.Vector3(s * 0.12 + 0.16, 0.54, -0.33)
    ];
    const armCurve = new THREE.CatmullRomCurve3(pts);
    angler.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.064, 8, false), cloakMat));
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.040, 8, 8), skinMat);
    hand.scale.set(0.92, 0.88, 1.12); hand.position.copy(pts[3]).add(new THREE.Vector3(0, 0, -0.02)); angler.add(hand);
  });

  // V15.4 Anatomical weathered fisherman head with silver-white scholar beard (facing -Z) under bamboo Douli hat
  const head = createRealisticHead({
    skinHex: '#dca880',
    hairHex: '#e6e2dc',
    hasBeard: true,
    beardStyle: 'scholar',
    hairStyle: 'none'
  });
  head.scale.setScalar(1.06);
  head.rotation.y = Math.PI;
  head.position.set(0, 0.89, 0);
  angler.add(head);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.24, 16), MAT.goldTile);
  hat.position.y = 1.05; hat.castShadow = true; angler.add(hat);
  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.08, 10), cloakMat);
  hatCrown.position.y = 1.15; angler.add(hatCrown);
  g.add(angler);

  // Bamboo fishing rod & slender dangling fishing line with crimson water bobber (竹钓竿、垂纶钓丝与朱漆浮漂)
  const fishRod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.032, 4.0, 8), MAT.warmWood);
  fishRod.position.set(0.56, 1.62, -0.82); fishRod.rotation.x = -0.80; fishRod.rotation.z = -0.24; g.add(fishRod);
  const lineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.02, 2.98, -2.22),
    new THREE.Vector3(1.10, 1.55, -2.38),
    new THREE.Vector3(1.16, 0.14, -2.48)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(lineCurve, 8, 0.008, 4, false), MAT.plaster));
  const bobber = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), MAT.crimson);
  bobber.scale.set(0.85, 1.45, 0.85); bobber.position.set(1.16, 0.14, -2.48); g.add(bobber);

  // V11.5 Half-Stern Woven Bamboo Rain Canopy, Sweeping Wooden Scull Oar & Iron Fire-Cage Ribs (半舱竹篷、江南木橹与铁笼渔火)
  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 1.65, 12, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2),
    cloakMat
  );
  canopy.position.set(0, 0.56, 1.75); canopy.castShadow = true; g.add(canopy);
  // V17.4 Crimson-lacquered bamboo canopy ridgepole & gilded central arch rib trim (篷顶朱漆脊梁与鎏金中肋)
  const canopyRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.78, 8).rotateX(Math.PI / 2), MAT.crimson);
  canopyRidge.position.set(0, 1.43, 1.75); g.add(canopyRidge);
  for (let r = 0; r < 3; r++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.036, 6, 14, Math.PI), r === 1 ? MAT.goldTrim : hullMat);
    rib.position.set(0, 0.56, 1.05 + r * 0.70); g.add(rib);
  }
  // Sweeping Jiangnan stern scull oar (船尾摇橹)
  const oarShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 3.2, 6), plankMat);
  oarShaft.position.set(0.45, 0.65, 3.65); oarShaft.rotation.x = 1.25; oarShaft.rotation.z = -0.22; g.add(oarShaft);
  const oarBlade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.85), plankMat);
  oarBlade.position.set(0.66, 0.18, 4.95); oarBlade.rotation.x = 0.25; g.add(oarBlade);
  // Second perched cormorant on starboard bow
  const corm2 = corm.clone();
  corm2.position.set(0.72, 0.72, -1.75); corm2.rotation.y = -0.52; g.add(corm2);

  // Woven fish creel basket & glowing charcoal iron brazier cage at prow (竹编鱼篓与船头铁丝渔火笼)
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.36, 0.56, 10), cloakMat);
  basket.position.set(-0.24, 0.78, 2.08); g.add(basket);
  const basketRim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 6, 12), hullMat);
  basketRim.rotation.x = Math.PI / 2; basketRim.position.set(-0.24, 1.06, 2.08); g.add(basketRim);
  // V13.7 Crimson lacquer gunwale trim, warm cabin glow under bamboo canopy, 4 iron fire-cage ribs & prow mooring rope
  [-0.86, 0.86].forEach((gx) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 5.8), MAT.crimson);
    trim.position.set(gx, 0.66, 0); g.add(trim);
    const gLine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 5.84), MAT.goldTrim);
    gLine.position.set(gx, 0.70, 0); g.add(gLine);
  });
  // V19.0 Gilded canopy ridgepole end-caps, creel basket gold rim & iron fire-cage suspension ring
  [-0.90, 0.90].forEach((rz) => {
    const cEnd = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), MAT.goldTrim);
    cEnd.position.set(0, 1.43, 1.75 + rz); g.add(cEnd);
  });
  const creelGold = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.022, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
  creelGold.position.set(-0.24, 1.07, 2.08); g.add(creelGold);
  const cageHook = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 6, 10), MAT.goldTrim);
  cageHook.position.set(0.20, 2.74, -3.04); g.add(cageHook);
  const cabinLamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), MAT.lantern);
  cabinLamp.position.set(0, 0.92, 1.55); g.add(cabinLamp);
  addGlowHalo(ctx, g, 0, 0.92, 1.45, 0xff9a3c, 1.34, 0.24);
  const fireBasket = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 6, 10), MAT.qinBlack);
  fireBasket.rotation.x = Math.PI / 2; fireBasket.position.set(0.20, 2.46, -3.04); g.add(fireBasket);
  for (let fb = 0; fb < 4; fb++) {
    const fa = (fb / 4) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.46, 5), MAT.qinBlack);
    bar.position.set(0.20 + Math.cos(fa) * 0.22, 2.46, -3.04 + Math.sin(fa) * 0.22); g.add(bar);
  }
  const prowRope = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.052, 6, 12).rotateX(Math.PI / 2), MAT.bamboo);
  prowRope.position.set(0.32, 0.58, -2.15); g.add(prowRope);
  return g;
}

// V25.4 Museum-Grade Hanshan Temple Zhang Ji & Yu Yue "Maple Bridge Night Mooring" Poem Stele Pavilion (寒山寺《枫桥夜泊》俞樾手书诗碑亭高模精雕)
function createPoemStelePavilion(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b94c, roughness: 0.24, metalness: 0.88 });
  const slateMat = new THREE.MeshStandardMaterial({ color: 0x353b40, roughness: 0.62, metalness: 0.16 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x4b3822, roughness: 0.36, metalness: 0.78 });
  const crimsonLacquer = new THREE.MeshStandardMaterial({ color: 0x8c1c16, roughness: 0.42, metalness: 0.14 });
  const emberMat = new THREE.MeshStandardMaterial({ color: 0xff5a18, emissive: 0xff4a10, emissiveIntensity: 1.6, roughness: 0.4 });
  const smokeMat = new THREE.MeshStandardMaterial({ color: 0xe8e4dc, transparent: true, opacity: 0.26, roughness: 0.9, depthWrite: false });

  // 1. Two-Tier Jinshan Granite Terrace & Front 2-Step Approach Stairway
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.42, 4.2), MAT.stone);
  base.position.y = 0.21; base.castShadow = true; base.receiveShadow = true; g.add(base);
  const baseRim = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.16, 3.75), MAT.marble);
  baseRim.position.y = 0.50; baseRim.receiveShadow = true; g.add(baseRim);
  for (let si = 0; si < 2; si++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.21, 0.38), MAT.marble);
    step.position.set(0, 0.105 + si * 0.21, 2.48 - si * 0.34);
    step.receiveShadow = true; g.add(step);
  }

  // 2. Four Crimson Columns with Stone Drum Plinths, Gilded Collars, Suzhou Meirenkao Benches & Queti Brackets
  [[-1.52, -1.52], [1.52, -1.52], [-1.52, 1.52], [1.52, 1.52]].forEach(([px, pz]) => {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.24, 12), MAT.marble);
    plinth.position.set(px, 0.68, pz); g.add(plinth);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.115, 3.22, 12), MAT.crimson);
    col.position.set(px, 2.28, pz); col.castShadow = true; g.add(col);
    [0.86, 3.56].forEach((cy) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 6, 12).rotateX(Math.PI / 2), goldMat);
      ring.position.set(px, cy, pz); g.add(ring);
    });
    const dg = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.38), MAT.dougong);
    dg.position.set(px, 3.82, pz); g.add(dg);
    // Suzhou upturned-scroll Queti brackets under eave lintels
    const q1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.10), goldMat);
    q1.position.set(px * 0.80, 3.52, pz); g.add(q1);
    const q2 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.56), goldMat);
    q2.position.set(px, 3.52, pz * 0.80); g.add(q2);
  });

  // Perimeter crimson-gold eave lintels & front hanging calligraphy plaque (枫桥诗碑)
  [-1.52, 1.52].forEach((s) => {
    const bX = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.20, 0.16), MAT.crimson);
    bX.position.set(0, 3.68, s); g.add(bX);
    const bZ = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.20, 3.24), MAT.crimson);
    bZ.position.set(s, 3.68, 0); g.add(bZ);
    const bXg = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.045, 0.18), goldMat);
    bXg.position.set(0, 3.79, s); g.add(bXg);
  });
  const pqTex = makePlaqueTex('枫桥诗碑', '#1b110a', '#ffd984');
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.44, 0.08), new THREE.MeshStandardMaterial({ map: pqTex, roughness: 0.42 }));
  plaque.position.set(0, 3.66, 1.62); g.add(plaque);
  const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.50, 0.06), goldMat);
  plaqueFrame.position.set(0, 3.66, 1.60); g.add(plaqueFrame);

  // Suzhou Meirenkao (美人靠) timber bench-railings on left, right, and back sides
  [
    [0, 1.02, -1.52, 0, 2.76],
    [-1.52, 1.02, 0, Math.PI / 2, 2.76],
    [1.52, 1.02, 0, Math.PI / 2, 2.76]
  ].forEach(([rx, ry, rz, rotY, len]) => {
    const railGrp = new THREE.Group();
    railGrp.position.set(rx, ry, rz);
    railGrp.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.38), MAT.darkWood);
    railGrp.add(seat);
    const backBar = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.08), MAT.crimson);
    backBar.position.set(0, 0.44, -0.18); railGrp.add(backBar);
    for (let bi = -3; bi <= 3; bi++) {
      const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.44, 6), MAT.darkWood);
      bal.position.set(bi * 0.38, 0.22, -0.16); railGrp.add(bal);
    }
    g.add(railGrp);
  });

  // Curved Jiangnan grey-tile hip roof + LatheGeometry bronze-gold lotus gourd spire
  const roof = createCurvedChineseRoof(ctx, 5.15, 5.15, 1.62, MAT.greyTile, goldMat);
  roof.position.y = 3.88; g.add(roof);
  const spirePts = [
    new THREE.Vector2(0.01, 0.00), new THREE.Vector2(0.24, 0.06),
    new THREE.Vector2(0.14, 0.16), new THREE.Vector2(0.20, 0.30),
    new THREE.Vector2(0.10, 0.44), new THREE.Vector2(0.14, 0.56),
    new THREE.Vector2(0.02, 0.84)
  ];
  const spire = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 14), goldMat);
  spire.position.y = 5.48; g.add(spire);

  // 3. Procedural 1024x1600 Authentic Zhang Ji & Yu Yue "Maple Bridge Night Mooring" Calligraphy Stele Texture (寒山寺《枫桥夜泊》俞樾手书诗碑)
  const stCanvas = document.createElement('canvas');
  stCanvas.width = 1024; stCanvas.height = 1600;
  const sc = stCanvas.getContext('2d');
  const sGrad = sc.createLinearGradient(0, 0, 0, 1600);
  sGrad.addColorStop(0, '#2a3036');
  sGrad.addColorStop(0.5, '#1e2328');
  sGrad.addColorStop(1, '#181c20');
  sc.fillStyle = sGrad;
  sc.fillRect(0, 0, 1024, 1600);
  // Subtle Taihu bluestone mineral grain
  for (let i = 0; i < 2200; i++) {
    const gx = (i * 199) % 1024, gy = (i * 349) % 1600;
    sc.fillStyle = i % 2 === 0 ? 'rgba(220,232,240,0.032)' : 'rgba(6,8,10,0.09)';
    sc.fillRect(gx, gy, 3 + (i % 5), 2 + (i % 4));
  }
  // Carved double gilded frame with Suzhou corner fretwork
  sc.strokeStyle = '#d8aa4a';
  sc.lineWidth = 14;
  sc.strokeRect(38, 38, 948, 1524);
  sc.strokeStyle = '#9c742c';
  sc.lineWidth = 5;
  sc.strokeRect(62, 62, 900, 1476);

  // Top crimson-gold seal-script title cartouche (枫桥夜泊)
  sc.fillStyle = '#621814';
  sc.fillRect(190, 96, 644, 160);
  sc.strokeStyle = '#ecc568';
  sc.lineWidth = 7;
  sc.strokeRect(190, 96, 644, 160);
  sc.font = 'bold 96px "Noto Serif CJK SC", "Songti SC", "STSong", serif';
  sc.fillStyle = '#fae08c';
  sc.textAlign = 'center'; sc.textBaseline = 'middle';
  sc.fillText('枫桥夜泊', 512, 178);

  // Horizontal gilded rule
  sc.strokeStyle = '#d8aa4a';
  sc.lineWidth = 4;
  sc.beginPath(); sc.moveTo(104, 294); sc.lineTo(920, 294); sc.stroke();

  // Four main poem columns (right-to-left) + Yu Yue colophon column
  const poemCols = [
    { text: '月落乌啼霜满天', x: 830, size: 96, y0: 392, dy: 156, color: '#fae08e' },
    { text: '江枫渔火对愁眠', x: 672, size: 96, y0: 392, dy: 156, color: '#fae08e' },
    { text: '姑苏城外寒山寺', x: 514, size: 96, y0: 392, dy: 156, color: '#fae08e' },
    { text: '夜半钟声到客船', x: 356, size: 96, y0: 392, dy: 156, color: '#fae08e' },
    { text: '唐张继诗  光绪丙午曲园俞樾书', x: 184, size: 46, y0: 416, dy: 64, color: '#dec074' }
  ];
  // Delicate traditional vertical ruling lines
  sc.strokeStyle = 'rgba(216,170,74,0.28)';
  sc.lineWidth = 2.5;
  [908, 751, 593, 435, 276, 118].forEach((lx) => {
    sc.beginPath(); sc.moveTo(lx, 316); sc.lineTo(lx, 1480); sc.stroke();
  });
  poemCols.forEach((col) => {
    sc.font = `bold ${col.size}px "Noto Serif CJK SC", "Songti SC", "STSong", serif`;
    Array.from(col.text).forEach((ch, idx) => {
      if (ch === ' ') return;
      const cy = col.y0 + idx * col.dy;
      sc.fillStyle = 'rgba(10,8,4,0.72)';
      sc.fillText(ch, col.x + 3, cy + 3);
      sc.fillStyle = col.color;
      sc.fillText(ch, col.x, cy);
    });
  });
  // Vermilion calligrapher seal (俞樾) at bottom-left
  sc.fillStyle = '#b42018';
  sc.fillRect(148, 1345, 72, 112);
  sc.strokeStyle = '#f2c484';
  sc.lineWidth = 3;
  sc.strokeRect(152, 1349, 64, 104);
  sc.font = 'bold 38px serif';
  sc.fillStyle = '#fae8d4';
  sc.fillText('俞', 184, 1380);
  sc.fillText('樾', 184, 1428);

  const steleTex = new THREE.CanvasTexture(stCanvas);
  steleTex.colorSpace = THREE.SRGBColorSpace;
  const steleFaceMat = new THREE.MeshStandardMaterial({
    map: steleTex, roughness: 0.44, metalness: 0.22,
    emissive: 0x30240e, emissiveIntensity: 0.24
  });

  // Stepped cloud-scroll stone stele plinth + chamfered inscribed stele slab + gilded side trims
  const stelePlinth1 = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.20, 0.78), MAT.stone);
  stelePlinth1.position.set(0, 0.68, -0.10); g.add(stelePlinth1);
  const stelePlinth2 = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.22, 0.62), MAT.marble);
  stelePlinth2.position.set(0, 0.89, -0.10); g.add(stelePlinth2);
  const stelePlinthTrim = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.04, 0.66), goldMat);
  stelePlinthTrim.position.set(0, 1.01, -0.10); g.add(stelePlinthTrim);

  const steleMats = [slateMat, slateMat, slateMat, slateMat, steleFaceMat, steleFaceMat];
  const stele = new THREE.Mesh(new THREE.BoxGeometry(1.24, 2.02, 0.28), steleMats);
  stele.position.set(0, 2.04, -0.10); stele.castShadow = true; g.add(stele);
  [-0.64, 0.64].forEach((sx) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.06, 0.31), goldMat);
    trim.position.set(sx, 2.04, -0.10); g.add(trim);
  });
  const steleLintel = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 0.38), MAT.marble);
  steleLintel.position.set(0, 3.08, -0.10); g.add(steleLintel);

  // Twin coiling cloud-dragon relief arch crown (双龙云纹螭首碑额)
  const crownGrp = new THREE.Group();
  crownGrp.position.set(0, 3.12, -0.10);
  const crownArch = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.26, 20, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), slateMat);
  crownArch.scale.set(1.04, 0.78, 1.0); crownGrp.add(crownArch);
  const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.31, 16).rotateX(Math.PI / 2), crimsonLacquer);
  medallion.position.set(0, 0.24, 0); crownGrp.add(medallion);
  const medRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.028, 8, 16), goldMat);
  medRing.position.set(0, 0.24, 0.14); crownGrp.add(medRing);
  [-1, 1].forEach((side) => {
    const dCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.66, 0.00, 0.10),
      new THREE.Vector3(side * 0.66, 0.26, 0.15),
      new THREE.Vector3(side * 0.42, 0.50, 0.15),
      new THREE.Vector3(side * 0.16, 0.54, 0.12)
    ]);
    const dTube = new THREE.Mesh(new THREE.TubeGeometry(dCurve, 12, 0.062, 8, false), goldMat);
    crownGrp.add(dTube);
    const dBack = dTube.clone(); dBack.scale.z = -1; crownGrp.add(dBack);
  });
  const crownPearl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), goldMat);
  crownPearl.position.set(0, 0.58, 0.11); crownGrp.add(crownPearl);
  g.add(crownGrp);

  // 4. Front Suzhou Blue-Stone Lotus Incense Pedestal & Bronze Censer with Burning Joss Sticks (碑前青石香炉供台)
  const incPed = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.58, 8), MAT.marble);
  incPed.position.set(0, 0.87, 0.92); incPed.castShadow = true; g.add(incPed);
  const incPts = [
    new THREE.Vector2(0.01, 0.00), new THREE.Vector2(0.14, 0.03),
    new THREE.Vector2(0.20, 0.10), new THREE.Vector2(0.17, 0.18),
    new THREE.Vector2(0.20, 0.22), new THREE.Vector2(0.16, 0.22)
  ];
  const incBowl = new THREE.Mesh(new THREE.LatheGeometry(incPts, 16), bronzeMat);
  incBowl.position.set(0, 1.16, 0.92); g.add(incBowl);
  const incRim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 6, 16).rotateX(Math.PI / 2), goldMat);
  incRim.position.set(0, 1.38, 0.92); g.add(incRim);
  [-0.045, 0, 0.045].forEach((ix, idx) => {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.008, 0.22, 6), crimsonLacquer);
    stick.position.set(ix, 1.44, 0.92); stick.rotation.z = ix * -0.8; g.add(stick);
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), emberMat);
    ember.position.set(ix * 1.25, 1.55, 0.92); g.add(ember);
    const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.036 + idx * 0.006, 6, 6), smokeMat);
    smoke.scale.set(0.75, 2.0, 0.75); smoke.position.set(ix * 1.3, 1.68 + idx * 0.04, 0.92); g.add(smoke);
  });

  // 5. Four Corner Hanging Hexagonal Suzhou Eave Lanterns (placed clear of the stele face)
  [[-1.12, 1.22], [1.12, 1.22], [-1.12, -1.22], [1.12, -1.22]].forEach(([lx, lz], idx) => {
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.12, 6), goldMat);
    cap.position.set(lx, 3.52, lz); g.add(cap);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.36, 6), MAT.lantern);
    lan.position.set(lx, 3.28, lz); g.add(lan);
    const tas = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.18, 6), MAT.crimson);
    tas.position.set(lx, 3.00, lz); g.add(tas);
    if (idx < 2) addGlowHalo(ctx, g, lx, 3.28, lz, 0xff9836, 1.25, 0.26);
  });
  return g;
}

// V8.0 Suzhou Whitewashed Garden Moon-Gate Wall & Warm Lantern Courtyard (姑苏粉墙黛瓦月亮门与水关庭院)
function createSuzhouMoonGate(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();

  // Flanking whitewashed Suzhou plaster walls with carved lattice garden windows (苏式粉墙漏窗与黛瓦墙帽)
  [-2.35, 2.35].forEach((wx) => {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(2.15, 3.65, 0.48), MAT.whiteWall);
    seg.position.set(wx, 1.82, 0); seg.castShadow = true; seg.receiveShadow = true; g.add(seg);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.28, 0.92), MAT.greyTile);
    cap.position.set(wx, 3.74, 0); g.add(cap);
    // Decorative Suzhou octagonal lattice garden window frame (苏式八角漏窗)
    const winRim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.075, 6, 8), MAT.stone);
    winRim.position.set(wx, 2.15, 0.24); g.add(winRim);
    const winGold = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.026, 6, 8), MAT.goldTrim);
    winGold.position.set(wx, 2.15, 0.28); g.add(winGold);
    const winGlow = new THREE.Mesh(new THREE.CircleGeometry(0.48, 8), MAT.windowGlow);
    winGlow.position.set(wx, 2.15, 0.25); g.add(winGlow);
    [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4].forEach((ang) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.045, 0.05), MAT.darkWood);
      bar.position.set(wx, 2.15, 0.27); bar.rotation.z = ang; g.add(bar);
    });
  });
  // Top lintel bridging the moon-gate arch
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.72, 0.48), MAT.whiteWall);
  lintel.position.set(0, 3.45, 0); g.add(lintel);
  const topRoof = createCurvedChineseRoof(ctx, 3.6, 1.45, 0.78, MAT.greyTile, MAT.stone);
  topRoof.position.set(0, 3.85, 0); g.add(topRoof);

  // V13.2 Stepped Jiangnan Horse-Head Firewall Wings (马头墙跌落山墙) + Drum Stones (抱鼓石) + Twin Courtyard Lanterns
  [-3.85, 3.85].forEach((mx) => {
    const stepWall = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.45, 0.50), MAT.whiteWall);
    stepWall.position.set(mx, 2.22, 0); stepWall.castShadow = true; g.add(stepWall);
    const stepCap = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.24, 0.96), MAT.greyTile);
    stepCap.position.set(mx, 4.54, 0); g.add(stepCap);
    const eaveTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 4).rotateY(Math.PI / 4), MAT.greyTile);
    eaveTip.position.set(mx + Math.sign(mx) * 0.68, 4.76, 0); g.add(eaveTip);
  });

  // V17.4 Continuous carved granite wall base plinth (粉墙青石勒脚)
  [-2.85, 2.85].forEach((px) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.42, 0.58), MAT.stone);
    plinth.position.set(px, 0.21, 0); g.add(plinth);
  });
  // Carved dark-granite circular moon-gate ring frame (月亮门石框) + gilded inner collar
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.14, 8, 24), MAT.stone);
  ring.position.set(0, 1.72, 0); g.add(ring);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.13, 0.038, 6, 24), MAT.goldTrim);
  innerRing.position.set(0, 1.72, 0.09); g.add(innerRing);
  // V14.2 Gilded circular arch keystone ornament & twin hanging silk lanterns flanking the moon-gate
  const keystone = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), MAT.goldTrim);
  keystone.position.set(0, 3.00, 0.14); g.add(keystone);
  [-1.38, 1.38].forEach((lx) => {
    const mLan = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.30, 6), MAT.lantern);
    mLan.position.set(lx, 3.36, 0.42); g.add(mLan);
    const mCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.10, 6), MAT.goldTrim);
    mCap.position.set(lx, 3.55, 0.42); g.add(mCap);
    const mTas = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 5), MAT.crimson);
    mTas.position.set(lx, 3.12, 0.42); g.add(mTas);
    addGlowHalo(ctx, g, lx, 3.36, 0.42, 0xff9a38, 1.23, 0.25);
  });
  const threshold = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.24, 0.65), MAT.stone);
  threshold.position.set(0, 0.12, 0); g.add(threshold);
  // V17.4 Twin stepped granite approach treads in front of moon-gate threshold (青石踏跺台阶)
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.16, 0.48), MAT.stone);
  step1.position.set(0, 0.08, 0.56); g.add(step1);
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.10, 0.36), MAT.marble);
  step2.position.set(0, 0.05, 0.96); g.add(step2);
  [-1.26, 1.26].forEach((dx) => {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.24, 12).rotateZ(Math.PI / 2), MAT.stone);
    drum.position.set(dx, 0.42, 0.38); g.add(drum);
    const drumBoss = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), MAT.goldTrim);
    drumBoss.position.set(dx, 0.42, 0.51); g.add(drumBoss);
  });
  // V19.0 Gilded moon-gate roof ridge finial pearl & Taihu rock pedestal collar ring
  const mgPearl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), MAT.goldTrim);
  mgPearl.position.set(0, 4.68, 0); g.add(mgPearl);
  const rockGold = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.032, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  rockGold.position.set(0.15, 0.39, -1.65); g.add(rockGold);

  // Warm backlit courtyard silk lantern + twin flanking eave lanterns
  const lan = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), MAT.lantern);
  lan.scale.set(1, 1.32, 1); lan.position.set(0, 2.75, 0.12); g.add(lan);
  addGlowHalo(ctx, g, 0, 2.75, 0.16, 0xff9230, 1.79, 0.33);
  registerLantern(g, 0, 2.75, 0.6, 1.5, 20, 0xff9434);
  [-1.45, 1.45].forEach((lx) => {
    const sideLan = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.36, 6), MAT.lantern);
    sideLan.position.set(lx, 3.12, 0.48); g.add(sideLan);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.12, 6), MAT.darkWood);
    lCap.position.set(lx, 3.34, 0.48); g.add(lCap);
  });

  // Miniature Taihu scholar's garden rock on carved stone pedestal framed behind the moon-gate (太湖石与须弥石座)
  const rockPed = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.66, 0.38, 8), MAT.marble);
  rockPed.position.set(0.15, 0.19, -1.65); g.add(rockPed);
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), MAT.stone);
  rock.scale.set(0.85, 1.45, 0.72); rock.position.set(0.15, 1.24, -1.65); g.add(rock);
  return g;
}

// V24.4 Museum-Grade Hanshan Temple Patinated Bronze & Gilded-Dragon Lotus Tripod Incense Ding (寒山寺千年错金青铜蟠龙三足莲花宝鼎高模)
function createHanshanIncenseDing(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();
  const bronzePatina = new THREE.MeshStandardMaterial({ color: 0x3f493c, roughness: 0.44, metalness: 0.72 });
  const bronzeDark = new THREE.MeshStandardMaterial({ color: 0x2e261c, roughness: 0.42, metalness: 0.76 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xdfa944, roughness: 0.25, metalness: 0.88 });
  const goldBright = new THREE.MeshStandardMaterial({ color: 0xf4c868, roughness: 0.20, metalness: 0.90 });
  const ashMat = new THREE.MeshStandardMaterial({ color: 0x5c554c, roughness: 0.94, metalness: 0.04 });
  const emberMat = new THREE.MeshStandardMaterial({ color: 0xff6b22, emissive: 0xff4c08, emissiveIntensity: 1.4, roughness: 0.55 });
  const incenseMat = new THREE.MeshStandardMaterial({ color: 0x8e1e18, roughness: 0.72 });

  // Procedural Bronze Relief Inscription Plaque "寒山古刹" (宝鼎腹面铭文牌)
  const insCanvas = document.createElement('canvas');
  insCanvas.width = 256; insCanvas.height = 128;
  const ic = insCanvas.getContext('2d');
  ic.fillStyle = '#333b30';
  ic.fillRect(0, 0, 256, 128);
  ic.strokeStyle = '#e4b24e';
  ic.lineWidth = 8;
  ic.strokeRect(8, 8, 240, 112);
  ic.fillStyle = '#f6cf72';
  ic.font = 'bold 46px serif';
  ic.textAlign = 'center';
  ic.textBaseline = 'middle';
  ic.fillText('寒山古刹', 128, 66);
  const insTex = new THREE.CanvasTexture(insCanvas);
  insTex.colorSpace = THREE.SRGBColorSpace;
  const insMat = new THREE.MeshStandardMaterial({ map: insTex, roughness: 0.36, metalness: 0.55 });

  // 1. 3-Tier Carved Suzhou Octagonal Granite & White-Marble Xumizuo Pedestal (苏州金山石八角须弥莲座)
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 0.22, 8), MAT.stone);
  base1.position.y = 0.11; base1.receiveShadow = true; base1.castShadow = true; g.add(base1);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.28, 8), MAT.stone);
  base2.position.y = 0.36; base2.castShadow = true; g.add(base2);
  const waistGold = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.028, 6, 8).rotateX(Math.PI / 2), goldMat);
  waistGold.position.y = 0.36; g.add(waistGold);
  const baseTop = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 0.98, 0.14, 8), MAT.marble);
  baseTop.position.y = 0.57; baseTop.receiveShadow = true; g.add(baseTop);
  for (let bi = 0; bi < 8; bi++) {
    const ba = (bi / 8) * Math.PI * 2 + Math.PI / 8;
    const cornerFin = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), goldMat);
    cornerFin.position.set(Math.cos(ba) * 0.96, 0.66, Math.sin(ba) * 0.96); g.add(cornerFin);
  }

  // 2. Three Sculpted S-Curved Cabriole Tripod Legs with Gilded Lion-Mask Knee Bosses & Claws (三足兽面吞口雕爪鼎足)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const dx = Math.cos(a), dz = Math.sin(a);
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dx * 0.52, 1.24, dz * 0.52),
      new THREE.Vector3(dx * 0.64, 1.06, dz * 0.64),
      new THREE.Vector3(dx * 0.54, 0.84, dz * 0.54),
      new THREE.Vector3(dx * 0.60, 0.68, dz * 0.60)
    ]);
    for (let si = 0; si < 8; si++) {
      const p0 = legCurve.getPoint(si / 8);
      const p1 = legCurve.getPoint((si + 1) / 8);
      const r0 = 0.125 * (1 - (si / 8) * 0.32);
      const r1 = 0.125 * (1 - ((si + 1) / 8) * 0.32);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, p0.distanceTo(p1) * 1.14, 10), bronzePatina);
      seg.position.copy(p0).lerp(p1, 0.5);
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
      seg.castShadow = true; g.add(seg);
    }
    // Gilded Taotie / Lion-mask relief knee boss (兽面吞口)
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), goldMat);
    mask.scale.set(1.05, 1.15, 0.72);
    mask.position.set(dx * 0.63, 1.10, dz * 0.63);
    mask.rotation.y = -a + Math.PI / 2;
    g.add(mask);
    const maskRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 12), bronzeDark);
    maskRing.position.set(dx * 0.69, 1.08, dz * 0.69);
    maskRing.rotation.y = -a + Math.PI / 2;
    g.add(maskRing);
    // 3-clawed lion paw firmly grounded on marble top (y = 0.64)
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), bronzeDark);
    paw.scale.set(1.05, 0.58, 1.18);
    paw.position.set(dx * 0.61, 0.68, dz * 0.61);
    paw.rotation.y = -a + Math.PI / 2;
    g.add(paw);
  }

  // 3. Sculpted Patinated Bronze Cauldron Belly with 12 Relief Lotus Petals, Leiwen Bands & "寒山古刹" Plaque (错金莲瓣鼎腹)
  const bellyPts = [
    new THREE.Vector2(0.02, 0.0), new THREE.Vector2(0.46, 0.04),
    new THREE.Vector2(0.76, 0.22), new THREE.Vector2(0.88, 0.48),
    new THREE.Vector2(0.84, 0.74), new THREE.Vector2(0.76, 0.88),
    new THREE.Vector2(0.86, 0.98)
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bellyPts, 28), bronzePatina);
  bowl.position.y = 0.98; bowl.castShadow = true; g.add(bowl);

  // 12 sculpted gilded upturned lotus petals encircling the lower cauldron belly
  for (let pi = 0; pi < 12; pi++) {
    const pa = (pi / 12) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), goldMat);
    petal.scale.set(0.88, 1.35, 0.26);
    petal.position.set(Math.cos(pa) * 0.80, 1.28, Math.sin(pa) * 0.80);
    petal.rotation.y = -pa + Math.PI / 2;
    petal.rotation.x = -0.32;
    g.add(petal);
  }

  // Twin gilded Leiwen waist bands & 8 raised dragon-medallion bosses
  [1.48, 1.72].forEach((wy, idx) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(idx === 0 ? 0.88 : 0.84, 0.028, 8, 28).rotateX(Math.PI / 2), goldMat);
    band.position.y = wy; g.add(band);
  });
  for (let bi = 0; bi < 8; bi++) {
    if (bi === 2 || bi === 6) continue;
    const ba = (bi / 8) * Math.PI * 2;
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), goldBright);
    boss.position.set(Math.cos(ba) * 0.86, 1.60, Math.sin(ba) * 0.86); g.add(boss);
  }
  // Relief inscription plaques on front & back flanks
  [0, Math.PI].forEach((ang) => {
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.05), insMat);
    plaque.position.set(Math.sin(ang) * 0.86, 1.60, Math.cos(ang) * 0.86);
    plaque.rotation.y = ang;
    g.add(plaque);
  });

  // Heavy flared gilded mouth rim
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.062, 10, 28).rotateX(Math.PI / 2), goldMat);
  rim.position.y = 1.96; g.add(rim);

  // 4. Twin Upright S-Curved Dragon-Scroll Temple Ding Ears (双立蟠龙冲天耳)
  [-1, 1].forEach((s) => {
    const earCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.84, 1.82, 0),
      new THREE.Vector3(s * 1.06, 1.96, 0),
      new THREE.Vector3(s * 1.04, 2.34, 0),
      new THREE.Vector3(s * 0.86, 2.46, 0),
      new THREE.Vector3(s * 0.78, 2.24, 0)
    ]);
    const earTube = new THREE.Mesh(new THREE.TubeGeometry(earCurve, 16, 0.056, 8, false), bronzePatina);
    earTube.castShadow = true; g.add(earTube);
    const earGold = new THREE.Mesh(new THREE.TubeGeometry(earCurve, 16, 0.026, 6, false), goldBright);
    earGold.position.set(0, 0.02, 0); g.add(earGold);
    const earFinial = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), goldBright);
    earFinial.position.set(s * 0.96, 2.48, 0); g.add(earFinial);
  });

  // 5. Realistic Ash Bed, Glowing Charcoal Embers & 9 Burning Sandalwood Incense Sticks (香灰坛、炭火与九炷檀香)
  const ashBed = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 0.10, 20), ashMat);
  ashBed.position.y = 1.90; g.add(ashBed);
  const ashMound = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), ashMat);
  ashMound.scale.set(1.0, 0.42, 1.0);
  ashMound.position.y = 1.94; g.add(ashMound);

  for (let ei = 0; ei < 7; ei++) {
    const ea = (ei / 7) * Math.PI * 2;
    const er = 0.22 + (ei % 2) * 0.20;
    const coal = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), emberMat);
    coal.scale.set(1.2, 0.65, 1.0);
    coal.position.set(Math.cos(ea) * er, 1.97, Math.sin(ea) * er);
    g.add(coal);
  }
  for (let ii = 0; ii < 9; ii++) {
    const ia = (ii / 9) * Math.PI * 2;
    const ir = ii === 0 ? 0.0 : (0.12 + (ii % 2) * 0.14);
    const h = 0.46 + (ii % 3) * 0.08;
    const ix = Math.cos(ia) * ir, iz = Math.sin(ia) * ir;
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, h, 6), incenseMat);
    stick.position.set(ix, 1.98 + h * 0.48, iz);
    stick.rotation.set(Math.sin(ia) * 0.08, 0, -Math.cos(ia) * 0.08);
    g.add(stick);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), emberMat);
    tip.position.set(ix, 1.98 + h * 0.96, iz);
    g.add(tip);
  }

  addGlowHalo(ctx, g, 0, 2.26, 0, 0xff9432, 1.45, 0.24);
  registerLantern(g, 0, 2.35, 0, 1.4, 18, 0xff9a38);
  return g;
}


// V8.5 Suzhou Stepped Bluestone Water-Landing Pier & Mooring Bollards (姑苏青石河埠头与系船石桩)
function createSuzhouStonePier(ctx, side = -1) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const bluestone = new THREE.MeshStandardMaterial({ color: 0x5c646d, roughness: 0.78 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x9c8256, roughness: 0.92 });

  // 4 cascading bluestone steps descending from bank (y=1.8) into canal water (y=0.14)
  for (let i = 0; i < 4; i++) {
    const stepW = 1.15;
    const stepH = 1.66 - i * 0.42;
    const step = new THREE.Mesh(new THREE.BoxGeometry(stepW, stepH, 3.8), bluestone);
    step.position.set(-side * (i * 0.55 + 0.55), stepH / 2, 0);
    step.castShadow = true; step.receiveShadow = true;
    g.add(step);
    // V18.5 Gilded bronze anti-slip step nosing lip on bluestone pier steps (青石河埠踏步鎏金包边)
    const nosing = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.045, 3.82), MAT.goldTrim);
    nosing.position.set(-side * (i * 0.55 + 0.55 + stepW * 0.48), stepH + 0.012, 0);
    g.add(nosing);
  }

  // Carved stone side curbs framing the steps
  [-1.95, 1.95].forEach((cz) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.34, 0.22), MAT.stone);
    curb.position.set(-side * 1.2, 1.12, cz);
    curb.rotation.z = side * 0.42;
    g.add(curb);
  });

  // Twin carved stone mooring bollards with coiled hemp mooring rope
  [-1.45, 1.45].forEach((bz) => {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.92, 8), MAT.stone);
    bollard.position.set(-side * 0.35, 2.15, bz);
    g.add(bollard);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), MAT.stone);
    cap.position.set(-side * 0.35, 2.62, bz);
    g.add(cap);
    // V18.5 Gilded lotus finial & bronze mooring collar ring on stone bollards (系船石桩鎏金宝顶与铜箍)
    const bFin = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 6), MAT.goldTrim);
    bFin.position.set(-side * 0.35, 2.84, bz); g.add(bFin);
    const bRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    bRing.position.set(-side * 0.35, 2.48, bz); g.add(bRing);
    const rope = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 6, 12), ropeMat);
    rope.rotation.x = Math.PI / 2;
    rope.position.set(-side * 0.35, 2.26, bz);
    g.add(rope);
  });

  // V13.2 Jiangnan Curved-Eave Waterside Rain-Shelter Lantern Post (河埠挑檐风雨灯柱) & Woven Bamboo Creel Basket
  const postBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.36, 8), MAT.stone);
  postBase.position.set(0, 1.88, -1.7); g.add(postBase);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.25, 8), MAT.darkWood);
  post.position.set(0, 3.42, -1.7); post.castShadow = true; g.add(post);
  // V18.5 Gilded post collars, rain-shelter roof spire & lantern cap/base ring (风雨灯柱金箍、飞檐宝顶与灯盖底环)
  [2.16, 4.42].forEach((py) => {
    const pCol = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
    pCol.position.set(0, py, -1.7); g.add(pCol);
  });
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 0.08), MAT.darkWood);
  arm.position.set(-side * 0.44, 4.72, -1.7); g.add(arm);
  const brace = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 0.06), MAT.crimson);
  brace.position.set(-side * 0.26, 4.44, -1.7); brace.rotation.z = side * -0.78; g.add(brace);
  const miniRoof = createCurvedChineseRoof(ctx, 1.15, 0.95, 0.42, MAT.greyTile, MAT.goldTrim);
  miniRoof.position.set(-side * 0.78, 4.76, -1.7); g.add(miniRoof);
  const mrSpire = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 6), MAT.goldTrim);
  mrSpire.position.set(-side * 0.78, 5.26, -1.7); g.add(mrSpire);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.46, 6), MAT.lantern);
  lan.position.set(-side * 0.82, 4.34, -1.7); g.add(lan);
  const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.12, 6), MAT.goldTrim);
  lCap.position.set(-side * 0.82, 4.62, -1.7); g.add(lCap);
  const lRing = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.022, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
  lRing.position.set(-side * 0.82, 4.11, -1.7); g.add(lRing);
  const lTassel = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), MAT.crimson);
  lTassel.position.set(-side * 0.82, 3.98, -1.7); g.add(lTassel);
  addGlowHalo(ctx, g, -side * 0.82, 4.34, -1.7, 0xff9838, 1.79, 0.34);
  // Woven bamboo fish creel basket resting beside the bluestone steps (竹编鱼篓)
  const creelPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.24, 0.04),
    new THREE.Vector2(0.30, 0.24), new THREE.Vector2(0.16, 0.46),
    new THREE.Vector2(0.22, 0.56)
  ];
  const creel = new THREE.Mesh(new THREE.LatheGeometry(creelPts, 12), ropeMat);
  creel.position.set(-side * 0.52, 1.66, 1.05); creel.castShadow = true; g.add(creel);
  const creelRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
  creelRim.position.set(-side * 0.52, 2.22, 1.05); g.add(creelRim);

  return g;
}

// V12.0 High-Poly Overhanging Bridge-Head Ancient Crimson Maple Tree (桥头临水苍劲江枫高模)
function createOverhangingMaple(ctx, leanDir = 1) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x362218, roughness: 0.92 });
  const leafMats = [0xa81f14, 0xcf381c, 0xe85d26, 0x841612, 0xd84620].map((c) => new THREE.MeshStandardMaterial({
    color: c, emissive: 0x3b0b05, emissiveIntensity: 0.22, roughness: 0.78
  }));

  // Exposed gripping embankment roots & sinuous overhanging main trunk via CatmullRomCurve3
  for (let r = 0; r < 3; r++) {
    const ra = (r / 3) * Math.PI * 2;
    const rc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.55, 0),
      new THREE.Vector3(Math.cos(ra) * 0.65, 0.16, Math.sin(ra) * 0.65)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(rc, 5, 0.11, 6, false), barkMat));
  }
  const mainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(leanDir * 0.38, 1.25, 0.08),
    new THREE.Vector3(leanDir * 1.35, 2.35, 0.22),
    new THREE.Vector3(leanDir * 2.68, 2.95, 0.32),
    new THREE.Vector3(leanDir * 3.55, 2.82, 0.18)
  ]);
  const mainTrunk = new THREE.Mesh(new THREE.TubeGeometry(mainCurve, 14, 0.22, 8, false), barkMat);
  mainTrunk.castShadow = true; g.add(mainTrunk);

  // 5 graceful secondary limbs reaching out over the Grand Canal, dressed with 25 crisp autumn maple leaf clusters
  const boughs = [
    [[leanDir * 0.95, 1.98, 0.15], [leanDir * 0.32, 2.85, -0.45], [leanDir * -0.15, 3.38, -0.88]],
    [[leanDir * 1.45, 2.42, 0.22], [leanDir * 1.72, 3.32, -0.35], [leanDir * 2.15, 3.95, -0.68]],
    [[leanDir * 1.85, 2.65, 0.26], [leanDir * 2.35, 3.45, 0.78], [leanDir * 2.92, 3.72, 1.15]],
    [[leanDir * 2.42, 2.88, 0.3], [leanDir * 3.18, 3.35, 0.12], [leanDir * 3.92, 3.25, -0.18]],
    [[leanDir * 1.12, 2.18, 0.18], [leanDir * 0.92, 3.28, 0.58], [leanDir * 1.25, 4.02, 0.75]]
  ];
  boughs.forEach((pts, bi) => {
    const bc = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const bm = new THREE.Mesh(new THREE.TubeGeometry(bc, 8, 0.078, 6, false), barkMat);
    bm.castShadow = true; g.add(bm);
    // V23.1 Multi-layered organic painterly autumn maple foliage clouds (replacing faceted dodecahedrons)
    for (let s = 1; s <= 5; s++) {
      const pt = bc.getPoint(0.26 + (s / 5) * 0.74);
      const baseRad = 0.44 + ((bi + s) % 3) * 0.11;
      for (let k = 0; k < 3; k++) {
        const subR = baseRad * (k === 0 ? 1.0 : 0.76);
        const orgGeo = makeOrganicFoliageGeo(subR, bi * 31 + s * 13 + k * 7 + 5, 0.20);
        const cl = new THREE.Mesh(orgGeo, leafMats[(bi + s + k) % leafMats.length]);
        cl.scale.set(1.48, 0.44 + k * 0.06, 1.28);
        cl.position.set(
          pt.x + Math.sin(bi * 2.4 + s * 1.9 + k * 2.1) * (0.28 + k * 0.14),
          pt.y + 0.14 + k * 0.16 + (s % 2) * 0.10,
          pt.z + Math.cos(bi * 1.7 + s * 2.3 + k * 1.8) * (0.26 + k * 0.14)
        );
        cl.rotation.set(s * 0.25, bi * 0.8 + k * 1.1, 0.10);
        cl.castShadow = true; g.add(cl);
      }
    }
  });

  // Hanging hexagonal palace lantern with crimson tassel from the overhanging maple bough
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.65, 6), MAT.darkWood);
  cord.position.set(leanDir * 2.85, 2.65, 0.3); g.add(cord);
  const lanCap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.12, 6), MAT.darkWood);
  lanCap.position.set(leanDir * 2.85, 2.42, 0.3); g.add(lanCap);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.38, 6), MAT.lantern);
  lan.position.set(leanDir * 2.85, 2.18, 0.3); g.add(lan);
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.045, 0.24, 6), MAT.crimson);
  tassel.position.set(leanDir * 2.85, 1.88, 0.3); g.add(tassel);
  addGlowHalo(ctx, g, leanDir * 2.85, 2.18, 0.3, 0xff9232, 1.46, 0.31);
  return g;
}

// V24.4 Museum-Grade Night-Fishing Skiff Yixing Red-Clay Wine Stove, Celadon Ewer, Woven Creel & Twin Cormorants (江枫渔火红泥温酒炉、青瓷执壶、竹鱼篓与双驯养鸬鹚高模)
function createSkiffFishermanProps(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const clayMat = new THREE.MeshStandardMaterial({ color: 0x8e3a24, roughness: 0.82 });
  const celadonMat = new THREE.MeshStandardMaterial({ color: 0x8eb8a8, roughness: 0.22, metalness: 0.12 });
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0xaa864c, roughness: 0.84 });
  const bambooDark = new THREE.MeshStandardMaterial({ color: 0x6e522c, roughness: 0.88 });
  const cormorantMat = new THREE.MeshStandardMaterial({ color: 0x141a1e, roughness: 0.42, metalness: 0.26 });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xdca040, roughness: 0.36, metalness: 0.18 });
  const eyeGreen = new THREE.MeshStandardMaterial({ color: 0x3ad678, emissive: 0x165e32, emissiveIntensity: 0.6, roughness: 0.2 });

  // 1. Sculpted Yixing Red-Clay Charcoal Tea & Wine Stove + Warming Celadon Wine Ewer (红泥小火炉与青瓷温酒壶)
  const stovePts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.20, 0.02),
    new THREE.Vector2(0.22, 0.14), new THREE.Vector2(0.17, 0.26),
    new THREE.Vector2(0.20, 0.34), new THREE.Vector2(0.16, 0.36)
  ];
  const stove = new THREE.Mesh(new THREE.LatheGeometry(stovePts, 16), clayMat);
  stove.position.set(-0.28, 0.30, -0.55); stove.castShadow = true; g.add(stove);
  const vent = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.04), MAT.lantern);
  vent.position.set(-0.28, 0.40, -0.35); g.add(vent);
  const ember = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), MAT.lantern);
  ember.scale.set(1, 0.55, 1);
  ember.position.set(-0.28, 0.64, -0.55); g.add(ember);
  // Warming celadon porcelain wine ewer resting on the stove rim
  const ewerPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.08, 0.02),
    new THREE.Vector2(0.12, 0.11), new THREE.Vector2(0.06, 0.21),
    new THREE.Vector2(0.08, 0.26)
  ];
  const ewer = new THREE.Mesh(new THREE.LatheGeometry(ewerPts, 14), celadonMat);
  ewer.position.set(-0.28, 0.66, -0.55); g.add(ewer);
  const ewerHandle = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 6, 12, Math.PI * 1.2), celadonMat);
  ewerHandle.position.set(-0.18, 0.78, -0.55); g.add(ewerHandle);
  addGlowHalo(ctx, g, -0.28, 0.68, -0.55, 0xff7b28, 1.05, 0.28);

  // 2. Woven Pinched-Neck Bamboo Fish Creel with Binding Hoops (编竹鱼篓)
  const creelPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.20, 0.03),
    new THREE.Vector2(0.26, 0.18), new THREE.Vector2(0.16, 0.34),
    new THREE.Vector2(0.19, 0.42)
  ];
  const basket = new THREE.Mesh(new THREE.LatheGeometry(creelPts, 14), bambooMat);
  basket.position.set(0.32, 0.30, -0.78); basket.castShadow = true; g.add(basket);
  [0.36, 0.48, 0.62, 0.71].forEach((hy, idx) => {
    const r = [0.22, 0.26, 0.17, 0.19][idx];
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 6, 14).rotateX(Math.PI / 2), bambooDark);
    hoop.position.set(0.32, hy, -0.78); g.add(hoop);
  });

  // 3. Twin Anatomical Bow-Perched Fishing Cormorants with Crimson Neck-Rings & Hooked Beaks (驯养乌鬼双鸬鹚)
  [-0.36, 0.36].forEach((bx, idx) => {
    const bird = new THREE.Group();
    // Webbed feet gripping bow rail
    [-0.045, 0.045].forEach((fx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.12, 6), cormorantMat);
      leg.position.set(fx, 0.06, 0); bird.add(leg);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), cormorantMat);
      foot.scale.set(0.95, 0.32, 1.35); foot.position.set(fx, 0.01, 0.02); bird.add(foot);
    });
    // Sleek LatheGeometry upright diving-bird body & layered folded wings
    const bPts = [
      new THREE.Vector2(0.01, -0.18), new THREE.Vector2(0.09, -0.12),
      new THREE.Vector2(0.12, 0.02), new THREE.Vector2(0.09, 0.15), new THREE.Vector2(0.01, 0.20)
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(bPts, 14), cormorantMat);
    body.position.set(0, 0.22, 0); body.rotation.x = 0.24; bird.add(body);
    [-1, 1].forEach((s) => {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), cormorantMat);
      wing.scale.set(0.32, 1.38, 0.82);
      wing.position.set(s * 0.095, 0.20, -0.02); wing.rotation.x = 0.26; bird.add(wing);
    });
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.20, 6).rotateX(-Math.PI * 0.65), cormorantMat);
    tail.position.set(0, 0.10, -0.14); bird.add(tail);
    // Graceful S-curved cormorant neck with traditional crimson fishing ring (防吞鱼红绳圈)
    const nCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.34, 0.03),
      new THREE.Vector3(0, 0.46, 0.09),
      new THREE.Vector3(0, 0.56, 0.05)
    ]);
    bird.add(new THREE.Mesh(new THREE.TubeGeometry(nCurve, 8, 0.036, 7, false), cormorantMat));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.040, 0.009, 6, 10).rotateX(Math.PI / 2), MAT.crimson);
    ring.position.set(0, 0.42, 0.07); bird.add(ring);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), cormorantMat);
    head.scale.set(0.86, 0.88, 1.18); head.position.set(0, 0.58, 0.07); bird.add(head);
    [-0.042, 0.042].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), eyeGreen);
      eye.position.set(ex, 0.59, 0.11); bird.add(eye);
    });
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.13, 6).rotateX(Math.PI / 2), beakMat);
    beak.position.set(0, 0.57, 0.18); bird.add(beak);
    bird.position.set(bx, 0.36, 1.68);
    bird.rotation.y = idx === 0 ? 0.25 : -0.25;
    g.add(bird);
  });
  return { group: g, ember };
}


// V9.5 Moonlit Midnight Crow ("月落乌啼霜满天" 掠月寒鸦)
function createV95MoonlitCrow() {
  const g = new THREE.Group();
  const crowMat = new THREE.MeshStandardMaterial({ color: 0x16181f, roughness: 0.65 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), crowMat);
  body.scale.set(0.65, 0.55, 1.75); g.add(body);

  const wL = new THREE.Group(); wL.position.set(-0.12, 0.04, 0);
  const pL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.36), crowMat);
  pL.position.set(-0.48, 0, -0.04); wL.add(pL); g.add(wL);

  const wR = new THREE.Group(); wR.position.set(0.12, 0.04, 0);
  const pR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.36), crowMat);
  pR.position.set(0.48, 0, -0.04); wR.add(pR); g.add(wR);

  g.userData.wL = wL;
  g.userData.wR = wR;
  return g;
}

export function buildHallMapleBridge(ctx, root) {
  const { MAT, registerLantern, activeUpdaters } = ctx;

  // Rain-kissed Grand Canal Water with Golden Reflections (姑苏古运河)
  root.add(createShaderWater(ctx, 26, 240, 0x0e1a26, 0x1d3448));

  // Wet Stone Canal Embankments + Carved Granite Quay Coping & Mooring Bollards (青石驳岸与系船石柱)
  const wetQuay = createWetStreetMat(ctx, 0x353b46);
  [-28, 28].forEach((bx) => {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(32, 3.2, 240), wetQuay);
    bank.position.set(bx, 0.2, 0); bank.receiveShadow = true; root.add(bank);

    const edgeX = bx < 0 ? -12.4 : 12.4;
    const coping = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 240), MAT.stone);
    coping.position.set(edgeX, 1.92, 0); coping.receiveShadow = true; root.add(coping);

    for (let z = -52; z <= 36; z += 11) {
      if (Math.abs(z) < 5) continue;
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.65, 8), MAT.stone);
      bollard.position.set(edgeX + (bx < 0 ? -0.25 : 0.25), 2.25, z); root.add(bollard);

      if (Math.abs(z) % 22 !== 0) {
        const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.4, 6), MAT.darkWood);
        lPost.position.set(edgeX + (bx < 0 ? -0.9 : 0.9), 3.5, z); root.add(lPost);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.08), MAT.darkWood);
        arm.position.set(edgeX + (bx < 0 ? -0.45 : 0.45), 5.05, z); root.add(arm);
        const lan = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), MAT.lantern);
        lan.scale.set(1, 1.32, 1);
        lan.position.set(edgeX + (bx < 0 ? -0.05 : 0.05), 4.72, z); root.add(lan);
        addGlowHalo(ctx, root, edgeX + (bx < 0 ? -0.05 : 0.05), 4.72, z, 0xff8228, 1.9, 0.3);
      }
    }
  });

  // Stepped Stone Water-Landing Jetties (水埠石阶码头)
  [[-12.2, 14], [12.2, -13]].forEach(([jx, jz]) => {
    for (let s = 0; s < 4; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.36, 4.6), MAT.stone);
      step.position.set(jx + (jx < 0 ? s * 0.45 : -s * 0.45), 1.5 - s * 0.36, jz);
      root.add(step);
    }
  });

  // True 3D Carved Stone Arch Maple Bridge (立体单孔石拱枫桥) + Rain-Night Umbrella Pedestrian
  const bridge = createStoneArchBridge(ctx, 26, 5.4, 6.2, MAT.stone, MAT.marble);
  bridge.position.set(0, 0, 0); root.add(bridge);
  const bridgeWalker = createFigure(0x283848, false, true);
  bridgeWalker.position.set(-1.2, 8.12, 0.4);
  bridgeWalker.rotation.y = Math.PI * 0.42;
  root.add(bridgeWalker);

  // 4 Sculpted Stone Bridge-Head Lanterns flanking Maple Bridge approaches (枫桥桥头石灯笼)
  [[-13.4, 3.6], [-13.4, -3.6], [13.4, 3.6], [13.4, -3.6]].forEach(([lx, lz]) => {
    const sl = createBridgeStoneLantern(ctx);
    sl.position.set(lx, 1.8, lz); root.add(sl);
  });

  // Foreground West-Bank Hexagonal Jiangfeng Viewing Pavilion (枫桥江枫亭)
  const pav = createJiangfengPavilion(ctx);
  pav.position.set(-18.2, 1.8, 7.2); root.add(pav);
  registerLantern(root, -18.2, 5.0, 7.2, 1.8, 22, 0xff9a38);

  // Strolling Rain-Night Figures on Canal Quays
  const quayFig1 = createFigure(0x3a2a24, false, true);
  quayFig1.position.set(14.8, 1.8, -6.5); quayFig1.rotation.y = -0.35; root.add(quayFig1);
  const quayFig2 = createFigure(0x2e424e, true, false);
  quayFig2.position.set(-14.6, 1.8, 6.8); quayFig2.rotation.y = Math.PI * 0.55; root.add(quayFig2);

  // Hanshan Temple Complex on West Bank (寒山寺正殿 + 石牌坊山门 + 钟楼 + 五层古塔)
  const temple = createChineseHall(ctx, {
    w: 16, d: 9.5, floors: 2, floorH: 3.2,
    wallMat: MAT.whiteWall, roofMat: MAT.greyTile, plinthH: 0.5,
    plaque: '寒山寺', plaqueBg: '#1d140e', plaqueFg: '#ffe496'
  });
  temple.position.set(-22, 1.8, -16); temple.rotation.y = Math.PI / 2; root.add(temple);

  const gateArch = createHanshanGateArchway(ctx);
  gateArch.position.set(-14.6, 1.8, -15.5); gateArch.rotation.y = Math.PI / 2; root.add(gateArch);

  const { group: bellPav, bell: hanshanBell } = createHanshanBellPavilion(ctx);
  bellPav.position.set(-19.5, 1.8, -31);
  root.add(bellPav);
  registerLantern(root, -19.5, 9.2, -31, 2.2, 28, 0xff9b38);

  const yellowWallMat = new THREE.MeshStandardMaterial({ color: 0xc89a4a, roughness: 0.85 });
  const tWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.6, 20), yellowWallMat);
  tWall.position.set(-15.5, 3.1, -29); root.add(tWall);
  const tWallCap = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.25, 20.4), MAT.greyTile);
  tWallCap.position.set(-15.5, 4.48, -29); root.add(tWallCap);

  const pagoda = createPagoda(ctx, 5, 4.2, 3.4, MAT.whiteWall, MAT.greyTile);
  pagoda.position.set(-28, 1.8, -42); root.add(pagoda);
  registerLantern(root, -26, 12, -38, 2.4, 34);

  // Suzhou Waterside Merchant Row with Horse-Head Firewalls (姑苏枕河粉墙黛瓦街市)
  const eastHouses = [
    { z: -14, w: 14, d: 8.5, f: 2, pq: '姑苏酒肆' },
    { z: -32, w: 12, d: 7.8, f: 2, pq: '枫桥客栈' },
    { z: -48, w: 11, d: 7.4, f: 1, pq: '' },
    { z: 16, w: 12, d: 7.6, f: 2, pq: '寒山茶寮' }
  ];
  eastHouses.forEach((h) => {
    const house = createSuzhouCanalHouse(ctx, h.w, h.d, h.f, h.pq);
    house.position.set(22, 1.8, h.z);
    house.rotation.y = -Math.PI / 2;
    root.add(house);
  });
  registerLantern(root, 18, 6.5, -14, 2.0, 28);
  registerLantern(root, 18, 6.5, -32, 1.8, 26);

  const westFront = createSuzhouCanalHouse(ctx, 11.5, 7.6, 2, '江枫书斋');
  westFront.position.set(-22, 1.8, 19);
  westFront.rotation.y = Math.PI / 2;
  root.add(westFront);

  const wf1 = createWineFlag(ctx, '姑苏春', '#8c2418', '#ffe8ae');
  wf1.group.position.set(16.2, 1.8, -10.5); wf1.group.rotation.y = Math.PI; root.add(wf1.group);
  const wf2 = createWineFlag(ctx, '枫桥客', '#1f364d', '#ffe8ae');
  wf2.group.position.set(16.2, 1.8, -28.5); wf2.group.rotation.y = Math.PI; root.add(wf2.group);

  // Lush Multi-Branch Crimson Autumn Maple Trees (江枫)
  [[-14.2, 18.2], [-14.8, -6.5], [-16.2, -41], [15.5, 9.5], [15.2, -5.5], [16.2, -23.5]].forEach(([mx, mz], i) => {
    const tr = createOrganicTree(ctx, 'maple', 1.05 + (i % 3) * 0.18);
    tr.mesh.position.set(mx, 1.8, mz); root.add(tr.mesh);
  });

  // Authentic Jiangnan Black-Awning Wupeng Boats (江枫渔火乌篷船 + 张继夜泊客船)
  const fBoat1 = createWupengBoat(ctx, { len: 8.8, beam: 2.2, hasScholar: true });
  fBoat1.position.set(4.8, 0, 12.5); fBoat1.rotation.y = -0.18; root.add(fBoat1);
  registerLantern(root, 4.8, 2.8, 16.0, 2.3, 24);

  const fBoat2 = createWupengBoat(ctx, { len: 8.2, beam: 2.1, hasScholar: false });
  fBoat2.position.set(-4.2, 0, -14.5); fBoat2.rotation.y = 0.1; root.add(fBoat2);
  registerLantern(root, -4.2, 2.8, -11.0, 2.1, 24);

  const fBoat3 = createWupengBoat(ctx, { len: 7.4, beam: 1.95, hasScholar: false });
  fBoat3.position.set(3.8, 0, -34); fBoat3.rotation.y = -0.12; root.add(fBoat3);

  // Glowing Autumn Moon + Halo + Gliding Night Crows ("月落乌啼霜满天")
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5.6, 18, 18), new THREE.MeshBasicMaterial({ color: 0xfff3d4 }));
  moon.position.set(-22, 42, -135); root.add(moon);
  addGlowHalo(ctx, root, -22, 42, -133, 0xffebbb, 34.96, 0.36);

  const crowMat = new THREE.MeshBasicMaterial({ color: 0x10151e, side: THREE.DoubleSide });
  const crows = [];
  for (let c = 0; c < 5; c++) {
    const cg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 5).rotateX(Math.PI / 2), crowMat);
    cg.add(body);
    const lWing = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.24), crowMat);
    lWing.position.set(-0.38, 0, 0); lWing.rotation.x = Math.PI / 2; cg.add(lWing);
    const rWing = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.24), crowMat);
    rWing.position.set(0.38, 0, 0); rWing.rotation.x = Math.PI / 2; cg.add(rWing);
    cg.position.set(-16 + c * 6.5, 22 + (c % 3) * 2.2, -52 - c * 4);
    root.add(cg);
    crows.push({ group: cg, lWing, rWing, phase: c * 1.25, baseY: cg.position.y, baseX: cg.position.x });
  }

  // Soft Circular Drifting Crimson Autumn Maple Leaves (柔和飘落红枫叶)
  const leafCount = 130;
  const leafGeo = new THREE.BufferGeometry();
  const leafPos = new Float32Array(leafCount * 3);
  const leafSeed = new Float32Array(leafCount);
  for (let i = 0; i < leafCount; i++) {
    leafPos[i * 3] = (Math.random() - 0.5) * 44;
    leafPos[i * 3 + 1] = 1.5 + Math.random() * 14;
    leafPos[i * 3 + 2] = (Math.random() - 0.5) * 72;
    leafSeed[i] = Math.random() * 6.28;
  }
  leafGeo.setAttribute('position', new THREE.BufferAttribute(leafPos, 3));
  root.add(new THREE.Points(leafGeo, new THREE.PointsMaterial({
    color: 0xe6532e, map: MAT.snowTex, size: 0.44, transparent: true, opacity: 0.88, depthWrite: false
  })));

  // Soft Golden Bokeh Fireflies
  const fCount = 120;
  const fGeo = new THREE.BufferGeometry();
  const fPos = new Float32Array(fCount * 3);
  for (let i = 0; i < fCount; i++) {
    fPos[i * 3] = (Math.random() - 0.5) * 62;
    fPos[i * 3 + 1] = 1.6 + Math.random() * 16;
    fPos[i * 3 + 2] = (Math.random() - 0.5) * 80;
  }
  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  root.add(new THREE.Points(fGeo, new THREE.PointsMaterial({
    color: 0xffa64a, map: MAT.glowTex, size: 0.82, transparent: true, opacity: 0.85,
    depthWrite: false, blending: THREE.AdditiveBlending
  })));

  activeUpdaters.push((t, dt) => {
    fBoat1.position.y = Math.sin(t * 1.4) * 0.06;
    fBoat2.position.y = Math.sin(t * 1.3 + 1.5) * 0.06;
    fBoat3.position.y = Math.sin(t * 1.2 + 2.8) * 0.05;
    hanshanBell.rotation.z = Math.sin(t * 0.85) * 0.04;
    wf1.cloth.rotation.y = Math.sin(t * 2.2) * 0.18;
    wf2.cloth.rotation.y = Math.sin(t * 2.0 + 1.1) * 0.18;

    crows.forEach((cr) => {
      const flap = Math.sin(t * 5.8 + cr.phase) * 0.45;
      cr.lWing.rotation.z = flap;
      cr.rWing.rotation.z = -flap;
      cr.group.position.x = cr.baseX + Math.sin(t * 0.25 + cr.phase) * 8;
      cr.group.position.y = cr.baseY + Math.sin(t * 1.1 + cr.phase) * 0.55;
    });

    const lp = leafGeo.attributes.position.array;
    for (let i = 0; i < leafCount; i++) {
      lp[i * 3 + 1] -= dt * (0.65 + (i % 4) * 0.14);
      lp[i * 3] += Math.sin(t * 1.3 + leafSeed[i]) * dt * 0.6;
      if (lp[i * 3 + 1] < 0.2) {
        lp[i * 3 + 1] = 12 + Math.random() * 4;
        lp[i * 3] = (Math.random() - 0.5) * 44;
      }
    }
    leafGeo.attributes.position.needsUpdate = true;
  });

  // V21.4 Double-Sided Gilt-Frame Cinnabar-Gold "江村枫桥" Carved Plaque & Bridge-Crest Lanterns
  const bridgePqTex = makePlaqueTex('江村枫桥', '#241410', '#ffd982');
  const bridgePqFrame = new THREE.Group();
  const bridgePqFaceMat = new THREE.MeshStandardMaterial({ map: bridgePqTex, roughness: 0.42, metalness: 0.14 });
  const bridgePqSideMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.55, metalness: 0.25 });
  const bridgePlaque = new THREE.Mesh(
    new THREE.BoxGeometry(2.85, 0.90, 0.18),
    [bridgePqSideMat, bridgePqSideMat, bridgePqSideMat, bridgePqSideMat, bridgePqFaceMat, bridgePqFaceMat]
  );
  bridgePqFrame.add(bridgePlaque);
  // Sculpted gilded molding rim + corner rosettes
  const pqRimTop = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.09, 0.24), MAT.goldTrim);
  pqRimTop.position.y = 0.47; bridgePqFrame.add(pqRimTop);
  const pqRimBot = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.09, 0.24), MAT.goldTrim);
  pqRimBot.position.y = -0.47; bridgePqFrame.add(pqRimBot);
  [-1.47, 1.47].forEach((px) => {
    const pqRimSide = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.03, 0.24), MAT.goldTrim);
    pqRimSide.position.x = px; bridgePqFrame.add(pqRimSide);
  });
  // Slight double-sided offset so both canal approaches read clearly without clipping stone parapet
  bridgePqFrame.position.set(0, 7.66, 2.86);
  root.add(bridgePqFrame);
  const bridgePqBack = bridgePqFrame.clone();
  bridgePqBack.position.set(0, 7.66, -2.86);
  bridgePqBack.rotation.y = Math.PI;
  root.add(bridgePqBack);

  [[-5.2, 6.85], [5.2, 6.85]].forEach(([lx, ly]) => {
    [-2.55, 2.55].forEach((lz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.55, 6), MAT.darkWood);
      post.position.set(lx, ly + 0.72, lz); root.add(post);
      const lan = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), MAT.lantern);
      lan.scale.set(1, 1.32, 1); lan.position.set(lx, ly + 1.58, lz); root.add(lan);
      addGlowHalo(ctx, root, lx, ly + 1.58, lz, 0xff9434, 1.79, 0.33);
    });
  });
  registerLantern(root, 0, 8.6, 2.6, 1.7, 22, 0xff9a38);

  // V7.0 Foreground West-Bank Mooring Wupeng Guest Boat & East-Bank Rain-Night Tea Shelter (前景夜泊客船与水埠茶棚)
  const fBoat4 = createWupengBoat(ctx, { len: 8.4, beam: 2.1, hasScholar: true });
  fBoat4.position.set(-5.8, 0, 10.2); fBoat4.rotation.y = 0.24; root.add(fBoat4);
  registerLantern(root, -5.8, 2.6, 13.4, 2.0, 22, 0xff9230);

  const teaShelter = createSuzhouTeaShelter(ctx);
  teaShelter.position.set(16.2, 1.8, 8.2); teaShelter.rotation.y = -Math.PI / 2; root.add(teaShelter);
  const teaGuest = createFigure(0x3a4d5c, false, true);
  teaGuest.position.set(14.5, 1.8, 7.6); teaGuest.rotation.y = -Math.PI / 2; root.add(teaGuest);

  // V7.0 Drifting Autumn Prayer Lotus Lanterns on the Grand Canal (姑苏秋夜祈福莲花水灯)
  const canalLanterns = [];
  for (let i = 0; i < 12; i++) {
    const cl = new THREE.Group();
    const cx = -7.8 + (i % 5) * 3.8 + Math.sin(i * 1.7) * 0.8;
    const cz = -24 + i * 4.2;
    const lotus = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.16, 0.14, 6), MAT.lotusPink);
    lotus.position.y = 0.08; cl.add(lotus);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), MAT.lantern);
    core.position.y = 0.22; cl.add(core);
    addGlowHalo(ctx, cl, 0, 0.24, 0, 0xffa23a, 1.1, 0.29);
    cl.position.set(cx, 0.03, cz);
    root.add(cl);
    canalLanterns.push({ mesh: cl, baseX: cx, z: cz, phase: i * 1.3 });
  }
  activeUpdaters.push((t, dt) => {
    fBoat4.position.y = Math.sin(t * 1.45 + 0.9) * 0.06;
    canalLanterns.forEach((c) => {
      c.z += dt * 0.42;
      if (c.z > 24) c.z = -26;
      c.mesh.position.set(c.baseX + Math.sin(t * 0.7 + c.phase) * 0.4, 0.04 + Math.sin(t * 2.0 + c.phase) * 0.03, c.z);
    });
  });

  // V7.5 Night-Fishing Fire Skiff, Poem Stele Pavilion & Bridge Guardian Stone Beasts (江枫渔火扁舟、诗碑亭与镇水螭首)
  const fishSkiff = createFishingFireSkiff(ctx);
  fishSkiff.position.set(5.4, 0, 3.2);
  fishSkiff.rotation.y = -0.32;
  root.add(fishSkiff);
  activeUpdaters.push((t) => {
    fishSkiff.position.y = Math.sin(t * 1.55 + 0.6) * 0.06;
    fishSkiff.rotation.z = Math.sin(t * 1.2 + 0.6) * 0.028;
  });

  const stelePav = createPoemStelePavilion(ctx);
  stelePav.position.set(-16.2, 1.8, 13.8);
  stelePav.rotation.y = Math.PI * 0.25;
  root.add(stelePav);

  [-3.2, 3.2].forEach((bx) => {
    const chishou = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 0.82), MAT.marble);
    chishou.position.set(bx, 7.38, 2.82); root.add(chishou);
  });

  addSunShafts(ctx, root, 4, 66, 86);
  addMistCloud(ctx, root, 16, 48, 120, 2.0);
  addLayeredMountains(root, 155, 210, 0x162230, 36);

  // V8.0 Suzhou East-Bank Moon-Gate Garden Wall & West-Bank Hanshan Temple Bronze Incense Ding
  const moonGate = createSuzhouMoonGate(ctx);
  moonGate.position.set(16.2, 1.8, 2.2);
  moonGate.rotation.y = -Math.PI * 0.42;
  root.add(moonGate);


  // V8.5 Animated Raindrop Water Ripple Rings, Suzhou Stone Mooring Piers, Overhanging Maples & Skiff Cormorant Props
  const canalRainRipples = [];
  const rippleGeo = new THREE.RingGeometry(0.14, 0.24, 24);
  for (let i = 0; i < 24; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: 0xffe4be,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const ring = new THREE.Mesh(rippleGeo, rMat);
    ring.rotation.x = -Math.PI / 2;
    const rx = -9.6 + ((i * 3.7) % 19.2);
    const rz = -12 + ((i * 2.9) % 28.5);
    ring.position.set(rx, 0.038, rz);
    root.add(ring);
    canalRainRipples.push({ mesh: ring, mat: rMat, phase: (i / 24) * 1.0, speed: 0.48 + (i % 5) * 0.07 });
  }

  // Suzhou stepped bluestone mooring piers on west & east foreground banks
  const westPier = createSuzhouStonePier(ctx, -1);
  westPier.position.set(-12.1, 0, 8.2);
  root.add(westPier);
  const pierScholar = createFigure(0x2c3b4f, false, true);
  pierScholar.position.set(-11.4, 1.66, 8.6);
  pierScholar.rotation.y = Math.PI * 0.42;
  root.add(pierScholar);

  const eastPier = createSuzhouStonePier(ctx, 1);
  eastPier.position.set(12.1, 0, 9.4);
  root.add(eastPier);

  // Overhanging bridge-head crimson maple trees ("江枫渔火")
  const leftBridgeMaple = createOverhangingMaple(ctx, 1);
  leftBridgeMaple.position.set(-12.7, 1.8, 3.8);
  root.add(leftBridgeMaple);
  const rightBridgeMaple = createOverhangingMaple(ctx, -1);
  rightBridgeMaple.position.set(12.7, 1.8, 4.6);
  root.add(rightBridgeMaple);

  // Enrich foreground fishing fire skiff with red-clay tea stove, fish basket & twin cormorants
  const skiffProps = createSkiffFishermanProps(ctx);
  fishSkiff.add(skiffProps.group);

  activeUpdaters.push((t) => {
    canalRainRipples.forEach((r) => {
      const p = (t * r.speed + r.phase) % 1.0;
      const sc = 0.35 + p * 3.1;
      r.mesh.scale.set(sc, sc, 1);
      r.mat.opacity = (1.0 - p) * (1.0 - p) * 0.30;
    });
    skiffProps.ember.scale.y = 0.52 + Math.sin(t * 7.8) * 0.14;
  });


  // V21.4 Organic Palmate 5-Lobed Autumn Maple Leaves (五裂红枫飘叶贴图)
  const mapleLeafCanvas = document.createElement('canvas');
  mapleLeafCanvas.width = 64; mapleLeafCanvas.height = 64;
  const mlCtx = mapleLeafCanvas.getContext('2d');
  mlCtx.clearRect(0, 0, 64, 64);
  mlCtx.fillStyle = '#ffffff';
  mlCtx.beginPath();
  mlCtx.moveTo(32, 56); mlCtx.lineTo(31, 40);
  mlCtx.lineTo(14, 42); mlCtx.lineTo(20, 33);
  mlCtx.lineTo(8, 25);  mlCtx.lineTo(23, 25);
  mlCtx.lineTo(22, 13); mlCtx.lineTo(29, 21);
  mlCtx.lineTo(32, 6);  mlCtx.lineTo(35, 21);
  mlCtx.lineTo(42, 13); mlCtx.lineTo(41, 25);
  mlCtx.lineTo(56, 25); mlCtx.lineTo(44, 33);
  mlCtx.lineTo(50, 42); mlCtx.lineTo(33, 40);
  mlCtx.lineTo(32, 56);
  mlCtx.closePath();
  mlCtx.fill();
  const mapleLeafTex = new THREE.CanvasTexture(mapleLeafCanvas);
  const driftingMapleLeaves = [];
  const v90LeafGeo = new THREE.PlaneGeometry(0.30, 0.30);
  const v90LeafColors = [0xb92c1b, 0xd44b24, 0x8f1e16, 0xdf7b26];
  for (let i = 0; i < 36; i++) {
    const lMat = new THREE.MeshBasicMaterial({
      color: v90LeafColors[i % v90LeafColors.length],
      map: mapleLeafTex,
      alphaTest: 0.25,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.86
    });
    const leaf = new THREE.Mesh(v90LeafGeo, lMat);
    const bx = -13 + (i * 2.1) % 26;
    const by = 2.5 + (i * 1.3) % 10.5;
    const bz = -10 + (i * 1.9) % 24;
    leaf.position.set(bx, by, bz);
    root.add(leaf);
    driftingMapleLeaves.push({ mesh: leaf, bx, bz, y: by, phase: i * 0.72, speed: 0.65 + (i % 4) * 0.14 });
  }

  // East-pier umbrella figure balancing the west-pier scholar
  const eastPierScholar = createFigure(0x52343a, false, true);
  eastPierScholar.position.set(11.4, 1.66, 9.6);
  eastPierScholar.rotation.y = -Math.PI * 0.45;
  root.add(eastPierScholar);

  // Carved stone lotus-bud balustrade finials crowning Maple Bridge parapet
  [-3.8, -1.6, 1.6, 3.8].forEach((fx) => {
    const fy = 6.2 * (1 - (fx / 13) * (fx / 13)) + 2.45;
    [-2.55, 2.55].forEach((fz) => {
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), MAT.marble);
      fin.scale.set(0.88, 1.35, 0.88);
      fin.position.set(fx, fy, fz);
      root.add(fin);
    });
  });

  // Sculpted Suzhou Taihu scholar rock accent beside the East-Bank Moon Gate
  const taihuRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), MAT.stone);
  taihuRock.scale.set(0.85, 1.55, 0.72);
  taihuRock.position.set(14.3, 2.75, 0.4);
  taihuRock.castShadow = true;
  root.add(taihuRock);

  activeUpdaters.push((t, dt) => {
    driftingMapleLeaves.forEach((lf) => {
      lf.y -= dt * lf.speed;
      if (lf.y < 0.25) lf.y = 12.5;
      lf.mesh.position.set(
        lf.bx + Math.sin(t * 1.1 + lf.phase) * 1.4,
        lf.y,
        lf.bz + Math.cos(t * 0.85 + lf.phase) * 0.9
      );
      lf.mesh.rotation.set(t * 1.4 + lf.phase, t * 1.1 + lf.phase, Math.sin(t + lf.phase));
    });
  });


  // V9.5 Moonlit Crows ("月落乌啼"), Hanging Maple-Bridge Arch Lantern & Hanshan Midnight Bell Sound Ripples ("夜半钟声")
  const v95MoonlitCrows = [];
  for (let ci = 0; ci < 5; ci++) {
    const crow = createV95MoonlitCrow();
    crow.scale.setScalar(0.95 + (ci % 2) * 0.16);
    root.add(crow);
    v95MoonlitCrows.push({
      mesh: crow,
      rx: 18 + (ci % 3) * 6.5,
      rz: 12 + (ci % 2) * 5.0,
      cy: 16.5 + (ci % 3) * 1.9,
      speed: 0.24 + (ci % 3) * 0.03,
      phase: (ci / 5) * Math.PI * 2 + 0.4
    });
  }

  // Hanging Suzhou bamboo-ribbed crimson lantern suspended beneath Maple Bridge center arch
  const v95BridgeLantern = new THREE.Group();
  v95BridgeLantern.position.set(0, 7.45, 2.48);
  const v95Cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 6), MAT.darkWood);
  v95Cord.position.y = -0.42; v95BridgeLantern.add(v95Cord);
  const v95Bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), MAT.lantern);
  v95Bulb.scale.set(1.0, 1.32, 1.0); v95Bulb.position.y = -1.02; v95BridgeLantern.add(v95Bulb);
  const v95Tassel = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.34, 6), MAT.crimson);
  v95Tassel.position.y = -1.52; v95BridgeLantern.add(v95Tassel);
  addGlowHalo(ctx, v95BridgeLantern, 0, -1.02, 0, 0xff9434, 1.57, 0.29);
  root.add(v95BridgeLantern);

  // V21.4 Feathered Golden Midnight Bell Sound-Mist (柔化夜半钟声金雾光晕，消除生硬白圈)
  const bellMistCanvas = document.createElement('canvas');
  bellMistCanvas.width = 128; bellMistCanvas.height = 128;
  const bmCtx = bellMistCanvas.getContext('2d');
  const bmGrad = bmCtx.createRadialGradient(64, 64, 42, 64, 64, 62);
  bmGrad.addColorStop(0.0, 'rgba(255, 210, 122, 0.0)');
  bmGrad.addColorStop(0.55, 'rgba(255, 210, 122, 0.32)');
  bmGrad.addColorStop(0.85, 'rgba(255, 198, 96, 0.14)');
  bmGrad.addColorStop(1.0, 'rgba(255, 190, 80, 0.0)');
  bmCtx.fillStyle = bmGrad;
  bmCtx.fillRect(0, 0, 128, 128);
  const bellMistTex = new THREE.CanvasTexture(bellMistCanvas);
  const v95BellWaves = [];
  const v95WaveGeo = new THREE.PlaneGeometry(2.2, 2.2);
  for (let wi = 0; wi < 3; wi++) {
    const wMat = new THREE.MeshBasicMaterial({
      map: bellMistTex, transparent: true, opacity: 0.18, side: THREE.DoubleSide,
      depthWrite: false, blending: THREE.AdditiveBlending
    });
    const wMesh = new THREE.Mesh(v95WaveGeo, wMat);
    wMesh.position.set(-19.5, 9.2, -31);
    wMesh.lookAt(0, 6.0, 18);
    root.add(wMesh);
    v95BellWaves.push({ mesh: wMesh, mat: wMat, phase: wi / 3 });
  }

  activeUpdaters.push((t) => {
    v95MoonlitCrows.forEach((c, idx) => {
      const a = t * c.speed + c.phase;
      c.mesh.position.set(-4 + Math.cos(a) * c.rx, c.cy + Math.sin(t * 1.4 + idx) * 0.6, -20 + Math.sin(a) * c.rz);
      c.mesh.rotation.y = Math.atan2(-Math.sin(a) * c.rx, Math.cos(a) * c.rz);
      c.mesh.rotation.z = -0.14;
      const flap = Math.sin(t * 5.2 + idx * 1.1) * 0.44;
      c.mesh.userData.wL.rotation.z = flap;
      c.mesh.userData.wR.rotation.z = -flap;
    });
    v95BridgeLantern.rotation.z = Math.sin(t * 1.75) * 0.08;
    v95BellWaves.forEach((bw) => {
      const p = (t * 0.22 + bw.phase) % 1.0;
      const sc = 0.8 + p * 6.8;
      bw.mesh.scale.set(sc, sc, 1);
      bw.mat.opacity = (1.0 - p) * (1.0 - p) * 0.22;
    });
  });

  const templeDing = createHanshanIncenseDing(ctx);
  templeDing.position.set(-15.2, 1.8, -9.8);
  root.add(templeDing);

}
