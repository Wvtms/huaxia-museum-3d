import * as THREE from 'three';
import { createRealisticHead, createDrapedArm, createRealisticFigure } from '../assets/humanoid.js';
import { createShaderWater, createWetStreetMat, addSunShafts } from '../engine/shaders.js';
import { createStoneArchBridge, createPagoda, createChineseHall, createCurvedChineseRoof, createPlaque, addGlowHalo } from '../assets/architecture.js';
import { createSongBoat } from '../assets/sculptures.js';
import { createOrganicTree, makeOrganicFoliageGeo, addLayeredMountains, addMistCloud } from '../assets/nature.js';

// Sculpted Organic Evening Hill (夕照山自然山地与石阶)
function createOrganicEveningHill(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Procedural displaced organic lakeside hillside mesh (replaces ugly geometric cone!)
  const w = 68, d = 64, seg = 36;
  const geo = new THREE.PlaneGeometry(w, d, seg, seg).rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const r = Math.hypot(x / 31, z / 28);
    if (r >= 1.0) {
      pos.setY(i, -1.8);
    } else {
      const dome = Math.pow(Math.cos(r * Math.PI * 0.5), 1.35) * 11.8;
      const ridge = (Math.sin(x * 0.14) * Math.cos(z * 0.16) * 1.45 + Math.sin(x * 0.28 + z * 0.22) * 0.55) * (1 - r);
      // Flatten summit plateau smoothly at y = 10.6 for Leifeng Pagoda podium
      const summitFlat = r < 0.26 ? THREE.MathUtils.lerp(10.6, dome + ridge, r / 0.26) : dome + ridge;
      pos.setY(i, summitFlat - 0.6);
    }
  }
  geo.computeVertexNormals();

  const hillMat = new THREE.MeshStandardMaterial({ color: 0x3f5a3c, roughness: 0.92, metalness: 0.04 });
  const hill = new THREE.Mesh(geo, hillMat);
  hill.receiveShadow = true; hill.castShadow = true;
  g.add(hill);

  // V16.5 Carved Sumeru summit retaining terrace + 16-post marble-and-crimson pagoda balustrade & corner stone lanterns
  const terrace = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 10.6, 1.4, 16), MAT.stone);
  terrace.position.y = 10.0; terrace.receiveShadow = true; g.add(terrace);
  const terraceLip = new THREE.Mesh(new THREE.CylinderGeometry(9.55, 9.42, 0.22, 16), MAT.marble);
  terraceLip.position.y = 10.74; g.add(terraceLip);
  const railPosts = 16;
  for (let ri = 0; ri < railPosts; ri++) {
    const a0 = (ri / railPosts) * Math.PI * 2;
    const a1 = ((ri + 1) / railPosts) * Math.PI * 2;
    // Leave front entrance gap facing +Z stairs (around angle ~PI/2 in sin/cos -> z = cos(a), x = sin(a))
    const px = Math.sin(a0) * 9.18, pz = Math.cos(a0) * 9.18;
    const isStairGap = pz > 7.4 && Math.abs(px) < 2.8;
    if (!isStairGap) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.12, 0.24), MAT.marble);
      post.position.set(px, 11.34, pz); g.add(post);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 6), MAT.goldTrim);
      cap.position.set(px, 12.0, pz); g.add(cap);
      // Connect rail to next post if next is also outside stair gap
      const nx = Math.sin(a1) * 9.18, nz = Math.cos(a1) * 9.18;
      if (!(nz > 7.4 && Math.abs(nx) < 2.8)) {
        const mx = (px + nx) * 0.5, mz = (pz + nz) * 0.5;
        const segL = Math.hypot(nx - px, nz - pz);
        const segA = Math.atan2(nx - px, nz - pz);
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, segL), MAT.crimson);
        topRail.position.set(mx, 11.72, mz); topRail.rotation.y = segA; g.add(topRail);
        const lowRail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.42, segL * 0.92), MAT.marble);
        lowRail.position.set(mx, 11.24, mz); lowRail.rotation.y = segA; g.add(lowRail);
      }
      if (ri % 4 === 2) {
        const lBody = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, 0.42, 6), MAT.lantern);
        lBody.position.set(px, 12.32, pz); g.add(lBody);
        const lRoof = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.24, 6), MAT.stone);
        lRoof.position.set(px, 12.64, pz); g.add(lRoof);
        addGlowHalo(ctx, g, px, 12.32, pz, 0xff9a38, 1.57, 0.32);
      }
    }
  }

  // V16.5 Winding stone pilgrimage steps with crimson-gold handrails, lotus-capped stone posts & glowing garden stone lanterns
  for (let s = 0; s < 14; s++) {
    const f = s / 13;
    const stepY = 9.8 - f * 9.2;
    const stepZ = 9.5 + f * 15.5;
    const stepX = -Math.sin(f * Math.PI) * 3.5;
    const st = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.45, 1.28), MAT.stone);
    st.position.set(stepX, stepY, stepZ); st.receiveShadow = true; g.add(st);
    const nosing = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.06, 0.10), MAT.marble);
    nosing.position.set(stepX, stepY + 0.21, stepZ + 0.62); g.add(nosing);
    [-1.72, 1.72].forEach((sx) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 1.32), MAT.stone);
      curb.position.set(stepX + sx, stepY + 0.32, stepZ); g.add(curb);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.14, 1.42), MAT.crimson);
      rail.position.set(stepX + sx, stepY + 0.94, stepZ); g.add(rail);
      const goldCap = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.04, 1.42), MAT.goldTrim);
      goldCap.position.set(stepX + sx, stepY + 1.03, stepZ); g.add(goldCap);
      if (s % 2 === 0) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.15, 0.22), MAT.marble);
        post.position.set(stepX + sx, stepY + 0.62, stepZ); g.add(post);
        const finial = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 6), MAT.goldTrim);
        finial.position.set(stepX + sx, stepY + 1.28, stepZ); g.add(finial);
      }
      // Warm carved stone pilgrimage lanterns at regular intervals flanking the stairs
      if (s === 1 || s === 5 || s === 9 || s === 13) {
        const lx = stepX + sx * 1.18, ly = stepY + 0.22;
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 0.95, 6), MAT.stone);
        ped.position.set(lx, ly + 0.48, stepZ); g.add(ped);
        const chamber = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.34, 6), MAT.lantern);
        chamber.position.set(lx, ly + 1.10, stepZ); g.add(chamber);
        const capRoof = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.20, 6), MAT.stone);
        capRoof.position.set(lx, ly + 1.36, stepZ); g.add(capRoof);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), MAT.goldTrim);
        tip.position.set(lx, ly + 1.50, stepZ); g.add(tip);
        addGlowHalo(ctx, g, lx, ly + 1.10, stepZ, 0xff9a38, 1.23, 0.3);
      }
    });
  }

  // Lush hillside pines & crimson maples framing Leifeng Pagoda
  [
    [-11, 7.2, 7, 'pine', 1.15],
    [12, 6.8, 6, 'pine', 1.25],
    [-14, 5.2, -5, 'maple', 1.1],
    [13, 5.5, -6, 'maple', 1.05],
    [-6, 8.2, 10, 'maple', 0.95],
    [7, 7.8, 11, 'pine', 1.0],
    [-18, 2.8, 12, 'willow', 1.1],
    [17, 3.0, 11, 'willow', 1.05]
  ].forEach(([tx, ty, tz, kind, sc]) => {
    const tr = createOrganicTree(ctx, kind, sc);
    tr.mesh.position.set(tx, ty, tz); g.add(tr.mesh);
  });

  return g;
}

// V26.0 Museum-Grade Three Pools Mirroring the Moon Five-Aperture Stone Pagoda (西湖三潭印月青石五孔透光石塔高模精雕)
let _wlPagodaPlaqueTex = null;
function getWestLakePagodaPlaqueTex() {
  if (_wlPagodaPlaqueTex) return _wlPagodaPlaqueTex;
  const cv = document.createElement('canvas');
  cv.width = 384;
  cv.height = 640;
  const c = cv.getContext('2d');

  // Weathered Jiangnan blue-grey limestone ground
  const bg = c.createLinearGradient(0, 0, 0, 640);
  bg.addColorStop(0, '#5a6164');
  bg.addColorStop(0.5, '#474f52');
  bg.addColorStop(1, '#3d4547');
  c.fillStyle = bg;
  c.fillRect(0, 0, 384, 640);

  // Subtle carved limestone grain & faint moss patina near base
  for (let i = 0; i < 900; i++) {
    c.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.07)';
    c.fillRect((i * 53) % 384, (i * 89) % 640, 3, 2);
  }
  const moss = c.createLinearGradient(0, 500, 0, 640);
  moss.addColorStop(0, 'rgba(62, 86, 60, 0)');
  moss.addColorStop(1, 'rgba(54, 78, 52, 0.42)');
  c.fillStyle = moss;
  c.fillRect(0, 500, 384, 140);

  // Carved double Song-style rectangular frame with cloud-scroll corners
  c.strokeStyle = '#c8b68c';
  c.lineWidth = 8;
  c.strokeRect(20, 20, 344, 600);
  c.strokeStyle = '#2c3234';
  c.lineWidth = 4;
  c.strokeRect(32, 32, 320, 576);
  c.strokeStyle = '#d9c598';
  c.lineWidth = 2.5;
  c.strokeRect(42, 42, 300, 556);

  // Vertical gilded-stone calligraphy: 三 潭 印 月
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const chars = ['三', '潭', '印', '月'];
  c.font = 'bold 92px "Noto Serif SC", "Songti SC", "SimSun", serif';
  chars.forEach((ch, idx) => {
    const cy = 126 + idx * 108;
    // Carved shadow bevel
    c.fillStyle = 'rgba(20, 24, 26, 0.72)';
    c.fillText(ch, 214, cy + 4);
    // Warm gilt-inlaid stone lettering
    c.fillStyle = '#f5dea0';
    c.fillText(ch, 210, cy);
  });

  // Left vertical sub-inscription: 宋元祐四年 苏轼浚湖筑塔
  c.font = '600 28px "Noto Serif SC", "Songti SC", "SimSun", serif';
  c.fillStyle = '#d8ccb0';
  const subChars = ['宋', '元', '祐', '四', '年', ' ', '苏', '轼', '浚', '湖', '筑', '塔'];
  subChars.forEach((ch, idx) => {
    if (ch !== ' ') c.fillText(ch, 94, 96 + idx * 36);
  });

  // Vermilion seal at bottom left: 西湖十景
  c.fillStyle = '#9e261c';
  c.fillRect(70, 524, 48, 56);
  c.strokeStyle = '#ebd098';
  c.lineWidth = 2;
  c.strokeRect(70, 524, 48, 56);
  c.fillStyle = '#f8dfbe';
  c.font = 'bold 18px "Songti SC", serif';
  c.fillText('西湖', 94, 542);
  c.fillText('十景', 94, 564);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  _wlPagodaPlaqueTex = tex;
  return tex;
}

let _wlMoonWindowTex = null;
function getWestLakeMoonWindowTex() {
  if (_wlMoonWindowTex) return _wlMoonWindowTex;
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const c = cv.getContext('2d');
  // Translucent warm Xuan-paper moon aperture lit by an interior candle
  const rad = c.createRadialGradient(128, 138, 12, 128, 128, 124);
  rad.addColorStop(0.0, '#fffdf2');
  rad.addColorStop(0.28, '#ffe9a8');
  rad.addColorStop(0.66, '#f6b858');
  rad.addColorStop(0.92, '#c46c28');
  rad.addColorStop(1.0, '#6a3414');
  c.fillStyle = rad;
  c.fillRect(0, 0, 256, 256);

  // Subtle Xuan-paper fiber texture
  c.strokeStyle = 'rgba(255, 240, 200, 0.14)';
  c.lineWidth = 1;
  for (let i = 0; i < 45; i++) {
    c.beginPath();
    c.moveTo((i * 37) % 256, 0);
    c.lineTo((i * 53 + 40) % 256, 256);
    c.stroke();
  }

  // Soft interior candle-flame teardrop silhouette glowing behind the paper
  const flame = c.createRadialGradient(128, 146, 4, 128, 146, 42);
  flame.addColorStop(0, 'rgba(255, 255, 245, 0.95)');
  flame.addColorStop(0.5, 'rgba(255, 224, 132, 0.45)');
  flame.addColorStop(1, 'rgba(255, 190, 80, 0)');
  c.fillStyle = flame;
  c.beginPath();
  c.ellipse(128, 146, 26, 44, 0, 0, Math.PI * 2);
  c.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  _wlMoonWindowTex = tex;
  return tex;
}

let _wlStonePetalGeo = null;
function getWestLakeStonePetalGeo() {
  if (_wlStonePetalGeo) return _wlStonePetalGeo;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.14, 0.05, 0.17, 0.22, 0.10, 0.36);
  shape.quadraticCurveTo(0.03, 0.44, 0, 0.46);
  shape.quadraticCurveTo(-0.03, 0.44, -0.10, 0.36);
  shape.bezierCurveTo(-0.17, 0.22, -0.14, 0.05, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.011,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.translate(0, 0, -0.018);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const t = Math.max(0, Math.min(1, py / 0.46));
    const cupZ = Math.sin(t * Math.PI) * 0.065 - (px * px) * 0.55;
    pos.setZ(i, pz + cupZ);
  }
  geo.computeVertexNormals();
  _wlStonePetalGeo = geo;
  return geo;
}

function createThreePoolsPagoda(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Authentic weathered Jiangnan blue-grey limestone & mossy waterline stone materials
  const lakeStoneMat = new THREE.MeshStandardMaterial({
    color: 0x7b8282,
    roughness: 0.84,
    metalness: 0.06,
  });
  const carvedStoneMat = new THREE.MeshStandardMaterial({
    color: 0x949a96,
    roughness: 0.78,
    metalness: 0.08,
  });
  const mossyStoneMat = new THREE.MeshStandardMaterial({
    color: 0x566457,
    roughness: 0.90,
    metalness: 0.04,
  });
  const antiqueBronzeMat = new THREE.MeshStandardMaterial({
    color: 0xb89652,
    roughness: 0.38,
    metalness: 0.76,
  });
  const recessDarkMat = new THREE.MeshStandardMaterial({
    color: 0x26221e,
    roughness: 0.88,
  });
  const moonPaneMat = new THREE.MeshStandardMaterial({
    map: getWestLakeMoonWindowTex(),
    emissive: 0xffc864,
    emissiveMap: getWestLakeMoonWindowTex(),
    emissiveIntensity: 1.55,
    roughness: 0.28,
  });
  const plaqueMat = new THREE.MeshStandardMaterial({
    map: getWestLakePagodaPlaqueTex(),
    roughness: 0.68,
    metalness: 0.14,
  });
  const petalGeo = getWestLakeStonePetalGeo();

  // 1. Water-Level Mossy Octagonal Stone Plinth & Luminous Moon-Reflection Ripples (水际苔石基座与印月涟漪)
  const waterPlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.58, 0.24, 8), mossyStoneMat);
  waterPlinth.position.y = -0.02; waterPlinth.receiveShadow = true; g.add(waterPlinth);

  const rippleMat = new THREE.MeshBasicMaterial({ color: 0xffd68a, transparent: true, opacity: 0.26 });
  [1.76, 2.18].forEach((rr, ri) => {
    const rip = new THREE.Mesh(new THREE.RingGeometry(rr - 0.035, rr, 36).rotateX(-Math.PI / 2), rippleMat);
    rip.position.y = 0.015 + ri * 0.004;
    g.add(rip);
  });

  // Multi-tier Hexagonal Carved Stone Sumeru Pedestal (六角青石须弥座)
  const sumeruFoot = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.28, 0.22, 6), lakeStoneMat);
  sumeruFoot.position.y = 0.20; sumeruFoot.castShadow = true; sumeruFoot.receiveShadow = true; g.add(sumeruFoot);
  const sumeruWaist = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.02, 0.34, 6), mossyStoneMat);
  sumeruWaist.position.y = 0.46; sumeruWaist.castShadow = true; g.add(sumeruWaist);
  const sumeruCap = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.14, 0.16, 6), carvedStoneMat);
  sumeruCap.position.y = 0.68; sumeruCap.castShadow = true; g.add(sumeruCap);
  const baseBand = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.028, 6, 6).rotateX(Math.PI / 2), antiqueBronzeMat);
  baseBand.position.y = 0.76; g.add(baseBand);

  // 12 Sculpted Cupped Carved-Stone Upturned Lotus Petals (精雕青石十二瓣仰莲座 - replaces white egg spheres!)
  const lotusDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.62, 0.30, 12), lakeStoneMat);
  lotusDrum.position.y = 0.90; g.add(lotusDrum);
  for (let p = 0; p < 12; p++) {
    const pa = (p / 12) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, carvedStoneMat);
    petal.scale.set(0.92, 0.94, 0.95);
    petal.position.set(Math.sin(pa) * 0.66, 0.74, Math.cos(pa) * 0.66);
    petal.rotation.y = pa;
    petal.rotation.x = 0.38;
    petal.castShadow = true;
    g.add(petal);
  }
  const lotusTopRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.026, 6, 16).rotateX(Math.PI / 2), antiqueBronzeMat);
  lotusTopRing.position.y = 1.06; g.add(lotusTopRing);

  // 2. Hexagonal Carved Stone Shaft with "三潭印月" Inscribed Front Plaque (六面青石塔身与御题石刻)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 1.24, 6), lakeStoneMat);
  shaft.position.y = 1.66; shaft.castShadow = true; g.add(shaft);
  // Upper & lower bronze shaft moldings (leaving center face clear for the "三潭印月" inscription)
  const shaftTopRing = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.022, 6, 6).rotateX(Math.PI / 2), antiqueBronzeMat);
  shaftTopRing.position.y = 2.22; g.add(shaftTopRing);

  // 6 carved corner stone-and-bronze pilasters along shaft edges
  for (let sf = 0; sf < 6; sf++) {
    const sa = (sf / 6) * Math.PI * 2;
    const pilaster = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.22, 6), antiqueBronzeMat);
    pilaster.position.set(Math.sin(sa) * 0.49, 1.66, Math.cos(sa) * 0.49);
    g.add(pilaster);
  }

  // Front inscribed limestone plaque facing viewer (+Z / +X face of hexagonal shaft)
  const plaqueFaceAng = Math.PI / 6; // center of front-right hexagonal face facing default camera
  const plaquePanel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.88, 0.048), plaqueMat);
  plaquePanel.position.set(Math.sin(plaqueFaceAng) * 0.462, 1.66, Math.cos(plaqueFaceAng) * 0.462);
  plaquePanel.rotation.y = plaqueFaceAng;
  g.add(plaquePanel);

  // 3. Sculpted 12-Petal Carved-Stone Lotus Lantern Tray (十二瓣仰莲承灯石盘)
  const trayPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.52, 0.02),
    new THREE.Vector2(0.84, 0.16),
    new THREE.Vector2(0.92, 0.26),
    new THREE.Vector2(0.76, 0.28),
  ];
  const tray = new THREE.Mesh(new THREE.LatheGeometry(trayPts, 18), carvedStoneMat);
  tray.position.y = 2.24; tray.castShadow = true; g.add(tray);
  const trayRim = new THREE.Mesh(new THREE.TorusGeometry(0.90, 0.026, 6, 22).rotateX(Math.PI / 2), antiqueBronzeMat);
  trayRim.position.y = 2.50; g.add(trayRim);
  for (let p = 0; p < 12; p++) {
    const pa = (p / 12) * Math.PI * 2;
    const tp = new THREE.Mesh(petalGeo, lakeStoneMat);
    tp.scale.set(0.68, 0.62, 0.80);
    tp.position.set(Math.sin(pa) * 0.72, 2.28, Math.cos(pa) * 0.72);
    tp.rotation.y = pa;
    tp.rotation.x = 0.65;
    g.add(tp);
  }

  // 4. Spherical Carved Stone Moon-Lantern Chamber with 5 Deep Recessed Candlelit Moon-Windows (五孔印月透光石灯室)
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.70, 24, 18), carvedStoneMat);
  orb.position.y = 2.94; orb.castShadow = true; g.add(orb);

  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + 0.12;
    const winGroup = new THREE.Group();
    winGroup.position.set(Math.sin(ang) * 0.675, 2.94, Math.cos(ang) * 0.675);
    winGroup.rotation.y = ang;
    g.add(winGroup);

    // Beveled carved blue-stone circular window frame protruding cleanly from orb
    const stoneFrame = new THREE.Mesh(new THREE.TorusGeometry(0.242, 0.048, 10, 22), lakeStoneMat);
    stoneFrame.position.z = 0.025;
    winGroup.add(stoneFrame);
    // Fine antique bronze inner bezel
    const bronzeRim = new THREE.Mesh(new THREE.TorusGeometry(0.214, 0.018, 8, 20), antiqueBronzeMat);
    bronzeRim.position.z = 0.056;
    winGroup.add(bronzeRim);
    // Translucent warm candlelit Xuan-paper moon-pane (桃花纸印月窗, seated cleanly proud of r=0.70 orb)
    const moonPane = new THREE.Mesh(new THREE.CircleGeometry(0.212, 20), moonPaneMat);
    moonPane.position.z = 0.044;
    winGroup.add(moonPane);
  }

  // 5. Sweeping Concave Hexagonal Blue-Grey Stone Canopy Roof with 6 Upturned Eaves & Wind-Bells (六角攒尖青石宝盖檐)
  const roofPts = [
    new THREE.Vector2(0.01, 0.86),
    new THREE.Vector2(0.38, 0.56),
    new THREE.Vector2(0.88, 0.22),
    new THREE.Vector2(1.30, 0.04),
    new THREE.Vector2(1.48, 0.16),
    new THREE.Vector2(1.42, 0.22),
  ];
  const roof = new THREE.Mesh(new THREE.LatheGeometry(roofPts, 6), lakeStoneMat);
  roof.position.y = 3.50; roof.castShadow = true; g.add(roof);

  // Underside carved stone eave soffit ring
  const soffit = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 1.32, 0.08, 6), carvedStoneMat);
  soffit.position.y = 3.53; g.add(soffit);

  for (let k = 0; k < 6; k++) {
    const ka = (k / 6) * Math.PI * 2;
    const sx = Math.sin(ka), cz = Math.cos(ka);
    // Sculpted curved stone-and-bronze hip ridge (六角垂脊)
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.20, 4.18, cz * 0.20),
      new THREE.Vector3(sx * 0.82, 3.74, cz * 0.82),
      new THREE.Vector3(sx * 1.44, 3.70, cz * 1.44),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 12, 0.036, 6, false), carvedStoneMat));
    // Upturned carved-stone scroll finial (翘角卷云)
    const scrollTip = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 6), antiqueBronzeMat);
    scrollTip.scale.set(0.9, 1.25, 0.9);
    scrollTip.position.set(sx * 1.45, 3.74, cz * 1.45);
    g.add(scrollTip);
    // Suspended antique bronze wind-bell & crimson silk tassel (风铎朱穗)
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.15, 8), antiqueBronzeMat);
    bell.position.set(sx * 1.36, 3.44, cz * 1.36);
    g.add(bell);
    const bTas = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.16, 6), MAT.crimson);
    bTas.position.set(sx * 1.36, 3.28, cz * 1.36);
    g.add(bTas);
  }

  // 6. Authentic Song-Ming Carved Stone Lotus Seat & Lathe Double-Gourd Spire (仰莲刹座与精雕石葫芦宝顶)
  const spireBaseY = 4.06;
  const lotusPed = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.42, 0.16, 12), carvedStoneMat);
  lotusPed.position.y = spireBaseY; g.add(lotusPed);
  for (let sp = 0; sp < 8; sp++) {
    const sa = (sp / 8) * Math.PI * 2;
    const lp = new THREE.Mesh(petalGeo, carvedStoneMat);
    lp.scale.set(0.42, 0.40, 0.48);
    lp.position.set(Math.sin(sa) * 0.28, spireBaseY - 0.02, Math.cos(sa) * 0.28);
    lp.rotation.y = sa;
    lp.rotation.x = 0.45;
    g.add(lp);
  }
  const crownCollar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 6, 16).rotateX(Math.PI / 2), antiqueBronzeMat);
  crownCollar.position.y = spireBaseY + 0.09; g.add(crownCollar);

  // Continuous sculpted LatheGeometry double-bulb stone gourd spire (精雕葫芦塔刹)
  const gourdPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.18, 0.04),
    new THREE.Vector2(0.25, 0.18),
    new THREE.Vector2(0.22, 0.34),
    new THREE.Vector2(0.11, 0.44),
    new THREE.Vector2(0.18, 0.56),
    new THREE.Vector2(0.16, 0.68),
    new THREE.Vector2(0.06, 0.80),
    new THREE.Vector2(0.01, 0.96),
  ];
  const gourdSpire = new THREE.Mesh(new THREE.LatheGeometry(gourdPts, 20), carvedStoneMat);
  gourdSpire.position.y = spireBaseY + 0.08;
  gourdSpire.castShadow = true;
  g.add(gourdSpire);

  const gourdWaist = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 6, 14).rotateX(Math.PI / 2), antiqueBronzeMat);
  gourdWaist.position.y = spireBaseY + 0.52; g.add(gourdWaist);
  const spireHalo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.020, 8, 20), antiqueBronzeMat);
  spireHalo.position.y = spireBaseY + 0.68; g.add(spireHalo);

  addGlowHalo(ctx, g, 0, 2.94, 0, 0xffb24c, 2.25, 0.34);
  return g;
}

// Blooming West Lake Lotus Pad & Pink Flower Cluster (接天莲叶与映日荷花)
function createLotusCluster(ctx, count = 16, spread = 12) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + (i * 0.73);
    const rad = Math.sqrt((i + 0.5) / count) * spread;
    const lx = Math.cos(ang) * rad;
    const lz = Math.sin(ang) * rad;
    const padR = 0.65 + (i % 4) * 0.22;

    // V22.8 Cupped Wavy Lotus Pad (卷边荷叶) & Double-Tier 14-Petal Sculpted Blooming Lotus (双层14瓣舒展荷花与金蕊莲蓬)
    if (!ctx._westLakeLotusGeos) {
      const padPts = [
        new THREE.Vector2(0.02, 0.00), new THREE.Vector2(0.32, 0.015),
        new THREE.Vector2(0.76, 0.032), new THREE.Vector2(0.96, 0.075), new THREE.Vector2(1.0, 0.095)
      ];
      const padGeo = new THREE.LatheGeometry(padPts, 18, 0, Math.PI * 1.92);
      const petalGeo = new THREE.SphereGeometry(0.15, 8, 6);
      petalGeo.scale(0.64, 1.55, 0.32);
      petalGeo.translate(0, 0.19, 0);
      const podGeo = new THREE.CylinderGeometry(0.095, 0.055, 0.09, 10);
      [padGeo, petalGeo, podGeo].forEach((geo) => { geo.userData = { shared: true }; });
      const outerPetalMat = new THREE.MeshPhysicalMaterial({ color: 0xffdce8, roughness: 0.38, clearcoat: 0.22, emissive: 0x3a1020, emissiveIntensity: 0.14 });
      const innerPetalMat = new THREE.MeshPhysicalMaterial({ color: 0xf696b6, roughness: 0.36, clearcoat: 0.25, emissive: 0x4a1226, emissiveIntensity: 0.18 });
      const podMat = new THREE.MeshStandardMaterial({ color: 0x7ba84e, roughness: 0.72 });
      const padMat2 = new THREE.MeshStandardMaterial({ color: 0x2f633a, roughness: 0.76, side: THREE.DoubleSide });
      ctx._westLakeLotusGeos = { padGeo, petalGeo, podGeo, outerPetalMat, innerPetalMat, podMat, padMat2 };
    }
    const lgS = ctx._westLakeLotusGeos;
    const pad = new THREE.Mesh(lgS.padGeo, i % 2 === 0 ? MAT.lotusGreen : lgS.padMat2);
    pad.scale.set(padR, 1.0, padR);
    pad.position.set(lx, 0.055 + (i % 3) * 0.015, lz);
    pad.rotation.y = ang;
    g.add(pad);

    // Blooming double-tier 14-petal cupped lotus blossom on every 3rd pad
    if (i % 3 === 0) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.56, 6), MAT.lotusGreen);
      stem.position.set(lx, 0.28, lz); g.add(stem);
      const flower = new THREE.Group();
      flower.position.set(lx, 0.54, lz);
      const fScale = 0.92 + (i % 3) * 0.12;
      // Outer ring of 8 graceful open cupped blush-ivory petals
      for (let p = 0; p < 8; p++) {
        const pa = (p / 8) * Math.PI * 2;
        const holder = new THREE.Group();
        holder.rotation.y = pa;
        const petal = new THREE.Mesh(lgS.petalGeo, lgS.outerPetalMat);
        petal.rotation.x = 0.96;
        holder.add(petal);
        flower.add(holder);
      }
      // Inner ring of 6 upright rose-pink petals
      for (let p = 0; p < 6; p++) {
        const pa = ((p + 0.5) / 6) * Math.PI * 2;
        const holder = new THREE.Group();
        holder.rotation.y = pa;
        const petal = new THREE.Mesh(lgS.petalGeo, lgS.innerPetalMat);
        petal.scale.setScalar(0.78);
        petal.rotation.x = 0.46;
        holder.add(petal);
        flower.add(holder);
      }
      // Central emerald lotus seedpod (莲蓬) crowned with golden stamen ring
      const pod = new THREE.Mesh(lgS.podGeo, lgS.podMat);
      pod.position.y = 0.08; flower.add(pod);
      const stamenRing = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.018, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
      stamenRing.position.y = 0.125; flower.add(stamenRing);
      flower.scale.setScalar(fScale);
      g.add(flower);
    }
  }
  return g;
}


// V23.8 High-Poly Graceful Gliding West Lake White Egret with Layered Feather Wings & Crest Plume (西湖振翅白鹭高模)
function createWhiteEgret() {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf9f6ef, emissive: 0xffe6c4, emissiveIntensity: 0.22, roughness: 0.46 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0xece6da, roughness: 0.50 });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xe6a830, roughness: 0.42 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x221e1a, roughness: 0.65 });

  // Streamlined LatheGeometry avian torso
  const bPts = [
    new THREE.Vector2(0.01, -0.36), new THREE.Vector2(0.09, -0.24),
    new THREE.Vector2(0.15, -0.02), new THREE.Vector2(0.14, 0.20),
    new THREE.Vector2(0.08, 0.34), new THREE.Vector2(0.01, 0.38)
  ];
  const bGeo = new THREE.LatheGeometry(bPts, 12);
  bGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bGeo, whiteMat);
  body.scale.set(0.84, 0.78, 1.0);
  g.add(body);

  // Graceful curved neck, head, flowing crest plume & slender golden beak
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02, 0.30),
    new THREE.Vector3(0, 0.09, 0.44),
    new THREE.Vector3(0, 0.14, 0.58)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 8, 0.038, 7, false), whiteMat));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.064, 10, 8), whiteMat);
  head.scale.set(0.84, 0.86, 1.24); head.position.set(0, 0.14, 0.62); g.add(head);
  const crest = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.22, 5).rotateX(-1.35), whiteMat);
  crest.position.set(0, 0.18, 0.48); g.add(crest);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.24, 6).rotateX(Math.PI / 2), beakMat);
  beak.position.set(0, 0.13, 0.80); g.add(beak);
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), whiteMat);
  tail.scale.set(1.25, 0.22, 2.2); tail.position.set(0, -0.01, -0.44); g.add(tail);

  [-0.042, 0.042].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.54, 5).rotateX(Math.PI / 2), legMat);
    leg.position.set(lx, -0.045, -0.60); g.add(leg);
  });

  // Sculpted 5-feather layered gliding wings (replaces flat BoxGeometry)
  const buildWing = (s) => {
    const wg = new THREE.Group();
    const leadEdge = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, 0.06),
      new THREE.Vector3(s * 0.48, 0.06, 0.10),
      new THREE.Vector3(s * 1.04, 0.01, -0.04)
    ]);
    wg.add(new THREE.Mesh(new THREE.TubeGeometry(leadEdge, 8, 0.024, 6, false), whiteMat));
    for (let fi = 0; fi < 5; fi++) {
      const f = fi / 4;
      const blade = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), fi % 2 === 0 ? whiteMat : tipMat);
      blade.scale.set(2.2 + f * 1.8, 0.16, 1.05 - f * 0.22);
      blade.position.set(s * (0.26 + f * 0.20), 0.02, 0.02 - f * 0.09);
      blade.rotation.y = s * (-0.08 - f * 0.14);
      wg.add(blade);
    }
    return wg;
  };
  const wingL = buildWing(-1); wingL.position.set(-0.08, 0.04, 0.05); g.add(wingL);
  const wingR = buildWing(1); wingR.position.set(0.08, 0.04, 0.05); g.add(wingR);
  return { group: g, wingL, wingR };
}

// V6.8 Mid-Lake Huxinting Pavilion Islet (南宋西湖湖心亭小岛)
function createHuxintingIsland(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();

  const bank = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 13.8, 1.4, 14), MAT.stone);
  bank.position.y = 0.35; bank.receiveShadow = true; g.add(bank);
  const bankCoping = new THREE.Mesh(new THREE.CylinderGeometry(11.75, 11.65, 0.20, 14), MAT.marble);
  bankCoping.position.y = 1.08; g.add(bankCoping);
  const turf = new THREE.Mesh(new THREE.CylinderGeometry(10.6, 11.4, 0.55, 14), new THREE.MeshStandardMaterial({ color: 0x3b583a, roughness: 0.92 }));
  turf.position.y = 1.15; g.add(turf);

  // V16.5 Perimeter marble-and-crimson lakeside embankment railing, 4 stone lanterns & timber boat-landing pier
  for (let hi = 0; hi < 14; hi++) {
    const a0 = (hi / 14) * Math.PI * 2;
    const a1 = ((hi + 1) / 14) * Math.PI * 2;
    const px = Math.cos(a0) * 11.2, pz = Math.sin(a0) * 11.2;
    // Leave boat pier entrance gap near angle 0 (+X)
    if (hi === 0 || hi === 13) continue;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.05, 0.22), MAT.marble);
    post.position.set(px, 1.62, pz); g.add(post);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), MAT.goldTrim);
    finial.position.set(px, 2.22, pz); g.add(finial);
    if (hi < 12) {
      const nx = Math.cos(a1) * 11.2, nz = Math.sin(a1) * 11.2;
      const mx = (px + nx) * 0.5, mz = (pz + nz) * 0.5;
      const len = Math.hypot(nx - px, nz - pz);
      const ang = Math.atan2(nx - px, nz - pz);
      const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, len), MAT.crimson);
      rBar.position.set(mx, 2.02, mz); rBar.rotation.y = ang; g.add(rBar);
      // V18.1 Gilded top rail trim along lakeside embankment balustrade (临湖朱栏鎏金顶条)
      const rGold = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.045, len + 0.04), MAT.goldTrim);
      rGold.position.set(mx, 2.09, mz); rGold.rotation.y = ang; g.add(rGold);
    }
    if (hi === 2 || hi === 5 || hi === 8 || hi === 11) {
      const lOrb = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.34, 6), MAT.lantern);
      lOrb.position.set(px, 2.48, pz); g.add(lOrb);
      const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.18, 6), MAT.stone);
      lCap.position.set(px, 2.74, pz); g.add(lCap);
      // V18.1 Gilded stone-lantern finial & base collar ring (湖畔石灯鎏金宝顶与底座金环)
      const lFin = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), MAT.goldTrim);
      lFin.position.set(px, 2.86, pz); g.add(lFin);
      const lBase = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
      lBase.position.set(px, 2.31, pz); g.add(lBase);
      addGlowHalo(ctx, g, px, 2.48, pz, 0xff9d3c, 1.46, 0.32);
    }
  }
  // Timber boat-landing pier extending +X toward Su Causeway with mooring bollards & pier lantern
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.24, 3.2), MAT.warmWood);
  pierDeck.position.set(13.2, 0.88, 0); pierDeck.receiveShadow = true; g.add(pierDeck);
  [-1.35, 1.35].forEach((pz) => {
    [11.4, 13.6, 15.5].forEach((px) => {
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.0, 8), MAT.darkWood);
      pile.position.set(px, 0.35, pz); g.add(pile);
      const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.08, 8), MAT.goldTrim);
      capBand.position.set(px, 1.30, pz); g.add(capBand);
    });
    // V18.1 Crimson-gold pier side railings connecting landing bollards (码头两侧朱金护栏)
    const pierRail = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 0.09), MAT.crimson);
    pierRail.position.set(13.45, 1.26, pz); g.add(pierRail);
    const pierGold = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.036, 0.11), MAT.goldTrim);
    pierGold.position.set(13.45, 1.31, pz); g.add(pierGold);
  });
  const pPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.8, 6), MAT.crimson);
  pPole.position.set(15.5, 2.35, 1.35); g.add(pPole);
  const pLan = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.17, 0.40, 6), MAT.lantern);
  pLan.position.set(15.5, 3.65, 1.35); g.add(pLan);
  const pCap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.18, 6), MAT.goldTrim);
  pCap.position.set(15.5, 3.94, 1.35); g.add(pCap);
  // V18.1 Gilded crown finial & hanging crimson tassel on pier lantern (码头灯笼鎏金顶珠与朱穗)
  const pFin = new THREE.Mesh(new THREE.SphereGeometry(0.072, 6, 6), MAT.goldTrim);
  pFin.position.set(15.5, 4.06, 1.35); g.add(pFin);
  const pTas = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 6), MAT.crimson);
  pTas.position.set(15.5, 3.33, 1.35); g.add(pTas);
  addGlowHalo(ctx, g, 15.5, 3.65, 1.35, 0xff9a38, 1.79, 0.34);

  const pav = createChineseHall(ctx, {
    w: 7.4, d: 7.4, h: 4.8,
    roofMat: MAT.greyTile,
    doubleRoof: true,
    plaqueText: '湖心亭',
    plaqueBg: '#231610'
  });
  pav.position.set(0, 1.4, 0);
  g.add(pav);

  [[-7.8, 1.25, 4.2, 1.05], [7.6, 1.25, 3.8, 1.1], [-1.5, 1.25, -7.8, 1.15]].forEach(([wx, wy, wz, sc]) => {
    const tr = createOrganicTree(ctx, 'willow', sc);
    tr.mesh.position.set(wx, wy, wz); g.add(tr.mesh);
  });

  addGlowHalo(ctx, g, 0, 5.2, 0, 0xffaa42, 4.03, 0.27);
  registerLantern(g, 0, 5.4, 4.2, 1.4, 24, 0xffaa42);
  return g;
}

// V10.1 High-Poly Southern Song Scholar / Lady with Ribbed Oil-Paper Umbrella (南宋文人雅士与油纸伞仕女高模)
function createSongVisitor(ctx, hasUmbrella = false) {
  const isLady = Math.random() > 0.48;
  return createRealisticFigure({
    robeHex: isLady ? 0x9c3c34 : 0x3a5b72,
    style: isLady ? 'tang_lady' : 'song_scholar',
    hasUmbrella,
    carryLantern: !hasUmbrella && Math.random() > 0.55,
    goldMat: ctx.MAT.goldTrim,
    crimsonMat: ctx.MAT.crimson,
    lanternMat: ctx.MAT.lantern,
    darkWoodMat: ctx.MAT.darkWood
  });
}


// V11.0 High-Poly Grand Southern Song Two-Tier Painted Pleasure Barge with Lattice Gesha Doors, Balustrade & Phoenix Prow (南宋西湖双层彩绘画舫高模)
function createGrandSongBarge(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({ color: 0x3b1e15, roughness: 0.86, metalness: 0.06 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x523020, roughness: 0.88, metalness: 0.04 });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.15, 3.75), hullMat);
  hull.position.y = 0.42; hull.castShadow = true; hull.receiveShadow = true; g.add(hull);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.14, 3.88), deckMat);
  deck.position.y = 1.02; g.add(deck);
  // V17.5 Continuous gilded sheer rub-rails along hull sides & crimson-gold stern gallery + imperial pennant (船舷鎏金护条与船尾朱金旗杆)
  [-1.92, 1.92].forEach((hz) => {
    const sheer = new THREE.Mesh(new THREE.BoxGeometry(11.85, 0.09, 0.08), MAT.goldTrim);
    sheer.position.set(0, 0.94, hz); g.add(sheer);
  });
  const sternRail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 3.68), MAT.goldTrim);
  sternRail.position.set(-5.78, 1.56, 0); g.add(sternRail);
  [-1.4, -0.7, 0, 0.7, 1.4].forEach((sz) => {
    const sPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.08), MAT.crimson);
    sPost.position.set(-5.78, 1.30, sz); g.add(sPost);
  });
  const sternMast = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.052, 3.6, 8), MAT.crimson);
  sternMast.position.set(-5.65, 2.82, 0); sternMast.rotation.z = 0.16; g.add(sternMast);
  const sternFinial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), MAT.goldTrim);
  sternFinial.position.set(-5.95, 4.62, 0); g.add(sternFinial);
  const sternFlag = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.52, 0.03), MAT.crimson);
  sternFlag.position.set(-6.45, 4.18, 0); g.add(sternFlag);
  const sternFlagTrim = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.045), MAT.goldTrim);
  sternFlagTrim.position.set(-6.45, 4.44, 0); g.add(sternFlagTrim);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.82, 2.5, 4).rotateY(Math.PI / 4).rotateZ(-Math.PI / 2), hullMat);
  bow.scale.set(1, 0.52, 0.88); bow.position.set(6.75, 0.7, 0); g.add(bow);
  const stern = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.15, 4).rotateY(Math.PI / 4).rotateZ(Math.PI / 2), hullMat);
  stern.scale.set(1, 0.52, 0.88); stern.position.set(-6.55, 0.7, 0); g.add(stern);

  // Sculpted Gilded Phoenix Prow Ornament at Bow (鎏金凤首船艏)
  const prowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(6.8, 0.95, 0),
    new THREE.Vector3(7.65, 1.65, 0),
    new THREE.Vector3(8.15, 2.38, 0)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(prowCurve, 10, 0.14, 8, false), MAT.goldTrim));
  const prowHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), MAT.goldTrim);
  prowHead.scale.set(1.25, 0.9, 0.85); prowHead.position.set(8.28, 2.48, 0); g.add(prowHead);
  // V13.8 Phoenix spread crest wings, hanging silk prow tassel & foredeck scholar tea-table
  [-1, 1].forEach((ws) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.08), MAT.goldTrim);
    wing.position.set(7.72, 1.98, ws * 0.34); wing.rotation.y = ws * 0.45; wing.rotation.z = 0.35; g.add(wing);
  });
  const prowTas = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.56, 6), MAT.crimson);
  prowTas.position.set(8.36, 2.02, 0); g.add(prowTas);
  const bowTable = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 0.92), MAT.crimson);
  bowTable.position.set(4.55, 1.28, 0); g.add(bowTable);
  const bowPot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), MAT.jade);
  bowPot.position.set(4.55, 1.56, 0); g.add(bowPot);
  const bowScholar = createSongVisitor(ctx, false);
  bowScholar.scale.setScalar(0.92);
  bowScholar.position.set(5.28, 1.08, 0.32); bowScholar.rotation.y = Math.PI / 2; g.add(bowScholar);

  // Openwork Crimson-Gold Deck Balustrade around Fore & Aft Deck
  [-1.88, 1.88].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.1, 0.1), MAT.goldTrim);
    rail.position.set(0, 1.56, rz); g.add(rail);
    for (let rx = -5.4; rx <= 5.4; rx += 1.35) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.52, 0.09), MAT.crimson);
      post.position.set(rx, 1.3, rz); g.add(post);
    }
  });

  // Lower Tier Illuminated Banquet Hall with Carved Song Gesha Lattice Windows & Wainscot Panels (一层透光隔扇花窗宴厅)
  const lowerCabin = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.18, 3.16), MAT.windowGlow);
  lowerCabin.position.set(-0.2, 2.14, 0); g.add(lowerCabin);
  // Lower crimson wainscot skirt panel (下槛朱漆裙板)
  const lowerWainscot = new THREE.Mesh(new THREE.BoxGeometry(7.72, 0.68, 3.28), MAT.crimson);
  lowerWainscot.position.set(-0.2, 1.4, 0); g.add(lowerWainscot);
  const wainscotGold = new THREE.Mesh(new THREE.BoxGeometry(7.78, 0.08, 3.34), MAT.goldTrim);
  wainscotGold.position.set(-0.2, 1.76, 0); g.add(wainscotGold);
  for (let i = 0; i < 5; i++) {
    const px = -3.6 + i * 1.7;
    [-1.62, 1.62].forEach((pz) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 2.28, 8), MAT.crimson);
      col.position.set(px, 2.18, pz); g.add(col);
      const colBase = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.025, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
      colBase.position.set(px, 1.12, pz); g.add(colBase);
    });
    // Vertical & horizontal Gesha lattice mullions between columns
    if (i < 4) {
      const midX = px + 0.85;
      [-1.6, 1.6].forEach((pz) => {
        [-0.42, 0, 0.42].forEach((dx) => {
          const vb = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.52, 0.06), MAT.crimson);
          vb.position.set(midX + dx, 2.52, pz); g.add(vb);
        });
        [2.18, 2.68, 3.12].forEach((my) => {
          const hb = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.045, 0.06), MAT.crimson);
          hb.position.set(midX, my, pz); g.add(hb);
        });
      });
    }
  }
  const lowerRoof = createCurvedChineseRoof(ctx, 9.4, 4.45, 0.96, MAT.greyTile, MAT.goldTrim);
  lowerRoof.position.set(-0.2, 3.26, 0); g.add(lowerRoof);

  // Upper Tier Open Viewing Pavilion with Veranda Balustrade, Mullioned Lattice & Sweeping Song Roof (二层观景戏台与回廊栏杆)
  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 3.35), MAT.crimson);
  upperDeck.position.set(-0.2, 3.92, 0); g.add(upperDeck);
  [-1.62, 1.62].forEach((uz) => {
    const uRail = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.09, 0.09), MAT.goldTrim);
    uRail.position.set(-0.2, 4.46, uz); g.add(uRail);
    for (let ux = -3.4; ux <= 3.0; ux += 1.05) {
      const uPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.08), MAT.crimson);
      uPost.position.set(ux, 4.2, uz); g.add(uPost);
    }
  });
  const upperCabin = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.88, 2.46), MAT.windowGlow);
  upperCabin.position.set(-0.2, 4.88, 0); g.add(upperCabin);
  const upperWainscot = new THREE.Mesh(new THREE.BoxGeometry(5.32, 0.55, 2.58), MAT.crimson);
  upperWainscot.position.set(-0.2, 4.24, 0); g.add(upperWainscot);
  const upperWainscotGold = new THREE.Mesh(new THREE.BoxGeometry(5.38, 0.075, 2.64), MAT.goldTrim);
  upperWainscotGold.position.set(-0.2, 4.53, 0); g.add(upperWainscotGold);
  [-2.55, -0.85, 0.85, 2.25].forEach((px) => {
    [-1.28, 1.28].forEach((pz) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.082, 1.98, 8), MAT.crimson);
      col.position.set(px, 4.92, pz); g.add(col);
    });
  });
  [-1.26, 1.26].forEach((pz) => {
    [-1.7, 0, 1.55].forEach((mx) => {
      const vb = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.35, 0.06), MAT.crimson);
      vb.position.set(mx, 5.18, pz); g.add(vb);
    });
    [4.95, 5.45].forEach((my) => {
      const hb = new THREE.Mesh(new THREE.BoxGeometry(5.25, 0.045, 0.06), MAT.crimson);
      hb.position.set(-0.2, my, pz); g.add(hb);
    });
  });
  const upperRoof = createCurvedChineseRoof(ctx, 7.0, 3.65, 1.22, MAT.greyTile, MAT.goldTrim);
  upperRoof.position.set(-0.2, 5.82, 0); g.add(upperRoof);
  // V19.1 Gilded upper veranda corner finials, upper column capitals & top roof ridge pearl on Grand Song Barge
  [[-3.55, -1.62], [3.15, -1.62], [-3.55, 1.62], [3.15, 1.62]].forEach(([fx, fz]) => {
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), MAT.goldTrim);
    fin.position.set(fx, 4.56, fz); g.add(fin);
  });
  [-2.55, -0.85, 0.85, 2.25].forEach((px) => {
    [-1.28, 1.28].forEach((pz) => {
      const cap = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.024, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
      cap.position.set(px, 5.80, pz); g.add(cap);
    });
  });
  const bargePearl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), MAT.goldTrim);
  bargePearl.position.set(-0.2, 7.12, 0); g.add(bargePearl);

  // V13.8 Hanging Hexagonal Silk Palace Lanterns with Gilded Caps & Crimson Tassels
  [[-5.2, 2.45, 0], [5.4, 2.45, 0], [-3.3, 5.58, 1.62], [2.9, 5.58, 1.62], [-3.3, 5.58, -1.62], [2.9, 5.58, -1.62]].forEach(([lx, ly, lz]) => {
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.44, 6), MAT.lantern);
    lantern.position.set(lx, ly, lz); g.add(lantern);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.14, 6), MAT.goldTrim);
    lCap.position.set(lx, ly + 0.28, lz); g.add(lCap);
    const lTas = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), MAT.crimson);
    lTas.position.set(lx, ly - 0.30, lz); g.add(lTas);
    addGlowHalo(ctx, g, lx, ly, lz, 0xff9a38, 1.57, 0.33);
  });
  registerLantern(g, 0, 4.3, 2.5, 1.9, 28, 0xffaa42);

  return g;
}


// V12.3 High-Poly Southern Song Zigzag Lotus-Viewing Bridge & Concave-Eave Waterside Pavilion (曲院风荷九曲水榭桥高模)
function createZigzagLotusBridge(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x5c3c28, roughness: 0.88, metalness: 0.04 });

  const segments = [
    { x1: 0, z1: 0, x2: 3.8, z2: -2.6 },
    { x1: 3.8, z1: -2.6, x2: 6.2, z2: 0.4 },
    { x1: 6.2, z1: 0.4, x2: 9.6, z2: -2.8 }
  ];

  segments.forEach((seg, idx) => {
    const dx = seg.x2 - seg.x1, dz = seg.z2 - seg.z1;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const mx = (seg.x1 + seg.x2) * 0.5, mz = (seg.z1 + seg.z2) * 0.5;

    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.2, len + 0.32), deckMat);
    plank.position.set(mx, 0.92, mz); plank.rotation.y = ang; plank.receiveShadow = true; g.add(plank);
    // Side curb beams & carved lower rail + upper crimson handrail with balusters
    [-0.74, 0.74].forEach((rx) => {
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, len + 0.26), MAT.crimson);
      topRail.position.set(mx + Math.cos(ang) * rx, 1.66, mz - Math.sin(ang) * rx);
      topRail.rotation.y = ang; g.add(topRail);
      // V18.1 Gilded top handrail cap along zigzag bridge segments (九曲桥鎏金护栏顶盖)
      const topGold = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.042, len + 0.28), MAT.goldTrim);
      topGold.position.set(mx + Math.cos(ang) * rx, 1.73, mz - Math.sin(ang) * rx);
      topGold.rotation.y = ang; g.add(topGold);
      const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, len + 0.24), MAT.warmWood);
      midRail.position.set(mx + Math.cos(ang) * rx, 1.32, mz - Math.sin(ang) * rx);
      midRail.rotation.y = ang; g.add(midRail);
      for (let b = 0.22; b < 0.82; b += 0.28) {
        const bx = seg.x1 + dx * b + Math.cos(ang) * rx;
        const bz = seg.z1 + dz * b - Math.sin(ang) * rx;
        const bal = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.06), MAT.crimson);
        bal.position.set(bx, 1.32, bz); g.add(bal);
      }
    });

    // Twin cylindrical stone piers & carved lotus-bud corner newel posts
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.35, 0.58), MAT.stone);
    pier.position.set(seg.x2, 0.25, seg.z2); pier.rotation.y = ang; g.add(pier);
    [-0.74, 0.74].forEach((rx) => {
      const postX = seg.x2 + Math.cos(ang) * rx;
      const postZ = seg.z2 - Math.sin(ang) * rx;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.92, 0.15), MAT.crimson);
      post.position.set(postX, 1.42, postZ); g.add(post);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), MAT.goldTrim);
      cap.position.set(postX, 1.94, postZ); g.add(cap);
    });
    // Small warm stone lantern on zigzag elbow
    if (idx === 0 || idx === 1) {
      const lx = seg.x2 + Math.cos(ang) * 0.74;
      const lz = seg.z2 - Math.sin(ang) * 0.74;
      const lOrb = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.10, 0.24, 6), MAT.lantern);
      lOrb.position.set(lx, 2.12, lz); g.add(lOrb);
      const lRoof = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.14, 6), MAT.greyTile);
      lRoof.position.set(lx, 2.30, lz); g.add(lRoof);
      addGlowHalo(ctx, g, lx, 2.12, lz, 0xffaa42, 1.05, 0.25);
    }
  });

  // Hexagonal Song waterside lotus-viewing pavilion with Meirenkao benches, dougong & sweeping concave double-eave roof
  const px = 9.6, pz = -2.8;
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.68, 1.25, 6), MAT.stone);
  plat.position.set(px, 0.42, pz); plat.receiveShadow = true; g.add(plat);
  const platRim = new THREE.Mesh(new THREE.CylinderGeometry(3.36, 3.36, 0.16, 6), MAT.marble);
  platRim.position.set(px, 1.08, pz); g.add(platRim);
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 3.12, 0.14, 6), deckMat);
  floor.position.set(px, 1.18, pz); g.add(floor);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const cx = px + Math.cos(a) * 2.38, cz = pz + Math.sin(a) * 2.38;
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.22, 8), MAT.marble);
    plinth.position.set(cx, 1.32, cz); g.add(plinth);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.132, 3.1, 8), MAT.crimson);
    col.position.set(cx, 2.86, cz); col.castShadow = true; g.add(col);
    const dg = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.38), MAT.dougong);
    dg.position.set(cx, 4.26, cz); g.add(dg);
    // Jiangnan Meirenkao waterside bench on 5 sides (leaving bridge entrance open)
    const midA = a + Math.PI / 6;
    if (i !== 2) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 0.42), MAT.crimson);
      bench.position.set(px + Math.cos(midA) * 2.08, 1.56, pz + Math.sin(midA) * 2.08);
      bench.rotation.y = -midA + Math.PI / 2; g.add(bench);
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.48, 0.08), MAT.warmWood);
      back.position.set(px + Math.cos(midA) * 2.30, 1.84, pz + Math.sin(midA) * 2.30);
      back.rotation.y = -midA + Math.PI / 2; g.add(back);
    }
    if (i % 2 === 0) {
      const ex = px + Math.cos(a) * 3.35, ez = pz + Math.sin(a) * 3.35;
      const eLan = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.28, 6), MAT.lantern);
      eLan.position.set(ex, 3.92, ez); g.add(eLan);
      // V18.1 Gilded cap & base ring on hexagonal lotus pavilion eave lanterns (六角水榭檐灯金顶金环)
      const eCap = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.11, 6), MAT.goldTrim);
      eCap.position.set(ex, 4.10, ez); g.add(eCap);
      const eRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.02, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
      eRing.position.set(ex, 3.78, ez); g.add(eRing);
    }
  }

  // Sweeping concave hexagonal Song roof (反宇飞檐六角攒尖顶) using LatheGeometry
  const lowerRoofPts = [
    new THREE.Vector2(4.15, 0.0), new THREE.Vector2(3.38, 0.34),
    new THREE.Vector2(2.38, 0.92), new THREE.Vector2(1.42, 1.48)
  ];
  const lowerRoof = new THREE.Mesh(new THREE.LatheGeometry(lowerRoofPts, 6), MAT.greyTile);
  lowerRoof.position.set(px, 4.18, pz); lowerRoof.castShadow = true; g.add(lowerRoof);
  const upperRoofPts = [
    new THREE.Vector2(2.65, 0.0), new THREE.Vector2(1.88, 0.36),
    new THREE.Vector2(0.92, 0.94), new THREE.Vector2(0.08, 1.56)
  ];
  const upperRoof = new THREE.Mesh(new THREE.LatheGeometry(upperRoofPts, 6), MAT.greyTile);
  upperRoof.position.set(px, 5.42, pz); upperRoof.castShadow = true; g.add(upperRoof);
  // V18.1 Six curved gilded bronze hip-ridge ribs along both hexagonal pavilion roofs (六角攒尖双檐鎏金垂脊)
  for (let ri = 0; ri < 6; ri++) {
    const phi = (ri / 6) * Math.PI * 2;
    const s = Math.sin(phi), c = Math.cos(phi);
    const lowCurve = new THREE.CatmullRomCurve3(lowerRoofPts.map(pt => new THREE.Vector3(px + pt.x * s, 4.18 + pt.y + 0.05, pz + pt.x * c)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lowCurve, 8, 0.058, 5, false), MAT.goldTrim));
    const upCurve = new THREE.CatmullRomCurve3(upperRoofPts.map(pt => new THREE.Vector3(px + pt.x * s, 5.42 + pt.y + 0.05, pz + pt.x * c)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(upCurve, 8, 0.052, 5, false), MAT.goldTrim));
  }
  const spirePts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.26, 0.14),
    new THREE.Vector2(0.16, 0.42), new THREE.Vector2(0.22, 0.62), new THREE.Vector2(0.02, 0.98)
  ];
  const finial = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 10), MAT.goldTrim);
  finial.position.set(px, 6.92, pz); g.add(finial);

  // Warm hanging octagonal silk lantern inside water pavilion
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.46, 8), MAT.lantern);
  lantern.position.set(px, 3.72, pz); g.add(lantern);
  addGlowHalo(ctx, g, px, 3.72, pz, 0xffaa42, 2.13, 0.33);
  registerLantern(g, px, 3.72, pz, 1.5, 22, 0xffaa42);

  // Blooming lotus pads cradling the water pavilion
  const lotus = createLotusCluster(ctx, 14, 6.2);
  lotus.position.set(px + 0.8, 0, pz + 1.2); g.add(lotus);

  return g;
}

// V11.4 High-Poly Southern Song Double-Eave Hexagonal Sunset Viewing Pavilion with Meirenkao Benches (夕照山重檐六角美人靠夕照亭高模)
function createEveningHillHalfwayPavilion(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.7, 1.4, 6), MAT.stone);
  plinth.position.y = 0.4; plinth.receiveShadow = true; plinth.castShadow = true; g.add(plinth);
  const plinthRim = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 0.16, 6), MAT.marble);
  plinthRim.position.y = 1.12; g.add(plinthRim);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const cx = Math.cos(a) * 2.42, cz = Math.sin(a) * 2.42;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.135, 3.2, 8), MAT.crimson);
    col.position.set(cx, 2.72, cz); col.castShadow = true; g.add(col);
    // V18.6 Gilded base & capital collars on Evening Hill pavilion columns (夕照山半山亭朱柱上下金箍)
    [1.24, 3.98].forEach((cy) => {
      const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.025, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
      cRing.position.set(cx, cy, cz); g.add(cRing);
    });
    const dg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.42), MAT.dougong);
    dg.position.set(cx, 4.18, cz); g.add(dg);
    // Jiangnan Meirenkao (吴王靠/美人靠) seat + angled backrest railing between columns
    const midA = a + Math.PI / 6;
    if (i !== 1) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.16, 0.46), MAT.crimson);
      bench.position.set(Math.cos(midA) * 2.16, 1.48, Math.sin(midA) * 2.16);
      bench.rotation.y = -midA + Math.PI / 2; g.add(bench);
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.56, 0.08), MAT.warmWood);
      back.position.set(Math.cos(midA) * 2.38, 1.80, Math.sin(midA) * 2.38);
      back.rotation.y = -midA + Math.PI / 2; g.add(back);
      // V18.6 Gilded top handrail cap along Meirenkao backrest (美人靠鎏金扶手压条)
      const backGold = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.05, 0.11), MAT.goldTrim);
      backGold.position.set(Math.cos(midA) * 2.38, 2.10, Math.sin(midA) * 2.38);
      backGold.rotation.y = -midA + Math.PI / 2; g.add(backGold);
    }
    // V13.8 Gilded hip-ridge corner finials & 6 hanging hexagonal palace lanterns with warm glow
    const eFinial = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 6), MAT.goldTrim);
    eFinial.position.set(Math.cos(a) * 4.05, 4.30, Math.sin(a) * 4.05); g.add(eFinial);
    const eLan = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.38, 6), MAT.lantern);
    eLan.position.set(Math.cos(a) * 3.65, 3.76, Math.sin(a) * 3.65); g.add(eLan);
    const eCap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.12, 6), MAT.goldTrim);
    eCap.position.set(Math.cos(a) * 3.65, 4.00, Math.sin(a) * 3.65); g.add(eCap);
    // V18.6 Crimson silk tassels on Evening Hill pavilion hanging eave lanterns (半山亭檐灯朱红流苏)
    const eTas = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.22, 6), MAT.crimson);
    eTas.position.set(Math.cos(a) * 3.65, 3.46, Math.sin(a) * 3.65); g.add(eTas);
    if (i % 2 === 0) {
      addGlowHalo(ctx, g, Math.cos(a) * 3.65, 3.76, Math.sin(a) * 3.65, 0xffa63e, 1.34, 0.27);
    }
  }

  // Swept concave hexagonal double-eave pagoda roof using LatheGeometry + 6 gilded hip ridges
  const lowerPts = [
    new THREE.Vector2(4.25, 0.0), new THREE.Vector2(3.45, 0.35),
    new THREE.Vector2(2.45, 0.95), new THREE.Vector2(1.45, 1.55)
  ];
  const roofLower = new THREE.Mesh(new THREE.LatheGeometry(lowerPts, 6), MAT.greyTile);
  roofLower.position.y = 4.12; roofLower.castShadow = true; g.add(roofLower);
  const upperPts = [
    new THREE.Vector2(2.85, 0.0), new THREE.Vector2(2.05, 0.38),
    new THREE.Vector2(1.05, 1.02), new THREE.Vector2(0.08, 1.72)
  ];
  const roofUpper = new THREE.Mesh(new THREE.LatheGeometry(upperPts, 6), MAT.goldTile);
  roofUpper.position.y = 5.42; roofUpper.castShadow = true; g.add(roofUpper);
  // V18.6 Six curved gilded bronze hip-ridge ribs along both hexagonal pavilion roofs (夕照山半山亭双檐六角鎏金垂脊)
  for (let ri = 0; ri < 6; ri++) {
    const phi = (ri / 6) * Math.PI * 2;
    const s = Math.sin(phi), c = Math.cos(phi);
    const lowR = new THREE.CatmullRomCurve3(lowerPts.map(pt => new THREE.Vector3(pt.x * s, 4.12 + pt.y + 0.05, pt.x * c)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lowR, 8, 0.062, 5, false), MAT.goldTrim));
    const upR = new THREE.CatmullRomCurve3(upperPts.map(pt => new THREE.Vector3(pt.x * s, 5.42 + pt.y + 0.05, pt.x * c)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(upR, 8, 0.055, 5, false), MAT.goldTrim));
  }
  const spirePts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.28, 0.12),
    new THREE.Vector2(0.18, 0.42), new THREE.Vector2(0.24, 0.65), new THREE.Vector2(0.02, 1.05)
  ];
  const finial = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 10), MAT.goldTrim);
  finial.position.y = 7.08; g.add(finial);

  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), MAT.lantern);
  lantern.position.y = 3.58; g.add(lantern);
  addGlowHalo(ctx, g, 0, 3.58, 0, 0xffaa42, 2.02, 0.32);
  registerLantern(g, 0, 3.6, 0, 1.4, 20, 0xffaa42);

  // V13.8 Carved octagonal marble tea-table & drum stools inside pavilion
  const sTable = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.42, 0.68, 8), MAT.marble);
  sTable.position.set(0.35, 1.48, 0); g.add(sTable);
  const sPot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), MAT.jade);
  sPot.position.set(0.35, 1.90, 0); g.add(sPot);
  // Southern Song poet admiring sunset from the pavilion
  const poet = createSongVisitor(ctx, false);
  poet.position.set(-0.4, 1.1, 0.5); poet.rotation.y = -0.5; g.add(poet);

  return g;
}


// V8.3 Southern Song Pinghu Qiuyue Lakeside Water Pavilion Islet (南宋西湖平湖秋月水阁)
function createPinghuQiuyuePavilion(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();

  // Carved stone lakeside islet terrace & waterside viewing deck
  const bank = new THREE.Mesh(new THREE.CylinderGeometry(10.2, 12.2, 1.5, 14), MAT.stone);
  bank.position.y = 0.45; bank.receiveShadow = true; g.add(bank);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.35, 8.8), MAT.darkWood);
  deck.position.set(-2.4, 1.25, 2.2); deck.receiveShadow = true; g.add(deck);

  // Two-story Southern Song lakeside pavilion with glowing lattice screens
  const pav = createChineseHall(ctx, {
    w: 8.8, d: 6.4, floors: 2, floorH: 3.1,
    wallMat: MAT.plaster, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
    doubleEave: true, plinthH: 0.45, plinthMat: MAT.stone, eaveLanterns: true,
    plaque: '平湖秋月', plaqueBg: '#182428', plaqueFg: '#ffe79e'
  });
  pav.position.set(0.6, 1.2, -0.5);
  pav.rotation.y = -0.52;
  g.add(pav);

  // Flanking lakeside weeping willows & red maples
  [[-6.8, 1.2, -3.5, 'willow', 1.1], [6.5, 1.2, 2.2, 'maple', 1.05], [4.2, 1.2, -6.2, 'willow', 1.15]].forEach(([tx, ty, tz, kind, sc]) => {
    const tr = createOrganicTree(ctx, kind, sc);
    tr.mesh.position.set(tx, ty, tz); g.add(tr.mesh);
  });

  // V13.3 Lakeside Carved Timber Deck Balustrade + Hexagonal Stone Pagoda Pier Lantern (平湖秋月临水栏杆与六角石灯幢)
  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.10, 0.10), MAT.crimson);
  frontRail.position.set(-2.4, 2.15, 6.52); g.add(frontRail);
  // V18.6 Gilded top handrail trim & twin lakeside return railings on Pinghu Qiuyue viewing deck (平湖秋月观景台三面朱金栏杆)
  const frontGold = new THREE.Mesh(new THREE.BoxGeometry(11.44, 0.045, 0.13), MAT.goldTrim);
  frontGold.position.set(-2.4, 2.22, 6.52); g.add(frontGold);
  [-8.05, 3.25].forEach((sx) => {
    const sRail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 8.6), MAT.crimson);
    sRail.position.set(sx, 2.15, 2.22); g.add(sRail);
    const sGold = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, 8.64), MAT.goldTrim);
    sGold.position.set(sx, 2.22, 2.22); g.add(sGold);
    [-1.8, 0.8, 3.4, 6.0].forEach((sz) => {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.84, 0.12), MAT.crimson);
      sp.position.set(sx, 1.78, sz); g.add(sp);
      const sb = new THREE.Mesh(new THREE.SphereGeometry(0.082, 6, 6), MAT.goldTrim);
      sb.position.set(sx, 2.28, sz); g.add(sb);
    });
  });
  // V14.3 Lower waist rail & gilded lotus finial buds atop deck balustrade posts (临水栏杆下横枋与鎏金望柱头)
  const midRail = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.065, 0.075), MAT.goldTrim);
  midRail.position.set(-2.4, 1.66, 6.52); g.add(midRail);
  for (let rx = -7.8; rx <= 3.0; rx += 1.8) {
    const rp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.84, 0.12), MAT.crimson);
    rp.position.set(rx, 1.78, 6.52); g.add(rp);
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), MAT.goldTrim);
    bud.position.set(rx, 2.28, 6.52); g.add(bud);
    const budRing = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 6, 10), MAT.goldTrim);
    budRing.rotation.x = Math.PI / 2; budRing.position.set(rx, 2.21, 6.52); g.add(budRing);
  }
  const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.36, 6), MAT.stone);
  pBase.position.set(-7.2, 1.56, 5.2); g.add(pBase);
  const pBaseCollar = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.026, 6, 6), MAT.goldTrim);
  pBaseCollar.rotation.x = Math.PI / 2; pBaseCollar.position.set(-7.2, 1.74, 5.2); g.add(pBaseCollar);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.95, 6), MAT.stone);
  post.position.set(-7.2, 2.68, 5.2); g.add(post);
  const pPostRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 6, 6), MAT.goldTrim);
  pPostRing.rotation.x = Math.PI / 2; pPostRing.position.set(-7.2, 2.68, 5.2); g.add(pPostRing);
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.48, 6), MAT.lantern);
  lamp.position.set(-7.2, 3.86, 5.2); g.add(lamp);
  [3.62, 4.10].forEach((ly) => {
    const lRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 6, 6), MAT.goldTrim);
    lRing.rotation.x = Math.PI / 2; lRing.position.set(-7.2, ly, 5.2); g.add(lRing);
  });
  const pCapPts = [new THREE.Vector2(0.52, 0.0), new THREE.Vector2(0.28, 0.22), new THREE.Vector2(0.02, 0.46)];
  const pCap = new THREE.Mesh(new THREE.LatheGeometry(pCapPts, 6), MAT.stone);
  pCap.position.set(-7.2, 4.10, 5.2); g.add(pCap);
  const pFinial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), MAT.goldTrim);
  pFinial.position.set(-7.2, 4.60, 5.2); g.add(pFinial);
  addGlowHalo(ctx, g, -7.2, 3.86, 5.2, 0xffaa42, 2.02, 0.33);
  registerLantern(g, 0, 5.6, 2.2, 1.6, 28, 0xffaa42);
  return g;
}

// V24.8 Museum-Grade Southern Song Curved-Hull Woven-Bamboo Lotus-Picking Skiff with Lattice Cabin, Blooming Lotus Basket & Hexagonal Silk Lantern (南宋临安西湖曲艏乌篷采莲画舟高模)
function createWovenBambooCanopyTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g2 = c.getContext('2d');

  // Deep oil-lacquered Jiangnan woven bamboo base
  g2.fillStyle = '#3b2416';
  g2.fillRect(0, 0, 512, 256);

  // Diagonal herringbone woven bamboo strips (人字纹竹篾编织)
  const step = 16;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 512; x += step) {
      const parity = ((x / step) + (y / step)) % 2 === 0;
      g2.fillStyle = parity ? '#5a3922' : '#472c1a';
      g2.fillRect(x + 1, y + 1, step - 2, step - 2);
      g2.fillStyle = parity ? '#70492c' : '#2d1a0f';
      if (parity) {
        g2.fillRect(x + 2, y + 2, step - 4, 3);
      } else {
        g2.fillRect(x + 2, y + 2, 3, step - 4);
      }
    }
  }
  // Longitudinal bamboo lath battens
  for (let y = 16; y < 256; y += 32) {
    g2.fillStyle = 'rgba(22, 12, 7, 0.55)';
    g2.fillRect(0, y, 512, 3);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.needsUpdate = true;
  return tex;
}

function createLoftedSongSkiffHullGeo() {
  // Smooth 22-station lofted Jiangnan hull from stern (-3.05) to upturned prow (+3.18)
  const stations = 22;
  const ringPts = 9; // port gunwale -> keel -> starboard gunwale
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= stations; i++) {
    const u = i / stations; // 0 = stern, 1 = prow
    const x = -3.05 + u * 6.23;
    // Beam width profile: pointed graceful prow & tapered stern
    const beam = Math.pow(Math.sin(u * Math.PI), 0.68) * 0.86 + 0.08 * Math.sin(u * Math.PI);
    // Graceful Jiangnan rocker curve: sweeps up toward bow and stern
    const endCurve = Math.pow(Math.abs(u - 0.48) * 2.0, 2.25);
    const keelY = 0.02 + endCurve * 0.48;
    const gunwaleY = 0.54 + endCurve * 0.34 + (u > 0.5 ? (u - 0.5) * 0.14 : 0);

    for (let j = 0; j < ringPts; j++) {
      const v = j / (ringPts - 1); // 0..1 across cross-section
      const ang = (v - 0.5) * Math.PI; // -pi/2 .. +pi/2
      const z = Math.sin(ang) * beam;
      const depthFrac = Math.pow(Math.cos(ang), 0.78);
      const y = gunwaleY - depthFrac * (gunwaleY - keelY);
      positions.push(x, y, z);
      uvs.push(u * 3.0, v);
    }
  }
  for (let i = 0; i < stations; i++) {
    for (let j = 0; j < ringPts - 1; j++) {
      const a = i * ringPts + j;
      const b = (i + 1) * ringPts + j;
      const c = (i + 1) * ringPts + (j + 1);
      const d = i * ringPts + (j + 1);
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

function createLotusPickingSkiff(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const hullWoodMat = new THREE.MeshStandardMaterial({
    color: 0x52311e, roughness: 0.68, metalness: 0.06, side: THREE.DoubleSide
  });
  const cedarDeckMat = new THREE.MeshStandardMaterial({ color: 0x875b39, roughness: 0.72, metalness: 0.04 });
  const crimsonLacquerMat = new THREE.MeshStandardMaterial({ color: 0x8c2018, roughness: 0.42, metalness: 0.08 });
  const wovenBambooMat = new THREE.MeshStandardMaterial({
    map: createWovenBambooCanopyTexture(), roughness: 0.76, metalness: 0.04, side: THREE.DoubleSide
  });
  const warmCabinGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd27a, emissive: 0xff9b32, emissiveIntensity: 1.55, roughness: 0.35
  });
  const celadonMat = new THREE.MeshStandardMaterial({ color: 0x729d86, roughness: 0.24, metalness: 0.10 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e6f46, roughness: 0.52, side: THREE.DoubleSide });
  const petalPinkMat = new THREE.MeshStandardMaterial({ color: 0xf6b2b8, roughness: 0.44, side: THREE.DoubleSide });

  // 1. Smooth Lofted Curved Jiangnan Planked Hull (流线型曲艏攒板船体)
  const hullMesh = new THREE.Mesh(createLoftedSongSkiffHullGeo(), hullWoodMat);
  hullMesh.castShadow = true; hullMesh.receiveShadow = true; g.add(hullMesh);

  // Fitted tapered cedar-plank interior deck (zero box corners sticking out!)
  const deckPts = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16;
    const x = -2.45 + u * 4.95;
    const w = Math.pow(Math.sin(((x + 3.05) / 6.23) * Math.PI), 0.68) * 0.76;
    deckPts.push(new THREE.Vector2(x, w));
  }
  const deckShape = new THREE.Shape();
  deckShape.moveTo(deckPts[0].x, deckPts[0].y);
  for (let i = 1; i < deckPts.length; i++) deckShape.lineTo(deckPts[i].x, deckPts[i].y);
  for (let i = deckPts.length - 1; i >= 0; i--) deckShape.lineTo(deckPts[i].x, -deckPts[i].y);
  deckShape.closePath();
  const deckGeo = new THREE.ExtrudeGeometry(deckShape, { depth: 0.06, bevelEnabled: false });
  deckGeo.rotateX(Math.PI / 2);
  const deck = new THREE.Mesh(deckGeo, cedarDeckMat);
  deck.position.y = 0.48; deck.receiveShadow = true; g.add(deck);

  // Curved crimson-lacquer & gilded gunwale sheer rails along both sides (朱漆鎏金舷边护条)
  [-1, 1].forEach((s) => {
    const railCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.04, 0.82, s * 0.14),
      new THREE.Vector3(-1.85, 0.60, s * 0.64),
      new THREE.Vector3(0.00, 0.54, s * 0.86),
      new THREE.Vector3(1.85, 0.64, s * 0.64),
      new THREE.Vector3(3.16, 0.94, s * 0.12)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(railCurve, 22, 0.048, 8, false), crimsonLacquerMat));

    const goldTrimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.98, 0.77, s * 0.16),
      new THREE.Vector3(-1.85, 0.54, s * 0.67),
      new THREE.Vector3(0.00, 0.48, s * 0.89),
      new THREE.Vector3(1.85, 0.58, s * 0.67),
      new THREE.Vector3(3.10, 0.88, s * 0.14)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(goldTrimCurve, 20, 0.018, 6, false), MAT.goldTrim));
  });

  // Sculpted crimson-and-gold upturned prow stempost & stern transom cap (朱金翘艏船头饰)
  const prowPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.24), crimsonLacquerMat);
  prowPost.position.set(3.12, 0.92, 0); prowPost.rotation.z = -0.35; g.add(prowPost);
  const prowFinial = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), MAT.goldTrim);
  prowFinial.position.set(3.18, 1.09, 0); g.add(prowFinial);

  const sternCap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.28), crimsonLacquerMat);
  sternCap.position.set(-3.00, 0.82, 0); sternCap.rotation.z = 0.28; g.add(sternCap);

  // 2. Woven-Bamboo Arched Canopy with Lattice Side Windows & Silk Valance (人字纹精编乌篷与透光花窗)
  const canopyX = -0.28;
  const canopyLen = 2.48;
  const awning = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, canopyLen, 20, 1, true, 0, Math.PI).rotateZ(Math.PI / 2),
    wovenBambooMat
  );
  awning.position.set(canopyX, 0.54, 0);
  awning.castShadow = true; g.add(awning);

  // 7 arched bamboo ribs (alternating dark-wood & gilded central bands)
  for (let ri = 0; ri < 7; ri++) {
    const rx = canopyX - canopyLen * 0.5 + (ri / 6) * canopyLen;
    const isGold = ri === 0 || ri === 3 || ri === 6;
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(0.855, isGold ? 0.032 : 0.024, 8, 20, Math.PI).rotateY(Math.PI / 2),
      isGold ? MAT.goldTrim : MAT.darkWood
    );
    rib.position.set(rx, 0.54, 0); g.add(rib);
  }

  // Crimson ridgepole with gilded lotus end-knobs
  const skiffRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, canopyLen + 0.12, 8).rotateZ(Math.PI / 2), crimsonLacquerMat);
  skiffRidge.position.set(canopyX, 1.40, 0); g.add(skiffRidge);
  [canopyX - canopyLen * 0.5 - 0.08, canopyX + canopyLen * 0.5 + 0.08].forEach((rx) => {
    const rTip = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), MAT.goldTrim);
    rTip.position.set(rx, 1.40, 0); g.add(rTip);
  });

  // Glowing carved lattice side windows on both sides of the canopy (乌篷两侧透光菱花小窗)
  [-1, 1].forEach((s) => {
    const winGrp = new THREE.Group();
    winGrp.position.set(canopyX, 0.90, s * 0.78);
    winGrp.rotation.x = -s * 0.42;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.04), crimsonLacquerMat);
    winGrp.add(frame);
    const goldEdge = new THREE.Mesh(new THREE.BoxGeometry(0.79, 0.37, 0.024), MAT.goldTrim);
    winGrp.add(goldEdge);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.048), warmCabinGlowMat);
    winGrp.add(pane);
    // Lattice mullions across glowing window pane
    [-0.17, 0, 0.17].forEach((mx) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.27, 0.056), MAT.darkWood);
      m.position.x = mx; winGrp.add(m);
    });
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.69, 0.022, 0.056), MAT.darkWood);
    winGrp.add(hBar);
    g.add(winGrp);
  });

  // Scalloped crimson-gold front & rear canopy silk valances (船篷朱金垂幔)
  [canopyX + canopyLen * 0.5, canopyX - canopyLen * 0.5].forEach((vx) => {
    const val = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 1.24), crimsonLacquerMat);
    val.position.set(vx, 1.22, 0); g.add(val);
    const valRim = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.026, 1.26), MAT.goldTrim);
    valRim.position.set(vx, 1.14, 0); g.add(valRim);
  });

  // Interior Song Scholar Tea Table & Celadon Teapot inside cabin
  const teaTable = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.62), MAT.darkWood);
  teaTable.position.set(0.52, 0.59, 0); g.add(teaTable);
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), celadonMat);
  pot.scale.set(1.0, 0.85, 1.0);
  pot.position.set(0.54, 0.76, 0); g.add(pot);

  // 3. Overflowing Woven-Bamboo Lotus Harvest Basket with Multi-Petal Blooming Lotuses & Pads (满载折枝荷花采莲竹篮)
  const basketGrp = new THREE.Group();
  basketGrp.position.set(1.94, 0.50, 0.16);

  const basketPts = [
    new THREE.Vector2(0.00, 0.00),
    new THREE.Vector2(0.19, 0.00),
    new THREE.Vector2(0.26, 0.14),
    new THREE.Vector2(0.31, 0.28),
    new THREE.Vector2(0.28, 0.29)
  ];
  const basketBody = new THREE.Mesh(new THREE.LatheGeometry(basketPts, 18), cedarDeckMat);
  basketBody.castShadow = true; basketGrp.add(basketBody);

  // Gilded woven rim + arched bamboo carrying handle (竹篮提梁)
  const basketRim = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.020, 8, 18).rotateX(Math.PI / 2), MAT.goldTrim);
  basketRim.position.y = 0.285; basketGrp.add(basketRim);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.014, 6, 16, Math.PI), MAT.warmWood);
  handle.position.y = 0.285; handle.rotation.y = 0.4; basketGrp.add(handle);

  // 2 curled emerald lotus pads draping over the basket rim
  [[-0.18, 0.30, 0.14, 0.45, -0.35], [0.19, 0.32, -0.10, -0.35, 0.42]].forEach(([px, py, pz, rx, rz]) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.05, 0.024, 12), leafMat);
    pad.position.set(px, py, pz); pad.rotation.set(rx, 0, rz); basketGrp.add(pad);
  });

  // 3 sculpted multi-petal blooming lotuses + 2 green lotus seedpods rising from basket
  [[-0.08, 0.36, 0.06, 0.18], [0.09, 0.40, -0.04, -0.14], [0.00, 0.44, 0.09, 0.06]].forEach(([fx, fy, fz, tilt]) => {
    const fg = new THREE.Group();
    fg.position.set(fx, fy, fz);
    fg.rotation.z = tilt;
    for (let pi = 0; pi < 8; pi++) {
      const a = (pi / 8) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.105, 5), petalPinkMat);
      pet.scale.set(1, 1, 0.38);
      pet.position.set(Math.cos(a) * 0.046, 0.02, Math.sin(a) * 0.046);
      pet.rotation.y = -a + Math.PI / 2;
      pet.rotation.x = 0.62;
      fg.add(pet);
    }
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.014, 0.036, 8), MAT.goldTrim);
    pod.position.y = 0.025; fg.add(pod);
    basketGrp.add(fg);
  });
  g.add(basketGrp);

  // 4. Sculpted Stern Sculling Oar with Flattened Blade & Bronze Pivot Pin (船尾摇橹长桨与橹叶)
  const oarGrp = new THREE.Group();
  oarGrp.position.set(-2.35, 0.72, 0.44);
  oarGrp.rotation.set(0.32, 0.14, 0.92);
  const oarShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 2.2, 8), MAT.warmWood);
  oarGrp.add(oarShaft);
  const oarBlade = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.72, 0.15), cedarDeckMat);
  oarBlade.position.y = -1.32; oarGrp.add(oarBlade);
  const oarCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.08, 8), MAT.goldTrim);
  oarCollar.position.y = 0.15; oarGrp.add(oarCollar);
  g.add(oarGrp);

  // 5. Curved Prow Lantern Davit & Timber-Framed Hexagonal Silk Palace Lantern (船头雕花六角纱灯)
  const davitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.42, 0.56, 0),
    new THREE.Vector3(2.60, 1.38, 0),
    new THREE.Vector3(2.94, 1.66, 0)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(davitCurve, 12, 0.028, 8, false), MAT.darkWood));

  const lanGrp = new THREE.Group();
  lanGrp.position.set(2.94, 1.44, 0);
  const lanCore = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.34, 6), MAT.lantern);
  lanGrp.add(lanCore);
  for (let ri = 0; ri < 6; ri++) {
    const a = (ri / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.35, 5), crimsonLacquerMat);
    rib.position.set(Math.cos(a) * 0.135, 0, Math.sin(a) * 0.135); lanGrp.add(rib);
  }
  const sLanCap = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.13, 6), MAT.goldTrim);
  sLanCap.position.y = 0.22; lanGrp.add(sLanCap);
  const sLanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.10, 0.04, 6), MAT.goldTrim);
  sLanBase.position.y = -0.18; lanGrp.add(sLanBase);
  const sLanTas = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.18, 6), crimsonLacquerMat);
  sLanTas.rotation.x = Math.PI;
  sLanTas.position.y = -0.29; lanGrp.add(sLanTas);
  g.add(lanGrp);
  addGlowHalo(ctx, g, 2.94, 1.44, 0, 0xffaa42, 1.46, 0.33);

  // Seated / standing Song scholar-lady in foredeck
  const scholar = createSongVisitor(ctx, false);
  scholar.scale.setScalar(0.82);
  scholar.position.set(1.25, 0.48, -0.06); scholar.rotation.y = Math.PI / 2; g.add(scholar);
  return g;
}

// V8.3 Drifting West Lake Floating Lotus Water Lanterns (西湖祈福莲花河灯)
function createFloatingLotusLanterns(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const lanterns = [];
  const coords = [
    [-4.5, 6.2], [-1.2, 8.8], [1.8, 11.2], [6.5, 8.5], [9.8, 6.2], [15.5, 8.2],
    [18.2, 14.5], [8.2, 16.5], [-6.8, 12.8], [-9.2, 3.5], [3.2, -2.5], [11.5, 3.8],
    [20.5, 6.5], [24.2, 18.5], [-2.5, 20.2], [5.8, 22.0]
  ];
  coords.forEach(([lx, lz], idx) => {
    const lg = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.CircleGeometry(0.38, 10).rotateX(-Math.PI / 2), MAT.lotusGreen);
    pad.position.y = 0.06; lg.add(pad);
    for (let lp = 0; lp < 8; lp++) {
      const holder = new THREE.Group();
      holder.rotation.y = (lp / 8) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.SphereGeometry(0.10, 6, 5), MAT.lotusPink);
      pet.scale.set(0.65, 1.35, 0.30); pet.position.set(0, 0.14, 0.14); pet.rotation.x = 0.72;
      holder.add(pet); lg.add(holder);
    }
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), MAT.lantern);
    flame.position.y = 0.22; lg.add(flame);
    addGlowHalo(ctx, lg, 0, 0.25, 0, 0xffaa42, 1.05, 0.27);
    lg.position.set(lx, 0, lz);
    g.add(lg);
    lanterns.push({ mesh: lg, bx: lx, bz: lz, phase: idx * 0.9 });
  });
  return { group: g, lanterns };
}


// V11.8 High-Poly Blossoming West Lake Gnarled Pink Peach Tree ("苏堤夹岸桃柳"疏影花簇高模)
function createWestLakePeachTree(ctx, scale = 1.0) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x3b261c, roughness: 0.90 });
  // V22.8 Painterly 4-tone Jiangnan spring peach blossom palette (柔粉、桃红、浅樱、映日花云)
  const petalMats = [0xffe0ea, 0xf8aec4, 0xec7e9f, 0xffd0de].map((c) => new THREE.MeshStandardMaterial({
    color: c, emissive: 0x4c1424, emissiveIntensity: 0.22, roughness: 0.74
  }));
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: 0x5c9142, roughness: 0.80 }),
    new THREE.MeshStandardMaterial({ color: 0x76ad52, roughness: 0.76 })
  ];

  // Gripping surface roots & mossy root collar (盘根护石)
  for (let r = 0; r < 3; r++) {
    const ra = (r / 3) * Math.PI * 2 + 0.3;
    const rc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.38, 0),
      new THREE.Vector3(Math.cos(ra) * 0.34, 0.14, Math.sin(ra) * 0.34),
      new THREE.Vector3(Math.cos(ra) * 0.62, 0.01, Math.sin(ra) * 0.62)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(rc, 6, 0.075, 6, false), barkMat));
  }
  const rootCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.32, 10), barkMat);
  rootCollar.position.y = 0.15; g.add(rootCollar);

  // Curved gnarled peach tree trunk
  const tCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.22, 0.85, 0.14),
    new THREE.Vector3(-0.08, 1.88, -0.06),
    new THREE.Vector3(0.08, 2.52, 0.04)
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(tCurve, 12, 0.17, 10, false), barkMat);
  trunk.castShadow = true; g.add(trunk);

  // 6 spreading curving boughs with smooth organic painterly blossom cloud-sprays (告别棱角十二面体)
  const boughs = [
    [[0.02, 1.72, 0], [0.78, 2.28, 0.36], [1.48, 2.66, 0.58]],
    [[-0.04, 1.78, 0], [-0.74, 2.24, 0.42], [-1.42, 2.58, 0.68]],
    [[0.0, 1.95, -0.04], [0.26, 2.64, -0.62], [0.62, 3.10, -1.16]],
    [[-0.02, 1.92, 0.04], [-0.44, 2.58, -0.54], [-0.92, 3.02, -0.98]],
    [[0.05, 2.24, 0.02], [0.48, 2.94, 0.34], [0.88, 3.36, 0.48]],
    [[0.02, 2.28, -0.02], [-0.38, 2.98, 0.26], [-0.72, 3.42, 0.36]]
  ];
  boughs.forEach((pts, bi) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const bMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.064, 7, false), barkMat);
    bMesh.castShadow = true; g.add(bMesh);
    for (let s = 1; s <= 4; s++) {
      const t = 0.38 + (s / 4) * 0.62;
      const pt = curve.getPoint(t);
      const rad = 0.34 + ((bi + s) % 3) * 0.09;
      const cluster = new THREE.Mesh(makeOrganicFoliageGeo(rad, bi * 2.7 + s * 1.9), petalMats[(bi + s) % petalMats.length]);
      cluster.scale.set(1.38, 0.56, 1.28);
      cluster.position.set(
        pt.x + Math.sin(bi * 3 + s * 2) * 0.24,
        pt.y + 0.14 + (s % 2) * 0.14,
        pt.z + Math.cos(bi * 2 + s * 3) * 0.24
      );
      cluster.rotation.set(0.14 * s, bi * 0.9, 0.12);
      cluster.castShadow = true; g.add(cluster);
      if (s % 2 === 0) {
        const leaf = new THREE.Mesh(makeOrganicFoliageGeo(0.22, bi * 4.1 + s), leafMats[bi % 2]);
        leaf.scale.set(1.42, 0.38, 1.12);
        leaf.position.set(pt.x - 0.16, pt.y - 0.06, pt.z + 0.16);
        g.add(leaf);
      }
    }
  });
  // Lush central crowning peach-blossom cloud uniting the canopy
  for (let c = 0; c < 3; c++) {
    const ca = (c / 3) * Math.PI * 2 + 0.5;
    const topCloud = new THREE.Mesh(makeOrganicFoliageGeo(0.46 - c * 0.04, 8.2 + c * 2.3), petalMats[c % petalMats.length]);
    topCloud.scale.set(1.44, 0.54, 1.32);
    topCloud.position.set(Math.cos(ca) * 0.36, 3.32 + c * 0.14, Math.sin(ca) * 0.36);
    topCloud.castShadow = true; g.add(topCloud);
  }
  g.scale.setScalar(scale);
  return g;
}

// V23.8 High-Poly Gliding West Lake White Swan with Layered Feathers, Black Mask & Concentric Ripples (西湖曲颈白天鹅精雕高模)
function createWestLakeSwan(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const featherMat = new THREE.MeshStandardMaterial({ color: 0xf9f7f2, roughness: 0.38 });
  const softFeatherMat = new THREE.MeshStandardMaterial({ color: 0xeee9df, roughness: 0.44 });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xe67e28, roughness: 0.36 });
  const maskMat = new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.22 });

  // Sculpted LatheGeometry swan body
  const bodyPts = [
    new THREE.Vector2(0.01, -0.52), new THREE.Vector2(0.18, -0.40),
    new THREE.Vector2(0.30, -0.14), new THREE.Vector2(0.31, 0.16),
    new THREE.Vector2(0.24, 0.38), new THREE.Vector2(0.10, 0.48),
    new THREE.Vector2(0.01, 0.52)
  ];
  const bGeo = new THREE.LatheGeometry(bodyPts, 16);
  bGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bGeo, featherMat);
  body.scale.set(0.92, 0.72, 1.0);
  body.position.y = 0.22;
  body.castShadow = true;
  g.add(body);

  // Layered 3-tier sculpted arched swan wings
  [-1, 1].forEach((s) => {
    for (let wi = 0; wi < 3; wi++) {
      const plume = new THREE.Mesh(new THREE.SphereGeometry(0.22 - wi * 0.03, 10, 8), wi % 2 === 0 ? featherMat : softFeatherMat);
      plume.scale.set(0.26, 0.65 - wi * 0.08, 1.55 - wi * 0.22);
      plume.position.set(s * (0.21 + wi * 0.03), 0.35 + wi * 0.04, -0.06 - wi * 0.08);
      plume.rotation.set(0.22 + wi * 0.08, s * (0.12 + wi * 0.05), s * (0.18 + wi * 0.06));
      plume.castShadow = true;
      g.add(plume);
    }
  });

  // Upturned multi-plume swan tail
  [-0.14, 0, 0.14].forEach((tx, ti) => {
    const tPlume = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), featherMat);
    tPlume.scale.set(0.65, 0.38, 2.2);
    tPlume.position.set(tx, 0.34 + (ti === 1 ? 0.04 : 0), -0.52);
    tPlume.rotation.x = 0.52;
    g.add(tPlume);
  });

  // Graceful tapered S-curved swan neck
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.28, 0.36),
    new THREE.Vector3(0, 0.56, 0.50),
    new THREE.Vector3(0, 0.84, 0.36),
    new THREE.Vector3(0, 0.94, 0.45)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 14, 0.054, 10, false), featherMat));

  // Sculpted swan head, black facial knob/mask, glossy eyes & orange-gold beak
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), featherMat);
  head.scale.set(0.86, 0.88, 1.18); head.position.set(0, 0.94, 0.49); g.add(head);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), maskMat);
  knob.position.set(0, 0.96, 0.58); g.add(knob);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.16, 8).rotateX(Math.PI / 2 + 0.14), beakMat);
  beak.scale.set(1.0, 0.72, 1.0); beak.position.set(0, 0.91, 0.64); g.add(beak);
  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), maskMat);
    eye.position.set(s * 0.068, 0.96, 0.54); g.add(eye);
  });

  // Double concentric golden twilight water ripples
  [0.48, 0.72].forEach((r, ri) => {
    const wake = new THREE.Mesh(
      new THREE.RingGeometry(r, r + 0.12, 24).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffe4b5, transparent: true, opacity: ri === 0 ? 0.38 : 0.20, side: THREE.DoubleSide, depthWrite: false })
    );
    wake.position.y = 0.04; g.add(wake);
  });
  return g;
}

// V23.8 High-Poly Song Tripod Bronze Boshan Incense Cauldron with Cabriole Beast-Head Legs, Pierced Lotus Lid & Rising Smoke (雷峰塔宋制错金三足博山香鼎高模)
function createLeifengBronzeCenser(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const patinaBronze = new THREE.MeshStandardMaterial({ color: 0x4b5143, roughness: 0.40, metalness: 0.76 });
  const darkBronze = new THREE.MeshStandardMaterial({ color: 0x2e332b, roughness: 0.48, metalness: 0.72 });
  const carvedMarble = new THREE.MeshStandardMaterial({ color: 0xdfd8cc, roughness: 0.58 });
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0xeae4d8, emissive: 0xffe2b0, emissiveIntensity: 0.25,
    transparent: true, opacity: 0.28, roughness: 0.9, depthWrite: false
  });

  // 1. Octagonal Carved White-Marble Sumeru Lotus Plinth (汉白玉须弥仰莲座)
  const baseLow = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.96, 0.20, 8), carvedMarble);
  baseLow.position.y = 0.10; baseLow.castShadow = true; baseLow.receiveShadow = true; g.add(baseLow);
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.16, 8), darkBronze);
  waist.position.y = 0.28; g.add(waist);
  const plinthCap = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.70, 0.14, 8), carvedMarble);
  plinthCap.position.y = 0.43; plinthCap.castShadow = true; plinthCap.receiveShadow = true; g.add(plinthCap);
  const plinthGold = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.022, 6, 16).rotateX(Math.PI / 2), MAT.goldTrim);
  plinthGold.position.y = 0.50; g.add(plinthGold);

  // 8 carved upturned lotus petals around the Sumeru waist
  for (let pi = 0; pi < 8; pi++) {
    const ang = (pi / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), carvedMarble);
    petal.scale.set(0.85, 1.15, 0.36);
    petal.position.set(Math.cos(ang) * 0.72, 0.38, Math.sin(ang) * 0.72);
    petal.rotation.y = -ang + Math.PI / 2;
    petal.rotation.x = 0.32;
    g.add(petal);
  }

  // 2. Three Cabriole Beast-Head Bronze Tripod Legs (三足兽首蹄足)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const ca = Math.cos(a), sa = Math.sin(a);
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.44, 0.52, sa * 0.44),
      new THREE.Vector3(ca * 0.36, 0.76, sa * 0.36),
      new THREE.Vector3(ca * 0.48, 0.98, sa * 0.48),
      new THREE.Vector3(ca * 0.40, 1.14, sa * 0.40)
    ]);
    const legMesh = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 10, 0.072, 8, false), patinaBronze);
    legMesh.castShadow = true; g.add(legMesh);
    // Flared bronze hoof foot & gilded Taotie knee mask
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.105, 0.08, 10), MAT.goldTrim);
    hoof.position.set(ca * 0.44, 0.54, sa * 0.44); g.add(hoof);
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 8), MAT.goldTrim);
    mask.scale.set(1.0, 1.15, 0.85);
    mask.position.set(ca * 0.50, 0.98, sa * 0.50); g.add(mask);
  }

  // 3. Sculpted LatheGeometry Song Bronze Cauldron Belly with Gilded Relief Bands & Flanges
  const bellyPts = [
    new THREE.Vector2(0.04, 0.0), new THREE.Vector2(0.42, 0.06),
    new THREE.Vector2(0.68, 0.32), new THREE.Vector2(0.66, 0.58),
    new THREE.Vector2(0.54, 0.74), new THREE.Vector2(0.64, 0.86)
  ];
  const belly = new THREE.Mesh(new THREE.LatheGeometry(bellyPts, 24), patinaBronze);
  belly.position.y = 0.86; belly.castShadow = true; g.add(belly);

  // Gilded relief waist bands & 16 stud bosses (云雷纹金箍与乳钉纹)
  [1.18, 1.44].forEach((by, bi) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(bi === 0 ? 0.68 : 0.63, 0.028, 8, 28).rotateX(Math.PI / 2), MAT.goldTrim);
    band.position.y = by; g.add(band);
  });
  for (let si = 0; si < 16; si++) {
    const ang = (si / 16) * Math.PI * 2;
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), MAT.goldTrim);
    boss.position.set(Math.cos(ang) * 0.675, 1.31, Math.sin(ang) * 0.675); g.add(boss);
  }
  // 3 vertical bronze notched flanges (扉棱)
  for (let fi = 0; fi < 3; fi++) {
    const ang = (fi / 3) * Math.PI * 2 + Math.PI / 6;
    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.52, 0.12), MAT.goldTrim);
    flange.position.set(Math.cos(ang) * 0.66, 1.28, Math.sin(ang) * 0.66);
    flange.rotation.y = -ang + Math.PI / 2;
    g.add(flange);
  }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.046, 8, 24).rotateX(Math.PI / 2), MAT.goldTrim);
  rim.position.y = 1.72; g.add(rim);

  // 4. Twin Upright S-Curved Dragon-Ear Handles (双冲龙耳)
  [-1, 1].forEach((s) => {
    const earCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.58, 1.54, 0),
      new THREE.Vector3(s * 0.78, 1.66, 0),
      new THREE.Vector3(s * 0.74, 1.98, 0),
      new THREE.Vector3(s * 0.58, 1.90, 0),
      new THREE.Vector3(s * 0.56, 1.72, 0)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(earCurve, 14, 0.038, 8, false), MAT.goldTrim));
  });

  // 5. Glowing Incense Embers, Pierced Openwork Gilded Lotus Boshan Lid & Curling Smoke (镂空莲花博山盖与青烟)
  const ember = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), MAT.lantern);
  ember.scale.set(1.0, 0.42, 1.0); ember.position.y = 1.74; g.add(ember);

  const lidBase = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.032, 8, 24).rotateX(Math.PI / 2), patinaBronze);
  lidBase.position.y = 1.76; g.add(lidBase);
  // 8 arched openwork dome ribs forming pierced lotus censer lid
  for (let ri = 0; ri < 8; ri++) {
    const ang = (ri / 8) * Math.PI * 2;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.54, 1.76, sa * 0.54),
      new THREE.Vector3(ca * 0.44, 2.02, sa * 0.44),
      new THREE.Vector3(ca * 0.16, 2.22, sa * 0.16),
      new THREE.Vector3(0, 2.28, 0)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 8, 0.022, 6, false), MAT.goldTrim));
  }
  const lidNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.10, 12), patinaBronze);
  lidNeck.position.y = 2.30; g.add(lidNeck);
  const lidPearl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), MAT.goldTrim);
  lidPearl.scale.set(1.0, 1.32, 1.0); lidPearl.position.y = 2.44; g.add(lidPearl);
  const lidTip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 8), MAT.goldTrim);
  lidTip.position.y = 2.60; g.add(lidTip);

  // Delicate curling incense smoke wisps rising through pierced lid
  for (let wi = 0; wi < 3; wi++) {
    const ang = (wi / 3) * Math.PI * 2;
    const wispCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 0.12, 2.15, Math.sin(ang) * 0.12),
      new THREE.Vector3(Math.cos(ang + 0.8) * 0.18, 2.65, Math.sin(ang + 0.8) * 0.18),
      new THREE.Vector3(Math.cos(ang + 1.8) * 0.14, 3.15, Math.sin(ang + 1.8) * 0.14)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(wispCurve, 10, 0.036, 6, false), smokeMat));
  }

  addGlowHalo(ctx, g, 0, 1.86, 0, 0xffa43c, 1.25, 0.28);
  return g;
}

// V9.3 Southern Song West Lake Blooming Lotus Cluster (曲院风荷连片荷花集群)
function createV93LotusCluster(ctx, count = 7) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const petalPink = new THREE.MeshStandardMaterial({ color: 0xf48fb1, roughness: 0.45 });
  const petalCream = new THREE.MeshStandardMaterial({ color: 0xffe4ec, roughness: 0.42 });
  const podMat = new THREE.MeshStandardMaterial({ color: 0xd9b84c, roughness: 0.5 });

  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + (i % 2) * 0.35;
    const rad = 0.55 + (i % 3) * 0.72;
    const lx = Math.cos(ang) * rad;
    const lz = Math.sin(ang) * rad;
    const leafR = 0.45 + (i % 3) * 0.14;

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(leafR, leafR * 0.92, 0.04, 12, 1, false, 0, Math.PI * 1.88),
      MAT.lotusGreen
    );
    pad.position.set(lx, 0.035 + (i % 2) * 0.01, lz);
    pad.rotation.y = ang;
    g.add(pad);

    if (i % 2 === 0) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.46, 5), MAT.lotusGreen);
      stem.position.set(lx + 0.12, 0.24, lz - 0.08);
      g.add(stem);

      const fg = new THREE.Group();
      fg.position.set(lx + 0.12, 0.48, lz - 0.08);
      for (let pi = 0; pi < 6; pi++) {
        const pa = (pi / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 6), pi % 2 === 0 ? petalPink : petalCream);
        petal.scale.set(0.55, 1.25, 0.35);
        petal.position.set(Math.cos(pa) * 0.11, 0.03, Math.sin(pa) * 0.11);
        petal.rotation.y = -pa;
        petal.rotation.z = 0.45;
        fg.add(petal);
      }
      const center = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.08, 8), podMat);
      fg.add(center);
      g.add(fg);
    }
  }
  return g;
}

// V12.3 High-Poly Southern Song Lin'an Curved-Hull Ribbed Wupeng Rowing Boat (南宋西湖曲艏竹肋乌篷摇橹游舟高模)
function createV93SongWupengBoat(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({ color: 0x3b2619, roughness: 0.74 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x22252b, roughness: 0.80, side: THREE.DoubleSide });

  // Multi-section tapered curved Jiangnan wooden hull with upturned prow & stern
  const segs = [
    [-3.7, 0.42, 0.42, 0.52], [-2.5, 0.26, 0.56, 1.38], [0, 0.20, 0.62, 1.82],
    [2.5, 0.26, 0.56, 1.36], [3.8, 0.46, 0.40, 0.48]
  ];
  for (let i = 0; i < segs.length - 1; i++) {
    const [z0, y0, h0, w0] = segs[i];
    const [z1, y1, h1, w1] = segs[i + 1];
    const len = z1 - z0;
    const sec = new THREE.Mesh(new THREE.BoxGeometry((w0 + w1) * 0.5, (h0 + h1) * 0.5, len + 0.14), hullMat);
    sec.position.set(0, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
    sec.rotation.x = -Math.atan2(y1 - y0, len) * 0.45;
    sec.castShadow = true; g.add(sec);
  }
  [-0.86, 0.86].forEach((gx) => {
    const gunwale = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 5.4), MAT.goldTrim);
    gunwale.position.set(gx, 0.54, 0); g.add(gunwale);
  });

  // Arched woven-bamboo Wupeng black awning with 5 protruding bamboo hoops & warm interior lantern glow
  const arch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.98, 0.98, 3.25, 14, 1, true, -Math.PI * 0.48, Math.PI * 0.96),
    canopyMat
  );
  arch.rotation.z = Math.PI / 2; arch.rotation.y = Math.PI / 2;
  arch.position.set(0, 0.54, -0.1); arch.castShadow = true; g.add(arch);
  for (let bi = -2; bi <= 2; bi++) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(1.00, 0.032, 6, 14, Math.PI * 0.96), MAT.warmWood);
    hoop.position.set(0, 0.54, -0.1 + bi * 0.78); g.add(hoop);
  }
  const innerGlow = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.62, 2.85), MAT.windowGlow);
  innerGlow.position.set(0, 0.72, -0.1); g.add(innerGlow);

  // Curved bamboo lantern pole & hexagonal silk lantern at prow
  const poleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.46, 3.15),
    new THREE.Vector3(0, 1.32, 3.45),
    new THREE.Vector3(0, 1.88, 3.76)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(poleCurve, 8, 0.026, 6, false), MAT.warmWood));
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.38, 6), MAT.lantern);
  lan.position.set(0, 1.66, 3.76); g.add(lan);
  addGlowHalo(ctx, g, 0, 1.66, 3.76, 0xff9a38, 1.4, 0.3);

  // Standing Song boatman with straw rain-cloak, conical bamboo hat & sculpted stern sculling oar
  const boatman = new THREE.Group();
  boatman.position.set(0, 0.46, -2.55);
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.30, 1.02, 10), new THREE.MeshStandardMaterial({ color: 0x38505e, roughness: 0.75 }));
  robe.position.y = 0.51; boatman.add(robe);
  const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.44, 10), MAT.bamboo);
  cloak.position.y = 0.88; boatman.add(cloak);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshStandardMaterial({ color: 0xdfb996, roughness: 0.72 }));
  head.position.y = 1.18; boatman.add(head);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.22, 12), MAT.warmWood);
  hat.position.y = 1.32; boatman.add(hat);
  g.add(boatman);

  const oarGroup = new THREE.Group();
  oarGroup.position.set(0.45, 0.48, -3.55); oarGroup.rotation.x = 0.72;
  const oarShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 3.1, 6), MAT.warmWood);
  oarGroup.add(oarShaft);
  const oarBlade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.82, 0.035), MAT.darkWood);
  oarBlade.position.y = -1.42; oarGroup.add(oarBlade);
  g.add(oarGroup);

  g.userData.oar = oarGroup;
  return g;
}

export function buildHallWestLake(ctx, root) {
  const { MAT, registerLantern, activeUpdaters } = ctx;

  // Shimmering GLSL West Lake Water with Sunset & Lantern Reflections
  root.add(createShaderWater(ctx, 280, 280, 0x16363c, 0x2f5f5c));

  // Su Causeway (苏堤春晓 · 夹岸烟柳与湖畔石栏)
  // Split into two stretches cleanly meeting the central arched Yingbo Bridge
  [-48, 54].forEach((cz) => {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.0, 84), createWetStreetMat(ctx, 0x4f544e));
    seg.position.set(-16, 0.25, cz); seg.receiveShadow = true; root.add(seg);
  });

  // Prominent Single-Arch Carved Stone Bridge on Su Causeway (苏堤映波石拱桥)
  const bridge = createStoneArchBridge(ctx, 18, 5.4, 4.4, MAT.stone, MAT.marble);
  bridge.position.set(-16, 0, 3); bridge.rotation.y = Math.PI / 2; root.add(bridge);
  registerLantern(root, -16, 6.5, 3, 1.8, 28, 0xffaa42);
  addGlowHalo(ctx, root, -16, 6.2, 3, 0xff9a38, 2.13, 0.29);

  // Waterside Song Pavilion on Su Causeway (苏堤湖畔六角亭)
  const pavilion = createChineseHall(ctx, {
    w: 7.2, d: 7.2, floors: 1, floorH: 3.4,
    wallMat: MAT.plaster, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
    doubleEave: true, plinthH: 0.6, plinthMat: MAT.stone,
    plaque: '苏堤春晓', plaqueBg: '#1b2620', plaqueFg: '#ffe79e'
  });
  pavilion.position.set(-16, 1.25, -22); pavilion.rotation.y = Math.PI / 2; root.add(pavilion);
  registerLantern(root, -11, 5.2, -22, 1.8, 26, 0xff9a38);

  // Swaying Weeping Willows, Peach Blossoms & V21.7 North Causeway Balustrades + Viewing Pier (苏堤北段石栏垂柳与观澜石台)
  const willows = [];
  [-74, -56, -44, -36, -10, 18, 32, 46].forEach((wz, idx) => {
    const tr = createOrganicTree(ctx, idx % 2 === 0 ? 'willow' : 'maple', 1.12 + (idx % 3) * 0.16);
    tr.mesh.position.set(-16 + (idx % 2 === 0 ? -2.5 : 2.5), 1.25, wz);
    root.add(tr.mesh);
    willows.push({ crown: tr.crown, phase: idx * 1.1 });
  });
  // Carved marble edge curbs & balustrade posts lining the visible north stretch of Su Causeway
  [-19.55, -12.45].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 54), MAT.marble);
    rail.position.set(rx, 1.98, -56); root.add(rail);
    for (let pz = -82; pz <= -30; pz += 6.5) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, 0.28), MAT.marble);
      post.position.set(rx, 1.72, pz); root.add(post);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), MAT.marble);
      cap.position.set(rx, 2.24, pz); root.add(cap);
    }
  });
  // Sculpted stone viewing pier lantern & twin carved bollards capping the north causeway end
  const northCap = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.8, 2.05, 16), MAT.stone);
  northCap.position.set(-16, 0.28, -90); root.add(northCap);
  const northPav = createChineseHall(ctx, {
    w: 4.8, d: 4.8, floors: 1, floorH: 2.8,
    wallMat: MAT.plaster, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
    doubleEave: false, plinthH: 0.45, plinthMat: MAT.stone,
    plaque: '跨虹观澜', plaqueBg: '#1b2620', plaqueFg: '#ffe79e'
  });
  northPav.position.set(-16, 1.30, -86); northPav.rotation.y = 0; root.add(northPav);

  // Sculpted Organic Evening Hill + 5-Tier Illuminated Leifeng Pagoda (夕照山雷峰夕照)
  const hill = createOrganicEveningHill(ctx);
  hill.position.set(22, 0, -24); root.add(hill);

  const pagoda = createPagoda(ctx, 5, 5.8, 3.8, MAT.palaceWall, MAT.goldTile);
  pagoda.position.set(22, 10.6, -24); root.add(pagoda);
  const leifengPlaque = createPlaque(ctx, '雷峰塔', { w: 3.6, h: 1.05, bg: '#20100a', fg: '#ffe79e' });
  leifengPlaque.position.set(22, 13.6, -18.2); root.add(leifengPlaque);
  registerLantern(root, 22, 24, -20, 2.8, 48, 0xffaa42);
  addGlowHalo(ctx, root, 22, 24, -22, 0xffaa42, 4.59, 0.32);

  // Three Pools Mirroring the Moon Stone Lantern Pagodas (三潭印月三座石塔)
  [[4, 2], [13, 12], [-3, 15]].forEach(([px, pz], idx) => {
    const poolTower = createThreePoolsPagoda(ctx);
    poolTower.position.set(px, 0, pz); root.add(poolTower);
    if (idx < 2) registerLantern(root, px, 2.8, pz, 1.35, 22, 0xffa43e);
  });

  // Blooming West Lake Lotus Pads & Pink Flowers floating in foreground & cove
  const lotus1 = createLotusCluster(ctx, 20, 9.5);
  lotus1.position.set(-6, 0, 24); root.add(lotus1);
  const lotus2 = createLotusCluster(ctx, 18, 9.0);
  lotus2.position.set(14, 0, 22); root.add(lotus2);

  // Two Illuminated Southern Song West Lake Pleasure Boats (西湖画舫)
  const boat1 = createSongBoat(ctx, { len: 11.5, beam: 2.8, hasMast: false, hasLantern: true });
  boat1.position.set(2, 0, 18); boat1.rotation.y = 0.35; root.add(boat1);
  registerLantern(root, 2, 2.6, 18, 1.8, 24, 0xff9a38);

  const boat2 = createSongBoat(ctx, { len: 9.5, beam: 2.4, hasMast: false, hasLantern: true });
  boat2.position.set(-3.2, 0, -4.2); boat2.rotation.y = -0.45; root.add(boat2);

  activeUpdaters.push((t) => {
    willows.forEach((w) => { w.crown.rotation.z = Math.sin(t * 1.1 + w.phase) * 0.045; });
    boat1.position.y = Math.sin(t * 1.3) * 0.07;
    boat1.position.x = 2 + Math.sin(t * 0.25) * 1.6;
    boat2.position.y = Math.sin(t * 1.5 + 1.4) * 0.06;
  });

  // V11.4 High-Poly Southern Song 4-Pillar 3-Bay Carved Memorial Archway & Stone Pier ("雷峰夕照"四柱三间重檐牌坊与石埠高模)
  const hillPier = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.1, 6.2), MAT.stone);
  hillPier.position.set(22, 0.55, 0.8); hillPier.receiveShadow = true; hillPier.castShadow = true; root.add(hillPier);
  // Carved marble balustrade curbs flanking the landing pier
  [-4.1, 4.1].forEach((rx) => {
    const pRail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 5.6), MAT.marble);
    pRail.position.set(22 + rx, 1.52, 0.8); root.add(pRail);
    [-1.8, 3.4].forEach((rz) => {
      const pPost = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.15, 0.34), MAT.marble);
      pPost.position.set(22 + rx, 1.68, rz); root.add(pPost);
    });
  });
  // Four crimson pillars with carved white-marble drum-stone plinths (抱鼓石夹杆柱础)
  [[-3.7, 4.5], [-1.95, 5.8], [1.95, 5.8], [3.7, 4.5]].forEach(([ax, ph], idx) => {
    const drumBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.78, 1.15), MAT.marble);
    drumBase.position.set(22 + ax, 1.48, 0.5); root.add(drumBase);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, ph, 10), MAT.crimson);
    col.position.set(22 + ax, 1.1 + ph * 0.5, 0.5); col.castShadow = true; root.add(col);
    const dg = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.58), MAT.dougong);
    dg.position.set(22 + ax, 1.1 + ph - 0.18, 0.5); root.add(dg);
    if (idx === 1 || idx === 2) {
      const lan = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), MAT.lantern);
      lan.scale.set(1, 1.32, 1);
      lan.position.set(22 + ax * 0.82, 5.15, 0.92); root.add(lan);
      addGlowHalo(ctx, root, 22 + ax * 0.82, 5.15, 0.98, 0xff9a38, 1.46, 0.33);
    }
  });
  // Carved double tie-beams & gilded fretwork spandrels (明间与次间彩绘额枋)
  const midBeam1 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.36, 0.42), MAT.crimson);
  midBeam1.position.set(22, 5.45, 0.5); root.add(midBeam1);
  const midBeam2 = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.30, 0.48), MAT.dougong);
  midBeam2.position.set(22, 6.52, 0.5); root.add(midBeam2);
  [-2.82, 2.82].forEach((sx) => {
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.32, 0.38), MAT.crimson);
    sideBeam.position.set(22 + sx, 5.22, 0.5); root.add(sideBeam);
    const sideRoof = createCurvedChineseRoof(ctx, 2.45, 1.75, 0.78, MAT.goldTile, MAT.goldTrim);
    sideRoof.position.set(22 + sx, 5.45, 0.5); root.add(sideRoof);
  });
  // Towering central curved flying-eave roof crowning the "雷峰夕照" plaque
  const centerRoof = createCurvedChineseRoof(ctx, 4.95, 2.15, 1.15, MAT.goldTile, MAT.goldTrim);
  centerRoof.position.set(22, 6.68, 0.5); root.add(centerRoof);
  const archPlaque = createPlaque(ctx, '雷峰夕照', { w: 2.6, h: 0.86, bg: '#26130e', fg: '#ffe49e' });
  archPlaque.position.set(22, 5.95, 0.92); root.add(archPlaque);
  addGlowHalo(ctx, root, 22, 5.8, 1.0, 0xff9a38, 2.13, 0.33);

  // Glowing stone path lanterns ascending Evening Hill stairs to Leifeng Pagoda
  for (let i = 0; i < 4; i++) {
    const t = i / 3;
    const lz = -7.8 - t * 9.5;
    const ly = 1.2 + Math.sin(t * Math.PI * 0.52) * 8.6;
    const side = i % 2 === 0 ? -2.4 : 2.4;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.35, 6), MAT.stone);
    post.position.set(22 + side, ly + 0.68, lz); root.add(post);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.42, 6), MAT.lantern);
    lamp.position.set(22 + side, ly + 1.52, lz); root.add(lamp);
    addGlowHalo(ctx, root, 22 + side, ly + 1.52, lz, 0xff9c3e, 1.34, 0.3);
  }

  // V6.1 Su Causeway Lakeside Stone Lanterns lining the embankment (苏堤湖畔石灯列阵)
  [-38, -28, -12, 16, 28, 40].forEach((cz) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 1.55, 6), MAT.stone);
    post.position.set(-12.8, 2.02, cz); root.add(post);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), MAT.lantern);
    lamp.position.set(-12.8, 2.95, cz); root.add(lamp);
    addGlowHalo(ctx, root, -12.8, 2.95, cz, 0xff9a38, 1.46, 0.29);
  });

  // V6.1 Flock of 7 Graceful White Egrets gliding over West Lake around Leifeng Pagoda (西湖白鹭群)
  const egrets = [];
  for (let i = 0; i < 7; i++) {
    const eg = createWhiteEgret();
    root.add(eg.group);
    egrets.push({ ...eg, r: 16 + (i % 3) * 5.5, y: 15 + (i % 4) * 2.4, speed: 0.24 + (i % 3) * 0.04, phase: i * 0.92 });
  }
  activeUpdaters.push((t) => {
    egrets.forEach((e) => {
      const a = t * e.speed + e.phase;
      const nx = 18 + Math.cos(a) * e.r;
      const nz = -18 + Math.sin(a) * e.r;
      e.group.position.set(nx, e.y + Math.sin(t * 2.0 + e.phase) * 0.65, nz);
      e.group.rotation.y = -a;
      const flap = Math.sin(t * 7.5 + e.phase * 2) * 0.42;
      e.wingL.rotation.z = flap;
      e.wingR.rotation.z = -flap;
    });
  });

  // V6.8 Distant Mid-Lake Huxinting Pavilion Islet (远景西湖湖心亭小岛)
  const huxinting = createHuxintingIsland(ctx);
  huxinting.position.set(-46, 0, -36);
  huxinting.rotation.y = 0.42;
  root.add(huxinting);

  // V6.8 Strolling Southern Song Scholars & Umbrella Figures on Yingbo Bridge & Landing Pier (苏堤桥头与码头游人)
  [
    [-16.4, 4.65, 2.5, 0.2, true],
    [-15.1, 4.55, 4.1, -0.35, false],
    [20.8, 1.1, 1.6, 0.45, false],
    [23.2, 1.1, 1.8, -0.4, true],
    [-15.8, 1.25, -15.5, 0.1, false]
  ].forEach(([vx, vy, vz, rot, umb]) => {
    const v = createSongVisitor(ctx, umb);
    v.position.set(vx, vy, vz);
    v.rotation.y = rot;
    root.add(v);
  });

  // V6.8 Drifting Golden Dusk Fireflies over Lotus Ponds & Lakeside Willows (西湖暮色流萤)
  const flyCount = 64;
  const flyGeo = new THREE.BufferGeometry();
  const flyPos = new Float32Array(flyCount * 3);
  const flyBase = [];
  for (let i = 0; i < flyCount; i++) {
    const fx = -28 + Math.random() * 68;
    const fy = 1.2 + Math.random() * 6.5;
    const fz = -24 + Math.random() * 52;
    flyPos[i * 3] = fx; flyPos[i * 3 + 1] = fy; flyPos[i * 3 + 2] = fz;
    flyBase.push({ x: fx, y: fy, z: fz, ph: Math.random() * Math.PI * 2, sp: 0.6 + Math.random() * 0.8 });
  }
  flyGeo.setAttribute('position', new THREE.BufferAttribute(flyPos, 3));
  root.add(new THREE.Points(flyGeo, new THREE.PointsMaterial({
    color: 0xffe27a, map: MAT.glowTex, size: 1.15, transparent: true, opacity: 0.78,
    blending: THREE.AdditiveBlending, depthWrite: false
  })));
  activeUpdaters.push((t) => {
    const arr = flyGeo.attributes.position.array;
    for (let i = 0; i < flyCount; i++) {
      const b = flyBase[i];
      arr[i * 3] = b.x + Math.sin(t * b.sp + b.ph) * 1.4;
      arr[i * 3 + 1] = b.y + Math.sin(t * b.sp * 1.3 + b.ph) * 0.75;
      arr[i * 3 + 2] = b.z + Math.cos(t * b.sp * 0.9 + b.ph) * 1.4;
    }
    flyGeo.attributes.position.needsUpdate = true;
  });

  // V7.3 Grand Two-Tier Southern Song Pleasure Barge, Three Pools Ripple Halos & East-Slope Willows
  const grandBarge = createGrandSongBarge(ctx);
  grandBarge.position.set(27.5, 0, 12.5);
  grandBarge.rotation.y = -0.58;
  root.add(grandBarge);

  // V21.7 Feathered Golden Moonlight Water Shimmer around Three Pools Mirroring the Moon (三潭印月柔化水光涟漪)
  const shimmerCanvas = document.createElement('canvas');
  shimmerCanvas.width = 128; shimmerCanvas.height = 128;
  const shCtx = shimmerCanvas.getContext('2d');
  const shGrad = shCtx.createRadialGradient(64, 64, 14, 64, 64, 62);
  shGrad.addColorStop(0.0, 'rgba(255, 224, 152, 0.0)');
  shGrad.addColorStop(0.32, 'rgba(255, 218, 138, 0.26)');
  shGrad.addColorStop(0.48, 'rgba(255, 210, 128, 0.06)');
  shGrad.addColorStop(0.72, 'rgba(255, 218, 140, 0.18)');
  shGrad.addColorStop(1.0, 'rgba(255, 210, 120, 0.0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const shimmerTex = new THREE.CanvasTexture(shimmerCanvas);
  const rippleRings = [];
  const rippleMat = new THREE.MeshBasicMaterial({
    map: shimmerTex, transparent: true, opacity: 0.42, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const rippleGeo = new THREE.PlaneGeometry(6.8, 6.8).rotateX(-Math.PI / 2);
  [[4, 2], [13, 12], [-3, 15]].forEach(([px, pz], idx) => {
    const ring = new THREE.Mesh(rippleGeo, rippleMat);
    ring.position.set(px, 0.12, pz);
    root.add(ring);
    rippleRings.push({ mesh: ring, phase: idx * 1.3 });
  });

  // East-slope lakeside willows & carved stone viewing benches balancing Evening Hill
  [[38, 1.35, -7, 1.25], [43, 0.9, -15, 1.15]].forEach(([wx, wy, wz, sc], idx) => {
    const tr = createOrganicTree(ctx, 'willow', sc);
    tr.mesh.position.set(wx, wy, wz); root.add(tr.mesh);
    willows.push({ crown: tr.crown, phase: 4.2 + idx * 1.4 });
  });
  [[34.5, 1.65, -5.5], [36.2, 1.45, -10.5]].forEach(([bx, by, bz]) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, 0.72), MAT.stone);
    bench.position.set(bx, by, bz); bench.rotation.y = -0.4; root.add(bench);
  });

  activeUpdaters.push((t) => {
    grandBarge.position.y = Math.sin(t * 1.15 + 0.8) * 0.1;
    grandBarge.rotation.z = Math.sin(t * 0.95 + 0.8) * 0.02;
    rippleRings.forEach((r) => {
      const s = 0.92 + Math.sin(t * 1.8 + r.phase) * 0.12;
      r.mesh.scale.set(s, s, 1);
    });
  });


  // V7.8 Zigzag Lotus-Viewing Bridge, Evening Hill Halfway Pavilion & Dressed-Stone Seawall
  const zigzagBridge = createZigzagLotusBridge(ctx);
  zigzagBridge.position.set(-12.4, 0, -11.8);
  root.add(zigzagBridge);

  const halfwayPav = createEveningHillHalfwayPavilion(ctx);
  halfwayPav.position.set(10.2, 4.9, -15.5);
  root.add(halfwayPav);

  // Dressed-stone shoreline retaining wall segments framing Evening Hill water edge
  for (let i = 0; i < 12; i++) {
    const a = -0.35 + (i / 11) * (Math.PI + 0.7);
    const sx = 22 + Math.cos(a) * 24.5;
    const sz = -24 + Math.sin(a) * 22.8;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.35, 1.15), MAT.stone);
    seg.position.set(sx, 0.42, sz);
    seg.lookAt(22, 0.42, -24);
    seg.receiveShadow = true;
    root.add(seg);
  }


  // V8.3 Pinghu Qiuyue Lakeside Water Pavilion, Lotus-Picking Skiff & Floating Lotus Water Lanterns (平湖秋月水阁、采莲小舟与祈福河灯)
  const pinghuPavilion = createPinghuQiuyuePavilion(ctx);
  pinghuPavilion.position.set(44, 0, -28);
  root.add(pinghuPavilion);

  const lotusSkiff = createLotusPickingSkiff(ctx);
  lotusSkiff.position.set(-6.5, 0, 8.5);
  lotusSkiff.rotation.y = 0.42;
  root.add(lotusSkiff);

  const floatingLanterns = createFloatingLotusLanterns(ctx);
  root.add(floatingLanterns.group);

  activeUpdaters.push((t) => {
    lotusSkiff.position.y = Math.sin(t * 1.45 + 0.5) * 0.06;
    lotusSkiff.position.x = -6.5 + Math.sin(t * 0.28) * 1.2;
    floatingLanterns.lanterns.forEach((fl) => {
      fl.mesh.position.y = Math.sin(t * 1.8 + fl.phase) * 0.04;
      fl.mesh.position.x = fl.bx + Math.sin(t * 0.35 + fl.phase) * 0.45;
      fl.mesh.position.z = fl.bz + Math.cos(t * 0.3 + fl.phase) * 0.35;
    });
  });


  // V8.8 Su Causeway Blossoming Peach Trees ("夹岸桃柳"), Gliding West Lake Swans & Leifeng Pagoda Bronze Censers
  const suCausewayPeaches = [
    [-17.2, 1.15, -16.5, 1.18],
    [-13.8, 1.15, -24.5, 1.05],
    [-17.0, 1.15, 13.5, 1.22],
    [-13.6, 1.15, 22.0, 1.08],
    [13.5, 1.1, -6.5, 1.12]
  ];
  suCausewayPeaches.forEach(([px, py, pz, sc]) => {
    const pt = createWestLakePeachTree(ctx, sc);
    pt.position.set(px, py, pz);
    root.add(pt);
  });

  // Pair of gliding white swans circling near Three Pools Mirroring the Moon
  const lakeSwans = [];
  [[10.5, 5.2, 0], [12.4, 6.5, 1.8]].forEach(([sx, sz, ph]) => {
    const sw = createWestLakeSwan(ctx);
    sw.position.set(sx, 0.04, sz);
    root.add(sw);
    lakeSwans.push({ mesh: sw, cx: sx, cz: sz, ph });
  });
  activeUpdaters.push((t) => {
    lakeSwans.forEach((s) => {
      const a = t * 0.42 + s.ph;
      const nx = s.cx + Math.cos(a) * 2.2;
      const nz = s.cz + Math.sin(a) * 1.6;
      s.mesh.position.set(nx, 0.04 + Math.sin(t * 2.2 + s.ph) * 0.03, nz);
      s.mesh.rotation.y = -a;
    });
  });

  // Twin bronze censers flanking the Leifeng Pagoda summit plaza
  [[18.2, 10.6, -18.2], [25.8, 10.6, -18.2]].forEach(([cx, cy, cz]) => {
    const cen = createLeifengBronzeCenser(ctx);
    cen.position.set(cx, cy, cz);
    root.add(cen);
  });


  // V9.3 Blooming West Lake Lotus Clusters, Southern Song Wupeng Rowing Boats & Dusk Fireflies
  [
    [-11.5, 14.5, 8],
    [-4.5, 16.8, 7],
    [13.5, 13.8, 8],
    [18.8, 10.2, 7],
    [-21.0, 2.5, 7]
  ].forEach(([lx, lz, cnt]) => {
    const cluster = createV93LotusCluster(ctx, cnt);
    cluster.position.set(lx, 0.01, lz);
    root.add(cluster);
  });

  const v93WestLakeBoats = [];
  [
    [-29.5, -19.5, 0.62, 1.0],
    [39.5, 6.5, -1.18, 0.95]
  ].forEach(([bx, bz, ry, sc], idx) => {
    const boat = createV93SongWupengBoat(ctx);
    boat.position.set(bx, 0.02, bz);
    boat.rotation.y = ry;
    boat.scale.setScalar(sc);
    root.add(boat);
    v93WestLakeBoats.push({ mesh: boat, baseX: bx, baseZ: bz, baseRy: ry, phase: idx * 2.1 });
  });

  // Softly glowing West Lake dusk fireflies drifting over lotus pond & Su Causeway willows
  const v93Fireflies = [];
  const v93FlyMat = new THREE.MeshBasicMaterial({ color: 0xffe885, transparent: true, opacity: 0.85 });
  for (let fi = 0; fi < 28; fi++) {
    const fly = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), v93FlyMat);
    const fx = -24 + ((fi * 43) % 520) / 10;
    const fz = -14 + ((fi * 31) % 340) / 10;
    const fy = 1.2 + (fi % 6) * 0.95;
    fly.position.set(fx, fy, fz);
    root.add(fly);
    v93Fireflies.push({ mesh: fly, bx: fx, by: fy, bz: fz, phase: fi * 0.72 });
  }

  activeUpdaters.push((t) => {
    v93WestLakeBoats.forEach((b) => {
      b.mesh.position.y = 0.02 + Math.sin(t * 1.4 + b.phase) * 0.05;
      b.mesh.position.x = b.baseX + Math.sin(t * 0.22 + b.phase) * 1.4;
      b.mesh.position.z = b.baseZ + Math.cos(t * 0.18 + b.phase) * 1.1;
      b.mesh.rotation.z = Math.sin(t * 1.2 + b.phase) * 0.03;
      b.mesh.userData.oar.rotation.z = Math.sin(t * 2.4 + b.phase) * 0.26;
    });
    v93Fireflies.forEach((f) => {
      f.mesh.position.set(
        f.bx + Math.sin(t * 0.85 + f.phase) * 0.75,
        f.by + Math.sin(t * 1.3 + f.phase * 1.4) * 0.45,
        f.bz + Math.cos(t * 0.75 + f.phase) * 0.65
      );
      const s = 0.55 + Math.max(0, Math.sin(t * 2.8 + f.phase)) * 0.85;
      f.mesh.scale.setScalar(s);
    });
  });

  addSunShafts(ctx, root, 4, 72, 72);
  addLayeredMountains(root, 170, 230, 0x3b5258, 44);
  addMistCloud(ctx, root, 16, 110, 110, 3.4);
}
