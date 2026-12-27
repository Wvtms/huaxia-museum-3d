import * as THREE from 'three';
import { makePlaqueTex } from '../engine/textures.js';
import { createRealisticFigure, createRealisticHead } from '../assets/humanoid.js';
import { createWetStreetMat, addSunShafts } from '../engine/shaders.js';
import { createChineseHall, createCurvedChineseRoof, addTerraceRailing, createWineFlag, addGlowHalo } from '../assets/architecture.js';
import { addLayeredMountains, addMistCloud } from '../assets/nature.js';

// Sculpted Tang Gilded Bronze Censer Tripod (鎏金三足铜鼎香炉)
function createTangBronzeCenser(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Octagonal carved white marble pedestal (须弥座)
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 0.55, 8), MAT.marble);
  base1.position.y = 0.275; base1.castShadow = true; base1.receiveShadow = true; g.add(base1);
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.45, 8), MAT.stone);
  waist.position.y = 0.77; g.add(waist);
  const topPad = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.32, 0.28, 8), MAT.marble);
  topPad.position.y = 1.14; g.add(topPad);
  // V14.5 Gilded octagonal Sumeru pedestal collars & tripod leg bronze knee bands
  [[1.46, 0.55], [1.18, 0.77], [1.43, 1.26]].forEach(([rad, cy]) => {
    const colRing = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.036, 6, 8), MAT.goldTrim);
    colRing.rotation.x = Math.PI / 2; colRing.position.y = cy; g.add(colRing);
  });

  // Three curved bronze tripod legs
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 1.05, 8), MAT.bronze);
    leg.position.set(Math.cos(ang) * 0.62, 1.72, Math.sin(ang) * 0.62);
    leg.rotation.z = -Math.cos(ang) * 0.14;
    leg.rotation.x = Math.sin(ang) * 0.14;
    leg.castShadow = true; g.add(leg);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), MAT.goldTrim);
    knee.position.set(Math.cos(ang) * 0.64, 1.88, Math.sin(ang) * 0.64); g.add(knee);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.12, 8), MAT.goldTrim);
    foot.position.set(Math.cos(ang) * 0.68, 1.28, Math.sin(ang) * 0.68); g.add(foot);
  }

  // Lathe-sculpted tripod cauldron belly & lip
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.55, 0.08),
    new THREE.Vector2(0.92, 0.42),
    new THREE.Vector2(0.98, 0.78),
    new THREE.Vector2(0.84, 1.08),
    new THREE.Vector2(1.06, 1.22),
    new THREE.Vector2(0.92, 1.28),
    new THREE.Vector2(0.76, 1.12)
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), MAT.bronze);
  bowl.position.y = 1.95; bowl.castShadow = true; g.add(bowl);

  // Gilded relief band, V17.7 6 vertical bronze flanges & upright ceremonial loop handles with beast-mask bosses (鎏金扉棱与双立耳)
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.06, 8, 24), MAT.goldTrim);
  band.rotation.x = Math.PI / 2; band.position.y = 2.65; g.add(band);
  for (let fi = 0; fi < 6; fi++) {
    const fa = (fi / 6) * Math.PI * 2 + Math.PI / 6;
    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.68, 0.14), MAT.goldTrim);
    flange.position.set(Math.cos(fa) * 0.96, 2.58, Math.sin(fa) * 0.96);
    flange.rotation.y = -fa + Math.PI / 2; g.add(flange);
  }
  [-0.95, 0.95].forEach((ex) => {
    const earBoss = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), MAT.goldTrim);
    earBoss.position.set(ex, 3.06, 0); g.add(earBoss);
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 8, 16, Math.PI), MAT.goldTrim);
    ear.position.set(ex, 3.16, 0); g.add(ear);
  });

  // V13.0 Openwork Gilded Tang Boshan-Style Censer Lid & Dragon-Scroll Finial (盛唐鎏金镂空博山炉盖)
  const embers = new THREE.Mesh(new THREE.CircleGeometry(0.74, 16).rotateX(-Math.PI / 2), MAT.lantern);
  embers.position.y = 3.08; g.add(embers);
  const lidRim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.055, 8, 20).rotateX(Math.PI / 2), MAT.goldTrim);
  lidRim.position.y = 3.22; g.add(lidRim);
  for (let r = 0; r < 6; r++) {
    const a = (r / 6) * Math.PI * 2;
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.86, 3.24, Math.sin(a) * 0.86),
      new THREE.Vector3(Math.cos(a) * 0.56, 3.74, Math.sin(a) * 0.56),
      new THREE.Vector3(0, 4.02, 0)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 8, 0.042, 6, false), MAT.goldTrim));
  }
  const pearlCollar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 6, 12).rotateX(Math.PI / 2), MAT.crimson);
  pearlCollar.position.y = 4.02; g.add(pearlCollar);
  const lidPearl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), MAT.goldTrim);
  lidPearl.scale.set(1.0, 1.35, 1.0); lidPearl.position.y = 4.18; g.add(lidPearl);
  // V18.8 Gilded lower belly lotus band, 6 openwork lid-rim cloud studs & 4 octagonal plinth corner brackets
  const bellyLowBand = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.036, 6, 20).rotateX(Math.PI / 2), MAT.goldTrim);
  bellyLowBand.position.y = 2.24; g.add(bellyLowBand);
  for (let ls = 0; ls < 6; ls++) {
    const la = (ls / 6) * Math.PI * 2 + Math.PI / 6;
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), MAT.goldTrim);
    stud.position.set(Math.cos(la) * 0.88, 3.26, Math.sin(la) * 0.88); g.add(stud);
  }
  for (let pb = 0; pb < 4; pb++) {
    const pa = (pb / 4) * Math.PI * 2 + Math.PI / 4;
    const pBrk = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.24), MAT.goldTrim);
    pBrk.position.set(Math.cos(pa) * 1.48, 0.16, Math.sin(pa) * 1.48); g.add(pBrk);
  }
  addGlowHalo(ctx, g, 0, 3.45, 0, 0xff9438, 1.94, 0.26);

  return g;
}

// V11.2 High-Poly Ceremonial Tang Hexagonal Palace Lantern Column (盛唐六角重檐琉璃宫灯华表柱)
function createTangLanternPillar(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Two-tier carved marble Sumeru plinth + lotus drum collar
  const plinth1 = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.92, 0.42, 8), MAT.marble);
  plinth1.position.y = 0.21; plinth1.castShadow = true; g.add(plinth1);
  const plinth2 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 0.34, 8), MAT.marble);
  plinth2.position.y = 0.58; g.add(plinth2);
  // V14.5 Gilded plinth collar rings & lower lantern rim collar (鎏金须弥座圈与宫灯底托沿)
  const lpGold1 = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.032, 6, 8), MAT.goldTrim);
  lpGold1.rotation.x = Math.PI / 2; lpGold1.position.y = 0.42; g.add(lpGold1);
  const lpGold2 = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.030, 6, 8), MAT.goldTrim);
  lpGold2.rotation.x = Math.PI / 2; lpGold2.position.y = 0.75; g.add(lpGold2);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.31, 5.2, 12), MAT.crimson);
  shaft.position.y = 3.35; shaft.castShadow = true; g.add(shaft);
  // Dual gilded bronze bands along crimson shaft
  [1.85, 4.15].forEach((ry) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 6, 14), MAT.goldTrim);
    band.rotation.x = Math.PI / 2; band.position.y = ry; g.add(band);
  });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.34, 0.34, 8), MAT.goldTrim);
  collar.position.y = 5.76; g.add(collar);

  // Carved Ruyi cloud-scroll crossbeam (雕花如意云板)
  const wing = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.26, 0.14), MAT.marble);
  wing.position.y = 5.38; g.add(wing);
  [-1, 1].forEach((side) => {
    [0.62, 1.02].forEach((ox, idx) => {
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.18 - idx * 0.03, 8, 8), MAT.marble);
      lobe.scale.set(1.2, 1.0, 0.5);
      lobe.position.set(side * ox, 5.48 - idx * 0.05, 0); g.add(lobe);
    });
    const wingTip = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), MAT.goldTrim);
    wingTip.position.set(side * 1.18, 5.38, 0); g.add(wingTip);
    // V18.8 Hanging crimson silk tassels beneath Ruyi cloud-scroll wing ends
    const wBead = new THREE.Mesh(new THREE.SphereGeometry(0.052, 6, 6), MAT.goldTrim);
    wBead.position.set(side * 1.06, 5.20, 0); g.add(wBead);
    const wTas = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.055, 0.36, 5), MAT.crimson);
    wTas.position.set(side * 1.06, 4.98, 0); g.add(wTas);
  });
  // V18.8 Gilded cloud-board top/bottom trim, shaft base lotus collar & plinth relief bosses
  [5.24, 5.52].forEach((wy) => {
    const wTrim = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.045, 0.17), MAT.goldTrim);
    wTrim.position.y = wy; g.add(wTrim);
  });
  const shaftFootRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.042, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
  shaftFootRing.position.y = 0.80; g.add(shaftFootRing);
  for (let pb = 0; pb < 4; pb++) {
    const pa = (pb / 4) * Math.PI * 2;
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), MAT.goldTrim);
    boss.position.set(Math.cos(pa) * 0.84, 0.24, Math.sin(pa) * 0.84); g.add(boss);
  }

  // Hexagonal glowing Tang palace lantern with gilded ribs, curved eaves & crimson tassels (六角金骨宫灯与流苏)
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.39, 0.92, 6), MAT.lantern);
  body.position.y = 6.26; g.add(body);
  [5.80, 6.72].forEach((ly, li) => {
    const lCollar = new THREE.Mesh(new THREE.TorusGeometry(li === 0 ? 0.41 : 0.47, 0.028, 6, 6), MAT.goldTrim);
    lCollar.rotation.x = Math.PI / 2; lCollar.position.y = ly; g.add(lCollar);
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.96, 5), MAT.goldTrim);
    rib.position.set(Math.cos(a) * 0.45, 6.26, Math.sin(a) * 0.45); g.add(rib);
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.36, 5), MAT.crimson);
    tassel.position.set(Math.cos(a) * 0.64, 6.52, Math.sin(a) * 0.64); g.add(tassel);
  }
  // V13.0 Concave Sweeping Hexagonal Palace Lantern Roof with Upturned Eaves (六角反宇琉璃宫灯顶)
  const capPts = [
    new THREE.Vector2(0.01, 0.62), new THREE.Vector2(0.18, 0.44),
    new THREE.Vector2(0.46, 0.16), new THREE.Vector2(0.84, 0.02),
    new THREE.Vector2(0.94, 0.12)
  ];
  const cap = new THREE.Mesh(new THREE.LatheGeometry(capPts, 6), MAT.goldTrim);
  cap.position.y = 6.72; cap.castShadow = true; g.add(cap);
  // V17.7 6 curved crimson-gold hip-ridge ribs, hanging bronze wind-bells & lotus finial collar
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.14, 7.26, sa * 0.14),
      new THREE.Vector3(ca * 0.54, 6.86, sa * 0.54),
      new THREE.Vector3(ca * 0.90, 6.86, sa * 0.90)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 6, 0.024, 5, false), MAT.crimson));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), MAT.goldTrim);
    tip.position.set(ca * 0.90, 6.86, sa * 0.90); g.add(tip);
    const wBell = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.13, 6), MAT.goldTrim);
    wBell.position.set(ca * 0.88, 6.68, sa * 0.88); g.add(wBell);
  }
  const finCollar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 6, 10).rotateX(Math.PI / 2), MAT.crimson);
  finCollar.position.y = 7.30; g.add(finCollar);
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 8), MAT.goldTrim);
  finial.position.y = 7.46; g.add(finial);
  addGlowHalo(ctx, g, 0, 6.28, 0, 0xff9c3e, 2.16, 0.32);

  return g;
}

// V11.2 High-Poly Masonry-Supported Covered Flying Corridor with Tang Lattice Windows & Dougong (实体高台直棂曲尺飞廊)
function createElevatedFlyingCorridor(ctx, startPt, endPt, deckY) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const dx = endPt[0] - startPt[0], dz = endPt[1] - startPt[1];
  const len = Math.hypot(dx, dz);
  const midX = (startPt[0] + endPt[0]) * 0.5, midZ = (startPt[1] + endPt[1]) * 0.5;
  const ang = Math.atan2(dx, dz);

  g.position.set(midX, 0, midZ);
  g.rotation.y = ang;

  // V16.7 Articulated Tang masonry pier foundation with stepped plinth foot, gilded Sumeru cornice & buttress pilasters
  const pierFoot = new THREE.Mesh(new THREE.BoxGeometry(5.15, Math.min(0.65, deckY * 0.14), len + 0.35), MAT.stone);
  pierFoot.position.y = Math.min(0.325, deckY * 0.07); pierFoot.receiveShadow = true; g.add(pierFoot);
  const pier = new THREE.Mesh(new THREE.BoxGeometry(4.6, deckY, len), MAT.stone);
  pier.position.y = deckY * 0.5; pier.castShadow = true; pier.receiveShadow = true; g.add(pier);
  const coping = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.34, len + 0.3), MAT.marble);
  coping.position.y = deckY + 0.17; g.add(coping);
  const copingGold = new THREE.Mesh(new THREE.BoxGeometry(5.28, 0.09, len + 0.34), MAT.goldTrim);
  copingGold.position.y = deckY - 0.04; g.add(copingGold);

  // Corridor timber gallery above deckY
  const colH = 3.5;
  const baseY = deckY + 0.34;
  const innerWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, colH * 0.92, len - 0.6), MAT.palaceWall);
  innerWall.position.y = baseY + colH * 0.46; innerWall.castShadow = true; g.add(innerWall);

  // Continuous eaves lintel & crimson gallery balustrade along both corridor flanks
  [-2.08, 2.08].forEach((bx) => {
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, len - 0.3), MAT.dougong);
    lintel.position.set(bx, baseY + colH - 0.28, 0); g.add(lintel);
    const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, len - 0.3), MAT.goldTrim);
    goldTrim.position.set(bx, baseY + colH - 0.40, 0); g.add(goldTrim);
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.10, len - 0.3), MAT.crimson);
    railTop.position.set(bx, baseY + 0.78, 0); g.add(railTop);
    const railLow = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, len - 0.3), MAT.warmWood);
    railLow.position.set(bx, baseY + 0.32, 0); g.add(railLow);
  });

  // Colonnade pillars + 3-tier Dougong + Tang straight-mullion lattice windows along both corridor flanks
  const bays = Math.max(4, Math.round(len / 3.2));
  for (let i = 0; i <= bays; i++) {
    const bz = -len * 0.47 + (i / bays) * (len * 0.94);
    [-2.05, 2.05].forEach((bx) => {
      const sideSign = Math.sign(bx);
      // V16.7 Vertical masonry buttress pilaster along pier flank aligned with column bay
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.28, deckY - 0.25, 0.46), MAT.marble);
      pilaster.position.set(sideSign * 2.38, deckY * 0.5, bz); g.add(pilaster);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, colH, 8), MAT.crimson);
      col.position.set(bx, baseY + colH * 0.5, bz); col.castShadow = true; g.add(col);
      const dg1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.36), MAT.dougong);
      dg1.position.set(bx, baseY + colH - 0.26, bz); g.add(dg1);
      const dg2 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.44), MAT.goldTrim);
      dg2.position.set(bx, baseY + colH - 0.10, bz); g.add(dg2);
      // V16.7 Hanging gilded-cap Tang palace eave lantern on alternating bays
      if (i > 0 && i < bays && i % 2 === 1) {
        const lx = sideSign * 2.52, ly = baseY + colH - 0.62;
        const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.34, 6), MAT.lantern);
        lan.position.set(lx, ly, bz); g.add(lan);
        const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.11, 6), MAT.goldTrim);
        lCap.position.set(lx, ly + 0.22, bz); g.add(lCap);
        const lTas = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 6), MAT.crimson);
        lTas.position.set(lx, ly - 0.24, bz); g.add(lTas);
        addGlowHalo(ctx, g, lx, ly, bz, 0xff9434, 1.19, 0.26);
      }
    });
    if (i < bays) {
      const wz = bz + (len * 0.94) / (bays * 2);
      [-1.74, 1.74].forEach((wx) => {
        const wg = new THREE.Group();
        const ww = 1.82, wh = 2.18;
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), MAT.windowGlow);
        wg.add(pane);
        // Crimson outer window frame + horizontal transom + 4 vertical Tang mullions (唐代直棂窗格)
        const topF = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.14, 0.09, 0.07), MAT.crimson);
        topF.position.y = wh * 0.5; wg.add(topF);
        const botF = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.14, 0.11, 0.09), MAT.crimson);
        botF.position.y = -wh * 0.5; wg.add(botF);
        [-ww * 0.5, ww * 0.5].forEach((sx) => {
          const sideF = new THREE.Mesh(new THREE.BoxGeometry(0.08, wh, 0.07), MAT.crimson);
          sideF.position.x = sx; wg.add(sideF);
        });
        const transom = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.06, 0.06), MAT.crimson);
        transom.position.set(0, wh * 0.18, 0.02); wg.add(transom);
        for (let m = 1; m <= 4; m++) {
          const mx = -ww * 0.5 + (m / 5) * ww;
          const mul = new THREE.Mesh(new THREE.BoxGeometry(0.045, wh, 0.05), MAT.darkWood);
          mul.position.set(mx, 0, 0.02); wg.add(mul);
        }
        wg.position.set(wx, baseY + colH * 0.52, wz);
        wg.rotation.y = wx > 0 ? Math.PI / 2 : -Math.PI / 2;
        g.add(wg);
      });
    }
  }

  // Sweeping curved grey-tile corridor roof (rotated 90deg so ridge runs along Z)
  const roof = createCurvedChineseRoof(ctx, len + 2.0, 6.2, 1.85, MAT.greyTile, MAT.goldTrim);
  roof.rotation.y = Math.PI / 2;
  roof.position.y = baseY + colH - 0.08;
  g.add(roof);

  return g;
}

// Solid Masonry-Backed Stepped Ramp with Marble Balustrades (实体龙尾道坡道)
// V16.1 High-Poly Tang Daming Palace Dragon-Tail Imperial Ramp with Gilded Step Nosings, Crimson-Gold Relief Balustrades & Ascending Palace Lanterns (盛唐含元殿龙尾道高模精雕)
function createDragonTailRamp(ctx, xPos, zStart, zEnd, yStart, yEnd, width) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const dz = zStart - zEnd; // positive length
  const dy = yEnd - yStart;
  const steps = 14;
  const stepLen = dz / steps;
  const isCenter = Math.abs(xPos) < 0.5;

  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const h = yStart + dy * t;
    const z = zStart - dz * t;
    // Solid masonry block down to ground
    const blk = new THREE.Mesh(new THREE.BoxGeometry(width, h, stepLen + 0.12), MAT.stone);
    blk.position.set(xPos, h * 0.5, z); blk.castShadow = true; blk.receiveShadow = true; g.add(blk);
    // Carved marble tread slab + crisp gilded step nosing lip (汉白玉踏步与鎏金踏沿)
    const tread = new THREE.Mesh(new THREE.BoxGeometry(width + 0.25, 0.18, stepLen + 0.16), MAT.marble);
    tread.position.set(xPos, h + 0.09, z); tread.receiveShadow = true; g.add(tread);
    const nosing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.055, 0.08), MAT.goldTrim);
    nosing.position.set(xPos, h + 0.18, z + stepLen * 0.5 + 0.05); g.add(nosing);
  }

  // Sloped marble side balustrades + crimson-gold relief bands + ascending lanterns/braziers
  const slopeLen = Math.hypot(dz, dy);
  const slopeAng = Math.atan2(dy, dz);
  const midY = (yStart + yEnd) * 0.5;
  const midZ = (zStart + zEnd) * 0.5;

  // On center imperial ramp, add twin golden brocade carpet border rails (中央御道红毯鎏金龙纹边沿)
  if (isCenter) {
    [-1, 1].forEach((cs) => {
      const cBorder = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, slopeLen + 0.2), MAT.goldTrim);
      cBorder.position.set(xPos + cs * (width * 0.30), midY + 0.44, midZ);
      cBorder.rotation.x = slopeAng;
      g.add(cBorder);
    });
  }

  [-1, 1].forEach((side) => {
    const rx = side * (width * 0.5 + 0.15);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, slopeLen), MAT.marble);
    rail.position.set(xPos + rx, midY + 0.52, midZ);
    rail.rotation.x = slopeAng;
    g.add(rail);
    // Recessed crimson-lacquer & gold decorative frieze along balustrade (朱漆鎏金望板雕带)
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.26, slopeLen - 0.3), MAT.crimson);
    frieze.position.set(xPos + rx, midY + 0.58, midZ);
    frieze.rotation.x = slopeAng;
    g.add(frieze);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, slopeLen + 0.2), MAT.goldTrim);
    coping.position.set(xPos + rx, midY + 0.96, midZ);
    coping.rotation.x = slopeAng;
    g.add(coping);

    for (let p = 0; p <= 6; p++) {
      const f = p / 6;
      const py = yStart + dy * f;
      const pz = zStart - dz * f;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.32, 0.32), MAT.marble);
      post.position.set(xPos + rx, py + 0.66, pz); g.add(post);
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.38), MAT.marble);
      collar.position.set(xPos + rx, py + 1.28, pz); g.add(collar);
      const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 6, 10), MAT.goldTrim);
      goldRing.rotation.x = Math.PI / 2; goldRing.position.set(xPos + rx, py + 1.35, pz); g.add(goldRing);

      if (isCenter && p % 2 === 0) {
        // Ascending Tang Bronze Palace Lantern on gilded lotus pedestal (中央龙尾道青铜宫灯)
        const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.42, 8), MAT.goldTrim);
        lStem.position.set(xPos + rx, py + 1.56, pz); g.add(lStem);
        const lBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.46, 6), MAT.lantern);
        lBody.position.set(xPos + rx, py + 1.98, pz); g.add(lBody);
        const lRoof = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 6), MAT.goldTrim);
        lRoof.position.set(xPos + rx, py + 2.30, pz); g.add(lRoof);
        // V18.3 Gilded spire pearl & base ring on center Dragon-Tail Ramp palace lanterns (中央龙尾道宫灯金顶宝珠与底环)
        const lFin = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), MAT.goldTrim);
        lFin.position.set(xPos + rx, py + 2.44, pz); g.add(lFin);
        const lRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.024, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
        lRing.position.set(xPos + rx, py + 1.75, pz); g.add(lRing);
        addGlowHalo(ctx, g, xPos + rx, py + 1.98, pz, 0xff9a36, 1.24, 0.24);
      } else if (!isCenter && (p === 0 || p === 6)) {
        // Side-ramp landing ceremonial bronze brazier bowl (侧龙尾道阶头青铜火盆)
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.22, 8), MAT.bronze);
        bowl.position.set(xPos + rx, py + 1.48, pz); g.add(bowl);
        // V18.3 Gilded bronze rim hoop on side-ramp brazier bowls (侧龙尾道火盆鎏金口沿)
        const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.028, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
        bowlRim.position.set(xPos + rx, py + 1.59, pz); g.add(bowlRim);
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 6), MAT.lantern);
        flame.position.set(xPos + rx, py + 1.74, pz); g.add(flame);
        addGlowHalo(ctx, g, xPos + rx, py + 1.78, pz, 0xff8c2e, 1.08, 0.22);
      } else {
        const knob = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.28, 8), MAT.goldTrim);
        knob.position.set(xPos + rx, py + 1.50, pz); g.add(knob);
      }

      if (p > 0 && p < 6) {
        const spout = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.14), MAT.marble);
        spout.position.set(xPos + rx + side * 0.28, py + 0.18, pz); g.add(spout);
        // V18.3 Gilded dragon-head collar tip on marble drainage spouts (螭首排水口鎏金套箍)
        const spTip = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.17, 0.17), MAT.goldTrim);
        spTip.position.set(xPos + rx + side * 0.50, py + 0.18, pz); g.add(spTip);
      }
    }
  });

  return g;
}


// V23.4 Museum-Grade Sculpted Tang Dynasty Imperial Carved Limestone Guardian Lion (盛唐含元殿顺陵风范镇殿石狮高模)
function createTangStoneLion(ctx, faceSign = 1) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  // Authentic smooth carved Tang palace limestone (彻底告别砖墙贴图与方块嘴)
  const carvedStone = new THREE.MeshStandardMaterial({ color: 0xb7aa96, roughness: 0.72, metalness: 0.06 });
  const deepStone = new THREE.MeshStandardMaterial({ color: 0x8e8270, roughness: 0.80, metalness: 0.05 });
  const gildedBronze = new THREE.MeshStandardMaterial({ color: 0xc89a44, roughness: 0.32, metalness: 0.84 });
  const darkEye = new THREE.MeshStandardMaterial({ color: 0x161210, roughness: 0.16, metalness: 0.35 });
  const mouthDark = new THREE.MeshStandardMaterial({ color: 0x3a241c, roughness: 0.85 });
  const redRibbon = new THREE.MeshStandardMaterial({ color: 0xa62018, roughness: 0.48 });

  // 1. 3-tier Carved White Marble Xumizuo Pedestal with Corner Pilasters & Gilded Molding
  const pedLow = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.34, 2.52), MAT.marble);
  pedLow.position.y = 0.17; pedLow.castShadow = true; pedLow.receiveShadow = true; g.add(pedLow);
  const lowGoldBand = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.065, 2.56), gildedBronze);
  lowGoldBand.position.y = 0.34; g.add(lowGoldBand);
  const pedWaist = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.58, 2.06), MAT.marble);
  pedWaist.position.y = 0.63; pedWaist.castShadow = true; g.add(pedWaist);
  // 4 corner carved pilasters on Sumeru waist
  [[-0.84, -1.04], [0.84, -1.04], [-0.84, 1.04], [0.84, 1.04]].forEach(([px, pz]) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.60, 0.14), MAT.marble);
    pil.position.set(px, 0.63, pz); g.add(pil);
  });
  const goldTrimBand = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.075, 2.14), gildedBronze);
  goldTrimBand.position.y = 0.92; g.add(goldTrimBand);
  const pedTop = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.24, 2.42), MAT.marble);
  pedTop.position.y = 1.04; pedTop.castShadow = true; g.add(pedTop);
  [[-0.90, -1.10], [0.90, -1.10], [-0.90, 1.10], [0.90, 1.10]].forEach(([bx, bz]) => {
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), gildedBronze);
    boss.position.set(bx, 1.17, bz); g.add(boss);
  });

  // 2. Sculpted Muscular Seated Tang Lion Body (雄浑顺陵唐狮躯干与弓脊)
  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.54, -0.58),
    new THREE.Vector3(0, 1.84, -0.22),
    new THREE.Vector3(0, 2.18, 0.16),
    new THREE.Vector3(0, 2.48, 0.34),
  ]);
  const torsoTube = new THREE.Mesh(new THREE.TubeGeometry(spineCurve, 14, 0.44, 12, false), carvedStone);
  torsoTube.scale.set(1.06, 1.0, 1.0); torsoTube.castShadow = true; g.add(torsoTube);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 14), carvedStone);
  chest.scale.set(0.98, 1.15, 0.96); chest.position.set(0, 2.14, 0.24); chest.castShadow = true; g.add(chest);
  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 14), carvedStone);
  haunch.scale.set(0.96, 0.92, 1.12); haunch.position.set(0, 1.62, -0.34); haunch.castShadow = true; g.add(haunch);

  // 3. Articulated Muscular Forelegs, Crouched Hind Haunches & 4-Clawed Stone Paws (筋骨四肢与四爪狮掌)
  [-1, 1].forEach((s) => {
    // Muscular shoulder bulge & tapered sinewy foreleg
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), carvedStone);
    shoulder.scale.set(0.85, 1.18, 1.05); shoulder.position.set(s * 0.38, 2.04, 0.42); g.add(shoulder);
    const upperLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.135, 0.56, 10), carvedStone);
    upperLeg.position.set(s * 0.35, 1.72, 0.52); upperLeg.rotation.x = 0.14; upperLeg.castShadow = true; g.add(upperLeg);
    const lowerLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.145, 0.44, 10), carvedStone);
    lowerLeg.position.set(s * 0.34, 1.38, 0.58); lowerLeg.castShadow = true; g.add(lowerLeg);
    // Splayed 4-toed stone paw
    const pawBase = new THREE.Mesh(new THREE.SphereGeometry(0.165, 10, 8), carvedStone);
    pawBase.scale.set(1.05, 0.58, 1.25); pawBase.position.set(s * 0.34, 1.22, 0.68); g.add(pawBase);
    [-0.10, -0.035, 0.035, 0.10].forEach((tx) => {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), deepStone);
      toe.scale.set(0.85, 0.72, 1.45); toe.position.set(s * 0.34 + tx, 1.20, 0.84); g.add(toe);
    });
    // Crouched muscular hind thigh & folded hind paw
    const hindThigh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), carvedStone);
    hindThigh.scale.set(0.76, 0.95, 1.25); hindThigh.position.set(s * 0.44, 1.46, -0.32); g.add(hindThigh);
    const hindPaw = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), deepStone);
    hindPaw.scale.set(0.95, 0.56, 1.35); hindPaw.position.set(s * 0.46, 1.22, 0.02); g.add(hindPaw);
  });

  // Openwork Gilded Embroidered Brocade Ball with Cross Crimson Silk Ribbons under Inner Paw (足踏绣带金球)
  const orbX = faceSign > 0 ? 0.34 : -0.34;
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), gildedBronze);
  orb.position.set(orbX, 1.39, 0.92); orb.castShadow = true; g.add(orb);
  const rib1 = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.026, 8, 18), redRibbon);
  rib1.position.set(orbX, 1.39, 0.92); g.add(rib1);
  const rib2 = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.026, 8, 18).rotateY(Math.PI / 2), redRibbon);
  rib2.position.set(orbX, 1.39, 0.92); g.add(rib2);

  // Crimson-gold neck collar, relief tassels & hanging gilded bell
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.058, 8, 20).rotateX(Math.PI / 2), redRibbon);
  collar.position.set(0, 2.34, 0.34); collar.rotation.x = Math.PI / 2 + 0.28; g.add(collar);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), gildedBronze);
  bell.position.set(0, 2.22, 0.74); g.add(bell);
  const bellRing = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.018, 6, 14).rotateX(Math.PI / 2), redRibbon);
  bellRing.position.set(0, 2.22, 0.74); g.add(bellRing);

  // 4. Fierce Sculpted Tang Imperial Lion Head with Double-Tier 24 Snail-Curl Mane (双层24螺髻石鬃与威严狮首)
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 2.74, 0.42);
  g.add(headGrp);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.40, 16, 14), carvedStone);
  cranium.scale.set(1.04, 0.96, 1.08); cranium.castShadow = true; headGrp.add(cranium);

  // Double-tier concentric sculpted snail-curl mane (24螺髻鬃毛)
  for (let tier = 0; tier < 2; tier++) {
    const cnt = tier === 0 ? 12 : 12;
    const rad = tier === 0 ? 0.42 : 0.50;
    const zOff = tier === 0 ? -0.04 : -0.22;
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2 + tier * 0.26;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(tier === 0 ? 0.135 : 0.15, 10, 8), i % 2 === 0 ? carvedStone : deepStone);
      curl.scale.set(1.0, 0.92, 0.85);
      curl.position.set(Math.sin(a) * rad, Math.cos(a) * (rad * 0.88) - tier * 0.06, zOff + Math.cos(a) * 0.06);
      headGrp.add(curl);
    }
  }

  // Organic broad lion muzzle, twin whisker cheek pads & carved broad nose (立体狮吻与颊丘，彻底告别方块嘴)
  [-0.14, 0.14].forEach((mx) => {
    const cheekPad = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), carvedStone);
    cheekPad.scale.set(1.05, 0.84, 1.15); cheekPad.position.set(mx, -0.05, 0.36); headGrp.add(cheekPad);
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), deepStone);
  nose.scale.set(1.28, 0.78, 0.95); nose.position.set(0, 0.05, 0.46); headGrp.add(nose);

  // Roaring open lower jaw, dark mouth cavity & 4 curved fangs (张口怒吼与四枚獠牙)
  const cavity = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mouthDark);
  cavity.scale.set(1.15, 0.75, 1.1); cavity.position.set(0, -0.14, 0.34); headGrp.add(cavity);
  const lowerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), carvedStone);
  lowerJaw.scale.set(1.12, 0.56, 1.25); lowerJaw.position.set(0, -0.24, 0.34); lowerJaw.rotation.x = 0.22; headGrp.add(lowerJaw);
  [-0.12, 0.12].forEach((fx) => {
    const uFang = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.12, 6), MAT.plaster);
    uFang.position.set(fx, -0.11, 0.44); uFang.rotation.x = Math.PI; headGrp.add(uFang);
    const lFang = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.10, 6), MAT.plaster);
    lFang.position.set(fx * 0.85, -0.20, 0.42); headGrp.add(lFang);
  });

  // Sculpted furrowed imperial stone brow ridges, deep-set obsidian eyes & folded ears
  [-1, 1].forEach((s) => {
    const brow = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), deepStone);
    brow.scale.set(1.25, 0.58, 0.95); brow.position.set(s * 0.16, 0.19, 0.34); brow.rotation.z = s * 0.24; headGrp.add(brow);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), darkEye);
    eye.position.set(s * 0.16, 0.12, 0.37); headGrp.add(eye);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), deepStone);
    ear.scale.set(0.65, 1.15, 0.72); ear.position.set(s * 0.34, 0.28, 0.04); ear.rotation.z = -s * 0.38; headGrp.add(ear);
  });

  // 5. Sweeping S-Curved Cloud-Flame Stone Tail clinging up the back
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.54, -0.82),
    new THREE.Vector3(faceSign * 0.22, 1.98, -0.96),
    new THREE.Vector3(faceSign * 0.10, 2.38, -0.78),
    new THREE.Vector3(0, 2.52, -0.58),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 14, 0.082, 8, false), carvedStone));
  const tailTuft = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), deepStone);
  tailTuft.scale.set(0.95, 1.25, 0.95); tailTuft.position.set(0, 2.56, -0.56); g.add(tailTuft);

  g.rotation.y = faceSign > 0 ? 0.14 : -0.14;
  return g;
}

// V9.8 High-Poly Tang Imperial Guard in Ming-Guang Armor (大唐羽林军明光铠仪仗高模)
function createTangImperialGuard(ctx, hasFan = false) {
  return createRealisticFigure({
    robeHex: hasFan ? 0xa8281c : 0x8e241b,
    style: 'imperial_guard',
    scale: 1.04,
    goldMat: ctx.MAT.goldTrim,
    crimsonMat: ctx.MAT.crimson,
    darkWoodMat: ctx.MAT.darkWood
  });
}

// V25.0 Museum-Grade Tang Imperial Gilded-Bronze Red-Crowned Crane Holding Lingzhi on Carved Sumeru Lotus Pedestal (盛唐含元殿鎏金仙鹤衔瑞芝高模)
function createTangBronzeCrane(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const giltCraneMat = new THREE.MeshStandardMaterial({ color: 0xdca842, roughness: 0.26, metalness: 0.84 });
  const darkPlumeMat = new THREE.MeshStandardMaterial({ color: 0x2c251d, roughness: 0.36, metalness: 0.72 });
  const cinnabarMat = new THREE.MeshStandardMaterial({ color: 0xa81f16, roughness: 0.38, metalness: 0.12 });
  const jadeMat = new THREE.MeshStandardMaterial({ color: 0x3b8668, roughness: 0.32, metalness: 0.18 });
  const eyeObsidianMat = new THREE.MeshStandardMaterial({ color: 0x111010, roughness: 0.12, metalness: 0.4 });

  // 1. Elevated Tang Octagonal Carved Marble & Gilded-Bronze Sumeru Lotus Pedestal (盛唐八角须弥仰莲宝座)
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.24, 8), MAT.marble);
  base1.position.y = 0.12; base1.castShadow = true; base1.receiveShadow = true; g.add(base1);
  const b1Rim = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.65, 0.045, 8), MAT.goldTrim);
  b1Rim.position.y = 0.255; g.add(b1Rim);

  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.50, 0.44, 8), MAT.marble);
  waist.position.y = 0.48; waist.castShadow = true; g.add(waist);

  // 8 recessed crimson-gold relief panels & gilded corner pilasters around Sumeru waist
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 6), MAT.goldTrim);
    pil.position.set(Math.cos(a) * 0.49, 0.48, Math.sin(a) * 0.49); g.add(pil);
    const ma = a + Math.PI / 8;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.025), cinnabarMat);
    panel.position.set(Math.cos(ma) * 0.455, 0.48, Math.sin(ma) * 0.455);
    panel.rotation.y = -ma + Math.PI / 2; g.add(panel);
  }

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.49, 0.14, 8), MAT.marble);
  cap.position.y = 0.77; cap.castShadow = true; g.add(cap);
  const capGold = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 8), MAT.goldTrim);
  capGold.position.y = 0.855; g.add(capGold);

  // 12 sculpted gilded upward lotus petals + bronze auspicious cloud-rock mound (十二瓣仰莲铜托与祥云基)
  const lotusBase = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.42, 0.12, 16), giltCraneMat);
  lotusBase.position.y = 0.93; g.add(lotusBase);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const pet = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.18, 5), giltCraneMat);
    pet.scale.set(1, 1, 0.35);
    pet.position.set(Math.cos(a) * 0.48, 0.94, Math.sin(a) * 0.48);
    pet.rotation.y = -a + Math.PI / 2;
    pet.rotation.x = 0.38;
    g.add(pet);
  }
  const cloudRock = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), darkPlumeMat);
  cloudRock.scale.set(1.15, 0.36, 1.15);
  cloudRock.position.y = 1.02; g.add(cloudRock);

  // 2. Articulated Crane Legs, Feathered Thighs & 4-Toed Talons (鹤足踝节与四趾抓云)
  const footY = 1.08;
  // Supporting right leg (straight & poised) + gracefully stepped left leg
  [
    { x: 0.09, hipZ: -0.02, kneeZ: -0.08, footZ: 0.02, lift: 0.0 },
    { x: -0.09, hipZ: 0.02, kneeZ: -0.02, footZ: 0.14, lift: 0.0 }
  ].forEach(({ x, hipZ, kneeZ, footZ }) => {
    const thigh = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.22, 10), giltCraneMat);
    thigh.rotation.x = Math.PI;
    thigh.position.set(x, 1.88, hipZ); g.add(thigh);

    const upperLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.019, 0.42, 8), darkPlumeMat);
    upperLeg.position.set(x, 1.66, (hipZ + kneeZ) * 0.5);
    upperLeg.rotation.x = (kneeZ - hipZ) * 1.4; g.add(upperLeg);

    const ankle = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), giltCraneMat);
    ankle.position.set(x, 1.45, kneeZ); g.add(ankle);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.38, 8), darkPlumeMat);
    shin.position.set(x, 1.26, (kneeZ + footZ) * 0.5);
    shin.rotation.x = (kneeZ - footZ) * 1.2; g.add(shin);

    // 3 forward splayed toes + 1 rear hallux gripping the cloud rock
    [-0.36, 0, 0.36].forEach((ta) => {
      const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.16, 6), darkPlumeMat);
      toe.rotation.x = Math.PI / 2;
      toe.rotation.z = ta;
      toe.position.set(x + Math.sin(ta) * 0.06, footY + 0.01, footZ + 0.065);
      g.add(toe);
    });
    const rearToe = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.010, 0.08, 6), darkPlumeMat);
    rearToe.rotation.x = Math.PI / 2;
    rearToe.position.set(x, footY + 0.015, footZ - 0.045); g.add(rearToe);
  });

  // 3. Streamlined LatheGeometry Crane Torso (流线车削仙鹤身躯)
  const torsoPts = [
    new THREE.Vector2(0.00, -0.52),
    new THREE.Vector2(0.11, -0.44),
    new THREE.Vector2(0.24, -0.24),
    new THREE.Vector2(0.29, 0.02),
    new THREE.Vector2(0.26, 0.26),
    new THREE.Vector2(0.16, 0.44),
    new THREE.Vector2(0.00, 0.50)
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 20), giltCraneMat);
  body.rotation.x = Math.PI / 2 - 0.24;
  body.scale.set(0.86, 1.0, 0.94);
  body.position.set(0, 2.08, 0.02);
  body.castShadow = true; g.add(body);

  // 4. Layered 18-Feather Sculpted Wings & Cascading Black-Bronze Tail Bustle (重羽叠翼与玄黑翘尾)
  [-1, 1].forEach((s) => {
    const wingGrp = new THREE.Group();
    wingGrp.position.set(s * 0.22, 2.10, -0.02);
    // 5 gilded upper wing covert feathers + 4 dark-bronze primary flight feathers
    for (let fi = 0; fi < 9; fi++) {
      const isPrimary = fi >= 5;
      const len = isPrimary ? 0.42 + (fi - 5) * 0.05 : 0.28 + fi * 0.03;
      const feather = new THREE.Mesh(
        new THREE.ConeGeometry(isPrimary ? 0.068 : 0.078, len, 6),
        isPrimary ? darkPlumeMat : giltCraneMat
      );
      feather.scale.set(0.32, 1.0, 0.85);
      feather.rotation.x = -Math.PI * 0.54 - fi * 0.03;
      feather.rotation.z = s * (-0.16 - fi * 0.02);
      feather.position.set(s * (0.02 + (isPrimary ? 0.015 : 0)), 0.08 - fi * 0.028, 0.14 - fi * 0.085);
      feather.castShadow = true;
      wingGrp.add(feather);
    }
    g.add(wingGrp);
  });

  // Iconic Red-Crowned Crane arching dark-bronze tail bustle plumes (7 cascading plumes)
  for (let ti = -3; ti <= 3; ti++) {
    const tCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ti * 0.036, 2.04, -0.36),
      new THREE.Vector3(ti * 0.052, 2.12 - Math.abs(ti) * 0.02, -0.58),
      new THREE.Vector3(ti * 0.068, 1.88 - Math.abs(ti) * 0.03, -0.76)
    ]);
    const plume = new THREE.Mesh(new THREE.TubeGeometry(tCurve, 10, 0.026 - Math.abs(ti) * 0.002, 6, false), darkPlumeMat);
    plume.castShadow = true; g.add(plume);
  }

  // 5. Graceful S-Curved Crane Neck, Black Throat-Stripe, Cinnabar Crown & Lingzhi Sprig (曲颈丹顶衔瑞芝)
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.20, 0.36),
    new THREE.Vector3(0, 2.52, 0.54),
    new THREE.Vector3(0, 2.94, 0.38),
    new THREE.Vector3(0, 3.22, 0.48)
  ]);
  const neckMesh = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 20, 0.044, 10, false), giltCraneMat);
  neckMesh.castShadow = true; g.add(neckMesh);

  // Authentic Grus japonensis dark-bronze throat stripe along upper neck front
  const throatCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.58, 0.54),
    new THREE.Vector3(0, 2.94, 0.43),
    new THREE.Vector3(0, 3.16, 0.51)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(throatCurve, 12, 0.026, 8, false), darkPlumeMat));

  // Sculpted Crane Head with Cinnabar Red Crown, Obsidian Eyes & Parted Beak
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 3.25, 0.50);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 12), giltCraneMat);
  cranium.scale.set(0.86, 0.92, 1.24);
  cranium.castShadow = true; headGrp.add(cranium);

  // Iconic Cinnabar Red Crown Patch (朱砂丹顶)
  const crest = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), cinnabarMat);
  crest.scale.set(0.85, 0.55, 1.15);
  crest.position.set(0, 0.068, 0.01); headGrp.add(crest);

  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), eyeObsidianMat);
    eye.position.set(s * 0.064, 0.018, 0.045); headGrp.add(eye);
    const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 10), MAT.goldTrim);
    eyeRing.rotation.y = Math.PI / 2;
    eyeRing.position.set(s * 0.066, 0.018, 0.045); headGrp.add(eyeRing);
  });

  // Slightly parted upper & lower gilded bronze beak holding an auspicious Lingzhi sprig
  const upperBeak = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.34, 8).rotateX(Math.PI * 0.48), giltCraneMat);
  upperBeak.position.set(0, 0.012, 0.24); headGrp.add(upperBeak);
  const lowerBeak = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.30, 8).rotateX(Math.PI * 0.53), darkPlumeMat);
  lowerBeak.position.set(0, -0.022, 0.22); headGrp.add(lowerBeak);

  // Auspicious Tang Gilded & Jade Lingzhi Sprig held in beak (口衔三叠灵芝瑞草)
  const lingzhiCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, -0.02, 0.26),
    new THREE.Vector3(0.02, -0.01, 0.29),
    new THREE.Vector3(0.14, 0.06, 0.34),
    new THREE.Vector3(0.22, 0.14, 0.38)
  ]);
  headGrp.add(new THREE.Mesh(new THREE.TubeGeometry(lingzhiCurve, 12, 0.011, 6, false), MAT.goldTrim));
  [[0.16, 0.09, 0.35, 0.055], [0.23, 0.15, 0.39, 0.072], [0.11, 0.03, 0.33, 0.042]].forEach(([lx, ly, lz, lr]) => {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(lr, 10, 8), jadeMat);
    cap.scale.set(1.25, 0.42, 1.0);
    cap.position.set(lx, ly, lz); headGrp.add(cap);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(lr * 1.05, 0.007, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    rim.position.set(lx, ly - 0.005, lz); headGrp.add(rim);
  });

  g.add(headGrp);
  return g;
}


// V12.4 High-Poly Tang Grand-Court Ceremonial Barrel Drum with Dragon Crossbar & Canopy (盛唐大朝会朱漆龙首华盖建鼓架高模)
function createTangCeremonialDrum(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.46, 1.9), MAT.marble);
  base.position.y = 0.23; base.castShadow = true; base.receiveShadow = true; g.add(base);
  const baseStep = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.22, 1.48), MAT.stone);
  baseStep.position.y = 0.56; g.add(baseStep);

  [-1.38, 1.38].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 3.85, 10), MAT.crimson);
    col.position.set(px, 2.52, 0); col.castShadow = true; g.add(col);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    collar.position.set(px, 4.18, 0); g.add(collar);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), MAT.goldTrim);
    finial.position.set(px, 4.54, 0); g.add(finial);
  });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.24, 0.26), MAT.crimson);
  beam.position.set(0, 4.24, 0); g.add(beam);
  const beamGold = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.08, 0.30), MAT.goldTrim);
  beamGold.position.set(0, 4.38, 0); g.add(beamGold);
  // Gilded upturned dragon-head beam finials
  [-1.92, 1.92].forEach((dx) => {
    const dragon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), MAT.goldTrim);
    dragon.scale.set(1.35, 0.9, 0.85); dragon.position.set(dx, 4.34, 0); g.add(dragon);
  });

  // Barrel-bellied LatheGeometry Tang ceremonial war-drum with twin brass rivet rings & glowing drumhead
  const drumPts = [
    new THREE.Vector2(0.96, -0.62), new THREE.Vector2(1.16, -0.30),
    new THREE.Vector2(1.22, 0.0), new THREE.Vector2(1.16, 0.30), new THREE.Vector2(0.96, 0.62)
  ];
  const drumBody = new THREE.Mesh(new THREE.LatheGeometry(drumPts, 20).rotateX(Math.PI / 2), MAT.crimson);
  drumBody.position.set(0, 2.52, 0); drumBody.castShadow = true; g.add(drumBody);
  const waist = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.045, 6, 22), MAT.goldTrim);
  waist.position.set(0, 2.52, 0); g.add(waist);

  // V13.5 Sculpted gilded lion-paw plinth brackets & curved imperial canopy roof over drum frame
  [-1.38, 1.38].forEach((px) => {
    const lionBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.68), MAT.goldTrim);
    lionBase.position.set(px, 0.78, 0); g.add(lionBase);
    const drumColRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    drumColRing.position.set(px, 2.52, 0); g.add(drumColRing);
  });
  const drumRoof = createCurvedChineseRoof(ctx, 4.35, 2.05, 0.88, MAT.goldTile, MAT.goldTrim);
  drumRoof.position.set(0, 4.42, 0); g.add(drumRoof);

  const headMat = new THREE.MeshStandardMaterial({ color: 0xf2dfb8, emissive: 0x5c3812, emissiveIntensity: 0.36, roughness: 0.68 });
  [-0.62, 0.62].forEach((dz) => {
    const head = new THREE.Mesh(new THREE.CircleGeometry(0.96, 20), headMat);
    head.position.set(0, 2.52, dz);
    if (dz < 0) head.rotation.y = Math.PI;
    g.add(head);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.06, 6, 20), MAT.goldTrim);
    rim.position.set(0, 2.52, dz); g.add(rim);
    // Concentric painted crimson-and-gold medallion ring + 16 brass rivet studs
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.032, 6, 20), MAT.crimson);
    innerRing.position.set(0, 2.52, dz * 1.02); g.add(innerRing);
    const centerBoss = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 6, 16), MAT.goldTrim);
    centerBoss.position.set(0, 2.52, dz * 1.03); g.add(centerBoss);
    for (let rv = 0; rv < 16; rv++) {
      const a = (rv / 16) * Math.PI * 2;
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), MAT.goldTrim);
      stud.position.set(Math.cos(a) * 1.01, 2.52 + Math.sin(a) * 1.01, dz * 0.92); g.add(stud);
    }
  });
  // Crimson suspension cords & flanking hexagonal silk court lanterns
  [-0.86, 0.86].forEach((cx) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.85, 6), MAT.goldTrim);
    cord.position.set(cx, 3.82, 0); g.add(cord);
  });
  [-1.38, 1.38].forEach((lx) => {
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.48, 6), MAT.lantern);
    lan.position.set(lx, 3.55, 0.36); g.add(lan);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.20, 6), MAT.goldTrim);
    lCap.position.set(lx, 3.88, 0.36); g.add(lCap);
    const lTas = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.055, 0.30, 5), MAT.crimson);
    lTas.position.set(lx, 3.16, 0.36); g.add(lTas);
    addGlowHalo(ctx, g, lx, 3.55, 0.36, 0xff9a38, 1.51, 0.3);
  });
  // V18.8 Gilded marble plinth coping frames & canopy ridge finial pearl on Tang ceremonial drum
  const baseGold1 = new THREE.Mesh(new THREE.BoxGeometry(3.68, 0.07, 1.98), MAT.goldTrim);
  baseGold1.position.y = 0.48; g.add(baseGold1);
  const baseGold2 = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.06, 1.54), MAT.goldTrim);
  baseGold2.position.y = 0.69; g.add(baseGold2);
  const dRidgePearl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), MAT.goldTrim);
  dRidgePearl.position.set(0, 5.36, 0); g.add(dRidgePearl);
  registerLantern(g, 0, 3.2, 1.2, 1.6, 22, 0xff9a38);
  return g;
}

// V7.6 Tang Court Official & Foreign Envoy paying homage ("万国衣冠拜冕旒")
// V9.8 High-Poly Tang Court Official & Foreign Tribute Envoy (盛唐圆领襕袍百官与西域使节高模)
function createTangOfficial(ctx, robeHex = 0x8e241b, isEnvoy = false) {
  return createRealisticFigure({
    robeHex,
    style: isEnvoy ? 'tang_envoy' : 'tang_official',
    pose: 'clasped',
    goldMat: ctx.MAT.goldTrim,
    crimsonMat: ctx.MAT.crimson,
    marbleMat: ctx.MAT.marble,
    darkWoodMat: ctx.MAT.darkWood
  });
}

// V10.8 High-Poly Tang Imperial Gilded Phoenix-Finial Palanquin on Hanyuan Upper Terrace (盛唐含元殿丹陛鎏金凤顶宝舆御辇高模)
function createTangImperialPalanquin(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Twin long vermilion carrying shafts with sculpted gilded dragon-head finials
  [-1.38, 1.38].forEach((sx) => {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 7.8, 10), MAT.crimson);
    shaft.rotation.x = Math.PI / 2; shaft.position.set(sx, 0.56, 0); shaft.castShadow = true; g.add(shaft);
    [-4.0, 4.0].forEach((sz) => {
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 8).rotateX(sz > 0 ? Math.PI / 2 : -Math.PI / 2), MAT.goldTrim);
      finial.position.set(sx, 0.62, sz); g.add(finial);
    });
  });

  // Carved tiered Xumizuo crimson-and-gold carriage base & support trestles
  [-1.65, 1.65].forEach((tz) => {
    const trestle = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.48, 0.24), MAT.darkWood);
    trestle.position.set(0, 0.24, tz); g.add(trestle);
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.36, 3.36), MAT.crimson);
  base.position.y = 0.72; base.castShadow = true; base.receiveShadow = true; g.add(base);
  const goldSkirt = new THREE.Mesh(new THREE.BoxGeometry(3.06, 0.14, 3.5), MAT.goldTrim);
  goldSkirt.position.y = 0.9; g.add(goldSkirt);

  // Carved Tang imperial dragon screen & golden brocade throne seat inside palanquin
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(2.46, 1.38, 0.14), MAT.crimson);
  backPanel.position.set(0, 1.62, -1.32); g.add(backPanel);
  const goldScreen = new THREE.Mesh(new THREE.BoxGeometry(2.08, 1.05, 0.08), MAT.goldTrim);
  goldScreen.position.set(0, 1.68, -1.22); g.add(goldScreen);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.44, 1.18), MAT.goldTile);
  seat.position.set(0, 1.15, -0.52); g.add(seat);

  // Four lacquered dragon pillars, hanging corner Tang lotus lanterns & glowing silk brocade curtains
  [[-1.26, -1.38], [1.26, -1.38], [-1.26, 1.38], [1.26, 1.38]].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 2.38, 10), MAT.crimson);
    col.position.set(cx, 2.1, cz); col.castShadow = true; g.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.28), MAT.goldTrim);
    cap.position.set(cx, 3.24, cz); g.add(cap);
    // V17.2 Hanging gilded-cap corner lantern with crimson tassel (御辇四角鎏金帽宫灯与红穗)
    const lx = cx * 1.18, lz = cz * 1.18;
    const lanCap = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.09, 6), MAT.goldTrim);
    lanCap.position.set(lx, 3.04, lz); g.add(lanCap);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.28, 6), MAT.lantern);
    lan.position.set(lx, 2.86, lz); g.add(lan);
    const lanTas = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 6), MAT.crimson);
    lanTas.position.set(lx, 2.64, lz); g.add(lanTas);
  });
  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0xffd27a, emissive: 0xff9430, emissiveIntensity: 0.58, roughness: 0.46, transparent: true, opacity: 0.85
  });
  [-1.26, 1.26].forEach((cx) => {
    const sideCurtain = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.82, 2.38), curtainMat);
    sideCurtain.position.set(cx, 2.08, 0); g.add(sideCurtain);
  });
  const valance = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.28, 2.94), MAT.crimson);
  valance.position.y = 3.22; g.add(valance);

  // V11.9 Double-tier concave swept golden imperial canopy roof (重檐凹曲面反宇金顶) + spread-wing phoenix crest
  const lowPts = [
    new THREE.Vector2(2.74, 0.0), new THREE.Vector2(2.22, 0.18),
    new THREE.Vector2(1.76, 0.46), new THREE.Vector2(1.48, 0.72)
  ];
  const lowGeo = new THREE.LatheGeometry(lowPts, 4);
  lowGeo.rotateY(Math.PI / 4);
  const lowerRoof = new THREE.Mesh(lowGeo, MAT.goldTrim);
  lowerRoof.position.y = 3.34; lowerRoof.castShadow = true; g.add(lowerRoof);
  const upPts = [
    new THREE.Vector2(1.88, 0.0), new THREE.Vector2(1.32, 0.22),
    new THREE.Vector2(0.68, 0.56), new THREE.Vector2(0.04, 0.98)
  ];
  const upGeo = new THREE.LatheGeometry(upPts, 4);
  upGeo.rotateY(Math.PI / 4);
  const upperRoof = new THREE.Mesh(upGeo, MAT.goldTile);
  upperRoof.position.y = 4.06; upperRoof.castShadow = true; g.add(upperRoof);
  // V17.2 Four gilded hip-ridge ribs on both tiers of imperial palanquin canopy (御辇重檐鎏金垂脊)
  for (let ri = 0; ri < 4; ri++) {
    const a = (ri / 4) * Math.PI * 2 + Math.PI / 4;
    const ca = Math.cos(a), sa = Math.sin(a);
    const upRib = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.08, 5.04, sa * 0.08),
      new THREE.Vector3(ca * 1.05, 4.48, sa * 1.05),
      new THREE.Vector3(ca * 1.88, 4.08, sa * 1.88)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(upRib, 6, 0.042, 5, false), MAT.goldTrim));
    const lowRib = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 1.48, 4.06, sa * 1.48),
      new THREE.Vector3(ca * 2.15, 3.60, sa * 2.15),
      new THREE.Vector3(ca * 2.74, 3.36, sa * 2.74)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lowRib, 6, 0.045, 5, false), MAT.goldTrim));
  }
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), MAT.goldTrim);
  finial.position.y = 5.14; g.add(finial);
  // Sculpted gilded spread-wing phoenix crest (展翅金凤宝刹)
  [-1, 1].forEach((ws) => {
    const wCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 5.24, 0),
      new THREE.Vector3(ws * 0.36, 5.42, -0.05),
      new THREE.Vector3(ws * 0.74, 5.66, -0.12)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 8, 0.075, 6, false), MAT.goldTrim));
  });
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.56, 8), MAT.goldTrim);
  spire.position.y = 5.56; g.add(spire);

  addGlowHalo(ctx, g, 0, 2.25, 0.25, 0xffaa44, 2.05, 0.22);
  return g;
}

// V25.6 Museum-Grade Tang Imperial Court 12-Lü Two-Tier Bronze Chime-Bell Rack: Sculpted Beast Pedestals, Cloud-Scroll Dragon Beams, Gold-Inlaid Inscribed Yongzhong/Niuzhong Bells & Mallet Stand (盛唐大朝会十二律双层伏兽龙头青铜编钟高模)
function createTangChimeBellRack(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe8bc4e, roughness: 0.22, metalness: 0.90 });
  const bronzeDark = new THREE.MeshStandardMaterial({ color: 0x3b3526, roughness: 0.36, metalness: 0.80 });
  const lacquerRed = new THREE.MeshStandardMaterial({ color: 0x8e1c16, roughness: 0.40, metalness: 0.16 });

  // Procedural 512x64 Tang Cloud-Scroll & Baoxianghua Crossbeam Frieze Texture (盛唐彩绘流云虡梁贴图)
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 512; bCanvas.height = 64;
  const bc = bCanvas.getContext('2d');
  bc.fillStyle = '#7e1812';
  bc.fillRect(0, 0, 512, 64);
  bc.strokeStyle = '#e8bd54';
  bc.lineWidth = 4;
  bc.strokeRect(2, 4, 508, 56);
  for (let i = 0; i < 8; i++) {
    const cx = 32 + i * 64;
    bc.strokeStyle = '#f2cc68';
    bc.lineWidth = 2.5;
    bc.beginPath(); bc.arc(cx, 32, 16, 0, Math.PI * 2); bc.stroke();
    bc.fillStyle = '#2d6864';
    bc.beginPath(); bc.arc(cx, 32, 8, 0, Math.PI * 2); bc.fill();
    bc.fillStyle = '#fce28e';
    bc.beginPath(); bc.arc(cx, 32, 3.5, 0, Math.PI * 2); bc.fill();
    // Connecting S-cloud scroll
    bc.strokeStyle = '#e5b84c';
    bc.beginPath();
    bc.moveTo(cx + 16, 26); bc.quadraticCurveTo(cx + 32, 14, cx + 48, 26);
    bc.moveTo(cx + 16, 38); bc.quadraticCurveTo(cx + 32, 50, cx + 48, 38);
    bc.stroke();
  }
  const beamTex = new THREE.CanvasTexture(bCanvas);
  beamTex.colorSpace = THREE.SRGBColorSpace;
  const beamFriezeMat = new THREE.MeshStandardMaterial({ map: beamTex, roughness: 0.42, metalness: 0.22 });

  // Helper: Procedural Gold-Inlaid Pitch Calligraphy & Cloud-Fret Bell Texture (错金律名与蟠螭纹钟面)
  function makeBellMat(pitchName, isGilded) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx2 = c.getContext('2d');
    const bgGrad = ctx2.createLinearGradient(0, 0, 0, 256);
    if (isGilded) {
      bgGrad.addColorStop(0, '#c89b38'); bgGrad.addColorStop(0.5, '#e2b850'); bgGrad.addColorStop(1, '#9e7422');
    } else {
      bgGrad.addColorStop(0, '#2e3a32'); bgGrad.addColorStop(0.5, '#3d483a'); bgGrad.addColorStop(1, '#262e26');
    }
    ctx2.fillStyle = bgGrad;
    ctx2.fillRect(0, 0, 256, 256);
    // Horizontal decorative cloud-fret bands (篆间与鼓部蟠螭纹带)
    ctx2.strokeStyle = isGilded ? '#5c3810' : '#e4ba52';
    ctx2.lineWidth = 4;
    [32, 136, 212, 236].forEach((y) => {
      ctx2.beginPath(); ctx2.moveTo(0, y); ctx2.lineTo(256, y); ctx2.stroke();
    });
    for (let x = 8; x < 256; x += 24) {
      ctx2.strokeRect(x, 216, 16, 16);
    }
    // Central Zheng-bu gold-inlaid pitch calligraphy (钲部错金十二律铭文) on both front & back
    ctx2.font = 'bold 42px "Noto Serif CJK SC", "Songti SC", serif';
    ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle';
    ctx2.fillStyle = isGilded ? '#4a180c' : '#fae086';
    [64, 192].forEach((cx) => {
      ctx2.fillText(pitchName[0], cx, 162);
      ctx2.fillText(pitchName[1], cx, 198);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({
      map: tex,
      roughness: isGilded ? 0.24 : 0.34,
      metalness: isGilded ? 0.86 : 0.76
    });
  }

  // 1. Twin Sculpted Crouching Bronze Beast Pedestals (青铜伏兽虡座) + Lacquered Dragon Pillars
  [-1.92, 1.92].forEach((px) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.20, 1.48), MAT.marble);
    plinth.position.set(px, 0.10, 0); plinth.castShadow = true; plinth.receiveShadow = true; g.add(plinth);
    const plinthGold = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.05, 1.52), goldMat);
    plinthGold.position.set(px, 0.22, 0); g.add(plinthGold);

    // Sculpted crouching bronze guardian beast (伏兽)
    const beast = new THREE.Group();
    beast.position.set(px, 0.24, 0);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.62, 8, 12).rotateX(Math.PI / 2), bronzeDark);
    torso.scale.set(1.12, 0.86, 1.0); torso.position.set(0, 0.22, 0); torso.castShadow = true; beast.add(torso);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), bronzeDark);
    chest.position.set(0, 0.28, 0.34); beast.add(chest);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.34), bronzeDark);
    head.position.set(0, 0.44, 0.56); beast.add(head);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.18), goldMat);
    snout.position.set(0, 0.41, 0.74); beast.add(snout);
    [-1, 1].forEach((s) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.20, 6), goldMat);
      horn.position.set(s * 0.11, 0.62, 0.48); horn.rotation.set(-0.55, 0, s * -0.2); beast.add(horn);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), goldMat);
      eye.position.set(s * 0.12, 0.49, 0.70); beast.add(eye);
      // Front & rear muscular clawed paws
      [0.44, -0.44].forEach((pz) => {
        const paw = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), bronzeDark);
        paw.scale.set(0.95, 0.55, 1.35); paw.position.set(s * 0.24, 0.08, pz); beast.add(paw);
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.09, 5).rotateX(Math.PI / 2), goldMat);
        claw.position.set(s * 0.24, 0.06, pz + (pz > 0 ? 0.18 : -0.18)); beast.add(claw);
      });
    });
    const saddle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.14, 12), goldMat);
    saddle.position.set(0, 0.44, 0); beast.add(saddle);
    g.add(beast);

    // Lacquered crimson upright pillar with gilded lotus collars
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.13, 3.24, 12), MAT.crimson);
    post.position.set(px, 2.26, 0); post.castShadow = true; g.add(post);
    [0.86, 1.92, 3.16, 3.74].forEach((ry) => {
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.028, 8, 14).rotateX(Math.PI / 2), goldMat);
      collar.position.set(px, ry, 0); g.add(collar);
    });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), goldMat);
    cap.position.set(px, 3.92, 0); g.add(cap);
  });

  // 2. Two-Tier Painted Cloud-Scroll Crossbeams with Sculpted Gilded Dragon-Head Finials (彩绘流云龙头虡梁)
  [2.02, 3.26].forEach((by) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(4.76, 0.24, 0.24), beamFriezeMat);
    beam.position.set(0, by, 0); beam.castShadow = true; g.add(beam);
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(4.84, 0.055, 0.28), goldMat);
    topTrim.position.set(0, by + 0.14, 0); g.add(topTrim);
    const botTrim = new THREE.Mesh(new THREE.BoxGeometry(4.84, 0.045, 0.26), goldMat);
    botTrim.position.set(0, by - 0.135, 0); g.add(botTrim);

    // Sculpted gilded dragon heads at both ends + hanging silk tassels
    [-1, 1].forEach((dir) => {
      const dGrp = new THREE.Group();
      dGrp.position.set(dir * 2.40, by, 0);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 0.26, 8).rotateZ(dir * -Math.PI / 2), goldMat);
      neck.position.set(dir * 0.10, 0.02, 0); dGrp.add(neck);
      const dHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.24), goldMat);
      dHead.position.set(dir * 0.28, 0.08, 0); dGrp.add(dHead);
      const dJaw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.18), bronzeDark);
      dJaw.position.set(dir * 0.30, -0.05, 0); dJaw.rotation.z = dir * -0.22; dGrp.add(dJaw);
      const dHorn = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.22, 6), goldMat);
      dHorn.position.set(dir * 0.18, 0.24, 0); dHorn.rotation.z = dir * 0.45; dGrp.add(dHorn);
      // Crimson silk tassel with gilded bell bead
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 6), goldMat);
      cord.position.set(dir * 0.26, -0.16, 0); dGrp.add(cord);
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), goldMat);
      bead.position.set(dir * 0.26, -0.24, 0); dGrp.add(bead);
      const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.38, 8), lacquerRed);
      tassel.position.set(dir * 0.26, -0.44, 0); dGrp.add(tassel);
      g.add(dGrp);
    });
  });

  // Imperial Plaque (大唐雅乐) & Curved Gold-Tile Canopy Roof with Lotus-Pearl Spire
  const pqTex = makePlaqueTex('大唐雅乐', '#1d0d08', '#ffe38e');
  const pqFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.44, 0.09), goldMat);
  pqFrame.position.set(0, 3.68, 0.12); g.add(pqFrame);
  const pqFace = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.34, 0.11), new THREE.MeshStandardMaterial({ map: pqTex, roughness: 0.38 }));
  pqFace.position.set(0, 3.68, 0.12); g.add(pqFace);

  const chimeRoof = createCurvedChineseRoof(ctx, 5.45, 1.95, 0.80, MAT.goldTile, goldMat);
  chimeRoof.position.set(0, 3.92, 0); g.add(chimeRoof);
  const roofSpire = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), goldMat);
  roofSpire.position.set(0, 4.78, 0); g.add(roofSpire);
  const roofTip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.32, 8), goldMat);
  roofTip.position.set(0, 5.04, 0); g.add(roofTip);

  // 3. Lower Tier: 5 Graduated Almond-Section Bronze Yongzhong Bells with Raised Acoustic Bosses (下层五枚合瓦形错金甬钟)
  const lowerPitches = ['黄钟', '大吕', '太簇', '夹钟', '姑洗'];
  const yongPts = [
    new THREE.Vector2(0.24, 0.00), new THREE.Vector2(0.23, 0.08),
    new THREE.Vector2(0.20, 0.38), new THREE.Vector2(0.16, 0.72),
    new THREE.Vector2(0.14, 0.78), new THREE.Vector2(0.01, 0.78)
  ];
  const yongGeo = new THREE.LatheGeometry(yongPts, 18);
  for (let i = 0; i < 5; i++) {
    const bx = -1.36 + i * 0.68;
    const sc = 1.12 - Math.abs(i - 2) * 0.08;
    const bellGrp = new THREE.Group();
    bellGrp.position.set(bx, 1.88, 0);
    // Suspension shank (甬) + gilded dragon hook
    const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.24, 8), goldMat);
    hook.position.y = -0.10; bellGrp.add(hook);
    const xuan = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.015, 6, 10).rotateX(Math.PI / 2), goldMat);
    xuan.position.y = -0.14; bellGrp.add(xuan);
    // Almond-section bell body with pitch calligraphy texture
    const body = new THREE.Mesh(yongGeo, makeBellMat(lowerPitches[i], false));
    body.scale.set(1.18 * sc, sc, 0.72 * sc);
    body.position.y = -0.20 - 0.78 * sc;
    body.rotation.y = Math.PI / 2;
    body.castShadow = true; bellGrp.add(body);
    // Flared gilded mouth rim (铣角金边)
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24 * sc, 0.022, 8, 18).rotateX(Math.PI / 2), goldMat);
    rim.scale.set(1.18, 0.72, 1.0);
    rim.position.y = -0.20 - 0.76 * sc; bellGrp.add(rim);
    // 3D Raised gilded acoustic bosses (钟枚乳钉: 2 rows x 3 cols on both flanks of front face)
    [-1, 1].forEach((side) => {
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          const boss = new THREE.Mesh(new THREE.ConeGeometry(0.017 * sc, 0.045 * sc, 6).rotateX(Math.PI / 2), goldMat);
          boss.position.set(
            side * (0.095 + col * 0.044) * sc,
            -0.34 - (0.06 + row * 0.11) * sc,
            (0.145 - col * 0.018) * sc
          );
          bellGrp.add(boss);
        }
      }
    });
    g.add(bellGrp);
  }

  // 4. Upper Tier: 7 Graduated Gilded Niuzhong Bells (上层七枚鎏金钮钟)
  const upperPitches = ['仲吕', '蕤宾', '林钟', '夷则', '南吕', '无射', '应钟'];
  const niuPts = [
    new THREE.Vector2(0.175, 0.00), new THREE.Vector2(0.165, 0.06),
    new THREE.Vector2(0.145, 0.28), new THREE.Vector2(0.115, 0.54),
    new THREE.Vector2(0.01, 0.54)
  ];
  const niuGeo = new THREE.LatheGeometry(niuPts, 16);
  for (let i = 0; i < 7; i++) {
    const bx = -1.50 + i * 0.50;
    const sc = 0.96 - Math.abs(i - 3) * 0.06;
    const bellGrp = new THREE.Group();
    bellGrp.position.set(bx, 3.12, 0);
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.014, 6, 10), goldMat);
    loop.position.y = -0.09; bellGrp.add(loop);
    const body = new THREE.Mesh(niuGeo, makeBellMat(upperPitches[i], true));
    body.scale.set(1.16 * sc, sc, 0.72 * sc);
    body.position.y = -0.14 - 0.54 * sc;
    body.rotation.y = Math.PI / 2;
    body.castShadow = true; bellGrp.add(body);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175 * sc, 0.018, 6, 16).rotateX(Math.PI / 2), bronzeDark);
    rim.scale.set(1.16, 0.72, 1.0);
    rim.position.y = -0.14 - 0.52 * sc; bellGrp.add(rim);
    g.add(bellGrp);
  }

  // 5. Front Lacquered Ceremonial Mallet Stand with Twin T-Shaped Tang Striking Mallets (前案彩漆撞钟木槌架)
  const stand = new THREE.Group();
  stand.position.set(0, 0, 1.02);
  const sBase = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.10, 0.42), lacquerRed);
  sBase.position.y = 0.05; stand.add(sBase);
  [-0.42, 0.42].forEach((sx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.14), lacquerRed);
    leg.position.set(sx, 0.36, 0); stand.add(leg);
    const notch = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.016, 6, 10, Math.PI).rotateZ(Math.PI), goldMat);
    notch.position.set(sx, 0.67, 0); stand.add(notch);
  });
  [0.06, -0.06].forEach((mz, idx) => {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 1.24, 8).rotateZ(Math.PI / 2), lacquerRed);
    shaft.position.set(0, 0.67, mz); stand.add(shaft);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.24, 10), goldMat);
    head.position.set(idx === 0 ? 0.56 : -0.56, 0.67, mz); stand.add(head);
  });
  g.add(stand);

  return g;
}

// V13.5 High-Poly Double-Tier Concave-Swept Tang Imperial Silk Canopy with Gilded Ribs & Phoenix Finial (盛唐重檐曲顶垂缨金凤华盖)
function createTangCeremonialCanopy(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  // Two-tier carved marble & gilded lotus pedestal
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 0.30, 8), MAT.marble);
  base1.position.y = 0.15; base1.castShadow = true; g.add(base1);
  // V18.3 Gilded octagonal plinth coping ring on ceremonial canopy base (仪仗华盖底座鎏金压边环)
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.032, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  baseRing.position.y = 0.30; g.add(baseRing);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.50, 0.24, 8), MAT.goldTrim);
  base2.position.y = 0.42; g.add(base2);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 5.25, 10), MAT.crimson);
  pole.position.y = 2.90; pole.castShadow = true; g.add(pole);
  [1.45, 2.75, 3.88].forEach((ry) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.028, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    ring.position.y = ry; g.add(ring);
  });

  // Lower concave-swept LatheGeometry imperial crimson brocade canopy + 8 gilded umbrella ribs
  const d1Pts = [
    new THREE.Vector2(1.44, 0.0), new THREE.Vector2(1.16, 0.14),
    new THREE.Vector2(0.76, 0.42), new THREE.Vector2(0.38, 0.72), new THREE.Vector2(0.10, 0.84)
  ];
  const dome1 = new THREE.Mesh(new THREE.LatheGeometry(d1Pts, 16), MAT.crimson);
  dome1.position.y = 4.38; dome1.castShadow = true; g.add(dome1);
  const rim1 = new THREE.Mesh(new THREE.TorusGeometry(1.40, 0.068, 6, 20), MAT.goldTrim);
  rim1.rotation.x = Math.PI / 2; rim1.position.y = 4.38; g.add(rim1);
  for (let r = 0; r < 8; r++) {
    const a = (r / 8) * Math.PI * 2;
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.14, 5.20, Math.sin(a) * 0.14),
      new THREE.Vector3(Math.cos(a) * 0.80, 4.78, Math.sin(a) * 0.80),
      new THREE.Vector3(Math.cos(a) * 1.44, 4.40, Math.sin(a) * 1.44)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 8, 0.028, 5, false), MAT.goldTrim));
  }
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(1.34, 1.38, 0.38, 16, 1, true), MAT.goldTile);
  skirt.position.y = 4.18; g.add(skirt);
  for (let t = 0; t < 12; t++) {
    const a = (t / 12) * Math.PI * 2;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), MAT.goldTrim);
    bead.position.set(Math.cos(a) * 1.36, 4.00, Math.sin(a) * 1.36); g.add(bead);
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.052, 0.44, 5), t % 2 === 0 ? MAT.crimson : MAT.goldTrim);
    tassel.position.set(Math.cos(a) * 1.36, 3.76, Math.sin(a) * 1.36); g.add(tassel);
  }

  // Upper concave golden brocade tier + sculpted spread-wing phoenix finial
  const d2Pts = [
    new THREE.Vector2(0.86, 0.0), new THREE.Vector2(0.62, 0.14),
    new THREE.Vector2(0.32, 0.36), new THREE.Vector2(0.06, 0.56)
  ];
  const dome2 = new THREE.Mesh(new THREE.LatheGeometry(d2Pts, 14), MAT.goldTrim);
  dome2.position.y = 5.10; g.add(dome2);
  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.045, 6, 16).rotateX(Math.PI / 2), MAT.crimson);
  rim2.position.y = 5.10; g.add(rim2);
  // V18.3 Crimson-gold upper tier umbrella ribs & lotus neck collar (上层金盖朱红伞骨与颈环)
  for (let ur = 0; ur < 8; ur++) {
    const ua = (ur / 8) * Math.PI * 2;
    const uCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ua) * 0.08, 5.64, Math.sin(ua) * 0.08),
      new THREE.Vector3(Math.cos(ua) * 0.48, 5.36, Math.sin(ua) * 0.48),
      new THREE.Vector3(Math.cos(ua) * 0.86, 5.12, Math.sin(ua) * 0.86)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(uCurve, 6, 0.022, 4, false), MAT.crimson));
  }
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), MAT.goldTrim);
  finial.position.y = 5.74; g.add(finial);
  [-1, 1].forEach((ws) => {
    const wCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 5.82, 0),
      new THREE.Vector3(ws * 0.24, 5.96, 0),
      new THREE.Vector3(ws * 0.46, 6.14, 0)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 6, 0.042, 5, false), MAT.goldTrim));
  });
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 6), MAT.goldTrim);
  spire.position.y = 6.08; g.add(spire);
  return g;
}


// V11.2 High-Poly Tang Carved White-Marble Spiral-Dragon Huabiao Pillar (盛唐蟠龙浮雕云板白玉华表高模)
function createTangHuabiao(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Octagonal carved marble Sumeru plinth with perimeter Wangzhu balustrade posts
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.54, 0.42, 8), MAT.marble);
  b1.position.y = 0.21; b1.castShadow = true; b1.receiveShadow = true; g.add(b1);
  const bWaist = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.12, 0.38, 8), MAT.marble);
  bWaist.position.y = 0.60; g.add(bWaist);
  const bWaistGold = new THREE.Mesh(new THREE.CylinderGeometry(1.11, 1.15, 0.14, 8), MAT.goldTrim);
  bWaistGold.position.y = 0.60; g.add(bWaistGold);
  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.18, 0.24, 8), MAT.marble);
  b2.position.y = 0.90; g.add(b2);
  const b2Trim = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.042, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  b2Trim.position.y = 1.02; g.add(b2Trim);
  // V17.2 Octagonal marble-and-gold perimeter railing around Huabiao Sumeru base (华表八角须弥座围栏与鎏金望柱顶)
  const hbRail = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.045, 6, 8).rotateX(Math.PI / 2), MAT.marble);
  hbRail.rotation.z = Math.PI / 8; hbRail.position.y = 1.42; g.add(hbRail);
  // V18.3 Gilded top rail trim on Tang Huabiao octagonal balustrade (盛唐华表八角栏杆鎏金压条)
  const hbRailGold = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.024, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  hbRailGold.rotation.z = Math.PI / 8; hbRailGold.position.y = 1.47; g.add(hbRailGold);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.62, 0.15), MAT.marble);
    post.position.set(Math.cos(a) * 1.14, 1.28, Math.sin(a) * 1.14); g.add(post);
    const bud = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.20, 6), MAT.goldTrim);
    bud.position.set(Math.cos(a) * 1.14, 1.66, Math.sin(a) * 1.14); g.add(bud);
  }

  // Tall marble column shaft with continuous coiling gilded dragon relief (螺旋升腾蟠龙浮雕)
  const lotusBase = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.66, 0.36, 10), MAT.marble);
  lotusBase.position.y = 1.18; g.add(lotusBase);
  const lotusGold = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.036, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
  lotusGold.position.y = 1.37; g.add(lotusGold);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.44, 6.5, 12), MAT.marble);
  shaft.position.y = 4.55; shaft.castShadow = true; g.add(shaft);
  const dragonPts = [];
  for (let s = 0; s <= 30; s++) {
    const t = s / 30;
    const ang = t * Math.PI * 6.0;
    const r = 0.45 - t * 0.08;
    dragonPts.push(new THREE.Vector3(Math.cos(ang) * r, 1.65 + t * 5.2, Math.sin(ang) * r));
  }
  const dragonRelief = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dragonPts), 38, 0.06, 6, false),
    MAT.goldTrim
  );
  g.add(dragonRelief);

  // Layered Openwork Ruyi Cloud-Wing Plaque (镂空雕花瑞云板)
  const cloudBoard = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.38, 0.15), MAT.marble);
  cloudBoard.position.y = 6.75; cloudBoard.castShadow = true; g.add(cloudBoard);
  const cloudTrim = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.08, 0.19), MAT.goldTrim);
  cloudTrim.position.y = 6.75; g.add(cloudTrim);
  // V18.3 Upper & lower gilded border moldings on Tang Huabiao cloud-wing plaque (瑞云板上下鎏金镶边)
  [6.54, 6.96].forEach((cy) => {
    const cEdge = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.045, 0.18), MAT.goldTrim);
    cEdge.position.y = cy; g.add(cEdge);
  });
  [-1, 1].forEach((side) => {
    [0.58, 0.98, 1.32].forEach((ox, idx) => {
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.24 - idx * 0.04, 8, 8), MAT.marble);
      lobe.scale.set(1.2, 1.0, 0.46);
      lobe.position.set(side * ox, 6.88 - idx * 0.06, 0); g.add(lobe);
    });
  });

  // Lotus dew-plate (承露盘) & sculpted gilded Wangtianhou beast finial (望天吼蹲兽)
  const plateNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.36, 0.24, 10), MAT.marble);
  plateNeck.position.y = 7.72; g.add(plateNeck);
  const plateCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.50, 0.20, 12), MAT.goldTrim);
  plateCollar.position.y = 7.78; g.add(plateCollar);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.90, 0.72, 0.24, 12), MAT.marble);
  plate.position.y = 7.96; g.add(plate);
  const plateRim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.042, 6, 16).rotateX(Math.PI / 2), MAT.goldTrim);
  plateRim.position.y = 8.08; g.add(plateRim);
  const beastBody = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), MAT.goldTrim);
  beastBody.scale.set(0.88, 1.18, 1.1);
  beastBody.position.y = 8.32; g.add(beastBody);
  const beastHead = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), MAT.goldTrim);
  beastHead.scale.set(0.95, 0.92, 1.15);
  beastHead.position.set(0, 8.70, 0.12); g.add(beastHead);
  [-0.11, 0.11].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 6), MAT.goldTrim);
    ear.position.set(ex, 8.90, 0.08); g.add(ear);
  });

  addGlowHalo(ctx, g, 0, 8.45, 0, 0xffc864, 1.3, 0.19);
  return g;
}

// V10.8 High-Poly Tang Sancai Caparisoned Tribute Warhorse & Ceremonial Envoy Rider (盛唐三彩锦鞍仪仗马队高模)
function createTangTributeHorse(ctx, horseHex = 0xd8c8ae, saddleHex = 0x9b2418) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: horseHex, roughness: 0.54, metalness: 0.08 });
  const saddleMat = new THREE.MeshStandardMaterial({ color: saddleHex, roughness: 0.5 });
  const maneMat = new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.84 });
  const robeMat = new THREE.MeshStandardMaterial({ color: 0x264c68, roughness: 0.62 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6bf98, roughness: 0.72 });

  // Muscular Tang Zhaoling-style full-bodied steed barrel, chest & rump
  const barrel = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.92, 10, 14).rotateX(Math.PI / 2), coatMat);
  barrel.scale.set(0.92, 1.0, 1.0); barrel.position.set(0, 1.34, 0); barrel.castShadow = true; g.add(barrel);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), coatMat);
  chest.scale.set(0.92, 1.02, 1.08); chest.position.set(0, 1.38, 0.68); g.add(chest);
  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), coatMat);
  rump.scale.set(0.94, 1.0, 1.08); rump.position.set(0, 1.36, -0.68); g.add(rump);

  // 4 articulated equine legs with knees, fetlocks & hooves
  [[-0.24, 0.64, 0.14], [0.24, 0.64, -0.1], [-0.24, -0.64, -0.12], [0.24, -0.64, 0.12]].forEach(([lx, lz, rx]) => {
    const uLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.07, 0.64, 8), coatMat);
    uLeg.position.set(lx, 0.92, lz); uLeg.rotation.x = rx; uLeg.castShadow = true; g.add(uLeg);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 6), coatMat);
    knee.position.set(lx, 0.62, lz + rx * 0.16); g.add(knee);
    const lLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.058, 0.56, 8), coatMat);
    lLeg.position.set(lx, 0.34, lz + rx * 0.22); g.add(lLeg);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.12, 8), maneMat);
    hoof.position.set(lx, 0.06, lz + rx * 0.22); g.add(hoof);
  });

  // Sweeping S-arched Tang steed neck, crested mane, sculpted head, ears & flowing tail
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.52, 0.84),
    new THREE.Vector3(0, 1.96, 1.12),
    new THREE.Vector3(0, 2.34, 1.24)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 10, 0.21, 10, false), coatMat));
  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.78, 0.24), maneMat);
  mane.position.set(0, 2.02, 0.98); mane.rotation.x = -0.38; g.add(mane);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), coatMat);
  skull.scale.set(0.88, 0.94, 1.48); skull.position.set(0, 2.36, 1.44); g.add(skull);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.34, 8).rotateX(Math.PI / 2 - 0.32), coatMat);
  muzzle.position.set(0, 2.22, 1.72); g.add(muzzle);
  [-0.09, 0.09].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 6), coatMat);
    ear.position.set(ex, 2.58, 1.32); g.add(ear);
  });
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.48, -1.1),
    new THREE.Vector3(0, 1.14, -1.32),
    new THREE.Vector3(0, 0.62, -1.24)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 8, 0.072, 6, false), maneMat));

  // Tang Sancai brocade saddlecloth with gilded apricot-leaf pendants (唐三彩锦鞍与杏叶马饰)
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.64, 1.0), saddleMat);
  blanket.position.set(0, 1.5, 0); g.add(blanket);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.09, 1.04), MAT.goldTrim);
  trim.position.set(0, 1.2, 0); g.add(trim);
  const breastStrap = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 6, 16), MAT.goldTrim);
  breastStrap.position.set(0, 1.44, 0.86); g.add(breastStrap);

  // High-Poly Tang Ceremonial Rider in Round-Collar Robe & Futou Cap holding Gilded Banner Staff
  const rg = new THREE.Group();
  const rTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.88, 12), robeMat);
  rTorso.position.y = 0.44; rTorso.castShadow = true; rg.add(rTorso);
  const rBelt = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.038, 6, 14).rotateX(Math.PI / 2), MAT.goldTrim);
  rBelt.position.y = 0.28; rg.add(rBelt);
  // V15.6 Continuous curved Tang rider sleeves & sculpted hands gripping banner staff and reins
  [-1, 1].forEach((s) => {
    const pts = s > 0
      ? [
          new THREE.Vector3(0.24, 0.78, 0.0),
          new THREE.Vector3(0.34, 0.62, 0.08),
          new THREE.Vector3(0.37, 0.56, 0.18),
          new THREE.Vector3(0.38, 0.62, 0.22)
        ]
      : [
          new THREE.Vector3(-0.24, 0.78, 0.0),
          new THREE.Vector3(-0.30, 0.60, 0.10),
          new THREE.Vector3(-0.22, 0.50, 0.24),
          new THREE.Vector3(-0.14, 0.50, 0.34)
        ];
    const sleeve = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.062, 10, false), robeMat);
    sleeve.castShadow = true; rg.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skinMat);
    hand.position.copy(pts[3]); rg.add(hand);
  });
  const rHead = createRealisticHead({
    skinHex: '#e6bf98',
    hasBeard: true,
    beardStyle: 'warrior',
    hairStyle: 'none'
  });
  rHead.scale.setScalar(1.12);
  rHead.position.set(0, 1.06, 0);
  rg.add(rHead);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.16, 10), MAT.qinBlack);
  hat.position.y = 1.22; rg.add(hat);
  const hatTies = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.045, 0.05), MAT.qinBlack);
  hatTies.position.set(0, 1.18, -0.06); rg.add(hatTies);
  rg.position.set(0, 1.82, -0.04);
  g.add(rg);

  // Tall gilded phoenix-plume ceremonial banner staff
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 3.75, 8), MAT.goldTrim);
  staff.position.set(0.38, 2.82, 0.18); g.add(staff);
  const pennant = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 1.22), saddleMat);
  pennant.position.set(0.66, 3.98, 0.18); g.add(pennant);
  return g;
}


// V9.1 Auspicious Gliding Tang Cranes (盛唐瑞鹤翔集)
function createV91AuspiciousCrane(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e7, roughness: 0.42, metalness: 0.08 });
  const inkMat = new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.55 });
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xb8241c, roughness: 0.4 });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xd9a74a, roughness: 0.35, metalness: 0.25 });

  // Streamlined body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), whiteMat);
  body.scale.set(0.62, 0.52, 1.85);
  g.add(body);

  // Extended graceful neck & head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.92, 8), whiteMat);
  neck.rotation.x = Math.PI * 0.42;
  neck.position.set(0, 0.12, 0.96);
  g.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), whiteMat);
  head.position.set(0, 0.24, 1.38);
  g.add(head);

  const redCrown = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), crownMat);
  redCrown.scale.set(1, 0.65, 1.2);
  redCrown.position.set(0, 0.34, 1.38);
  g.add(redCrown);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.42, 6), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.22, 1.66);
  g.add(beak);

  // Black tail plumes & trailing slender legs
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 6), inkMat);
  tail.rotation.x = -Math.PI * 0.48;
  tail.position.set(0, 0.02, -0.92);
  g.add(tail);

  [-0.08, 0.08].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 1.05, 5), inkMat);
    leg.rotation.x = Math.PI * 0.48;
    leg.position.set(lx, -0.06, -1.12);
    g.add(leg);
  });

  // Articulated left & right wings with black primary tips
  const wingL = new THREE.Group();
  wingL.position.set(-0.2, 0.06, 0.1);
  const wLInner = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.055, 0.68), whiteMat);
  wLInner.position.set(-0.68, 0, -0.05);
  wingL.add(wLInner);
  const wLTip = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.045, 0.52), inkMat);
  wLTip.position.set(-1.62, 0, -0.14);
  wingL.add(wLTip);
  g.add(wingL);

  const wingR = new THREE.Group();
  wingR.position.set(0.2, 0.06, 0.1);
  const wRInner = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.055, 0.68), whiteMat);
  wRInner.position.set(0.68, 0, -0.05);
  wingR.add(wRInner);
  const wRTip = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.045, 0.52), inkMat);
  wRTip.position.set(1.62, 0, -0.14);
  wingR.add(wRTip);
  g.add(wingR);

  g.userData.wingL = wingL;
  g.userData.wingR = wingR;
  return g;
}

// V9.1 Tang Imperial Ceremonial Phoenix-Feather Fan Standard (大唐雉尾扇仪仗)
function createV91TangPhoenixFan(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Lotus bronze pedestal base
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 0.34, 8), MAT.bronze);
  plinth.position.y = 0.17; plinth.castShadow = true; g.add(plinth);
  const lotus = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.24, 12), MAT.goldTrim);
  lotus.position.y = 0.44; g.add(lotus);

  // Lacquered vermilion pole with gilded collars
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 4.4, 8), MAT.crimson);
  pole.position.y = 2.65; pole.castShadow = true; g.add(pole);
  [1.4, 2.8, 4.1].forEach((cy) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.028, 6, 12), MAT.goldTrim);
    ring.rotation.x = Math.PI / 2; ring.position.y = cy; g.add(ring);
  });

  // V21.8 Authentic Tang 9-Plume Layered Pheasant-Feather Ceremonial Fan (《步辇图》盛唐鎏金重羽雉尾扇)
  const head = new THREE.Group();
  head.position.y = 4.35;
  const plumeGoldMat = new THREE.MeshStandardMaterial({ color: 0xc99638, roughness: 0.42, metalness: 0.46 });
  const plumeJadeMat = new THREE.MeshStandardMaterial({ color: 0x264c4a, roughness: 0.56, metalness: 0.18 });
  const plumeCrimMat = new THREE.MeshStandardMaterial({ color: 0x8e241b, roughness: 0.54, metalness: 0.14 });
  for (let pi = -4; pi <= 4; pi++) {
    const a = pi * 0.20;
    const len = 1.18 - Math.abs(pi) * 0.075;
    const feather = new THREE.Group();
    feather.rotation.z = a;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, len, 6), MAT.goldTrim);
    rib.position.y = len * 0.5;
    feather.add(rib);
    const vane = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.045, len * 0.86, 6),
      Math.abs(pi) % 2 === 0 ? plumeGoldMat : plumeJadeMat
    );
    vane.scale.set(1.0, 1.0, 0.26);
    vane.position.y = len * 0.52;
    feather.add(vane);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), Math.abs(pi) % 2 === 0 ? plumeCrimMat : MAT.goldTrim);
    tip.scale.set(0.95, 1.35, 0.35);
    tip.position.y = len * 0.94;
    feather.add(tip);
    head.add(feather);
  }
  const fanArch = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.042, 6, 16, Math.PI), MAT.goldTrim);
  fanArch.position.y = 0.08;
  head.add(fanArch);
  const cloudCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.24, 10), MAT.goldTrim);
  cloudCollar.position.y = 0.02;
  head.add(cloudCollar);

  // Twin gilded silk tassels
  [-0.78, 0.78].forEach((tx) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 6), MAT.goldTrim);
    cord.position.set(tx, -0.35, 0);
    head.add(cord);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.36, 8), MAT.crimson);
    tassel.position.set(tx, -0.82, 0);
    head.add(tassel);
  });

  g.add(head);
  g.userData.fanHead = head;
  return g;
}

// V9.1 Tang Palace Court Music Ensemble on Brocade Carpet (盛唐宫廷燕乐锦毯与琵琶横笛乐伎)
function createV91TangCourtEnsemble(ctx, mirror = 1) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Brocade silk carpet with gilded lotus border
  const carpetMat = new THREE.MeshStandardMaterial({ color: 0x8f221b, roughness: 0.78 });
  const borderMat = new THREE.MeshStandardMaterial({ color: 0xd4a446, roughness: 0.55, metalness: 0.25 });
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.06, 2.7), carpetMat);
  carpet.position.y = 0.03; carpet.receiveShadow = true; g.add(carpet);
  const innerTrim = new THREE.Mesh(new THREE.BoxGeometry(3.95, 0.07, 2.28), borderMat);
  innerTrim.position.y = 0.032; g.add(innerTrim);
  const centerField = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.075, 1.96), new THREE.MeshStandardMaterial({ color: 0x264c56, roughness: 0.76 }));
  centerField.position.y = 0.034; g.add(centerField);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6bfa0, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1b191c, roughness: 0.7 });

  const configs = [
    { x: -1.05 * mirror, robe: 0x9b2d4c, sash: 0xe6b655, inst: 'pipa' },
    { x:  1.05 * mirror, robe: 0x2a6d62, sash: 0xdc7244, inst: 'flute' }
  ];

  const players = [];
  configs.forEach((cfg) => {
    const mg = new THREE.Group();
    mg.position.set(cfg.x, 0.08, 0);

    const robeMat = new THREE.MeshStandardMaterial({ color: cfg.robe, roughness: 0.65 });
    const sashMat = new THREE.MeshStandardMaterial({ color: cfg.sash, roughness: 0.55 });

    // Seated wide Tang Ruqun skirt
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.68, 0.58, 12), robeMat);
    skirt.position.y = 0.29; skirt.castShadow = true; mg.add(skirt);

    const upper = new THREE.Group();
    upper.position.y = 0.58;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.30, 0.62, 10), robeMat);
    torso.position.y = 0.31; torso.castShadow = true; upper.add(torso);

    // Flowing Tang Pibo silk ribbon
    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 6, 14, Math.PI * 1.15), sashMat);
    ribbon.position.set(0, 0.42, -0.04);
    ribbon.rotation.x = 0.45;
    upper.add(ribbon);

    // V15.6 Graceful curved Tang wide sleeves & hands playing Pipa / Flute + anatomical sculpted head
    const lPts = cfg.inst === 'pipa'
      ? [new THREE.Vector3(-0.21, 0.54, 0.0), new THREE.Vector3(-0.28, 0.38, 0.12), new THREE.Vector3(-0.10, 0.34, 0.28), new THREE.Vector3(0.04, 0.38, 0.34)]
      : [new THREE.Vector3(-0.21, 0.54, 0.0), new THREE.Vector3(-0.26, 0.48, 0.10), new THREE.Vector3(-0.10, 0.58, 0.20), new THREE.Vector3(0.06, 0.64, 0.22)];
    const rPts = cfg.inst === 'pipa'
      ? [new THREE.Vector3(0.21, 0.54, 0.0), new THREE.Vector3(0.32, 0.44, 0.14), new THREE.Vector3(0.34, 0.48, 0.28), new THREE.Vector3(0.32, 0.54, 0.34)]
      : [new THREE.Vector3(0.21, 0.54, 0.0), new THREE.Vector3(0.34, 0.52, 0.10), new THREE.Vector3(0.36, 0.60, 0.20), new THREE.Vector3(0.32, 0.66, 0.22)];
    [lPts, rPts].forEach((pts) => {
      const sleeve = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.056, 8, false), robeMat);
      sleeve.castShadow = true; upper.add(sleeve);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), skinMat);
      hand.position.copy(pts[3]); upper.add(hand);
    });
    const head = createRealisticHead({
      skinHex: '#e6bfa0',
      hasBeard: false,
      hairStyle: 'none'
    });
    head.scale.setScalar(1.16);
    head.position.set(0, 0.78, 0);
    upper.add(head);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), hairMat);
    bun.scale.set(1.05, 1.35, 0.95);
    bun.position.set(0, 0.95, -0.02); upper.add(bun);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 6), MAT.goldTrim);
    pin.rotation.z = Math.PI * 0.42;
    pin.position.set(0, 0.98, 0.02); upper.add(pin);

    if (cfg.inst === 'pipa') {
      const pipaBody = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), MAT.warmWood);
      pipaBody.scale.set(0.88, 1.25, 0.36);
      pipaBody.position.set(0.08, 0.34, 0.34);
      pipaBody.rotation.z = -0.58;
      upper.add(pipaBody);
      const pipaNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 0.55, 6), MAT.darkWood);
      pipaNeck.position.set(0.36, 0.56, 0.34);
      pipaNeck.rotation.z = -0.58;
      upper.add(pipaNeck);
    } else {
      const flute = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.82, 6), MAT.goldTrim);
      flute.rotation.z = Math.PI / 2 - 0.12;
      flute.position.set(0.22, 0.66, 0.22);
      upper.add(flute);
    }

    mg.add(upper);
    g.add(mg);
    players.push(upper);
  });

  // Low gilded lacquer music stand / incense tray in front
  const lowTable = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.46), MAT.crimson);
  lowTable.position.set(0, 0.18, 0.72); lowTable.castShadow = true; g.add(lowTable);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.14, 8), MAT.goldTrim);
  cup.position.set(0, 0.37, 0.72); g.add(cup);

  g.userData.players = players;
  return g;
}


// V12.4 High-Poly Tang Shunling-Style Gilded Bronze Guardian Lion with Sculpted Mane & S-Tail (盛唐大朝会顺陵式鎏金坐狮高模)
function createV96TangBronzeLion(ctx, side = 1) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.42, 2.32), MAT.marble);
  plinth1.position.y = 0.21; plinth1.castShadow = true; plinth1.receiveShadow = true; g.add(plinth1);
  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.36, 1.92), MAT.stone);
  plinth2.position.y = 0.60; g.add(plinth2);
  const plinthGold = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 1.98), MAT.goldTrim);
  plinthGold.position.y = 0.80; g.add(plinthGold);

  // Seated muscular Tang lion body, raised chest & curved S-tail
  const hind = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 10), MAT.bronze);
  hind.scale.set(1.0, 0.96, 1.18); hind.position.set(0, 1.28, -0.22); hind.castShadow = true; g.add(hind);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.60, 12, 10), MAT.bronze);
  chest.scale.set(1.06, 1.14, 1.02); chest.position.set(0, 1.72, 0.24); chest.castShadow = true; g.add(chest);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.15, -0.78),
    new THREE.Vector3(0.22 * side, 1.55, -0.96),
    new THREE.Vector3(0.14 * side, 1.98, -0.74)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.075, 8, false), MAT.goldTrim));

  // Ringed curling Tang mane tufts, proud snout & brow ridge
  const mane = new THREE.Mesh(new THREE.SphereGeometry(0.54, 12, 10), MAT.goldTrim);
  mane.position.set(0, 2.22, 0.34); g.add(mane);
  for (let m = 0; m < 8; m++) {
    const a = (m / 8) * Math.PI * 2;
    const curl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), MAT.goldTrim);
    curl.position.set(Math.cos(a) * 0.44, 2.22 + Math.sin(a) * 0.36, 0.42); g.add(curl);
  }
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), MAT.bronze);
  head.scale.set(1.0, 0.94, 1.16); head.position.set(0, 2.24, 0.60); g.add(head);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.28), MAT.bronze);
  snout.position.set(0, 2.16, 0.86); g.add(snout);

  // Muscular front legs, paws & gilded embroidered orb under inner paw
  [-0.31, 0.31].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, 0.94, 10), MAT.bronze);
    leg.position.set(lx, 1.26, 0.48); g.add(leg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), MAT.bronze);
    paw.scale.set(1.0, 0.55, 1.28); paw.position.set(lx, 0.88, 0.58); g.add(paw);
  });
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), MAT.goldTrim);
  orb.position.set(-0.28 * side, 1.04, 0.72); g.add(orb);
  // V19.3 Gilded lower plinth coping, 4 corner bosses, chest-bell collar & brow crest on Tang Guardian Lion
  const p1Trim = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.06, 2.38), MAT.goldTrim);
  p1Trim.position.y = 0.43; g.add(p1Trim);
  [[-0.92, -1.12], [0.92, -1.12], [-0.92, 1.12], [0.92, 1.12]].forEach(([bx, bz]) => {
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), MAT.goldTrim);
    boss.position.set(bx, 0.48, bz); g.add(boss);
  });
  const neckBell = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), MAT.goldTrim);
  neckBell.position.set(0, 1.78, 0.76); g.add(neckBell);
  const browCrest = new THREE.Mesh(new THREE.SphereGeometry(0.10, 6, 6), MAT.goldTrim);
  browCrest.position.set(0, 2.48, 0.76); g.add(browCrest);

  return g;
}

// V24.0 Museum-Grade Tang Imperial Court Ceremonial Tribute Elephant ("盛唐大明宫仗内驯象 · 太平有象鎏金宝瓶象高模")
function createV96TangTributeElephant(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0x8a8177, roughness: 0.68, metalness: 0.04 });
  const skinDark = new THREE.MeshStandardMaterial({ color: 0x6f675f, roughness: 0.74, metalness: 0.04 });
  const earInnerMat = new THREE.MeshStandardMaterial({ color: 0xa4887c, roughness: 0.72 });
  const saddleMat = new THREE.MeshStandardMaterial({ color: 0x9e1f18, roughness: 0.48, metalness: 0.12 });
  const turquoiseMat = new THREE.MeshStandardMaterial({ color: 0x267f82, roughness: 0.36, metalness: 0.18 });
  const tuskMat = new THREE.MeshStandardMaterial({ color: 0xf7f1e3, roughness: 0.28, metalness: 0.05 });
  const nailMat = new THREE.MeshStandardMaterial({ color: 0xd8cdb8, roughness: 0.45 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x161310, roughness: 0.10, metalness: 0.35 });

  // 1. Four Sculpted Columnar Elephant Legs with Knees, Padded Feet, 4 Ivory Toenails & Jeweled Gold Anklets (象足四趾与金钏)
  [[-0.64, -0.92], [0.64, -0.92], [-0.64, 0.94], [0.64, 0.94]].forEach(([lx, lz]) => {
    const upperLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.30, 0.92, 14), skinMat);
    upperLeg.position.set(lx, 1.18, lz); upperLeg.castShadow = true; g.add(upperLeg);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.31, 12, 10), skinMat);
    knee.position.set(lx, 0.74, lz + 0.04); g.add(knee);
    const lowerLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.68, 14), skinMat);
    lowerLeg.position.set(lx, 0.40, lz); lowerLeg.castShadow = true; g.add(lowerLeg);
    const footPad = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 0.14, 14), skinDark);
    footPad.position.set(lx, 0.07, lz + 0.02); g.add(footPad);

    // 4 sculpted ivory toenails across front of each elephant foot
    for (let ni = 0; ni < 4; ni++) {
      const ang = -0.66 + (ni / 3) * 1.32;
      const nail = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), nailMat);
      nail.scale.set(0.95, 0.82, 0.72);
      nail.position.set(lx + Math.sin(ang) * 0.35, 0.07, lz + 0.02 + Math.cos(ang) * 0.35);
      g.add(nail);
    }

    // Jeweled Tang gold anklet with turquoise stud
    const anklet = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.042, 8, 18).rotateX(Math.PI / 2), MAT.goldTrim);
    anklet.position.set(lx, 0.28, lz); g.add(anklet);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), turquoiseMat);
    gem.position.set(lx + (lx < 0 ? -0.34 : 0.34), 0.28, lz + 0.06); g.add(gem);
  });

  // 2. Anatomical LatheGeometry Elephant Barrel Torso, Sloped Shoulders & Tufted Tail (解剖级象躯与黑穗长尾)
  const bodyPts = [
    new THREE.Vector2(0.01, -1.68),
    new THREE.Vector2(0.54, -1.56),
    new THREE.Vector2(0.98, -1.24),
    new THREE.Vector2(1.14, -0.68),
    new THREE.Vector2(1.18, 0.02),
    new THREE.Vector2(1.16, 0.72),
    new THREE.Vector2(1.04, 1.24),
    new THREE.Vector2(0.68, 1.56),
    new THREE.Vector2(0.01, 1.68)
  ];
  const bodyGeo = new THREE.LatheGeometry(bodyPts, 22);
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, skinMat);
  body.scale.set(0.94, 0.96, 1.0);
  body.position.set(0, 2.02, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Sculpted tail hanging gracefully with dark brush tuft
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.08, -1.60),
    new THREE.Vector3(0, 1.56, -1.82),
    new THREE.Vector3(0.04, 1.04, -1.84)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.058, 8, false), skinDark));
  const tailTuft = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.28, 8).rotateX(Math.PI), eyeMat);
  tailTuft.position.set(0.04, 0.88, -1.84); g.add(tailTuft);

  // 3. Body-Hugging Contoured Tang Brocade Caparison with Baoxiang Floral Medallions & Tassels (盛唐宝相花锦缎鞍鞯)
  const caparison = new THREE.Mesh(
    new THREE.CylinderGeometry(1.22, 1.22, 1.98, 28, 1, true, -Math.PI * 0.60, Math.PI * 1.20).rotateX(Math.PI / 2),
    saddleMat
  );
  caparison.scale.set(0.96, 0.98, 1.0);
  caparison.position.set(0, 2.04, 0);
  caparison.castShadow = true;
  g.add(caparison);

  // Gilded scalloped trim borders, turquoise Tang medallions & hanging tassels along both flanks
  [-1, 1].forEach((side) => {
    const borderCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.11, 1.64, -0.98),
      new THREE.Vector3(side * 1.14, 1.62, 0),
      new THREE.Vector3(side * 1.11, 1.64, 0.98)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(borderCurve, 12, 0.045, 8, false), MAT.goldTrim));
    // Central Tang Baoxiang floral medallion on each saddlecloth flank
    const medRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.036, 8, 18).rotateY(Math.PI / 2), MAT.goldTrim);
    medRing.position.set(side * 1.18, 2.06, 0); g.add(medRing);
    const medGem = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.05, 14).rotateZ(Math.PI / 2), turquoiseMat);
    medGem.position.set(side * 1.17, 2.06, 0); g.add(medGem);
    const medBoss = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), MAT.goldTrim);
    medBoss.position.set(side * 1.20, 2.06, 0); g.add(medBoss);

    // 7 hanging gilded silk fringe tassels along each side hem
    for (let ti = -3; ti <= 3; ti++) {
      const tz = ti * 0.28;
      const tas = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.20, 6), MAT.goldTrim);
      tas.position.set(side * 1.13, 1.48, tz); g.add(tas);
    }
  });

  // Jeweled Tang chest breast-strap & rear crupper strap with crimson tassels (胸带与后秋带)
  const chestStrap = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.044, 8, 22, Math.PI).rotateX(Math.PI / 2), MAT.goldTrim);
  chestStrap.position.set(0, 1.98, 0.86); g.add(chestStrap);
  [-0.52, 0, 0.52].forEach((cx) => {
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), MAT.goldTrim);
    bell.position.set(cx, 1.88, 1.82 - Math.abs(cx) * 0.35); g.add(bell);
    const cTas = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 6), saddleMat);
    cTas.position.set(cx, 1.72, 1.82 - Math.abs(cx) * 0.35); g.add(cTas);
  });

  // 4. Twelve-Petal Gilded Upturned Lotus Throne & Twin-Handled Treasure Vase (太平有象鎏金双耳宝瓶)
  const throneBase = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 0.16, 16), saddleMat);
  throneBase.position.set(0, 3.06, 0); g.add(throneBase);
  for (let pi = 0; pi < 12; pi++) {
    const ang = (pi / 12) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), MAT.goldTrim);
    petal.scale.set(0.82, 1.25, 0.36);
    petal.position.set(Math.cos(ang) * 0.72, 3.18, Math.sin(ang) * 0.72);
    petal.rotation.y = -ang + Math.PI / 2;
    petal.rotation.x = 0.36;
    g.add(petal);
  }
  const seatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.10, 18), MAT.goldTrim);
  seatTop.position.set(0, 3.22, 0); g.add(seatTop);

  // Sculpted Tang Gilded Treasure Vase with turquoise belly band & twin S-curved handles
  const vasePts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.36, 0.04),
    new THREE.Vector2(0.28, 0.16), new THREE.Vector2(0.50, 0.44),
    new THREE.Vector2(0.46, 0.72), new THREE.Vector2(0.20, 0.94),
    new THREE.Vector2(0.18, 1.10), new THREE.Vector2(0.32, 1.24)
  ];
  const vase = new THREE.Mesh(new THREE.LatheGeometry(vasePts, 24), MAT.goldTrim);
  vase.position.set(0, 3.26, 0); vase.castShadow = true; g.add(vase);
  const vaseBand = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.036, 8, 22).rotateX(Math.PI / 2), turquoiseMat);
  vaseBand.position.set(0, 3.74, 0); g.add(vaseBand);
  [-1, 1].forEach((s) => {
    const hCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.22, 4.30, 0),
      new THREE.Vector3(s * 0.48, 4.24, 0),
      new THREE.Vector3(s * 0.56, 3.92, 0),
      new THREE.Vector3(s * 0.44, 3.74, 0)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(hCurve, 12, 0.032, 7, false), MAT.goldTrim));
  });
  // Radiant flaming cintamani pearl crowning the treasure vase (火焰宝珠)
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), MAT.lantern);
  finial.scale.set(1.0, 1.18, 1.0);
  finial.position.set(0, 4.66, 0); g.add(finial);
  const finialTip = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.22, 8), MAT.goldTrim);
  finialTip.position.set(0, 4.94, 0); g.add(finialTip);
  addGlowHalo(ctx, g, 0, 4.68, 0, 0xffaa42, 1.25, 0.26);

  // 5. Sculpted Asian Elephant Twin-Domed Head, Expressive Eyes, Broad Ears & Five-Petal Tang Crown (亚洲象双峰颅顶与盛唐金冠)
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 2.52, 1.62);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.76, 18, 14), skinMat);
  cranium.scale.set(0.96, 1.06, 0.94);
  cranium.castShadow = true;
  headGrp.add(cranium);

  // Characteristic Asian elephant twin-domed forehead bosses
  [-0.24, 0.24].forEach((dx) => {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), skinMat);
    dome.position.set(dx, 0.56, -0.06);
    headGrp.add(dome);
  });

  // Lower jaw & cheek folds
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), skinDark);
  jaw.scale.set(0.88, 0.72, 0.96);
  jaw.position.set(0, -0.46, 0.26);
  headGrp.add(jaw);

  // Expressive obsidian eyes with sculpted brow ridges & gilded eyelid rims
  [-1, 1].forEach((s) => {
    const brow = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), skinMat);
    brow.scale.set(1.05, 0.48, 1.0);
    brow.position.set(s * 0.46, 0.11, 0.42);
    headGrp.add(brow);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), eyeMat);
    eye.position.set(s * 0.56, 0.04, 0.48);
    headGrp.add(eye);
    const eyeRim = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.018, 6, 12), MAT.goldTrim);
    eyeRim.position.set(s * 0.555, 0.04, 0.48);
    eyeRim.rotation.y = s * 0.85;
    headGrp.add(eyeRim);

    // Broad sculpted Asian elephant ears with warm inner hollows
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 12), skinMat);
    ear.scale.set(0.20, 1.12, 0.92);
    ear.position.set(s * 0.78, 0.02, -0.18);
    ear.rotation.set(0.08, -s * 0.46, -s * 0.12);
    ear.castShadow = true;
    headGrp.add(ear);
    const earIn = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), earInnerMat);
    earIn.scale.set(0.14, 0.96, 0.78);
    earIn.position.set(s * 0.75, 0.02, -0.12);
    earIn.rotation.set(0.08, -s * 0.46, -s * 0.12);
    headGrp.add(earIn);
  });

  // Ornate Tang Five-Petal Gilded Forehead Crown & Draped Jeweled Diadem (盛唐五瓣金冠与额前璎珞)
  const diadem = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.042, 8, 22).rotateX(Math.PI / 2 + 0.18), MAT.goldTrim);
  diadem.position.set(0, 0.44, 0.18); headGrp.add(diadem);
  for (let fi = -2; fi <= 2; fi++) {
    const ang = fi * 0.36;
    const h = fi === 0 ? 0.44 : Math.abs(fi) === 1 ? 0.34 : 0.24;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.095, h, 6), MAT.goldTrim);
    leaf.position.set(Math.sin(ang) * 0.46, 0.56 + h * 0.32, 0.24 + Math.cos(ang) * 0.28);
    leaf.rotation.z = -ang * 0.45;
    headGrp.add(leaf);
  }
  const foreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), turquoiseMat);
  foreGem.scale.set(0.85, 1.25, 0.6);
  foreGem.position.set(0, 0.38, 0.72); headGrp.add(foreGem);

  // 6. Tapered Pointed Curved Ivory Tusks with Gilded Tang Collar Rings (弯尖象牙与鎏金牙箍)
  [-1, 1].forEach((s) => {
    const tuskCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.34, -0.34, 0.42),
      new THREE.Vector3(s * 0.44, -0.52, 0.98),
      new THREE.Vector3(s * 0.48, -0.34, 1.48),
      new THREE.Vector3(s * 0.46, -0.02, 1.78)
    ]);
    const tGeo = new THREE.TubeGeometry(tuskCurve, 16, 0.095, 10, false);
    const tp = tGeo.attributes.position;
    for (let i = 0; i < tp.count; i++) {
      const tz = tp.getZ(i);
      const tNorm = THREE.MathUtils.clamp((tz - 0.42) / 1.36, 0, 1);
      const ctr = tuskCurve.getPoint(tNorm);
      const taper = Math.max(0.08, 1.0 - tNorm * 0.92);
      tp.setX(i, ctr.x + (tp.getX(i) - ctr.x) * taper);
      tp.setY(i, ctr.y + (tp.getY(i) - ctr.y) * taper);
      tp.setZ(i, ctr.z + (tp.getZ(i) - ctr.z) * taper);
    }
    tGeo.computeVertexNormals();
    const tuskMesh = new THREE.Mesh(tGeo, tuskMat);
    tuskMesh.castShadow = true;
    headGrp.add(tuskMesh);

    // Twin gilded ornamental tusk bands
    [0.24, 0.56].forEach((u) => {
      const pt = tuskCurve.getPoint(u);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.095 * (1 - u * 0.72), 0.020, 6, 12), MAT.goldTrim);
      ring.position.copy(pt);
      headGrp.add(ring);
    });
  });

  g.add(headGrp);

  // 7. Tapered S-Curved Articulated Elephant Trunk with Crease Rings & Curled Tip (渐细皱褶长鼻，保留摆动动画)
  const trunkGroup = new THREE.Group();
  trunkGroup.position.set(0, 2.26, 2.22);
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.14, -0.08),
    new THREE.Vector3(0, -0.34, 0.24),
    new THREE.Vector3(0, -0.96, 0.20),
    new THREE.Vector3(0, -1.42, 0.36),
    new THREE.Vector3(0, -1.32, 0.56)
  ]);
  const trGeo = new THREE.TubeGeometry(trunkCurve, 22, 0.22, 12, false);
  const trPos = trGeo.attributes.position;
  for (let i = 0; i < trPos.count; i++) {
    const vy = trPos.getY(i);
    const tNorm = THREE.MathUtils.clamp((0.14 - vy) / 1.56, 0, 1);
    const ctr = trunkCurve.getPoint(tNorm);
    const taper = 1.0 - tNorm * 0.62;
    trPos.setX(i, ctr.x + (trPos.getX(i) - ctr.x) * taper);
    trPos.setY(i, ctr.y + (trPos.getY(i) - ctr.y) * taper);
    trPos.setZ(i, ctr.z + (trPos.getZ(i) - ctr.z) * taper);
  }
  trGeo.computeVertexNormals();
  const trunkMesh = new THREE.Mesh(trGeo, skinMat);
  trunkMesh.castShadow = true;
  trunkGroup.add(trunkMesh);

  // Subtle sculpted horizontal skin-fold rings along trunk bridge
  [0.20, 0.38, 0.56, 0.72].forEach((u) => {
    const pt = trunkCurve.getPoint(u);
    const fold = new THREE.Mesh(new THREE.TorusGeometry(0.22 * (1 - u * 0.58), 0.016, 6, 12).rotateX(Math.PI / 2), skinDark);
    fold.position.copy(pt);
    trunkGroup.add(fold);
  });
  g.add(trunkGroup);

  g.userData.trunk = trunkGroup;
  return g;
}

export function buildHallDaming(ctx, root) {
  const { MAT, registerLantern, activeUpdaters } = ctx;

  // Wet imperial courtyard plaza with shimmering palace lantern reflections
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(280, 280).rotateX(-Math.PI / 2), createWetStreetMat(ctx, 0x4a433c));
  plaza.receiveShadow = true; root.add(plaza);

  // Central Imperial Marble Avenue (御道中轴石板路)
  const avenue = new THREE.Mesh(new THREE.BoxGeometry(22, 0.12, 110), MAT.marble);
  avenue.position.set(0, 0.06, 36); avenue.receiveShadow = true; root.add(avenue);

  // Three-Tiered Longshouyuan Masonry Terraces (三层龙首原大台基)
  const tiers = [
    { w: 72, d: 34, h: 3.0, y: 1.5, z: -12 },
    { w: 60, d: 28, h: 2.9, y: 4.45, z: -12 },
    { w: 50, d: 22, h: 2.7, y: 7.25, z: -12 }
  ];
  tiers.forEach((t) => {
    const tier = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), MAT.stone);
    tier.position.set(0, t.y, t.z); tier.castShadow = true; tier.receiveShadow = true; root.add(tier);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(t.w + 0.5, 0.24, t.d + 0.5), MAT.marble);
    lip.position.set(0, t.y + t.h * 0.5 - 0.08, t.z); root.add(lip);
    const rg = new THREE.Group(); rg.position.set(0, 0, t.z);
    addTerraceRailing(ctx, rg, t.w, t.d, t.y + t.h * 0.5, MAT.marble); root.add(rg);
  });

  // Solid Stepped Dragon-Tail Way Ramps (左右三折龙尾道 + 中轴鎏金丹陛御路)
  root.add(createDragonTailRamp(ctx, -11.5, 29, 0.5, 0, 8.6, 5.4));
  root.add(createDragonTailRamp(ctx, 11.5, 29, 0.5, 0, 8.6, 5.4));
  // Central Imperial Danbi Dragon Carving Ramp (中轴丹陛)
  root.add(createDragonTailRamp(ctx, 0, 23, -0.5, 0, 8.6, 6.2));
  const danbiGold = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 24.5), MAT.goldTrim);
  danbiGold.position.set(0, 4.55, 11.2); danbiGold.rotation.x = Math.atan2(8.6, 23.5); root.add(danbiGold);

  // Grand Hanyuan Main Hall (含元殿面阔十一间重檐庑殿)
  const mainHall = createChineseHall(ctx, {
    w: 42, d: 18, floors: 1, floorH: 7.2,
    wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
    doubleEave: true, plinthH: 1.1, plinthMat: MAT.marble,
    plaque: '含元殿', plaqueBg: '#1e0e09', plaqueFg: '#ffe79e'
  });
  mainHall.userData.isHeroBuilding = true;
  mainHall.position.set(0, 8.6, -12); root.add(mainHall);
  registerLantern(root, 0, 15.5, -1.5, 2.8, 42, 0xff9f3e);
  [-17, 17].forEach((lx) => {
    registerLantern(root, lx, 13.5, -1.5, 1.8, 30, 0xff8d2e);
    addGlowHalo(ctx, root, lx, 13.5, -1.5, 0xff9a38, 2.59, 0.3);
  });

  // Flanking Xiangluan & Qifeng Pavilions (翔鸾阁、栖凤阁三出阙) + True Elevated Covered Flying Corridors
  [-38, 38].forEach((px, idx) => {
    const sign = px < 0 ? -1 : 1;
    // Double-tiered Que watchtower masonry base (母阙高台)
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(17.5, 4.0, 17.5), MAT.stone);
    base1.position.set(px, 2.0, 14); base1.castShadow = true; base1.receiveShadow = true; root.add(base1);
    const base2 = new THREE.Mesh(new THREE.BoxGeometry(15.2, 3.6, 15.2), MAT.stone);
    base2.position.set(px, 5.8, 14); base2.castShadow = true; root.add(base2);
    const topDeck = new THREE.Mesh(new THREE.BoxGeometry(15.8, 0.28, 15.8), MAT.marble);
    topDeck.position.set(px, 7.64, 14); root.add(topDeck);
    const rg = new THREE.Group(); rg.position.set(px, 0, 14);
    addTerraceRailing(ctx, rg, 15.2, 15.2, 7.75, MAT.marble); root.add(rg);

    const pav = createChineseHall(ctx, {
      w: 12.6, d: 12.6, floors: 2, floorH: 3.6,
      wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
      doubleEave: true, plinthH: 0.5, plinthMat: MAT.marble,
      plaque: idx === 0 ? '翔鸾阁' : '栖凤阁', plaqueBg: '#1e0e09', plaqueFg: '#ffe79e'
    });
    pav.position.set(px, 7.75, 14); root.add(pav);
    registerLantern(root, px, 13.5, 21.5, 2.2, 34, 0xff9838);

    // True L-shaped elevated covered flying corridor connecting main terrace flank to pavilion (ZERO floating!)
    root.add(createElevatedFlyingCorridor(ctx, [sign * 25.5, -10], [px, -10], 7.4));
    root.add(createElevatedFlyingCorridor(ctx, [px, -10], [px, 7.2], 7.4));

    // Corner turning turret pavilion (角楼) at corridor elbow
    const elbowBase = new THREE.Mesh(new THREE.BoxGeometry(7.2, 7.4, 7.2), MAT.stone);
    elbowBase.position.set(px, 3.7, -10); root.add(elbowBase);
    const elbowPav = createChineseHall(ctx, {
      w: 6.0, d: 6.0, floors: 1, floorH: 3.6,
      wallMat: MAT.palaceWall, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
      doubleEave: false, plinthH: 0.4, eaveLanterns: true
    });
    elbowPav.position.set(px, 7.4, -10); root.add(elbowPav);
  });

  // Twin Gilded Bronze Censers flanking the Imperial Avenue + drifting incense smoke
  const incenseWisps = [];
  [-17.5, 17.5].forEach((cx) => {
    const censer = createTangBronzeCenser(ctx);
    censer.position.set(cx, 0, 26); root.add(censer);
    registerLantern(root, cx, 3.6, 26, 1.3, 18, 0xff8a2c);
    for (let s = 0; s < 3; s++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: MAT.mistTex, color: 0xffe4c4, transparent: true, opacity: 0.28, depthWrite: false
      }));
      sp.position.set(cx, 4.2 + s * 1.9, 26);
      sp.scale.set(2.4 + s * 0.9, 2.4 + s * 0.9, 1);
      root.add(sp);
      incenseWisps.push({ sp, baseX: cx, baseY: 4.0, phase: s * 2.1 + (cx > 0 ? 1.2 : 0) });
    }
  });

  // Ceremonial Tang Palace Lantern Columns lining the Imperial Avenue (华表宫灯列阵)
  const flags = [];
  [20, 32, 44].forEach((lz, i) => {
    [-16, 16].forEach((lx) => {
      const pil = createTangLanternPillar(ctx);
      pil.position.set(lx, 0, lz); root.add(pil);
      if (i < 2) registerLantern(root, lx, 6.2, lz, 1.35, 24, 0xff9a3c);
    });
  });

  // Swaying Tang Imperial Ceremony Banners along terrace flanks
  const bannerLabels = ['大唐', '含元', '万国', '盛世'];
  [-22, -16, 16, 22].forEach((bx, idx) => {
    const wf = createWineFlag(ctx, bannerLabels[idx], '#7a1912', '#ffe59c');
    wf.group.position.set(bx, 8.6, -1.2);
    wf.group.scale.set(1.15, 1.25, 1.15);
    root.add(wf.group);
    flags.push({ cloth: wf.cloth, phase: idx * 1.3 });
  });

  activeUpdaters.push((t) => {
    flags.forEach((f) => { f.cloth.rotation.y = Math.sin(t * 2.1 + f.phase) * 0.16; });
    incenseWisps.forEach((w) => {
      const cyc = (t * 0.35 + w.phase) % 1;
      w.sp.position.y = w.baseY + cyc * 6.5;
      w.sp.position.x = w.baseX + Math.sin(t * 1.1 + w.phase * 3) * (0.4 + cyc * 1.1);
      w.sp.material.opacity = Math.sin(cyc * Math.PI) * 0.32;
    });
  });

  // V23.4 Sculpted Tang Guardian Stone Lions flanking the Dragon-Tail Way (盛唐镇殿石狮 · 消除重叠穿模)
  [-6.5, 6.5].forEach((lx) => {
    const lion = createTangStoneLion(ctx, lx < 0 ? 1 : -1);
    lion.position.set(lx, 0, 26.5);
    root.add(lion);
  });

  // V5.9 Tang Imperial Guard Honor Formation lining the Imperial Avenue (大唐羽林军仪仗方阵)
  [29.5, 33.5, 37.5, 41.5].forEach((gz, gi) => {
    [-8.6, 8.6].forEach((gx) => {
      const guard = createTangImperialGuard(ctx, gi % 2 === 0);
      guard.position.set(gx, 0.12, gz);
      guard.rotation.y = gx < 0 ? Math.PI / 2 : -Math.PI / 2;
      root.add(guard);
    });
  });
  // Upper terrace imperial guards & gilded bronze cranes flanking Hanyuan Hall
  [-11.5, 11.5].forEach((cx) => {
    const crane = createTangBronzeCrane(ctx);
    crane.scale.setScalar(0.84);
    crane.position.set(cx, 9.66, -2.68);
    crane.rotation.y = cx < 0 ? 0.62 : -0.62;
    root.add(crane);
  });

  // V5.9 Drifting Golden Twilight Dust & Incense Motes (盛唐金尘浮光)
  const moteCount = 130;
  const moteGeo = new THREE.BufferGeometry();
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 76;
    motePos[i * 3 + 1] = 1.5 + Math.random() * 22;
    motePos[i * 3 + 2] = -18 + Math.random() * 68;
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  // V6.6 Rear Tang Daming Palace Courtyard Wall & Flanking East/West Court Halls (大明宫红墙与东西朝堂远景)
  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(168, 7.6, 2.8), MAT.palaceWall);
  rearWall.position.set(0, 3.8, -42); rearWall.castShadow = true; rearWall.receiveShadow = true; root.add(rearWall);
  const rearCoping = new THREE.Mesh(new THREE.BoxGeometry(169, 1.05, 3.8), MAT.greyTile);
  rearCoping.position.set(0, 8.05, -42); root.add(rearCoping);
  const rearRidge = new THREE.Mesh(new THREE.BoxGeometry(169, 0.26, 0.45), MAT.goldTrim);
  rearRidge.position.set(0, 8.65, -42); root.add(rearRidge);
  [-46, 46].forEach((cx, ci) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(22, 4.2, 14), MAT.stone);
    plinth.position.set(cx, 2.1, -35); plinth.castShadow = true; plinth.receiveShadow = true; root.add(plinth);
    const courtHall = createChineseHall(ctx, {
      w: 19, d: 10.5, floors: 2, floorH: 3.4,
      wallMat: MAT.palaceWall, colMat: MAT.crimson, roofMat: MAT.greyTile, ridgeMat: MAT.goldTrim,
      doubleEave: true, plinthH: 0.5, plinthMat: MAT.marble, eaveLanterns: true,
      plaque: ci === 0 ? '东朝堂' : '西朝堂', plaqueBg: '#1e0e09', plaqueFg: '#ffe79e'
    });
    courtHall.position.set(cx, 4.2, -35); root.add(courtHall);
    registerLantern(root, cx, 9.8, -28.5, 1.6, 26, 0xff9a3c);
  });

  // V6.6 Twin Upper-Terrace Gilded Bronze Braziers flanking Hanyuan Hall
  [-19.2, 19.2].forEach((bx) => {
    const braz = createTangBronzeCenser(ctx);
    braz.scale.setScalar(0.72);
    braz.position.set(bx, 8.6, -2.0); root.add(braz);
  });

  root.add(new THREE.Points(moteGeo, new THREE.PointsMaterial({
    color: 0xffd088, map: MAT.glowTex, size: 0.58, transparent: true, opacity: 0.78,
    blending: THREE.AdditiveBlending, depthWrite: false
  })));
  activeUpdaters.push((t, dt) => {
    const mp = moteGeo.attributes.position.array;
    for (let i = 0; i < moteCount; i++) {
      mp[i * 3 + 1] += dt * (0.28 + (i % 4) * 0.08);
      mp[i * 3] += Math.sin(t * 0.7 + i) * dt * 0.22;
      if (mp[i * 3 + 1] > 24) mp[i * 3 + 1] = 1.5;
    }
    moteGeo.attributes.position.needsUpdate = true;
  });

  // V7.1 Imperial Crimson-Gold Carpeted Runner on Central Dragon-Tail Way (中路龙尾道赤金御道)
  const runnerSteps = 18;
  for (let rs = 0; rs < runnerSteps; rs++) {
    const f = rs / (runnerSteps - 1);
    const ry = 0.26 + f * 8.45;
    const rz = 23.6 - f * 23.2;
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 1.38), MAT.crimson);
    carpet.position.set(0, ry, rz); root.add(carpet);
    [-1.88, 1.88].forEach((rx) => {
      const border = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 1.38), MAT.goldTrim);
      border.position.set(rx, ry + 0.01, rz); root.add(border);
    });
  }

  // V23.4 Removed duplicate clipping lion pair at z=26.2 (consolidated into single sculpted Tang lion pair at z=26.5)

  // V7.6 Second-Tier Grand Court Ceremonial Drums & "Ten Thousand Nations" Officials/Envoys (大朝会建鼓与万国来朝仪仗)
  [-21.5, 21.5].forEach((dx) => {
    const tangDrum = createTangCeremonialDrum(ctx);
    tangDrum.position.set(dx, 5.9, 0.2);
    tangDrum.rotation.y = dx < 0 ? 0.22 : -0.22;
    root.add(tangDrum);
  });

  [
    [-5.6, 8.6, -1.6, 0.12, 0x8e241b, false],
    [-8.4, 8.6, -1.6, 0.15, 0x264860, false],
    [5.6, 8.6, -1.6, -0.12, 0x8e241b, false],
    [8.4, 8.6, -1.6, -0.15, 0x264860, false],
    [-4.8, 0.12, 24.8, 0.28, 0x9b5a22, true],
    [4.8, 0.12, 24.8, -0.28, 0x2a5a4e, true],
    [-4.8, 0.12, 28.2, 0.22, 0x8e241b, false],
    [4.8, 0.12, 28.2, -0.22, 0x3b2c5a, true]
  ].forEach(([ox, oy, oz, rot, col, env]) => {
    const fig = createTangOfficial(ctx, col, env);
    fig.position.set(ox, oy, oz);
    fig.rotation.y = rot;
    root.add(fig);
  });


  // V8.1 Tang Imperial Gilded Palanquin, Chime-Bell Racks & Ceremonial Canopies (盛唐丹陛御辇、编钟乐架与华盖仪仗)
  const tangPalanquin = createTangImperialPalanquin(ctx);
  tangPalanquin.position.set(0, 8.6, -1.6);
  root.add(tangPalanquin);

  [-17.8, 17.8].forEach((cx) => {
    const tangChimeRack = createTangChimeBellRack(ctx);
    tangChimeRack.position.set(cx, 5.9, 0.35);
    tangChimeRack.rotation.y = cx < 0 ? 0.06 : -0.06;
    root.add(tangChimeRack);
  });

  [[-22.5, 3.0, 4.2], [22.5, 3.0, 4.2], [-16.8, 3.0, 4.8], [16.8, 3.0, 4.8]].forEach(([hx, hy, hz]) => {
    const tangCanopy = createTangCeremonialCanopy(ctx);
    tangCanopy.position.set(hx, hy, hz);
    root.add(tangCanopy);
  });


  // V8.6 Twin Marble Dragon-Cloud Huabiao Pillars, Tang Tribute Warhorses & Ascending Ramp Envoys
  const tangHuabiaoLeft = createTangHuabiao(ctx);
  tangHuabiaoLeft.position.set(-19.5, 0, 11.5);
  root.add(tangHuabiaoLeft);
  const tangHuabiaoRight = createTangHuabiao(ctx);
  tangHuabiaoRight.position.set(19.5, 0, 11.5);
  root.add(tangHuabiaoRight);

  [
    [-21.2, 18.2, 0.22, 0xd9cbb2, 0x9b2418],
    [-23.6, 23.8, 0.16, 0x8b4d2e, 0x26625c],
    [21.2, 18.2, -0.22, 0xd9cbb2, 0x9b2418],
    [23.6, 23.8, -0.16, 0x8b4d2e, 0x26625c]
  ].forEach(([hx, hz, ry, hCol, sCol]) => {
    const horse = createTangTributeHorse(ctx, hCol, sCol);
    horse.position.set(hx, 0, hz);
    horse.rotation.y = Math.PI + ry;
    root.add(horse);
  });

  // Ascending Tang officials & foreign envoys on left and right Dragon-Tail Ways
  [
    [-11.5, 2.75, 19.5, 0x8e241b, false],
    [-11.5, 4.65, 13.5, 0x2a5a4e, true],
    [-11.5, 6.55, 7.5, 0x264860, false],
    [11.5, 2.75, 19.5, 0x9b5a22, true],
    [11.5, 4.65, 13.5, 0x8e241b, false],
    [11.5, 6.55, 7.5, 0x3b2c5a, true]
  ].forEach(([rx, ry, rz, col, env]) => {
    const walker = createTangOfficial(ctx, col, env);
    walker.position.set(rx, ry, rz);
    walker.rotation.y = Math.PI;
    root.add(walker);
  });


  // V9.1 Auspicious Gliding Tang Cranes, Imperial Phoenix-Feather Fan Standards & Court Music Ensemble
  const v91DamingCranes = [];
  for (let ci = 0; ci < 6; ci++) {
    const crane = createV91AuspiciousCrane(ctx);
    const sc = 0.92 + (ci % 3) * 0.12;
    crane.scale.setScalar(sc);
    root.add(crane);
    v91DamingCranes.push({
      mesh: crane,
      radiusX: 28 + (ci % 3) * 7.5,
      radiusZ: 18 + (ci % 2) * 7.0,
      centerZ: -4 + (ci % 2) * 5,
      baseY: 22.5 + (ci % 3) * 2.1,
      speed: 0.16 + (ci % 3) * 0.025,
      phase: (ci / 6) * Math.PI * 2
    });
  }

  const v91DamingFans = [];
  [[-14.8, 8.6, -1.55], [14.8, 8.6, -1.55], [-18.6, 8.6, -1.55], [18.6, 8.6, -1.55]].forEach(([fx, fy, fz], idx) => {
    const fan = createV91TangPhoenixFan(ctx);
    fan.position.set(fx, fy, fz);
    fan.scale.setScalar(0.84);
    fan.rotation.y = fx < 0 ? 0.12 : -0.12;
    root.add(fan);
    v91DamingFans.push({ head: fan.userData.fanHead, phase: idx * 1.15 });
  });

  const v91Ensembles = [];
  [[-19.6, 3.0, 4.4, 1], [19.6, 3.0, 4.4, -1]].forEach(([ex, ey, ez, mir], idx) => {
    const ens = createV91TangCourtEnsemble(ctx, mir);
    ens.position.set(ex, ey, ez);
    ens.rotation.y = mir > 0 ? 0.14 : -0.14;
    root.add(ens);
    v91Ensembles.push({ players: ens.userData.players, phase: idx * 1.6 });
  });

  activeUpdaters.push((t) => {
    v91DamingCranes.forEach((c, idx) => {
      const a = t * c.speed + c.phase;
      const nx = Math.cos(a) * c.radiusX;
      const nz = c.centerZ + Math.sin(a) * c.radiusZ;
      const ny = c.baseY + Math.sin(t * 0.9 + idx) * 0.85;
      c.mesh.position.set(nx, ny, nz);
      const dx = -Math.sin(a) * c.radiusX;
      const dz = Math.cos(a) * c.radiusZ;
      c.mesh.rotation.y = Math.atan2(dx, dz);
      c.mesh.rotation.z = -0.14;
      const flap = Math.sin(t * 4.2 + idx * 1.1) * 0.38;
      c.mesh.userData.wingL.rotation.z = flap;
      c.mesh.userData.wingR.rotation.z = -flap;
    });
    v91DamingFans.forEach((f) => {
      f.head.rotation.z = Math.sin(t * 1.25 + f.phase) * 0.045;
    });
    v91Ensembles.forEach((e) => {
      e.players.forEach((p, pi) => {
        p.rotation.z = Math.sin(t * 1.8 + e.phase + pi * 1.2) * 0.06;
      });
    });
  });


  // V9.6 Tang Shunling-Style Gilded Bronze Lions & Imperial Court Tribute Elephants ("仗内驯象")
  [[-5.8, 0, 23.2, 1], [5.8, 0, 23.2, -1]].forEach(([lx, ly, lz, sgn]) => {
    const lion = createV96TangBronzeLion(ctx, sgn);
    lion.position.set(lx, ly, lz);
    lion.rotation.y = sgn > 0 ? 0.14 : -0.14;
    root.add(lion);
  });

  const v96TangElephants = [];
  [[-26.5, 0, 12.2, 0.34], [26.5, 0, 12.2, -0.34]].forEach(([ex, ey, ez, ry], idx) => {
    const ele = createV96TangTributeElephant(ctx);
    ele.position.set(ex, ey, ez);
    ele.rotation.y = ry;
    root.add(ele);
    v96TangElephants.push({ trunk: ele.userData.trunk, phase: idx * 1.7 });
  });

  activeUpdaters.push((t) => {
    v96TangElephants.forEach((e) => {
      e.trunk.rotation.x = 0.24 + Math.sin(t * 1.3 + e.phase) * 0.12;
    });
  });

  addLayeredMountains(root, 155, 200, 0x624d4e, 32);
  addSunShafts(ctx, root, 5, 78, 72);
  addLayeredMountains(root, 185, 240, 0x4b4042, 46);
  addMistCloud(ctx, root, 14, 96, 96, 5.4);
}
