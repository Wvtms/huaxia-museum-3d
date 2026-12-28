import * as THREE from 'three';
import { createShaderWater, addSunShafts } from '../engine/shaders.js';
import { createChineseHall, createCurvedChineseRoof, createPagoda, createStoneArchBridge, createPlaque, addGlowHalo } from '../assets/architecture.js';
import { addLayeredMountains, addMistCloud, createOrganicTree } from '../assets/nature.js';
import { createSongBoat } from '../assets/sculptures.js';
import { TIME_RIVER_STOPS } from '../data/gameplayData.js';

/**
 * V28.0 Playable 3D Hub — 序卷「华夏三千年时间长河」
 * - Winding S-curve starlit river with 900 flowing golden-jade riverbed motes & 36 lotus lanterns
 * - Horizon Celestial Armillary Observatory (三重鎏金浑天星轨环)
 * - 10 chronological Dynasty Beacon Islands with distinct architectural monuments & click-to-sail portals
 * - Playable boat「太乙时光画舫」controlled via wheel, W/S, bottom rudder slider, or direct island click
 */

function buildIslandMonument(ctx, hallId) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  switch (hallId) {
    case 'qin': {
      // Twin Qin rammed-earth Que towers + bronze Ding cauldron
      [-2.3, 2.3].forEach((x) => {
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.6, 1.7), MAT.rammedEarth);
        base.position.set(x, 1.8, 0); g.add(base);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.4, 4), MAT.greyTile);
        cap.position.set(x, 4.2, 0); cap.rotation.y = Math.PI / 4; g.add(cap);
        const fin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.2), MAT.goldTrim);
        fin.position.set(x, 4.9, 0); g.add(fin);
      });
      const ding = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 1.2, 8), MAT.bronze);
      ding.position.set(0, 1.1, 0.9); g.add(ding);
      const fire = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 6), MAT.lantern);
      fire.position.set(0, 2.0, 0.9); g.add(fire);
      break;
    }
    case 'han': {
      // Weiyang high terrace + watchtower beacon
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.8, 4.2), MAT.rammedEarth);
      plinth.position.y = 0.9; g.add(plinth);
      const hall = createChineseHall(ctx, {
        w: 4.8, d: 3.4, floors: 1, floorH: 2.3,
        wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
        doubleEave: false, plinthH: 0.3, plinthMat: MAT.stone
      });
      hall.position.y = 1.8; g.add(hall);
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 3.8, 6), MAT.rammedEarth);
      beacon.position.set(3.2, 1.9, 1.4); g.add(beacon);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 6), MAT.lantern);
      flame.position.set(3.2, 4.2, 1.4); g.add(flame);
      break;
    }
    case 'daming': {
      // Tang Hanyuan Hall on tall white marble terrace with twin side pavilions
      const terrace = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.6, 4.6), MAT.stone);
      terrace.position.y = 0.8; g.add(terrace);
      const main = createChineseHall(ctx, {
        w: 5.4, d: 3.6, floors: 1, floorH: 2.6,
        wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
        doubleEave: true, plinthH: 0.3, plinthMat: MAT.marble
      });
      main.position.y = 1.6; g.add(main);
      break;
    }
    case 'dunhuang': {
      // Ochre sandstone cliff backing + layered Nine-Story Pavilion facade
      const cliff = new THREE.Mesh(new THREE.BoxGeometry(6.8, 7.6, 2.2), MAT.dunhuangCliff);
      cliff.position.set(0, 3.8, -1.6); g.add(cliff);
      const tower = createPagoda(ctx, 4, 1.9, 1.4, MAT.crimson, MAT.goldTile);
      tower.position.set(0, 0, 0.2); g.add(tower);
      break;
    }
    case 'maple': {
      // Suzhou stone arch bridge + small Hanshan pagoda + crimson maple tree
      const br = createStoneArchBridge(ctx, 5.6, 1.8, 1.6, MAT.stone, MAT.marble);
      br.position.set(0, 0.0, 2.0); br.rotation.y = Math.PI / 2; g.add(br);
      const pag = createPagoda(ctx, 3, 1.25, 1.5, MAT.whiteWall, MAT.greyTile);
      pag.position.set(-1.4, 0, -1.1); g.add(pag);
      const tree = createOrganicTree(ctx, 'maple', 0.56);
      tree.mesh.position.set(2.2, 0, -0.8); g.add(tree.mesh);
      break;
    }
    case 'westlake': {
      // Octagonal Leifeng Pagoda + swaying willow
      const pag = createPagoda(ctx, 5, 1.55, 1.35, MAT.sandstone, MAT.goldTile);
      pag.position.set(-0.6, 0, -0.5); g.add(pag);
      const willow = createOrganicTree(ctx, 'willow', 0.58);
      willow.mesh.position.set(2.6, 0, 1.1); g.add(willow.mesh);
      break;
    }
    case 'qingming': {
      // Miniature Song Rainbow Bridge + Winehouse lantern tower
      const tower = createChineseHall(ctx, {
        w: 4.4, d: 3.6, floors: 2, floorH: 2.0,
        wallMat: MAT.plaster, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
        doubleEave: false, plinthH: 0.4, plinthMat: MAT.stone
      });
      tower.position.set(0, 0, -1.0); g.add(tower);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.24, 8, 20, Math.PI), MAT.crimson);
      arch.position.set(0, 0.2, 2.2); g.add(arch);
      break;
    }
    case 'shipyard': {
      // Miniature Ming Treasure Ship hull + towering crimson battened sails
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 6.2), MAT.darkWood);
      hull.position.set(0, 0.8, 0.2); hull.rotation.y = 0.4; g.add(hull);
      [-1.4, 0.2, 1.7].forEach((mz, i) => {
        const mh = i === 1 ? 5.6 : 4.2;
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, mh, 6), MAT.darkWood);
        mast.position.set(mz * Math.sin(0.4), 1.4 + mh * 0.5, mz * Math.cos(0.4)); g.add(mast);
        const sail = new THREE.Mesh(new THREE.PlaneGeometry(2.1, i === 1 ? 3.2 : 2.3), MAT.sailRed);
        sail.position.set(mast.position.x + 0.15, mast.position.y + 0.3, mast.position.z);
        sail.rotation.y = 0.55; g.add(sail);
      });
      break;
    }
    case 'forbidden': {
      // Three-tier Xumizuo white marble base + golden-roofed Hall of Supreme Harmony
      const m1 = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.8, 4.6), MAT.marble);
      m1.position.y = 0.4; g.add(m1);
      const m2 = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.7, 3.8), MAT.marble);
      m2.position.y = 1.15; g.add(m2);
      const hall = createChineseHall(ctx, {
        w: 5.0, d: 3.2, floors: 1, floorH: 2.5,
        wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.goldTile, ridgeMat: MAT.goldTrim,
        doubleEave: true, plinthH: 0.2, plinthMat: MAT.marble
      });
      hall.position.y = 1.5; g.add(hall);
      break;
    }
    case 'yuanming': {
      // Sino-European Baroque jade-roofed pavilion + circular marble fountain basin
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.55, 20), MAT.marble);
      basin.position.set(0, 0.28, 1.9); g.add(basin);
      const jet = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.0, 10), new THREE.MeshBasicMaterial({ color: 0xaee6ff, transparent: true, opacity: 0.65 }));
      jet.position.set(0, 1.3, 1.9); g.add(jet);
      const hall = createChineseHall(ctx, {
        w: 5.4, d: 3.4, floors: 1, floorH: 2.6,
        wallMat: MAT.marble, colMat: MAT.marble, roofMat: MAT.turquoiseTile, ridgeMat: MAT.goldTrim,
        doubleEave: false, plinthH: 0.4, plinthMat: MAT.marble
      });
      hall.position.set(0, 0, -1.2); g.add(hall);
      break;
    }
    default: {
      const pag = createPagoda(ctx, 3, 1.5, 1.5, MAT.crimson, MAT.goldTile);
      g.add(pag);
      break;
    }
  }
  return g;
}

// V29.0 Monumental Over-River Chronicle Paifang Gate (跨河纪年天门大牌坊)
function createChronicleRiverGate(ctx, title, eraSub) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const clearHalfW = 8.8; // 17.6m navigable channel span
  const deckY = 10.6;     // towering boat clearance

  // Twin stepped white marble river piers + crimson pillars (主楼双柱 + 边楼双柱)
  [-clearHalfW, clearHalfW].forEach((px) => {
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.8, 3.8), MAT.stone);
    base1.position.set(px, 0.4, 0); base1.receiveShadow = true; g.add(base1);
    const base2 = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.6, 2.9), MAT.marble);
    base2.position.set(px, 1.9, 0); base2.castShadow = true; g.add(base2);
    const waist = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.14, 3.05), MAT.goldTrim);
    waist.position.set(px, 2.0, 0); g.add(waist);

    // Tall crimson column with gilded bronze rings
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 11.4, 14), MAT.crimson);
    col.position.set(px, 7.6, 0); col.castShadow = true; g.add(col);
    [3.8, 6.9, 9.8].forEach((ry) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.065, 6, 16).rotateX(Math.PI / 2), MAT.goldTrim);
      band.position.set(px, ry, 0); g.add(band);
    });

    // Outer flanking side wing pillar (边楼辅柱)
    const sideX = px + (px < 0 ? -4.2 : 4.2);
    const sPier = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 2.4), MAT.marble);
    sPier.position.set(sideX, 0.8, 0); g.add(sPier);
    const sCol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 8.6, 12), MAT.crimson);
    sCol.position.set(sideX, 5.8, 0); g.add(sCol);
    // Side architrave & wing curved roof
    const sBeam = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.56, 0.86), MAT.dougong);
    sBeam.position.set(px + (px < 0 ? -2.1 : 2.1), 8.9, 0); g.add(sBeam);
    const sRoof = createCurvedChineseRoof(ctx, 5.8, 2.8, 1.55, MAT.goldTile, MAT.goldTrim);
    sRoof.position.set(px + (px < 0 ? -2.1 : 2.1), 9.45, 0); g.add(sRoof);

    // Hanging octagonal palace lantern under inner soffit
    const lanX = px + (px < 0 ? 1.5 : -1.5);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 6), MAT.goldTrim);
    cord.position.set(lanX, deckY - 0.8, 0); g.add(cord);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.72, 8), MAT.lantern);
    lan.position.set(lanX, deckY - 1.55, 0); g.add(lan);
    addGlowHalo(ctx, g, lanX, deckY - 1.55, 0, 0xffaa44, 4.2, 0.62);
  });

  // Grand double-tier painted Dougong lintel beams spanning the river
  const mainBeam = new THREE.Mesh(new THREE.BoxGeometry(clearHalfW * 2 + 2.4, 0.96, 1.25), MAT.crimson);
  mainBeam.position.set(0, deckY, 0); g.add(mainBeam);
  const dougongBand = new THREE.Mesh(new THREE.BoxGeometry(clearHalfW * 2 + 3.0, 0.72, 1.55), MAT.dougong);
  dougongBand.position.set(0, deckY + 0.82, 0); g.add(dougongBand);
  const upperBeam = new THREE.Mesh(new THREE.BoxGeometry(clearHalfW * 2 + 2.0, 0.65, 1.15), MAT.goldTrim);
  upperBeam.position.set(0, deckY + 1.48, 0); g.add(upperBeam);

  // Towering main double-eave curved golden roof spanning over the channel
  const lowerRoof = createCurvedChineseRoof(ctx, clearHalfW * 2 + 5.2, 4.2, 1.55, MAT.goldTile, MAT.goldTrim);
  lowerRoof.position.set(0, deckY + 1.65, 0); g.add(lowerRoof);
  const upperFrame = new THREE.Mesh(new THREE.BoxGeometry(clearHalfW * 1.18, 1.85, 2.2), MAT.crimson);
  upperFrame.position.set(0, deckY + 3.05, 0); g.add(upperFrame);
  const topRoof = createCurvedChineseRoof(ctx, clearHalfW * 1.38, 4.4, 2.45, MAT.goldTile, MAT.goldTrim);
  topRoof.position.set(0, deckY + 3.92, 0); g.add(topRoof);

  // Giant gilded lacquer chronicle plaque centered over the waterway
  const mainPlaque = createPlaque(ctx, title, { w: 7.4, h: 1.95, bg: '#160d0a', fg: '#ffe79e', border: '#f2ca6e', glow: 1.05 });
  mainPlaque.position.set(0, deckY + 0.55, 0.85);
  g.add(mainPlaque);
  const backPlaque = createPlaque(ctx, title, { w: 7.4, h: 1.95, bg: '#160d0a', fg: '#ffe79e', border: '#f2ca6e', glow: 1.05 });
  backPlaque.position.set(0, deckY + 0.55, -0.85);
  backPlaque.rotation.y = Math.PI;
  g.add(backPlaque);

  const subPlaque = createPlaque(ctx, eraSub, { w: 5.2, h: 0.92, bg: '#21130d', fg: '#f6d88c', border: '#d9b05a', glow: 0.72 });
  subPlaque.position.set(0, deckY + 3.02, 1.24);
  g.add(subPlaque);
  const subBack = createPlaque(ctx, eraSub, { w: 5.2, h: 0.92, bg: '#21130d', fg: '#f6d88c', border: '#d9b05a', glow: 0.72 });
  subBack.position.set(0, deckY + 3.02, -1.24);
  subBack.rotation.y = Math.PI;
  g.add(subBack);

  return g;
}

// V29.0 Celestial 28-Mansion Constellation Lines (苍穹二十八宿星轨金线阵)
function addCelestialConstellations(ctx, root) {
  const { MAT } = ctx;
  const starPts = [];
  const linePts = [];
  const groups = [
    [[-52, 42, -62], [-36, 48, -56], [-20, 44, -68], [-8, 52, -74], [8, 46, -66]],
    [[26, 44, -48], [40, 50, -40], [54, 46, -54], [64, 54, -44], [50, 58, -32]],
    [[-46, 40, 26], [-30, 46, 18], [-16, 42, 6], [-2, 49, 14]],
    [[22, 41, 34], [38, 47, 24], [54, 43, 12], [68, 50, 22]]
  ];
  groups.forEach((chain) => {
    for (let i = 0; i < chain.length; i++) {
      starPts.push(chain[i][0], chain[i][1], chain[i][2]);
      if (i < chain.length - 1) {
        linePts.push(
          chain[i][0], chain[i][1], chain[i][2],
          chain[i + 1][0], chain[i + 1][1], chain[i + 1][2]
        );
      }
    }
  });
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPts, 3));
  root.add(new THREE.Points(sGeo, new THREE.PointsMaterial({
    size: 3.4, map: MAT.glowTex, color: 0xffe49c, transparent: true, opacity: 0.88,
    blending: THREE.AdditiveBlending, depthWrite: false
  })));

  const lGeo = new THREE.BufferGeometry();
  lGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3));
  root.add(new THREE.LineSegments(lGeo, new THREE.LineBasicMaterial({
    color: 0xffcf70, transparent: true, opacity: 0.28,
    blending: THREE.AdditiveBlending, depthWrite: false
  })));
}

export function buildHallTimeRiver(ctx, root) {
  const { MAT, registerLantern, activeUpdaters } = ctx;

  // 1. Expansive Starlit Reflective River Water & Distant Ink-Jade Mountain Range
  root.add(createShaderWater(ctx, 250, 320, 0x091a2c, 0x1a425e));
  addLayeredMountains(root, 128, 185, 0x142438, 34);
  addMistCloud(ctx, root, 16, 130, 210, 4.4);
  addSunShafts(ctx, root, 6, 86, 175);
  addCelestialConstellations(ctx, root);

  // 2. Winding S-Curve Spline from Qin/Han headwaters (z=+104) to Ming/Qing estuary (z=-112)
  const riverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 104),
    new THREE.Vector3(-18, 0, 74),
    new THREE.Vector3(18, 0, 42),
    new THREE.Vector3(-21, 0, 10),
    new THREE.Vector3(21, 0, -24),
    new THREE.Vector3(-19, 0, -56),
    new THREE.Vector3(16, 0, -84),
    new THREE.Vector3(0, 0, -112)
  ]);

  // Subtle glowing golden river channel guide ribbon just above water surface
  const ribbonPts = [];
  const ribbonUvs = [];
  const ribbonSegs = 90;
  for (let i = 0; i <= ribbonSegs; i++) {
    const t = i / ribbonSegs;
    const pt = riverCurve.getPointAt(t);
    const tan = riverCurve.getTangentAt(t).normalize();
    const perp = new THREE.Vector3(-tan.z, 0, tan.x);
    const halfW = 3.2;
    ribbonPts.push(pt.x - perp.x * halfW, 0.08, pt.z - perp.z * halfW);
    ribbonPts.push(pt.x + perp.x * halfW, 0.08, pt.z + perp.z * halfW);
    ribbonUvs.push(0, t, 1, t);
  }
  const ribbonIdx = [];
  for (let i = 0; i < ribbonSegs; i++) {
    const a = i * 2;
    ribbonIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const ribbonGeo = new THREE.BufferGeometry();
  ribbonGeo.setAttribute('position', new THREE.Float32BufferAttribute(ribbonPts, 3));
  ribbonGeo.setAttribute('uv', new THREE.Float32BufferAttribute(ribbonUvs, 2));
  ribbonGeo.setIndex(ribbonIdx);
  const ribbonMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(0xffcf70) } },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float edge = sin(vUv.x * 3.14159265);
        edge = edge * edge;
        float flow = 0.55 + 0.45 * sin(vUv.y * 42.0 - uTime * 2.2);
        float ends = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
        gl_FragColor = vec4(uColor, edge * flow * ends * 0.28);
      }
    `
  });
  ctx.activeUpdaters.push((elapsed) => { ribbonMat.uniforms.uTime.value = elapsed; });
  root.add(new THREE.Mesh(ribbonGeo, ribbonMat));

  // 3. Flowing Golden-Jade Riverbed Starlight Stream (星河金沙流 — 900 Points)
  const moteCount = 900;
  const motePos = new Float32Array(moteCount * 3);
  const moteCol = new Float32Array(moteCount * 3);
  const moteData = new Array(moteCount);
  const cGold = new THREE.Color(0xffd278);
  const cJade = new THREE.Color(0x66e8c8);
  const cWarm = new THREE.Color(0xff9b4a);
  for (let i = 0; i < moteCount; i++) {
    const u0 = Math.random();
    const lat = (Math.random() - 0.5) * 18.0;
    const elev = 0.22 + Math.pow(Math.random(), 2.0) * 3.8;
    const speed = 0.012 + Math.random() * 0.022;
    moteData[i] = { u0, lat, elev, speed, phase: Math.random() * Math.PI * 2 };
    const mixC = i % 5 === 0 ? cJade : (i % 3 === 0 ? cWarm : cGold);
    moteCol[i * 3] = mixC.r; moteCol[i * 3 + 1] = mixC.g; moteCol[i * 3 + 2] = mixC.b;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  moteGeo.setAttribute('color', new THREE.BufferAttribute(moteCol, 3));
  const moteMat = new THREE.PointsMaterial({
    size: 1.55, map: MAT.glowTex, vertexColors: true, transparent: true, opacity: 0.85,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  const motePoints = new THREE.Points(moteGeo, moteMat);
  root.add(motePoints);

  // 4. 36 Floating Lotus River Lanterns drifting gently along the S-curve
  const lanternCount = 36;
  const riverLanterns = [];
  const lanBaseGeo = new THREE.CylinderGeometry(0.28, 0.20, 0.14, 8);
  const lanCoreGeo = new THREE.SphereGeometry(0.18, 8, 8);
  for (let i = 0; i < lanternCount; i++) {
    const lg = new THREE.Group();
    const base = new THREE.Mesh(lanBaseGeo, MAT.lotusPink);
    const core = new THREE.Mesh(lanCoreGeo, MAT.lantern);
    core.position.y = 0.12;
    lg.add(base, core);
    root.add(lg);
    riverLanterns.push({
      mesh: lg,
      u0: i / lanternCount + Math.random() * 0.015,
      lat: (i % 2 === 0 ? -1 : 1) * (4.2 + Math.random() * 5.2),
      speed: 0.0045 + Math.random() * 0.003
    });
  }

  // 5. Horizon Celestial Armillary Observatory (三重鎏金浑天星轨环)
  const armillary = new THREE.Group();
  armillary.position.set(0, 26, -134);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(22, 0.42, 10, 72), MAT.goldTrim);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(17.5, 0.34, 10, 64), MAT.goldTrim);
  const ring3 = new THREE.Mesh(new THREE.TorusGeometry(13.5, 0.28, 10, 56), MAT.goldTrim);
  const sunCore = new THREE.Mesh(new THREE.SphereGeometry(2.6, 18, 16), MAT.lantern);
  armillary.add(ring1, ring2, ring3, sunCore);
  addGlowHalo(ctx, armillary, 0, 0, 0, 0xffd27a, 16.0, 0.34);
  root.add(armillary);

  // 6. 10 Chronological Dynasty Beacon Islands along the S-curve
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const stopNodes = [];
  const tmpPt = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const tmpPerp = new THREE.Vector3();

  TIME_RIVER_STOPS.forEach((stop, idx) => {
    const curvePt = riverCurve.getPointAt(stop.u);
    const tangent = riverCurve.getTangentAt(stop.u).normalize();
    const perp = new THREE.Vector3(-tangent.z, 0, tangent.x);
    const islandPos = curvePt.clone().addScaledVector(perp, stop.side * 19.5);

    const island = new THREE.Group();
    island.position.set(islandPos.x, 0, islandPos.z);
    // Face island toward the river channel centerline
    const lookAng = Math.atan2(curvePt.x - islandPos.x, curvePt.z - islandPos.z);
    island.rotation.y = lookAng;

    // Stepped stone & marble circular beacon island
    const baseRock = new THREE.Mesh(new THREE.CylinderGeometry(8.4, 10.6, 2.2, 12), MAT.stone);
    baseRock.position.y = 0.2; baseRock.receiveShadow = true; baseRock.castShadow = true; island.add(baseRock);
    const topDeck = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.45, 12), MAT.marble);
    topDeck.position.y = 1.4; topDeck.receiveShadow = true; island.add(topDeck);
    const deckRim = new THREE.Mesh(new THREE.TorusGeometry(7.35, 0.14, 6, 24), MAT.goldTrim);
    deckRim.rotation.x = Math.PI / 2; deckRim.position.y = 1.56; island.add(deckRim);

    // Timber mooring pier extending toward the boat channel
    const pier = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.36, 8.6), MAT.darkWood);
    pier.position.set(0, 1.0, 9.6); pier.receiveShadow = true; island.add(pier);
    [-1.4, 1.4].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.4, 6), MAT.crimson);
      post.position.set(px, 1.8, 13.4); island.add(post);
      const lan = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), MAT.lantern);
      lan.position.set(px, 3.05, 13.4); island.add(lan);
      addGlowHalo(ctx, island, px, 3.05, 13.4, 0xffaa44, 2.0, 0.35);
    });

    // Distinct Era Miniature Monument
    const monument = buildIslandMonument(ctx, stop.hallId);
    monument.position.set(0, 1.62, -0.6);
    island.add(monument);

    // Carved Chronicle Plaque above the mooring pier
    const plaque = createPlaque(ctx, `${stop.shortYear}·${stop.seal}`, { w: 4.6, h: 1.35, bg: '#18100c', fg: '#ffe6a2', borderCol: '#e8be66' });
    plaque.position.set(0, 3.25, 8.6);
    island.add(plaque);

    // Pulsing Golden Portal Beacon Ring marking the dock entrance
    const portalMat = new THREE.MeshBasicMaterial({
      color: 0xffc864, transparent: true, opacity: 0.38, side: THREE.DoubleSide
    });
    const portalRing = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.16, 8, 48), portalMat);
    portalRing.rotation.x = Math.PI / 2;
    portalRing.position.set(0, 1.78, 0);
    island.add(portalRing);

    const beamMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Color(0xffd27a) }, uOpacity: { value: 0.14 } },
      vertexShader: `
        varying vec2 vUv; varying vec3 vWN; varying vec3 vWP;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWP = wp.xyz;
          vWN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor; uniform float uOpacity;
        varying vec2 vUv; varying vec3 vWN; varying vec3 vWP;
        void main() {
          vec3 V = normalize(cameraPosition - vWP);
          float edge = pow(abs(dot(normalize(vWN), V)), 2.4);
          float vfade = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
          gl_FragColor = vec4(uColor, edge * vfade * uOpacity);
        }
      `
    });
    const skyBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 2.9, 26, 20, 1, true), beamMat);
    skyBeam.position.set(0, 14.5, 0);
    island.add(skyBeam);

    // Register 1 warm point light per island (10 total <= MAX_REFLECT_LIGHTS)
    registerLantern(root, islandPos.x, 4.6, islandPos.z, 1.2, 34, 0xffa64c);

    // Generous Invisible Hit Collider for direct island click-to-sail / click-to-enter
    const hitMesh = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 14, 12), hitMat);
    hitMesh.position.set(0, 6.5, 2.0);
    hitMesh.userData = { isPortalHit: true, hallId: stop.hallId, stopIndex: idx, stopU: stop.u };
    island.add(hitMesh);

    root.add(island);
    stopNodes.push({ stop, island, portalRing, portalMat, beamMat, hitMesh });
  });

  // 6B. V29.0 3 Monumental Over-River Chronicle Paifang Gates straddling the S-curve channel
  const RIVER_GATES = [
    { u: 0.11, title: '秦汉雄风', sub: '前221 — 前138' },
    { u: 0.49, title: '盛唐气象', sub: '634 — 851' },
    { u: 0.80, title: '宋明清韵', sub: '1089 — 1759' }
  ];
  RIVER_GATES.forEach((rg) => {
    const gp = riverCurve.getPointAt(rg.u);
    const gt = riverCurve.getTangentAt(rg.u).normalize();
    const gate = createChronicleRiverGate(ctx, rg.title, rg.sub);
    gate.position.set(gp.x, 0, gp.z);
    gate.rotation.y = Math.atan2(gt.x, gt.z);
    root.add(gate);
  });

  // 6C. V29.0 18 Ambient Drifting Sky Lanterns illuminating the River Valley
  const ambientSkyLanterns = [];
  const slBodyGeo = new THREE.CylinderGeometry(0.42, 0.28, 0.96, 8);
  const slMat = new THREE.MeshBasicMaterial({
    color: 0xffc668, transparent: true, opacity: 0.88, depthWrite: false
  });
  for (let i = 0; i < 18; i++) {
    const lg = new THREE.Group();
    lg.add(new THREE.Mesh(slBodyGeo, slMat));
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: MAT.glowTex, color: 0xff9a38, transparent: true, opacity: 0.56,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sp.scale.set(3.2, 3.2, 1);
    lg.add(sp);
    const u0 = (i / 18) * 0.92 + 0.04;
    const basePt = riverCurve.getPointAt(u0);
    const bx = basePt.x + (i % 2 === 0 ? -1 : 1) * (24 + (i % 5) * 4.5);
    const bz = basePt.z + ((i % 3) - 1) * 7;
    const baseY = 12 + (i % 6) * 4.8;
    lg.position.set(bx, baseY, bz);
    lg.scale.setScalar(0.72);
    root.add(lg);
    ambientSkyLanterns.push({ group: lg, bx, bz, baseY, phase: i * 1.37, speed: 0.45 + (i % 4) * 0.14 });
  }

  // 7. Playable Boat —「太乙时光画舫」with V29.0 Animated Twin Rowing Oars
  const boat = createSongBoat(ctx, { hasCanopy: true, scale: 0.92 });
  const oarGeo = new THREE.BoxGeometry(0.14, 0.06, 3.1);
  const oarL = new THREE.Group();
  oarL.position.set(-1.32, 1.05, -0.35);
  const oarLBlade = new THREE.Mesh(oarGeo, MAT.darkWood);
  oarLBlade.position.set(-0.95, -0.42, 0.72);
  oarLBlade.rotation.set(0.32, 0.42, 0);
  oarL.add(oarLBlade);
  boat.add(oarL);
  const oarR = new THREE.Group();
  oarR.position.set(1.32, 1.05, -0.35);
  const oarRBlade = new THREE.Mesh(oarGeo, MAT.darkWood);
  oarRBlade.position.set(0.95, -0.42, 0.72);
  oarRBlade.rotation.set(0.32, -0.42, 0);
  oarR.add(oarRBlade);
  boat.add(oarR);

  const prowLantern = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 10), MAT.lantern);
  prowLantern.position.set(0, 3.3, 5.1);
  boat.add(prowLantern);
  addGlowHalo(ctx, boat, 0, 3.3, 5.1, 0xffcb66, 3.2, 0.56);
  const wakeMat = new THREE.MeshBasicMaterial({
    color: 0xffdf92, transparent: true, opacity: 0.34,
    side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const wakeRing = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.4, 36).rotateX(-Math.PI / 2), wakeMat);
  wakeRing.position.y = 0.14;
  boat.add(wakeRing);
  root.add(boat);
  // 11th light: glowing boat prow light dynamically tracking boat position & reflecting in the shader river
  const prowLight = registerLantern(root, 0, 3.8, 92, 1.6, 28, 0xffbf58);

  // 8. Controller API exposed on ctx.timeRiverController
  let currentU = 0.070;
  let targetU = 0.070;
  let autoSail = false;
  let lastNotifiedIdx = -1;
  let sailActivity = 0; // 0 (idle) .. 1.5 (boost)
  let oarPhase = 0;
  const boatPos = new THREE.Vector3();

  function getNearestStopIdx(u) {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < TIME_RIVER_STOPS.length; i++) {
      const d = Math.abs(u - TIME_RIVER_STOPS[i].u);
      if (d < bestDist) { bestDist = d; best = i; }
    }
    return best;
  }

  function applyBoatPose(u, elapsed = 0, immediate = false) {
    riverCurve.getPointAt(u, tmpPt);
    riverCurve.getTangentAt(u, tmpTan).normalize();
    boatPos.copy(tmpPt);
    boat.position.set(tmpPt.x, 0.18 + Math.sin(elapsed * 1.45) * 0.08, tmpPt.z);
    // createSongBoat front faces +Z in local space
    boat.rotation.y = Math.atan2(tmpTan.x, tmpTan.z);
    boat.rotation.z = Math.sin(elapsed * 1.15) * 0.025;
    boat.rotation.x = Math.cos(elapsed * 0.95) * 0.015 - sailActivity * 0.028;

    // Move prow lantern light & shader river reflection along with the boat!
    const lx = tmpPt.x + tmpTan.x * 4.8;
    const ly = 3.55;
    const lz = tmpPt.z + tmpTan.z * 4.8;
    prowLight.position.set(lx, ly, lz);
    const rIdx = prowLight.userData ? prowLight.userData.reflectIdx : undefined;
    if (Number.isInteger(rIdx) && ctx.reflectLightPos && ctx.reflectLightPos[rIdx]) {
      ctx.reflectLightPos[rIdx].set(lx, ly, lz, 1.0);
    }

    // Dynamic twin rowing oar stroke (gentle idle sway -> brisk sweep when sailing/boosting)
    const amp = 0.22 + Math.min(1.2, sailActivity) * 0.24;
    const rowAng = Math.sin(oarPhase) * amp;
    const dipAng = Math.cos(oarPhase) * (0.04 + Math.min(1.2, sailActivity) * 0.08);
    oarL.rotation.set(dipAng, rowAng, 0);
    oarR.rotation.set(dipAng, -rowAng, 0);

    const nearIdx = getNearestStopIdx(u);
    stopNodes.forEach((n, i) => {
      const dist = Math.abs(u - n.stop.u);
      const active = i === nearIdx && dist < 0.085;
      n.portalMat.opacity = active ? 0.85 : 0.28;
      n.portalMat.color.setHex(active ? 0xffe89c : 0xe8a84a);
      if (n.beamMat.uniforms) n.beamMat.uniforms.uOpacity.value = active ? 0.34 : 0.12;
      const sc = active ? 1.08 + Math.sin(elapsed * 2.6) * 0.05 : 1.0;
      n.portalRing.scale.set(sc, sc, 1);
    });

    if (immediate || nearIdx !== lastNotifiedIdx) {
      lastNotifiedIdx = nearIdx;
      if (typeof ctx.onTimeRiverStopChange === 'function') {
        ctx.onTimeRiverStopChange(TIME_RIVER_STOPS[nearIdx], u, nearIdx);
      }
    }
  }

  applyBoatPose(currentU, 0, true);

  activeUpdaters.push((elapsed, dt) => {
    if (autoSail) {
      targetU += dt * 0.022;
      if (targetU > 0.945) targetU = 0.05;
    }
    const deltaU = targetU - currentU;
    const autoAct = Math.min(1.2, Math.abs(deltaU) * 24);
    sailActivity = Math.max(sailActivity * Math.exp(-dt * 5.0), autoAct);
    oarPhase += dt * (1.85 + sailActivity * 4.6);

    currentU += deltaU * Math.min(1, dt * 4.5 + 0.02);
    applyBoatPose(currentU, elapsed, false);

    // Update flowing golden-jade starlight motes
    const arr = moteGeo.attributes.position.array;
    for (let i = 0; i < moteCount; i++) {
      const m = moteData[i];
      const u = (m.u0 + elapsed * m.speed) % 1.0;
      riverCurve.getPointAt(u, tmpPt);
      riverCurve.getTangentAt(u, tmpTan).normalize();
      tmpPerp.set(-tmpTan.z, 0, tmpTan.x);
      const sway = Math.sin(elapsed * 1.1 + m.phase) * 0.85;
      arr[i * 3] = tmpPt.x + tmpPerp.x * (m.lat + sway);
      arr[i * 3 + 1] = m.elev + Math.sin(elapsed * 1.6 + m.phase) * 0.24;
      arr[i * 3 + 2] = tmpPt.z + tmpPerp.z * (m.lat + sway);
    }
    moteGeo.attributes.position.needsUpdate = true;

    // Update floating lotus river lanterns
    for (let i = 0; i < riverLanterns.length; i++) {
      const l = riverLanterns[i];
      const u = (l.u0 + elapsed * l.speed) % 1.0;
      riverCurve.getPointAt(u, tmpPt);
      riverCurve.getTangentAt(u, tmpTan).normalize();
      tmpPerp.set(-tmpTan.z, 0, tmpTan.x);
      l.mesh.position.set(
        tmpPt.x + tmpPerp.x * l.lat,
        0.10 + Math.sin(elapsed * 1.8 + i) * 0.04,
        tmpPt.z + tmpPerp.z * l.lat
      );
    }

    // Update drifting gorge sky lanterns
    for (let i = 0; i < ambientSkyLanterns.length; i++) {
      const sl = ambientSkyLanterns[i];
      sl.group.position.y = 8 + ((sl.baseY + elapsed * sl.speed) % 34);
      sl.group.position.x = sl.bx + Math.sin(elapsed * 0.6 + sl.phase) * 1.8;
    }

    // Rotate monumental celestial armillary rings
    ring1.rotation.y = elapsed * 0.14;
    ring1.rotation.x = 0.42;
    ring2.rotation.z = -elapsed * 0.20;
    ring2.rotation.y = 0.78;
    ring3.rotation.x = elapsed * 0.26;
    ring3.rotation.z = -0.35;
    wakeRing.scale.setScalar(1.0 + Math.sin(elapsed * 2.2) * 0.08 + sailActivity * 0.12);
    wakeMat.opacity = 0.26 + Math.min(0.32, sailActivity * 0.24);
  });

  ctx.timeRiverController = {
    getU: () => currentU,
    getTargetU: () => targetU,
    setSailActivity: (act) => { sailActivity = Math.max(sailActivity, Number(act) || 0); },
    setU: (u, immediate = false) => {
      const clamped = Math.min(0.95, Math.max(0.04, Number(u) || 0.07));
      targetU = clamped;
      if (immediate) {
        currentU = clamped;
        applyBoatPose(currentU, 0, true);
      } else {
        const idx = getNearestStopIdx(clamped);
        if (typeof ctx.onTimeRiverStopChange === 'function') {
          ctx.onTimeRiverStopChange(TIME_RIVER_STOPS[idx], clamped, idx);
        }
      }
    },
    nudgeU: (delta) => {
      autoSail = false;
      const next = Math.min(0.95, Math.max(0.04, targetU + delta));
      targetU = next;
    },
    setAutoSail: (v) => { autoSail = !!v; },
    isAutoSail: () => autoSail,
    getActiveStop: () => TIME_RIVER_STOPS[getNearestStopIdx(currentU)],
    jumpToHallStop: (hallId, immediate = true) => {
      const found = TIME_RIVER_STOPS.find((s) => s.hallId === hallId);
      if (found) {
        targetU = found.u;
        if (immediate) {
          currentU = found.u;
          applyBoatPose(currentU, 0, true);
        }
      }
    },
    stops: TIME_RIVER_STOPS,
    portalHits: stopNodes.map((n) => n.hitMesh),
    boatPos,
    boat,
    prowLight,
    riverCurve,
    getBoatForward: (out = new THREE.Vector3()) => riverCurve.getTangentAt(Math.min(0.999, Math.max(0.001, currentU)), out).normalize()
  };
}
