import * as THREE from 'three';
import { createShaderWater, createWetStreetMat, addSunShafts } from '../engine/shaders.js';
import { createCurvedChineseRoof, createPlaque, addTerraceRailing, createStoneArchBridge, addGlowHalo } from '../assets/architecture.js';
import { addLayeredMountains, addMistCloud, makeOrganicFoliageGeo } from '../assets/nature.js';
import { createRealisticHead, createDrapedArm, createRealisticFigure } from '../assets/humanoid.js';

// V23.2 Shared Castiglione Antique Red-Bronze Materials for Haiyantang Zodiac Statues (郎世宁古铜铸造材质)
let _zodiacMatCache = null;
function getZodiacMatCache() {
  if (_zodiacMatCache) return _zodiacMatCache;
  _zodiacMatCache = {
    robeBronze: new THREE.MeshStandardMaterial({ color: 0x4d3421, roughness: 0.48, metalness: 0.76 }),
    headBronze: new THREE.MeshStandardMaterial({ color: 0x8f6632, roughness: 0.36, metalness: 0.84 }),
    goldAccent: new THREE.MeshStandardMaterial({ color: 0xcfa44e, roughness: 0.30, metalness: 0.86 }),
    darkPatina: new THREE.MeshStandardMaterial({ color: 0x2e1f14, roughness: 0.58, metalness: 0.68 }),
    eyeMat: new THREE.MeshStandardMaterial({ color: 0x100c08, roughness: 0.14, metalness: 0.30 }),
  };
  return _zodiacMatCache;
}

// V23.2 Museum-Grade Castiglione Bronze Zodiac Fountain Statue on Baroque Pedestal (圆明园十二生肖兽首人身铜像高模)
function createZodiacStatue(ctx, index) {
  const { MAT } = ctx;
  const zm = getZodiacMatCache();
  const g = new THREE.Group();

  // Carved Baroque octagonal marble pedestal with gilded collar moldings & 12-petal lotus seat
  const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.70, 0.36, 8), MAT.marble);
  pedBase.position.y = 0.18; pedBase.castShadow = true; g.add(pedBase);
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.036, 8, 8).rotateX(Math.PI / 2), zm.goldAccent);
  baseRing.position.y = 0.37; baseRing.rotation.y = Math.PI / 8; g.add(baseRing);
  const pedShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.47, 1.02, 8), MAT.marble);
  pedShaft.position.y = 0.88; pedShaft.castShadow = true; g.add(pedShaft);
  const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.034, 8, 8).rotateX(Math.PI / 2), zm.goldAccent);
  capRing.position.y = 1.39; capRing.rotation.y = Math.PI / 8; g.add(capRing);
  const pedCap = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.47, 0.22, 8), MAT.marble);
  pedCap.position.y = 1.50; g.add(pedCap);

  // Carved lotus petal throne cushion
  const lotusSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 0.10, 14), zm.headBronze);
  lotusSeat.position.y = 1.64; g.add(lotusSeat);
  for (let lp = 0; lp < 12; lp++) {
    const la = (lp / 12) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), zm.goldAccent);
    petal.scale.set(1.0, 0.55, 1.35);
    petal.position.set(Math.cos(la) * 0.48, 1.66, Math.sin(la) * 0.48);
    petal.rotation.y = -la;
    g.add(petal);
  }

  // Sculpted Cross-Legged Qing-Robed Bronze Body (端坐石座清袍铜身)
  const robePts = [
    new THREE.Vector2(0.50, 0.0),
    new THREE.Vector2(0.48, 0.16),
    new THREE.Vector2(0.42, 0.34),
    new THREE.Vector2(0.36, 0.56),
    new THREE.Vector2(0.35, 0.82),
    new THREE.Vector2(0.32, 1.02),
    new THREE.Vector2(0.20, 1.08),
  ];
  const robeBody = new THREE.Mesh(new THREE.LatheGeometry(robePts, 18), zm.robeBronze);
  robeBody.scale.set(1.08, 1.0, 0.86);
  robeBody.position.y = 1.66;
  robeBody.castShadow = true;
  g.add(robeBody);

  // Gilded Mandarin chest rank-badge (补子), court bead necklace (朝珠), waist sash & layered collar
  const badgeFrame = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.28, 0.042), zm.goldAccent);
  badgeFrame.position.set(0, 2.34, 0.295); g.add(badgeFrame);
  const badgeInner = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.048), zm.headBronze);
  badgeInner.position.set(0, 2.34, 0.298); g.add(badgeInner);
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.040, 8, 18).rotateX(Math.PI / 2), zm.goldAccent);
  sash.scale.set(1.08, 0.86, 1); sash.position.y = 2.00; g.add(sash);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.042, 8, 16).rotateX(Math.PI / 2), zm.goldAccent);
  collar.position.y = 2.71; g.add(collar);
  // Qing court bead necklace (朝珠) draping across chest
  for (let b = 0; b < 9; b++) {
    const bt = (b / 8) - 0.5;
    const bx = bt * 0.34;
    const by = 2.66 - Math.cos(bt * Math.PI) * 0.22;
    const bz = 0.28 + Math.cos(bt * Math.PI) * 0.05;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), zm.goldAccent);
    bead.position.set(bx, by, bz); g.add(bead);
  }

  // Continuous curved bronze Qing wide sleeves & gilded cuffs clasped serenely on lap
  [-1, 1].forEach((s) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.34, 2.58, 0.0),
      new THREE.Vector3(s * 0.44, 2.26, 0.12),
      new THREE.Vector3(s * 0.26, 2.04, 0.32),
      new THREE.Vector3(s * 0.10, 2.02, 0.37)
    ]);
    const sleeve = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.112, 10, false), zm.robeBronze);
    sleeve.castShadow = true; g.add(sleeve);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.024, 6, 12), zm.goldAccent);
    cuff.position.set(s * 0.10, 2.02, 0.37); cuff.rotation.y = s * 0.38; g.add(cuff);
  });

  // Sculpted Bronze Neck & Museum-Grade Castiglione Zodiac Head (郎世宁十二生肖铜兽首)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.145, 0.24, 12), zm.headBronze);
  neck.position.set(0, 2.79, 0.02); g.add(neck);

  const zHead = new THREE.Group();
  zHead.position.set(0, 3.00, 0.05);
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), zm.headBronze);
  cranium.scale.set(0.92, 1.02, 1.10); cranium.castShadow = true; zHead.add(cranium);

  // Expressive sculpted brow ridges & glossy obsidian eyes on every zodiac head
  [-0.125, 0.125].forEach((ex) => {
    const brow = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), zm.goldAccent);
    brow.scale.set(0.9, 0.48, 1.32); brow.position.set(ex, 0.088, 0.13); zHead.add(brow);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), zm.eyeMat);
    eye.position.set(ex * 1.05, 0.048, 0.14); zHead.add(eye);
  });

  const animal = index % 12;
  if (animal === 9) {
    // Rooster (鸡首): curved upper & lower beak + 4-lobed sculpted cockscomb + twin wattles
    const uBeak = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.24, 8).rotateX(Math.PI / 2), zm.goldAccent);
    uBeak.position.set(0, -0.01, 0.28); uBeak.rotation.x = 0.08; zHead.add(uBeak);
    const lBeak = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.19, 8).rotateX(Math.PI / 2), zm.darkPatina);
    lBeak.position.set(0, -0.075, 0.24); lBeak.rotation.x = 0.24; zHead.add(lBeak);
    for (let c = 0; c < 4; c++) {
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.068 - c * 0.006, 8, 6), zm.goldAccent);
      lobe.scale.set(0.42, 1.35, 0.92);
      lobe.position.set(0, 0.23 - c * 0.015, 0.10 - c * 0.085);
      zHead.add(lobe);
    }
    [-0.055, 0.055].forEach((wx) => {
      const wattle = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), zm.goldAccent);
      wattle.scale.set(0.65, 1.35, 0.8); wattle.position.set(wx, -0.14, 0.16); zHead.add(wattle);
    });
  } else {
    const snoutLen = (animal === 6 || animal === 4 || animal === 10) ? 0.34 : 0.24;
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.142, snoutLen, 12).rotateX(Math.PI / 2), zm.headBronze);
    snout.scale.set(0.96, 0.82, 1.0);
    snout.position.set(0, -0.025, 0.16 + snoutLen * 0.36); zHead.add(snout);
    // Lower jaw & open bronze fountain spout mouth
    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.11, snoutLen * 0.85, 10).rotateX(Math.PI / 2), zm.robeBronze);
    jaw.scale.set(0.92, 0.56, 1.0);
    jaw.position.set(0, -0.105, 0.14 + snoutLen * 0.32); jaw.rotation.x = 0.18; zHead.add(jaw);
    [-0.052, 0.052].forEach((nx) => {
      const nos = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), zm.darkPatina);
      nos.position.set(nx, 0.012, 0.16 + snoutLen * 0.72); zHead.add(nos);
    });
    const spout = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.016, 6, 12), zm.darkPatina);
    spout.position.set(0, -0.065, 0.16 + snoutLen * 0.78); zHead.add(spout);
  }

  // Authentic animal-specific horns, layered horse mane, dragon whiskers or tall ears
  if (animal === 1 || animal === 4 || animal === 7) {
    // Ox / Dragon / Goat: sweeping 3D curved S-horns
    [-1, 1].forEach((s) => {
      const hCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.10, 0.14, -0.02),
        new THREE.Vector3(s * 0.24, 0.24, -0.08),
        new THREE.Vector3(s * 0.28, 0.38, 0.02),
      ]);
      zHead.add(new THREE.Mesh(new THREE.TubeGeometry(hCurve, 10, 0.032, 8, false), zm.goldAccent));
    });
    if (animal === 4) {
      // Dragon whiskers & dorsal crest
      [-1, 1].forEach((s) => {
        const wCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * 0.10, -0.04, 0.30),
          new THREE.Vector3(s * 0.24, -0.08, 0.16),
          new THREE.Vector3(s * 0.30, 0.02, -0.04),
        ]);
        zHead.add(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 8, 0.016, 6, false), zm.goldAccent));
      });
    }
  } else if (animal === 3) {
    // Rabbit: tall sculpted curved ears
    [-0.085, 0.085].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), zm.headBronze);
      ear.scale.set(0.68, 3.6, 0.55);
      ear.position.set(ex, 0.34, -0.04); ear.rotation.z = -Math.sign(ex) * 0.15; zHead.add(ear);
    });
  } else if (animal === 6) {
    // Horse: sculpted layered flowing mane crest (6 locks) & alert pointed ears
    for (let m = 0; m < 6; m++) {
      const lock = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), zm.goldAccent);
      lock.scale.set(0.55, 1.35, 1.15);
      lock.position.set(0, 0.21 - m * 0.045, 0.04 - m * 0.055);
      zHead.add(lock);
    }
    [-0.10, 0.10].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.18, 8), zm.headBronze);
      ear.position.set(ex, 0.25, -0.02); ear.rotation.z = -Math.sign(ex) * 0.16; zHead.add(ear);
    });
  } else if (animal !== 9) {
    // Rat / Tiger / Snake / Monkey / Dog / Pig: sculpted side ears + cheek fur
    [-0.165, 0.165].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), zm.headBronze);
      ear.scale.set(0.62, 1.18, 0.82); ear.position.set(ex, 0.17, -0.02); zHead.add(ear);
    });
  }
  g.add(zHead);
  return g;
}

// Twin Sweeping Baroque Marble Grand Staircases (海晏堂汉白玉八字弧形大台阶)
function createCurvedBaroqueStaircase(ctx, side) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const steps = 16;
  const totalH = 4.6;

  for (let i = 0; i < steps; i++) {
    const f = i / (steps - 1);
    // Sweep outward in a graceful Baroque S-curve from bottom front to upper palace landing
    const ang = f * Math.PI * 0.56;
    const x = side * (11.5 + Math.sin(ang) * 4.8 - f * 5.2);
    const z = 5.5 - f * 15.5;
    const h = 0.32 + f * totalH;

    const stepRot = side * (0.28 - f * 0.45);
    const tread = new THREE.Mesh(new THREE.BoxGeometry(4.4, h, 1.35), MAT.marble);
    tread.position.set(x, h * 0.5, z);
    tread.rotation.y = stepRot;
    tread.castShadow = true; tread.receiveShadow = true;
    g.add(tread);

    // V16.6 Gilded step nosing + dual outer & inner Baroque marble balustrades, cartouche reliefs & bronze lamp posts
    const nosing = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.055, 0.10), MAT.goldTrim);
    nosing.position.set(x, h + 0.015, z + 0.63);
    nosing.rotation.y = stepRot;
    g.add(nosing);

    [side * 2.05, -side * 2.05].forEach((offsetX, edgeIdx) => {
      const rx = x + offsetX;
      const railPanel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.92, 1.38), MAT.marble);
      railPanel.position.set(rx, h + 0.46, z);
      railPanel.rotation.y = stepRot;
      g.add(railPanel);
      const railCap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 1.42), MAT.goldTrim);
      railCap.position.set(rx, h + 0.96, z);
      railCap.rotation.y = stepRot;
      g.add(railCap);
      // Gilded Baroque relief medallion on every other parapet bay
      if (i % 2 === 1) {
        const cartouche = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.58), MAT.goldTrim);
        cartouche.position.set(rx, h + 0.48, z);
        cartouche.rotation.y = stepRot;
        g.add(cartouche);
      }
      if (i % 3 === 0) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.28, 0.28), MAT.marble);
        post.position.set(rx, h + 0.64, z); g.add(post);
        // V18.4 Gilded collar band on Baroque staircase newel posts (巴洛克石柱鎏金顶箍)
        const pCol = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.34), MAT.goldTrim);
        pCol.position.set(rx, h + 1.24, z); g.add(pCol);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), MAT.goldTrim);
        orb.position.set(rx, h + 1.36, z); g.add(orb);
      }
      // Ornate Baroque gilded bronze garden lamp posts on inner fountain-facing landing posts (bottom, mid, top)
      if (edgeIdx === 1 && (i === 0 || i === 7 || i === 15)) {
        const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 1.35, 8), MAT.bronze);
        lStem.position.set(rx, h + 1.62, z); g.add(lStem);
        // V18.4 Gilded base & mid-shaft rings + spire finial on Baroque lamp posts (西洋铜灯鎏金柱环与顶珠)
        [1.04, 1.68].forEach((ly) => {
          const sRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 10).rotateX(Math.PI / 2), MAT.goldTrim);
          sRing.position.set(rx, h + ly, z); g.add(sRing);
        });
        const lHead = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.44, 6), MAT.lantern);
        lHead.position.set(rx, h + 2.48, z); g.add(lHead);
        const lDome = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.22, 6), MAT.goldTrim);
        lDome.position.set(rx, h + 2.80, z); g.add(lDome);
        const lFin = new THREE.Mesh(new THREE.SphereGeometry(0.072, 6, 6), MAT.goldTrim);
        lFin.position.set(rx, h + 2.96, z); g.add(lFin);
        addGlowHalo(ctx, g, rx, h + 2.48, z, 0xffaa44, 1.57, 0.32);
      }
    });
  }
  return g;
}

// V10.8 High-Poly Sino-European Baroque Haiyantang Main Palace with Mullioned Arched Windows, Pediment & Keystones (海晏堂中西合璧西洋楼正殿高模)
function createHaiyantangPalace(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();
  const mullionMat = new THREE.MeshStandardMaterial({ color: 0x5c3622, roughness: 0.62, metalness: 0.22 });

  // High White Marble Rusticated Podium Base (一层西洋石拱基座)
  const base = new THREE.Mesh(new THREE.BoxGeometry(38, 4.6, 16.5), MAT.marble);
  base.position.set(0, 2.3, 0); base.castShadow = true; base.receiveShadow = true; g.add(base);

  // Recessed Baroque Arched Alcoves on lower podium with stone architraves & mullions
  [-12, -6, 0, 6, 12].forEach((ax) => {
    const arch = new THREE.Mesh(new THREE.BoxGeometry(3.3, 3.3, 0.6), MAT.qinBlack);
    arch.position.set(ax, 1.9, 8.15); g.add(arch);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.6), MAT.windowGlow);
    win.position.set(ax, 1.9, 8.48); g.add(win);
    // Mullion grid on lower window
    [-0.58, 0, 0.58].forEach((mx) => {
      const vb = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.6, 0.08), mullionMat);
      vb.position.set(ax + mx, 1.9, 8.52); g.add(vb);
    });
    [-0.65, 0.65].forEach((my) => {
      const hb = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.07, 0.08), mullionMat);
      hb.position.set(ax, 1.9 + my, 8.52); g.add(hb);
    });
    const archTrim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.14, 6, 16, Math.PI), MAT.marble);
    archTrim.position.set(ax, 3.12, 8.5); g.add(archTrim);
  });

  // Upper Grand Baroque-Chinese Hall (二层汉白玉柱廊 + 西洋拱券花窗 + 中式琉璃重檐)
  const upperY = 4.6;
  const hallH = 6.2;
  const body = new THREE.Mesh(new THREE.BoxGeometry(34, hallH, 14), MAT.marble);
  body.position.set(0, upperY + hallH * 0.5, -0.5); body.castShadow = true; g.add(body);

  // Classical Fluted Marble Columns + Gilded Corinthian Capitals + Mullioned Baroque Arched Windows
  const colCount = 9;
  for (let i = 0; i < colCount; i++) {
    const cx = -15.6 + (i / (colCount - 1)) * 31.2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, hallH, 16), MAT.marble);
    col.position.set(cx, upperY + hallH * 0.5, 6.75); col.castShadow = true; g.add(col);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.32, 0.58, 12), MAT.goldTrim);
    cap.position.set(cx, upperY + hallH - 0.28, 6.75); g.add(cap);
    const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.18, 0.86), MAT.marble);
    abacus.position.set(cx, upperY + hallH + 0.04, 6.75); g.add(abacus);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.48, 0.8), MAT.marble);
    plinth.position.set(cx, upperY + 0.24, 6.75); g.add(plinth);
    // V17.3 Gilded Corinthian column base torus collar (海晏堂柱础鎏金托环)
    const baseCollar = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.055, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    baseCollar.position.set(cx, upperY + 0.50, 6.75); g.add(baseCollar);

    if (i < colCount - 1) {
      const wx = cx + 31.2 / ((colCount - 1) * 2);
      const wy = upperY + hallH * 0.5;
      const win = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 4.05), MAT.windowGlow);
      win.position.set(wx, wy, 6.56); g.add(win);
      const archTop = new THREE.Mesh(new THREE.CircleGeometry(1.15, 16, 0, Math.PI), MAT.windowGlow);
      archTop.position.set(wx, wy + 2.0, 6.57); g.add(archTop);

      // Carved Baroque stone arch frame + gilded keystone + window sill balustrade
      const archRim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.13, 8, 18, Math.PI), MAT.marble);
      archRim.position.set(wx, wy + 2.0, 6.62); g.add(archRim);
      const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.24), MAT.goldTrim);
      keystone.position.set(wx, wy + 3.18, 6.66); g.add(keystone);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.22, 0.38), MAT.marble);
      sill.position.set(wx, wy - 2.05, 6.66); g.add(sill);
      // Detailed Baroque vertical & horizontal window mullions + fanlight ribs
      [-0.58, 0, 0.58].forEach((mx) => {
        const vb = new THREE.Mesh(new THREE.BoxGeometry(0.065, 4.1, 0.08), mullionMat);
        vb.position.set(wx + mx, wy, 6.62); g.add(vb);
      });
      [-1.0, 0, 1.0, 2.0].forEach((my) => {
        const hb = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.07, 0.08), mullionMat);
        hb.position.set(wx, wy + my, 6.62); g.add(hb);
      });
      [-0.52, 0, 0.52].forEach((ang) => {
        const fan = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.15, 0.08), mullionMat);
        fan.position.set(wx + Math.sin(ang) * 0.56, wy + 2.0 + Math.cos(ang) * 0.56, 6.62);
        fan.rotation.z = -ang; g.add(fan);
      });
    }
  }

  // Ornate Carved Baroque Pediment Crest, Dentil Cornice & Turquoise Glazed Skirt Eave
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(36.2, 0.68, 15.8), MAT.marble);
  cornice.position.set(0, upperY + hallH + 0.16, -0.3); g.add(cornice);
  const goldFrieze = new THREE.Mesh(new THREE.BoxGeometry(35.6, 0.18, 15.2), MAT.goldTrim);
  goldFrieze.position.set(0, upperY + hallH - 0.18, -0.3); g.add(goldFrieze);
  // Central Baroque Scrolled Pediment above "海晏堂" plaque
  const pedL = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.36, 0.55), MAT.marble);
  pedL.position.set(-1.9, upperY + hallH + 0.85, 7.62); pedL.rotation.z = 0.28; g.add(pedL);
  const pedR = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.36, 0.55), MAT.marble);
  pedR.position.set(1.9, upperY + hallH + 0.85, 7.62); pedR.rotation.z = -0.28; g.add(pedR);
  const crestMedallion = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), MAT.goldTrim);
  crestMedallion.scale.set(1.15, 1.15, 0.45); crestMedallion.position.set(0, upperY + hallH + 1.15, 7.72); g.add(crestMedallion);

  // Lower Turquoise Glazed Skirt Roof + Upper Imperial Yellow Glazed Curved Sweeping Roof
  const skirtRoof = createCurvedChineseRoof(ctx, 38.5, 17.5, 1.85, MAT.turquoiseTile, MAT.goldTrim);
  skirtRoof.position.set(0, upperY + hallH + 0.35, -0.3); g.add(skirtRoof);

  const upperAttic = new THREE.Mesh(new THREE.BoxGeometry(24, 3.2, 10.5), MAT.marble);
  upperAttic.position.set(0, upperY + hallH + 2.4, -0.5); g.add(upperAttic);
  for (let wi = -8; wi <= 8; wi += 4) {
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.9), MAT.windowGlow);
    aw.position.set(wi, upperY + hallH + 2.5, 4.8); g.add(aw);
    const aFrame = new THREE.Mesh(new THREE.BoxGeometry(2.24, 2.14, 0.12), MAT.marble);
    aFrame.position.set(wi, upperY + hallH + 2.5, 4.74); g.add(aFrame);
    const av = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.92, 0.08), mullionMat);
    av.position.set(wi, upperY + hallH + 2.5, 4.84); g.add(av);
    const ah = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.06, 0.08), mullionMat);
    ah.position.set(wi, upperY + hallH + 2.5, 4.84); g.add(ah);
    // V17.3 Gilded Baroque attic window cornice cap & sill trim (海晏堂阁楼巴洛克鎏金窗楣与窗台)
    const aCap = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.14, 0.24), MAT.goldTrim);
    aCap.position.set(wi, upperY + hallH + 3.58, 4.82); g.add(aCap);
    const aSill = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.10, 0.22), MAT.goldTrim);
    aSill.position.set(wi, upperY + hallH + 1.44, 4.82); g.add(aSill);
  }

  const topRoof = createCurvedChineseRoof(ctx, 27.5, 13.8, 3.9, MAT.goldTile, MAT.goldTrim);
  topRoof.position.set(0, upperY + hallH + 3.95, -0.5); g.add(topRoof);

  // Glowing Imperial Calligraphy Plaque "海晏堂"
  const plaque = createPlaque(ctx, '海晏堂', { w: 5.2, h: 1.45, bg: '#132138', fg: '#ffe79e' });
  plaque.position.set(0, upperY + hallH - 0.65, 7.95); g.add(plaque);

  registerLantern(g, 0, upperY + 5.5, 9.5, 2.6, 38, 0xffaa44);
  [-12, 12].forEach((lx) => {
    addGlowHalo(ctx, g, lx, upperY + 4.8, 7.4, 0xff9a38, 2.35, 0.32);
    registerLantern(g, lx, upperY + 4.8, 8.2, 1.6, 26, 0xff9a38);
  });

  return g;
}

// V10.8 High-Poly Clipped Imperial Baroque Tiered Cypress Topiary in Carved Marble Planter (西洋御苑雕花盆景塔松高模)
// V12.1 High-Poly Baroque Carved-Urn Multi-Cluster Topiary Cypress (西洋楼巴洛克雕花花钵层叠翠柏高模)
function createGardenCypress(ctx, scale = 1.0) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  // Stepped Baroque white marble pedestal & sculpted Lathe urn with gilded scroll handles
  const pFoot = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.26, 1.56), MAT.marble);
  pFoot.position.y = 0.13; g.add(pFoot);
  const urnPts = [
    new THREE.Vector2(0.52, 0.0), new THREE.Vector2(0.66, 0.18),
    new THREE.Vector2(0.84, 0.56), new THREE.Vector2(0.94, 0.88),
    new THREE.Vector2(0.82, 0.94)
  ];
  const planter = new THREE.Mesh(new THREE.LatheGeometry(urnPts, 14), MAT.marble);
  planter.position.y = 0.26; planter.castShadow = true; g.add(planter);
  const pRim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.075, 8, 16).rotateX(Math.PI / 2), MAT.goldTrim);
  pRim.position.y = 1.18; g.add(pRim);
  [-0.92, 0.92].forEach((hx) => {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 6, 10, Math.PI * 1.25), MAT.goldTrim);
    handle.position.set(hx, 0.86, 0); handle.rotation.z = hx > 0 ? -Math.PI * 0.6 : Math.PI * 0.6; g.add(handle);
  });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.35, 8), MAT.darkWood);
  trunk.position.y = 1.65; g.add(trunk);

  // V23.2 4 spiral rings of lush organic sculpted evergreen cypress foliage clouds (柔润层叠御苑翠柏)
  const cMats = [0x173e28, 0x205235, 0x2a6642, 0x1c492f].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.84 }));
  const rings = [
    { y: 2.20, ringR: 0.62, tuftR: 0.56, count: 6 },
    { y: 2.98, ringR: 0.48, tuftR: 0.48, count: 6 },
    { y: 3.74, ringR: 0.34, tuftR: 0.40, count: 5 },
    { y: 4.44, ringR: 0.18, tuftR: 0.32, count: 4 }
  ];
  rings.forEach((rg, ri) => {
    for (let i = 0; i < rg.count; i++) {
      const a = (i / rg.count) * Math.PI * 2 + ri * 0.55;
      const orgGeo = makeOrganicFoliageGeo(rg.tuftR, ri * 29 + i * 11 + 3, 0.18);
      const tuft = new THREE.Mesh(orgGeo, cMats[(ri + i) % cMats.length]);
      tuft.scale.set(1.16, 0.84, 1.12);
      tuft.position.set(Math.cos(a) * rg.ringR, rg.y + (i % 2) * 0.10, Math.sin(a) * rg.ringR);
      tuft.rotation.set(i * 0.3, a, ri * 0.25);
      tuft.castShadow = true; g.add(tuft);
    }
  });
  const topCloud = new THREE.Mesh(makeOrganicFoliageGeo(0.36, 97, 0.16), cMats[1]);
  topCloud.scale.set(0.86, 1.55, 0.86);
  topCloud.position.y = 4.98; topCloud.castShadow = true; g.add(topCloud);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), MAT.goldTrim);
  finial.position.y = 5.52; g.add(finial);
  g.scale.setScalar(scale);
  return g;
}


// V12.1 High-Poly Carved Sino-European Baroque Fluted Marble Lamp Post with Wrought-Bronze Lantern Cage (西洋楼雕花凹槽爱奥尼宫灯柱高模)
function createBaroqueLampPost(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.28, 1.12), MAT.marble);
  plinth1.position.y = 0.14; plinth1.castShadow = true; g.add(plinth1);
  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.54, 0.84), MAT.marble);
  plinth2.position.y = 0.55; plinth2.castShadow = true; g.add(plinth2);
  const collarBase = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.065, 6, 14).rotateX(Math.PI / 2), MAT.goldTrim);
  collarBase.position.y = 0.86; g.add(collarBase);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 3.55, 14), MAT.marble);
  shaft.position.y = 2.62; shaft.castShadow = true; g.add(shaft);
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.04, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
  midRing.position.y = 2.6; g.add(midRing);

  // V13.2 Baroque Wrought-Gold S-Scroll Brackets + Concave Sweeping Hexagonal Lantern Crown (西洋楼卷草托臂六角琉璃宫灯)
  for (let s = 0; s < 4; s++) {
    const a = (s / 4) * Math.PI * 2;
    const scCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.18, 3.85, Math.sin(a) * 0.18),
      new THREE.Vector3(Math.cos(a) * 0.44, 4.18, Math.sin(a) * 0.44),
      new THREE.Vector3(Math.cos(a) * 0.34, 4.56, Math.sin(a) * 0.34)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(scCurve, 8, 0.032, 6, false), MAT.goldTrim));
  }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.22, 0.34, 10), MAT.goldTrim);
  cap.position.y = 4.52; g.add(cap);
  const globe = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.26, 0.82, 6), MAT.lantern);
  globe.position.y = 5.10; g.add(globe);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.88, 5), MAT.bronze);
    rib.position.set(Math.cos(a) * 0.35, 5.10, Math.sin(a) * 0.35); g.add(rib);
  }
  const lidPts = [
    new THREE.Vector2(0.01, 0.50), new THREE.Vector2(0.16, 0.32),
    new THREE.Vector2(0.44, 0.06), new THREE.Vector2(0.56, 0.12)
  ];
  const lid = new THREE.Mesh(new THREE.LatheGeometry(lidPts, 6), MAT.goldTrim);
  lid.position.y = 5.48; g.add(lid);
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 6), MAT.goldTrim);
  finial.position.y = 6.08; g.add(finial);
  // V18.9 Gilded plinth cornices, hexagonal lantern collar rims & 6 upturned lid corner finials with drops
  const pTrim1 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 1.18), MAT.goldTrim);
  pTrim1.position.y = 0.28; g.add(pTrim1);
  const pTrim2 = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.06, 0.90), MAT.goldTrim);
  pTrim2.position.y = 0.82; g.add(pTrim2);
  [[0.29, 4.68], [0.40, 5.50]].forEach(([rad, ly]) => {
    const lRim = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.026, 6, 6).rotateX(Math.PI / 2), MAT.goldTrim);
    lRim.position.y = ly; g.add(lRim);
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.048, 6, 6), MAT.goldTrim);
    tip.position.set(Math.cos(a) * 0.56, 5.60, Math.sin(a) * 0.56); g.add(tip);
    const drop = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.14, 5), MAT.crimson);
    drop.position.set(Math.cos(a) * 0.54, 5.44, Math.sin(a) * 0.54); g.add(drop);
  }
  addGlowHalo(ctx, g, 0, 5.08, 0, 0xffaa44, 2.13, 0.32);
  return g;
}

// V12.1 High-Poly Carved Baroque Marble Garden Urn with Gilded Scroll Handles & Peony Clusters (西洋楼鎏金双耳汉白玉牡丹花钵)
function createBaroqueMarbleUrn(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.58, 0.1),
    new THREE.Vector2(0.28, 0.48), new THREE.Vector2(0.76, 0.98),
    new THREE.Vector2(0.88, 1.32), new THREE.Vector2(0.7, 1.38)
  ];
  const urn = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), MAT.marble);
  urn.castShadow = true; g.add(urn);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.048, 6, 18).rotateX(Math.PI / 2), MAT.goldTrim);
  rim.position.y = 1.32; g.add(rim);
  [-0.84, 0.84].forEach((hx) => {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 6, 10, Math.PI * 1.2), MAT.goldTrim);
    handle.position.set(hx, 1.02, 0); handle.rotation.z = hx > 0 ? -Math.PI * 0.58 : Math.PI * 0.58; g.add(handle);
  });
  // V23.2 Lush organic foliage mound & sculpted 10-petal imperial peonies (汉白玉花钵盛放重瓣牡丹)
  const leafMatA = new THREE.MeshStandardMaterial({ color: 0x285a36, roughness: 0.80 });
  const leafMatB = new THREE.MeshStandardMaterial({ color: 0x356e43, roughness: 0.78 });
  const peonyMats = [
    new THREE.MeshStandardMaterial({ color: 0xeb6c88, emissive: 0x481020, emissiveIntensity: 0.22, roughness: 0.52 }),
    new THREE.MeshStandardMaterial({ color: 0xd43b62, emissive: 0x420a18, emissiveIntensity: 0.22, roughness: 0.54 }),
    new THREE.MeshStandardMaterial({ color: 0xffa6bc, emissive: 0x4c1826, emissiveIntensity: 0.18, roughness: 0.48 }),
  ];
  const stamenMat = new THREE.MeshStandardMaterial({ color: 0xffd966, emissive: 0x7c5206, emissiveIntensity: 0.4, roughness: 0.38 });
  const pPetalGeo = new THREE.SphereGeometry(0.095, 8, 6);
  pPetalGeo.scale(1.0, 0.48, 1.18);

  const makePeony = (mat, sc) => {
    const pf = new THREE.Group();
    for (let ring = 0; ring < 2; ring++) {
      const cnt = ring === 0 ? 6 : 5;
      const rad = ring === 0 ? 0.095 : 0.052;
      for (let pi = 0; pi < cnt; pi++) {
        const pa = (pi / cnt) * Math.PI * 2 + ring * 0.5;
        const pet = new THREE.Mesh(pPetalGeo, mat);
        pet.position.set(Math.cos(pa) * rad, ring * 0.032, Math.sin(pa) * rad);
        pet.rotation.set(Math.sin(pa) * (0.42 + ring * 0.22), -pa, -Math.cos(pa) * (0.42 + ring * 0.22));
        pet.scale.setScalar(ring === 0 ? 1.0 : 0.72);
        pf.add(pet);
      }
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), stamenMat);
    core.position.y = 0.048; pf.add(core);
    pf.scale.setScalar(sc);
    return pf;
  };

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(makeOrganicFoliageGeo(0.32, i * 19 + 7, 0.18), i % 2 === 0 ? leafMatA : leafMatB);
    leaf.scale.set(1.22, 0.72, 1.18);
    leaf.position.set(Math.cos(a) * 0.44, 1.50, Math.sin(a) * 0.44);
    leaf.castShadow = true; g.add(leaf);
    const bloom = makePeony(peonyMats[i % peonyMats.length], 0.96 + (i % 2) * 0.14);
    bloom.position.set(Math.cos(a + 0.3) * 0.48, 1.78 + (i % 2) * 0.10, Math.sin(a + 0.3) * 0.48);
    bloom.rotation.set(Math.sin(a) * 0.32, a, -Math.cos(a) * 0.32);
    g.add(bloom);
  }
  const centerLeaf = new THREE.Mesh(makeOrganicFoliageGeo(0.36, 71, 0.16), leafMatA);
  centerLeaf.scale.set(1.15, 0.78, 1.15); centerLeaf.position.y = 1.62; g.add(centerLeaf);
  const centerBloom = makePeony(peonyMats[0], 1.24);
  centerBloom.position.y = 1.98; g.add(centerBloom);
  return g;
}

// V6.2 Flanking Sino-European Baroque Marble Archway (西洋楼汉白玉巴洛克拱门)
function createBaroqueArchway(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  [-2.6, 2.6].forEach((px) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.15, 5.4, 1.25), MAT.marble);
    pier.position.set(px, 2.7, 0); pier.castShadow = true; g.add(pier);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.8, 10), MAT.marble);
    col.position.set(px, 2.6, 0.68); g.add(col);
  });
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.42, 8, 18, Math.PI), MAT.marble);
  arch.position.set(0, 4.6, 0); g.add(arch);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.55, 1.65), MAT.marble);
  cornice.position.set(0, 7.1, 0); g.add(cornice);
  const crest = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.15, 4).rotateY(Math.PI / 4), MAT.goldTrim);
  crest.position.set(0, 7.85, 0); g.add(crest);
  return g;
}


// V11.5 High-Poly Sino-European Baroque Octagonal Music Pavilion with Lattice Windows & Swept Double-Eave Roof (圆明园谐奇趣八角重檐音乐亭高模)
function createXieqiquPavilion(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();

  // Carved marble islet foundation & octagonal stepped podium
  const islet = new THREE.Mesh(new THREE.CylinderGeometry(8.4, 9.8, 1.9, 12), MAT.marble);
  islet.position.y = 0.75; islet.receiveShadow = true; g.add(islet);
  const podium = new THREE.Mesh(new THREE.CylinderGeometry(6.3, 7.0, 1.2, 8), MAT.marble);
  podium.position.y = 2.25; podium.castShadow = true; g.add(podium);

  // Glowing inner octagonal chamber framed with 8 carved Baroque mullion window bays (巴洛克竖棂花窗内殿)
  const core = new THREE.Mesh(new THREE.CylinderGeometry(3.65, 3.65, 5.4, 8), MAT.windowGlow);
  core.position.y = 5.55; g.add(core);
  // Entablature ring & gilded cornice band beneath lower eaves
  const entab = new THREE.Mesh(new THREE.CylinderGeometry(5.45, 5.35, 0.45, 8), MAT.marble);
  entab.position.y = 8.55; entab.rotation.y = Math.PI / 8; g.add(entab);
  const goldFrieze = new THREE.Mesh(new THREE.CylinderGeometry(5.55, 5.55, 0.14, 8), MAT.goldTrim);
  goldFrieze.position.y = 8.32; goldFrieze.rotation.y = Math.PI / 8; g.add(goldFrieze);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = Math.cos(a) * 5.05, cz = Math.sin(a) * 5.05;
    // Marble column plinth, fluted shaft & gilded Corinthian capital
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.36, 0.66), MAT.marble);
    colBase.position.set(cx, 3.02, cz); g.add(colBase);
    // V18.4 Gilded column base collar on Xieqiqu marble columns (谐奇趣立柱鎏金柱础箍)
    const colBaseGold = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.042, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    colBaseGold.position.set(cx, 3.22, cz); g.add(colBaseGold);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.4, 12), MAT.marble);
    col.position.set(cx, 5.75, cz); col.castShadow = true; g.add(col);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.26, 0.42, 8), MAT.goldTrim);
    cap.position.set(cx, 8.32, cz); g.add(cap);

    // Octagonal marble balustrade rail + newel posts around podium
    const bp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.96, 0.28), MAT.marble);
    bp.position.set(Math.cos(a) * 6.05, 3.32, Math.sin(a) * 6.05); g.add(bp);
    const bOrb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), MAT.goldTrim);
    bOrb.position.set(Math.cos(a) * 6.05, 3.88, Math.sin(a) * 6.05); g.add(bOrb);
    const midA = a + Math.PI / 8;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.16, 0.20), MAT.marble);
    rail.position.set(Math.cos(midA) * 5.58, 3.68, Math.sin(midA) * 5.58);
    rail.rotation.y = -midA + Math.PI / 2; g.add(rail);
    // V18.4 Gilded top handrail trim on Xieqiqu octagonal marble balustrade (谐奇趣八角玉栏鎏金扶手压条)
    const railGold = new THREE.Mesh(new THREE.BoxGeometry(4.48, 0.055, 0.23), MAT.goldTrim);
    railGold.position.set(Math.cos(midA) * 5.58, 3.78, Math.sin(midA) * 5.58);
    railGold.rotation.y = -midA + Math.PI / 2; g.add(railGold);
    // V18.4 Warm glowing upper clerestory window panel on octagonal drum (二层八角鼓座透光高窗)
    const cw = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.92, 0.12), MAT.windowGlow);
    cw.position.set(Math.cos(midA) * 3.50, 11.24, Math.sin(midA) * 3.50);
    cw.rotation.y = -midA + Math.PI / 2; g.add(cw);

    // Window mullions & arched transom on each of the 8 core walls
    const wx = Math.cos(midA) * 3.44, wz = Math.sin(midA) * 3.44;
    const wFrame = new THREE.Group();
    wFrame.position.set(wx, 5.55, wz);
    wFrame.rotation.y = -midA + Math.PI / 2;
    [-0.95, 0, 0.95].forEach((mx) => {
      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5.1, 0.12), MAT.crimson);
      mul.position.x = mx; wFrame.add(mul);
    });
    [-1.2, 0.4, 1.8].forEach((my) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.12), MAT.goldTrim);
      bar.position.y = my; wFrame.add(bar);
    });
    g.add(wFrame);
  }

  // Swept Concave Double-Tier Turquoise & Imperial-Gold Octagonal Pagoda Roof (反宇孔雀绿御黄重檐八角顶)
  const eave1Pts = [
    new THREE.Vector2(7.65, 0.0), new THREE.Vector2(6.35, 0.55),
    new THREE.Vector2(4.95, 1.45), new THREE.Vector2(3.75, 2.35)
  ];
  const eave1 = new THREE.Mesh(new THREE.LatheGeometry(eave1Pts, 8), MAT.turquoiseTile);
  eave1.position.y = 8.65; eave1.rotation.y = Math.PI / 8; eave1.castShadow = true; g.add(eave1);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.7, 1.65, 8), MAT.marble);
  drum.position.y = 11.15; drum.rotation.y = Math.PI / 8; g.add(drum);
  const drumBand = new THREE.Mesh(new THREE.CylinderGeometry(3.72, 3.72, 0.18, 8), MAT.goldTrim);
  drumBand.position.y = 11.78; drumBand.rotation.y = Math.PI / 8; g.add(drumBand);
  const eave2Pts = [
    new THREE.Vector2(5.45, 0.0), new THREE.Vector2(4.05, 0.65),
    new THREE.Vector2(2.25, 1.75), new THREE.Vector2(0.12, 3.25)
  ];
  const eave2 = new THREE.Mesh(new THREE.LatheGeometry(eave2Pts, 8), MAT.goldTile);
  eave2.position.y = 11.88; eave2.rotation.y = Math.PI / 8; eave2.castShadow = true; g.add(eave2);
  // Sculpted Gilded Gourd Spire Finial (鎏金八角宝葫芦刹)
  const spirePts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.52, 0.22),
    new THREE.Vector2(0.32, 0.68), new THREE.Vector2(0.45, 1.05),
    new THREE.Vector2(0.06, 1.75), new THREE.Vector2(0.01, 1.85)
  ];
  const finial = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 12), MAT.goldTrim);
  finial.position.y = 15.05; g.add(finial);
  // V18.4 Gilded lotus collar ring encircling Xieqiqu gourd spire (谐奇趣宝葫芦刹鎏金莲环)
  const fRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.055, 6, 14).rotateX(Math.PI / 2), MAT.goldTrim);
  fRing.position.y = 15.88; g.add(fRing);

  // V13.7 Eight gilded lower-eave corner finials, hanging Baroque-Qing palace lanterns & upper-tier wind-bells
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const ex1 = Math.cos(a) * 7.25, ez1 = Math.sin(a) * 7.25;
    const eFinial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), MAT.goldTrim);
    eFinial.position.set(ex1, 8.88, ez1); g.add(eFinial);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 5), MAT.goldTrim);
    cord.position.set(Math.cos(a) * 6.85, 8.38, Math.sin(a) * 6.85); g.add(cord);
    const eLan = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.52, 6), MAT.lantern);
    eLan.position.set(Math.cos(a) * 6.85, 7.92, Math.sin(a) * 6.85); g.add(eLan);
    const eCap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.18, 6), MAT.goldTrim);
    eCap.position.set(Math.cos(a) * 6.85, 8.24, Math.sin(a) * 6.85); g.add(eCap);
    if (i % 2 === 0) {
      addGlowHalo(ctx, g, Math.cos(a) * 6.85, 7.92, Math.sin(a) * 6.85, 0xffaa42, 1.57, 0.26);
    }
    // V17.3 Crimson lantern tassels + 8 curved gilded hip-ridge ribs on both lower turquoise & upper gold roofs (谐奇趣重檐八角鎏金垂脊与红穗)
    const eTas = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.26, 5), MAT.crimson);
    eTas.position.set(Math.cos(a) * 6.85, 7.52, Math.sin(a) * 6.85); g.add(eTas);
    const ca = Math.cos(a), sa = Math.sin(a);
    const lowRib = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 3.82, 11.00, sa * 3.82),
      new THREE.Vector3(ca * 5.65, 9.52, sa * 5.65),
      new THREE.Vector3(ca * 7.58, 8.70, sa * 7.58)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lowRib, 6, 0.075, 5, false), MAT.goldTrim));
    const upRib = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.22, 15.10, sa * 0.22),
      new THREE.Vector3(ca * 2.85, 13.20, sa * 2.85),
      new THREE.Vector3(ca * 5.38, 11.92, sa * 5.38)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(upRib, 6, 0.068, 5, false), MAT.goldTrim));
    // Upper tier corner wind-bells
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 6), MAT.goldTrim);
    bell.position.set(ca * 5.18, 11.68, sa * 5.18); g.add(bell);
  }

  addGlowHalo(ctx, g, 0, 6.2, 0, 0xffaa42, 4.2, 0.27);
  registerLantern(g, 0, 6.4, 0, 1.5, 28, 0xffaa42);
  return g;
}

// V6.8 Imperial Qing Dragon Pleasure Barge on Fuhai Lake (乾隆福海御用龙舟画舫)
function createFuhaiDragonBarge(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const hull = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.15, 3.3), MAT.redWood);
  hull.position.y = 0.42; hull.castShadow = true; g.add(hull);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.18, 3.5), MAT.goldTrim);
  trim.position.y = 1.02; g.add(trim);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.42, 2.2, 8), MAT.goldTrim);
  neck.position.set(5.95, 1.65, 0); neck.rotation.z = -0.52; g.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), MAT.goldTrim);
  head.scale.set(1.35, 0.9, 0.85); head.position.set(6.75, 2.55, 0); g.add(head);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.36, 2.1, 6), MAT.goldTrim);
  tail.position.set(-5.85, 1.65, 0); tail.rotation.z = 0.62; g.add(tail);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.05, 2.55), MAT.windowGlow);
  cabin.position.set(0, 2.05, 0); g.add(cabin);
  const roof = createCurvedChineseRoof(ctx, 6.8, 3.4, 1.15, MAT.goldTile, MAT.goldTrim);
  roof.position.set(0, 3.12, 0); g.add(roof);

  [[-4.4, 2.45], [4.4, 2.45]].forEach(([lx, ly]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6), MAT.redWood);
    pole.position.set(lx, 1.8, 0); g.add(pole);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), MAT.lantern);
    lantern.position.set(lx, ly, 0); g.add(lantern);
    addGlowHalo(ctx, g, lx, ly, 0, 0xff9a38, 1.57, 0.31);
  });

  return g;
}

// V9.8 High-Poly Qing Imperial Courtier, Manchu Palace Lady & Guard (盛清补服朝珠官员与大拉翅旗装仕女高模)
function createQingCourtier(ctx, role = 'official') {
  return createRealisticFigure({
    robeHex: role === 'official' ? 0x22385c : 0x324c78,
    style: role === 'official' ? 'ming_official' : 'qing_courtier',
    carryLantern: role === 'lantern',
    goldMat: ctx.MAT.goldTrim,
    crimsonMat: ctx.MAT.crimson,
    lanternMat: ctx.MAT.lantern,
    darkWoodMat: ctx.MAT.darkWood
  });
}

// V7.3 Iconic Haiyantang Rear Water-Reservoir Tower (海晏堂后方西洋砖石蓄水楼 · 锡池)
function createHaiyantangReservoirTower(ctx) {
  const { MAT, registerLantern } = ctx;
  const g = new THREE.Group();

  // Lower rusticated marble podium
  const tier1 = new THREE.Mesh(new THREE.BoxGeometry(28, 7.2, 11.5), MAT.marble);
  tier1.position.set(0, 3.6, 0); tier1.castShadow = true; tier1.receiveShadow = true; g.add(tier1);

  // Mid towering reservoir body (rising majestically above Haiyantang roof ridge)
  const tier2 = new THREE.Mesh(new THREE.BoxGeometry(23.5, 13.8, 9.8), MAT.marble);
  tier2.position.set(0, 14.1, 0); tier2.castShadow = true; g.add(tier2);

  // Turquoise glazed waist cornice & gold trim band
  const waist = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.78, 11.4), MAT.turquoiseTile);
  waist.position.set(0, 21.15, 0); g.add(waist);
  const waistGold = new THREE.Mesh(new THREE.BoxGeometry(25.6, 0.26, 11.7), MAT.goldTrim);
  waistGold.position.set(0, 21.66, 0); g.add(waistGold);

  // Upper Tin-Cistern Attic & Glowing Arched Windows (clearly visible behind main roof)
  const tier3 = new THREE.Mesh(new THREE.BoxGeometry(18.6, 4.6, 8.4), MAT.marble);
  tier3.position.set(0, 24.05, 0); tier3.castShadow = true; g.add(tier3);

  [-7.2, -2.4, 2.4, 7.2].forEach((wx) => {
    const winMid = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 4.0), MAT.windowGlow);
    winMid.position.set(wx, 18.2, 4.95); g.add(winMid);
    const archMid = new THREE.Mesh(new THREE.CircleGeometry(1.15, 12, 0, Math.PI), MAT.windowGlow);
    archMid.position.set(wx, 20.18, 4.96); g.add(archMid);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 11.5, 10), MAT.marble);
    col.position.set(wx - 2.35, 15.2, 5.1); g.add(col);
  });
  [-5.6, 0, 5.6].forEach((wx) => {
    const winTop = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.6), MAT.windowGlow);
    winTop.position.set(wx, 24.15, 4.24); g.add(winTop);
  });

  // Sino-European Baroque Roof + Gilded Finial Crown
  const topRoof = createCurvedChineseRoof(ctx, 21.8, 11.0, 3.25, MAT.turquoiseTile, MAT.goldTrim);
  topRoof.position.set(0, 26.3, 0); g.add(topRoof);

  // Corner Baroque urn finials on parapet
  [-9.2, 9.2].forEach((fx) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.45, 0.58), MAT.marble);
    post.position.set(fx, 22.45, 4.95); g.add(post);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), MAT.goldTrim);
    orb.position.set(fx, 23.35, 4.95); g.add(orb);
  });

  addGlowHalo(ctx, g, 0, 24.2, 4.8, 0xffaa44, 4.03, 0.26);
  registerLantern(g, 0, 24.5, 5.6, 1.8, 34, 0xffaa44);
  return g;
}

// V10.8 High-Poly Baroque Sculpted Scallop-Shell Marble Fountain with Gilded Scrolls (西洋楼雕花海贝喷水钵高模)
function createBaroqueShellFountain(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(1.05, 0.14),
    new THREE.Vector2(0.46, 0.68), new THREE.Vector2(1.36, 1.2),
    new THREE.Vector2(1.22, 1.38), new THREE.Vector2(0.36, 1.46),
    new THREE.Vector2(0.82, 2.02), new THREE.Vector2(0.68, 2.18),
    new THREE.Vector2(0.01, 2.18)
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), MAT.marble);
  bowl.castShadow = true; g.add(bowl);
  // 12 radial gilded scallop ribs & scroll handles around basin rim
  for (let ri = 0; ri < 12; ri++) {
    const ang = (ri / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), MAT.goldTrim);
    rib.scale.set(0.48, 0.35, 1.45);
    rib.position.set(Math.cos(ang) * 1.24, 1.24, Math.sin(ang) * 1.24);
    rib.rotation.y = -ang + Math.PI / 2;
    g.add(rib);
  }
  const upperRim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.055, 6, 18).rotateX(Math.PI / 2), MAT.goldTrim);
  upperRim.position.y = 2.12; g.add(upperRim);

  // V13.2 Octagonal Marble Base Plinth + Gilded Nozzle Spire + 6 Cascading Parabolic Water Arcs (六股弧形叠水喷泉)
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.46, 0.22, 8), MAT.marble);
  plinth.position.y = 0.11; plinth.receiveShadow = true; g.add(plinth);
  const pCollar = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.045, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  pCollar.position.y = 0.22; g.add(pCollar);
  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.52, 8), MAT.goldTrim);
  nozzle.position.y = 2.38; g.add(nozzle);
  const jetMat = new THREE.MeshStandardMaterial({
    color: 0xdaf4ff, emissive: 0x72ccf5, emissiveIntensity: 0.48,
    transparent: true, opacity: 0.56, roughness: 0.12, depthWrite: false
  });
  // V22.0 Multi-strand graceful arching baroque water crown (replacing stiff inverted white cone)
  const jet = new THREE.Group();
  jet.position.y = 2.45;
  const coreStream = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.075, 1.85, 8), jetMat);
  coreStream.position.y = 0.92; jet.add(coreStream);
  for (let si = 0; si < 6; si++) {
    const a = (si / 6) * Math.PI * 2;
    const strand = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.12, 0),
      new THREE.Vector3(Math.cos(a) * 0.34, 1.98, Math.sin(a) * 0.34),
      new THREE.Vector3(Math.cos(a) * 0.72, 0.15, Math.sin(a) * 0.72)
    );
    jet.add(new THREE.Mesh(new THREE.TubeGeometry(strand, 10, 0.026, 5, false), jetMat));
  }
  g.add(jet);
  for (let a = 0; a < 6; a++) {
    const ang = (a / 6) * Math.PI * 2;
    const arcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 0.68, 2.12, Math.sin(ang) * 0.68),
      new THREE.Vector3(Math.cos(ang) * 0.98, 2.34, Math.sin(ang) * 0.98),
      new THREE.Vector3(Math.cos(ang) * 1.12, 1.38, Math.sin(ang) * 1.12)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 10, 0.036, 6, false), jetMat));
    const spout = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), MAT.goldTrim);
    spout.position.set(Math.cos(ang) * 0.68, 2.12, Math.sin(ang) * 0.68); g.add(spout);
  }
  const crest = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), jetMat);
  crest.position.y = 4.52; g.add(crest);
  // V18.9 Gilded lower-basin rim hoop, stem waist ring & 4 corner plinth scroll feet
  const lowRim = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.046, 6, 20).rotateX(Math.PI / 2), MAT.goldTrim);
  lowRim.position.y = 1.38; g.add(lowRim);
  const waistRing = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.042, 6, 14).rotateX(Math.PI / 2), MAT.goldTrim);
  waistRing.position.y = 0.68; g.add(waistRing);
  for (let cf = 0; cf < 4; cf++) {
    const ca = (cf / 4) * Math.PI * 2 + Math.PI / 4;
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), MAT.goldTrim);
    foot.scale.set(1.2, 0.75, 1.2); foot.position.set(Math.cos(ca) * 1.38, 0.18, Math.sin(ca) * 1.38); g.add(foot);
  }
  addGlowHalo(ctx, g, 0, 3.15, 0, 0xa8e8ff, 1.68, 0.26);
  return { group: g, jet };
}

// V24.2 Museum-Grade Qing Imperial Gilded-Bronze Red-Crowned Crane Holding Auspicious Lingzhi (盛清御苑须弥座鎏金铜仙鹤衔芝高模)
function createQingBronzeCrane(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe0ab48, roughness: 0.25, metalness: 0.86 });
  const goldBright = new THREE.MeshStandardMaterial({ color: 0xf4ca6c, roughness: 0.20, metalness: 0.90 });
  const bronzeDark = new THREE.MeshStandardMaterial({ color: 0x3b2d20, roughness: 0.38, metalness: 0.72 });
  const crownRed = new THREE.MeshStandardMaterial({ color: 0xc2241c, roughness: 0.36, metalness: 0.12 });
  const jadeMat = new THREE.MeshStandardMaterial({ color: 0x2c8a72, roughness: 0.32, metalness: 0.22 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x120f0d, roughness: 0.14, metalness: 0.38 });

  // 1. 3-Tier Carved White Marble Xumizuo Pedestal with Gilded Waist & Corner Finials (三层汉白玉须弥座)
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.22, 1.30), MAT.marble);
  p1.position.y = 0.11; p1.castShadow = true; p1.receiveShadow = true; g.add(p1);
  const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.38, 0.96), MAT.marble);
  p2.position.y = 0.41; p2.castShadow = true; g.add(p2);
  const pWaist = new THREE.Mesh(new THREE.BoxGeometry(1.01, 0.06, 1.01), goldMat);
  pWaist.position.y = 0.41; g.add(pWaist);
  const p3 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.18, 1.18), MAT.marble);
  p3.position.y = 0.69; p3.castShadow = true; g.add(p3);
  [[-0.52, -0.52], [0.52, -0.52], [-0.52, 0.52], [0.52, 0.52]].forEach(([cx, cz]) => {
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), goldMat);
    fin.position.set(cx, 0.81, cz); g.add(fin);
  });

  // 2. Anatomical Crane Legs with Feathered Thighs, Intertarsal Joints & Splayed Claws (解剖仙鹤双足与分趾利爪)
  [-0.14, 0.14].forEach((lx, idx) => {
    const zOff = idx === 0 ? 0.05 : -0.05;
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.044, 0.28, 10), goldMat);
    thigh.position.set(lx, 1.62, zOff); thigh.rotation.x = idx === 0 ? -0.10 : 0.08; g.add(thigh);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), bronzeDark);
    knee.position.set(lx, 1.46, zOff - 0.02); g.add(knee);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.68, 8), bronzeDark);
    shin.position.set(lx, 1.13, zOff); shin.castShadow = true; g.add(shin);
    // 3 forward + 1 rear splayed toes gripping pedestal top (y = 0.79)
    [-0.42, 0, 0.42].forEach((ta) => {
      const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.18, 6).rotateX(Math.PI / 2), bronzeDark);
      toe.position.set(lx + Math.sin(ta) * 0.075, 0.795, zOff + Math.cos(ta) * 0.075);
      toe.rotation.y = ta; g.add(toe);
    });
    const rearToe = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.016, 0.11, 6).rotateX(Math.PI / 2), bronzeDark);
    rearToe.position.set(lx, 0.795, zOff - 0.06); g.add(rearToe);
  });

  // 3. Sleek LatheGeometry Avian Body, Layered Sculpted Wing Plumes & Bustle Tail Cascade (饱满鹤躯、重羽叠翼与黑羽尾簇)
  const bodyPts = [
    new THREE.Vector2(0.01, -0.58),
    new THREE.Vector2(0.18, -0.46),
    new THREE.Vector2(0.32, -0.20),
    new THREE.Vector2(0.36, 0.10),
    new THREE.Vector2(0.30, 0.38),
    new THREE.Vector2(0.16, 0.54),
    new THREE.Vector2(0.01, 0.60)
  ];
  const bodyGeo = new THREE.LatheGeometry(bodyPts, 20);
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, goldMat);
  body.scale.set(0.84, 0.88, 1.0);
  body.position.set(0, 1.84, -0.02);
  body.rotation.x = -0.14;
  body.castShadow = true;
  g.add(body);

  // Layered folded wings with gilded scapular coverts & 5 overlapping dark-bronze primary flight feathers
  [-1, 1].forEach((s) => {
    const covert = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), goldBright);
    covert.scale.set(0.32, 0.72, 1.34);
    covert.position.set(s * 0.25, 1.90, 0.02);
    covert.rotation.set(-0.18, s * 0.12, s * 0.14);
    covert.castShadow = true;
    g.add(covert);
    for (let fi = 0; fi < 5; fi++) {
      const feather = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), fi < 2 ? goldMat : bronzeDark);
      feather.scale.set(0.24, 0.42, 1.85);
      feather.position.set(s * (0.26 - fi * 0.028), 1.88 - fi * 0.045, -0.18 - fi * 0.09);
      feather.rotation.set(-0.24 - fi * 0.06, s * (0.14 - fi * 0.04), s * 0.12);
      g.add(feather);
    }
  });

  // Cascading dark-bronze crane secondary tail bustle plumes
  for (let ti = -2; ti <= 2; ti++) {
    const plumeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ti * 0.055, 1.82, -0.46),
      new THREE.Vector3(ti * 0.09, 1.72, -0.72),
      new THREE.Vector3(ti * 0.11, 1.48, -0.84)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(plumeCurve, 8, 0.036 - Math.abs(ti) * 0.005, 6, false), bronzeDark));
  }

  // 4. Tapered S-Curved Crane Neck, Expressive Red-Crowned Head & Auspicious Lingzhi Branch (丹顶鹤首与衔芝献寿)
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.94, 0.36),
    new THREE.Vector3(0, 2.28, 0.50),
    new THREE.Vector3(0, 2.68, 0.36),
    new THREE.Vector3(0, 2.98, 0.46)
  ]);
  const nSegs = 14;
  for (let ni = 0; ni < nSegs; ni++) {
    const p0 = neckCurve.getPoint(ni / nSegs);
    const p1 = neckCurve.getPoint((ni + 1) / nSegs);
    const r0 = 0.095 * (1 - (ni / nSegs) * 0.42);
    const r1 = 0.095 * (1 - ((ni + 1) / nSegs) * 0.42);
    const mat = (ni >= 5 && ni <= 10) ? bronzeDark : goldMat;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, p0.distanceTo(p1) * 1.12, 10), mat);
    seg.position.copy(p0).lerp(p1, 0.5);
    seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
    seg.castShadow = true;
    g.add(seg);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), goldBright);
  head.scale.set(0.86, 0.90, 1.24);
  head.position.set(0, 3.02, 0.50); g.add(head);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), crownRed);
  crown.scale.set(0.92, 0.65, 1.18);
  crown.position.set(0, 3.11, 0.49); g.add(crown);
  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), eyeMat);
    eye.position.set(s * 0.092, 3.04, 0.56); g.add(eye);
    const eRim = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 6, 10), goldBright);
    eRim.position.set(s * 0.090, 3.04, 0.56); eRim.rotation.y = s * Math.PI / 2; g.add(eRim);
  });
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.42, 8).rotateX(Math.PI / 2), bronzeDark);
  beak.position.set(0, 3.00, 0.78); g.add(beak);

  // Auspicious jade-and-gold Lingzhi branch held in the crane's beak (仙鹤衔瑞芝)
  const lingzhiStem = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.98, 0.86),
    new THREE.Vector3(0.08, 2.86, 0.98),
    new THREE.Vector3(0.14, 2.74, 0.94)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(lingzhiStem, 8, 0.015, 6, false), goldBright));
  [
    [0.09, 2.86, 1.00, 0.075],
    [0.15, 2.74, 0.96, 0.095],
    [-0.06, 2.90, 0.96, 0.065]
  ].forEach(([lx, ly, lz, lr]) => {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(lr, 10, 8), jadeMat);
    cap.scale.set(1.25, 0.45, 1.10);
    cap.position.set(lx, ly, lz); g.add(cap);
    const capRim = new THREE.Mesh(new THREE.TorusGeometry(lr * 0.92, 0.012, 6, 12).rotateX(Math.PI / 2), goldBright);
    capRim.position.set(lx, ly - 0.01, lz); g.add(capRim);
  });
  return g;
}


// V7.8 Qing Imperial Carved White-Marble Equatorial Sundial (盛清汉白玉赤道日晷仪)
function createImperialSundial(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Two-tier octagonal carved white-marble pedestal
  const step1 = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 0.34, 8), MAT.marble);
  step1.position.y = 0.17; step1.receiveShadow = true; step1.castShadow = true; g.add(step1);
  // V17.8 Gilded lower octagonal step collar
  const step1Gold = new THREE.Mesh(new THREE.TorusGeometry(1.47, 0.042, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  step1Gold.position.y = 0.34; g.add(step1Gold);
  const step2 = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.18, 0.38, 8), MAT.marble);
  step2.position.y = 0.53; step2.castShadow = true; g.add(step2);

  // V13.7 Gilded octagonal lotus collar & 4 Baroque cloud-scroll buttresses flanking pillar
  const stepTrim = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.045, 6, 8).rotateX(Math.PI / 2), MAT.goldTrim);
  stepTrim.position.y = 0.72; g.add(stepTrim);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 1.15, 12), MAT.marble);
  shaft.position.y = 1.28; shaft.castShadow = true; g.add(shaft);
  for (let v = 0; v < 4; v++) {
    const a = (v / 4) * Math.PI * 2 + Math.PI / 4;
    const volCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.78, 0.76, Math.sin(a) * 0.78),
      new THREE.Vector3(Math.cos(a) * 0.64, 1.28, Math.sin(a) * 0.64),
      new THREE.Vector3(Math.cos(a) * 0.44, 1.76, Math.sin(a) * 0.44)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(volCurve, 8, 0.068, 6, false), MAT.goldTrim));
  }
  const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.65), MAT.marble);
  cradle.position.y = 1.98; g.add(cradle);
  // V17.8 Gilded cradle collar & flanking Baroque cheek bosses
  const cradleTrim = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 0.72), MAT.goldTrim);
  cradleTrim.position.y = 1.78; g.add(cradleTrim);
  [-0.50, 0.50].forEach((cx) => {
    const cBoss = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), MAT.goldTrim);
    cBoss.position.set(cx, 2.02, 0); g.add(cBoss);
  });

  // Tilted equatorial marble dial plate with gilded hour-ring & bronze gnomon needle
  const dialGroup = new THREE.Group();
  dialGroup.position.set(0, 2.38, 0);
  dialGroup.rotation.x = -0.68;

  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.16, 24), MAT.marble);
  plate.castShadow = true; dialGroup.add(plate);
  const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.045, 8, 24), MAT.goldTrim);
  goldRing.rotation.x = Math.PI / 2; goldRing.position.y = 0.09; dialGroup.add(goldRing);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 6, 16), MAT.goldTrim);
  innerRing.rotation.x = Math.PI / 2; innerRing.position.y = 0.09; dialGroup.add(innerRing);
  const outerRim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.045, 8, 24).rotateX(Math.PI / 2), MAT.goldTrim);
  outerRim.position.y = 0.04; dialGroup.add(outerRim);
  for (let h = 0; h < 12; h++) {
    const ha = (h / 12) * Math.PI * 2;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.025, 0.42), MAT.goldTrim);
    tick.position.set(Math.sin(ha) * 0.54, 0.09, Math.cos(ha) * 0.54);
    tick.rotation.y = ha; dialGroup.add(tick);
  }
  const gnomon = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.042, 1.52, 8), MAT.goldTrim);
  gnomon.position.y = 0.14; dialGroup.add(gnomon);
  const gnomonTip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), MAT.crimson);
  gnomonTip.position.y = 0.92; dialGroup.add(gnomonTip);

  g.add(dialGroup);
  addGlowHalo(ctx, g, 0, 2.5, 0.25, 0xffd27a, 1.23, 0.2);
  return g;
}

// V7.8 Sino-European Baroque Parterre Flowerbed with Clipped Boxwood & Peonies (西洋楼巴洛克雕花花坛)
function createBaroqueParterreBed(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x2a4f34, roughness: 0.88 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.95 });

  // Carved marble quatrefoil curb ring
  const curb = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.28, 8, 24), MAT.marble);
  curb.rotation.x = Math.PI / 2; curb.position.y = 0.26; curb.castShadow = true; g.add(curb);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(3.05, 24).rotateX(-Math.PI / 2), soilMat);
  soil.position.y = 0.18; g.add(soil);

  // Sculpted Baroque cross-scroll emerald boxwood hedges
  const hedgeRing = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.36, 8, 20), hedgeMat);
  hedgeRing.rotation.x = Math.PI / 2; hedgeRing.position.y = 0.42; g.add(hedgeRing);
  [0, Math.PI / 2].forEach((rot) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.52, 0.52), hedgeMat);
    bar.position.y = 0.42; bar.rotation.y = rot; g.add(bar);
  });

  // Blooming imperial peonies nestled inside quadrants
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rad = i % 2 === 0 ? 1.45 : 2.55;
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), i % 2 === 0 ? MAT.lotusPink : MAT.goldTrim);
    bloom.position.set(Math.cos(a) * rad, 0.78, Math.sin(a) * rad); g.add(bloom);
  }

  // Central marble plinth & gilded finial urn
  const centerPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.65, 1.05, 8), MAT.marble);
  centerPlinth.position.y = 0.62; centerPlinth.castShadow = true; g.add(centerPlinth);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), MAT.goldTrim);
  finial.position.y = 1.38; g.add(finial);
  return g;
}

// V7.8 Sino-European Baroque Scroll Wing Wall flanking Haiyantang Staircases (海晏堂西洋雕花卷草翼墙)
function createBaroqueWingWall(ctx, side) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const wall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.4, 0.95), MAT.marble);
  wall.position.set(0, 2.2, 0); wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.42, 1.25), MAT.marble);
  cornice.position.set(0, 4.55, 0); g.add(cornice);

  // Flanking classical marble pilasters + gilded capitals
  [-3.2, 0, 3.2].forEach((px) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.4, 1.18), MAT.marble);
    pil.position.set(px, 2.2, 0.08); g.add(pil);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.28, 1.3), MAT.goldTrim);
    cap.position.set(px, 4.35, 0.08); g.add(cap);
  });

  // Recessed turquoise glazed Baroque medallion & glowing wall sconces
  [-1.6, 1.6].forEach((mx) => {
    const med = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.14, 16).rotateX(Math.PI / 2), MAT.turquoiseTile);
    med.position.set(mx, 2.45, 0.52); g.add(med);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.08, 8, 18), MAT.goldTrim);
    ring.position.set(mx, 2.45, 0.56); g.add(ring);
    const sconce = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), MAT.lantern);
    sconce.position.set(mx, 3.65, 0.62); g.add(sconce);
    addGlowHalo(ctx, g, mx, 3.65, 0.72, 0xffaa42, 1.34, 0.27);
  });

  // V11.5 Baroque Broken-Scroll Pediment & Sculpted Marble Finial Urns (西洋巴洛克双卷涡山花与汉白玉花瓶)
  const pedPanel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 0.72), MAT.marble);
  pedPanel.position.set(0, 5.15, 0); g.add(pedPanel);
  [-1, 1].forEach((s) => {
    const volute = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.18, 8, 14, Math.PI * 1.15), MAT.marble);
    volute.position.set(s * 1.42, 5.15, 0.04);
    volute.rotation.z = s < 0 ? 0.3 : -0.3;
    g.add(volute);
  });
  const urnPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.24, 0.08),
    new THREE.Vector2(0.14, 0.26), new THREE.Vector2(0.32, 0.56),
    new THREE.Vector2(0.20, 0.82), new THREE.Vector2(0.26, 0.94)
  ];
  const urnGeo = new THREE.LatheGeometry(urnPts, 12);
  [-3.2, 0, 3.2].forEach((ux, idx) => {
    const urn = new THREE.Mesh(urnGeo, idx === 1 ? MAT.goldTrim : MAT.marble);
    urn.position.set(ux, idx === 1 ? 5.62 : 4.76, 0); g.add(urn);
  });

  return g;
}


// V11.5 High-Poly Sino-European Baroque Carved Marble Obelisk Monument (圆明园西洋楼鎏金徽章方尖碑高模)
function createBaroqueObeliskMonument(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Two-tier rusticated white-marble pedestal with gilded relief medallions & cornice bands
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.74, 3.35), MAT.marble);
  base1.position.y = 0.37; base1.castShadow = true; base1.receiveShadow = true; g.add(base1);
  // V14.2 Gilded lower pedestal trim band & 4 corner bronze bosses
  const base1Trim = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.08, 3.46), MAT.goldTrim);
  base1Trim.position.y = 0.76; g.add(base1Trim);
  [[-1.56, -1.56], [1.56, -1.56], [-1.56, 1.56], [1.56, 1.56]].forEach(([bx, bz]) => {
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), MAT.goldTrim);
    boss.position.set(bx, 0.84, bz); g.add(boss);
  });
  const base2 = new THREE.Mesh(new THREE.BoxGeometry(2.42, 1.58, 2.42), MAT.marble);
  base2.position.y = 1.50; base2.castShadow = true; g.add(base2);
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rot) => {
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.92, 0.10), MAT.goldTrim);
    plaque.position.set(Math.sin(rot) * 1.22, 1.50, Math.cos(rot) * 1.22);
    plaque.rotation.y = rot; g.add(plaque);
    // V17.8 Inset crimson-lacquer Rococo cartouche panel & central gilded rosette
    const inset = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.66, 0.12), MAT.crimson);
    inset.position.set(Math.sin(rot) * 1.23, 1.50, Math.cos(rot) * 1.23);
    inset.rotation.y = rot; g.add(inset);
    const medDot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), MAT.goldTrim);
    medDot.position.set(Math.sin(rot) * 1.30, 1.50, Math.cos(rot) * 1.30); g.add(medDot);
  });
  // V13.2 Four Baroque Corner Scroll Volutes bracing the Obelisk Pedestal (巴洛克涡卷扶垛)
  [[-1.32, -1.32], [1.32, -1.32], [-1.32, 1.32], [1.32, 1.32]].forEach(([vx, vz]) => {
    const vol = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.13, 8, 12, Math.PI * 1.25), MAT.marble);
    vol.position.set(vx, 1.18, vz);
    vol.rotation.y = Math.atan2(vx, vz) + Math.PI / 2;
    g.add(vol);
    const vCap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), MAT.goldTrim);
    vCap.position.set(vx * 1.06, 1.56, vz * 1.06); g.add(vCap);
  });
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.28, 2.78), MAT.goldTrim);
  cornice.position.y = 2.38; g.add(cornice);

  // Four gilded bronze spheres supporting the tapered obelisk shaft
  [[-0.68, -0.68], [0.68, -0.68], [-0.68, 0.68], [0.68, 0.68]].forEach(([sx, sz]) => {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), MAT.goldTrim);
    orb.position.set(sx, 2.70, sz); g.add(orb);
  });

  // Tapered carved white-marble obelisk spire + turquoise medallions + golden collar & pyramidion
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.88, 5.4, 4).rotateY(Math.PI / 4), MAT.marble);
  shaft.position.y = 5.55; shaft.castShadow = true; g.add(shaft);
  const lowCollar = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 1.36), MAT.goldTrim);
  lowCollar.position.y = 3.22; g.add(lowCollar);
  const midCollar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.18, 1.12), MAT.goldTrim);
  midCollar.position.y = 5.15; g.add(midCollar);
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rot) => {
    const med = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 12).rotateX(Math.PI / 2), MAT.turquoiseTile);
    med.position.set(Math.sin(rot) * 0.56, 4.15, Math.cos(rot) * 0.56);
    med.rotation.y = rot; g.add(med);
    const medRim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.036, 6, 14), MAT.goldTrim);
    medRim.position.set(Math.sin(rot) * 0.58, 4.15, Math.cos(rot) * 0.58);
    medRim.rotation.y = rot; g.add(medRim);
  });
  // V17.8 Upper gilded neck collar & sunlit Baroque halo ring around obelisk finial
  const topCollar = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.84), MAT.goldTrim);
  topCollar.position.y = 7.98; g.add(topCollar);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.92, 4).rotateY(Math.PI / 4), MAT.goldTrim);
  cap.position.y = 8.7; g.add(cap);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), MAT.lantern);
  finial.position.y = 9.25; g.add(finial);
  const sunRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.036, 6, 16), MAT.goldTrim);
  sunRing.position.y = 9.25; g.add(sunRing);
  // V18.9 Upper turquoise-gold shaft medallions, 4 gilded shaft corner ribs & 8 radial sun-ray spikes on finial halo
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rot) => {
    const uMed = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.07, 10).rotateX(Math.PI / 2), MAT.turquoiseTile);
    uMed.position.set(Math.sin(rot) * 0.44, 6.55, Math.cos(rot) * 0.44);
    uMed.rotation.y = rot; g.add(uMed);
    const uRim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.028, 6, 12), MAT.goldTrim);
    uRim.position.set(Math.sin(rot) * 0.46, 6.55, Math.cos(rot) * 0.46);
    uRim.rotation.y = rot; g.add(uRim);
  });
  for (let sr = 0; sr < 8; sr++) {
    const sa = (sr / 8) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.24, 5), MAT.goldTrim);
    spike.position.set(Math.cos(sa) * 0.54, 9.25 + Math.sin(sa) * 0.54, 0);
    spike.rotation.z = sa - Math.PI / 2; g.add(spike);
  }
  addGlowHalo(ctx, g, 0, 9.25, 0, 0xffd07a, 1.57, 0.25);
  return g;
}

// V12.6 High-Poly Qing Imperial Gilded Bronze Tripod Brazier with Curved Legs, Twin Ears & Pierced Pagoda Lid (海晏堂御前鎏金三足双耳雕花大香炉高模)
function createQingImperialBrazier(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.16, 0.42, 8), MAT.marble);
  plinth.position.y = 0.21; plinth.castShadow = true; plinth.receiveShadow = true; g.add(plinth);
  const plinthCap = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.04, 0.12, 8), MAT.goldTrim);
  plinthCap.position.y = 0.46; g.add(plinthCap);

  // Three curved bronze beast legs
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.62, 8), MAT.bronze);
    leg.position.set(Math.cos(a) * 0.56, 0.78, Math.sin(a) * 0.56);
    leg.rotation.z = -Math.cos(a) * 0.18; leg.rotation.x = Math.sin(a) * 0.18;
    leg.castShadow = true; g.add(leg);
  }
  // Sculpted LatheGeometry cauldron belly & waist ring
  const bellyPts = [
    new THREE.Vector2(0.05, 0.0), new THREE.Vector2(0.68, 0.10),
    new THREE.Vector2(0.94, 0.42), new THREE.Vector2(0.88, 0.76),
    new THREE.Vector2(0.76, 0.92), new THREE.Vector2(0.92, 1.04)
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bellyPts, 18), MAT.bronze);
  bowl.position.y = 0.88; bowl.castShadow = true; g.add(bowl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.90, 0.075, 6, 18).rotateX(Math.PI / 2), MAT.goldTrim);
  rim.position.y = 1.92; g.add(rim);
  // Twin upright gilded dragon-ear handles
  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 6, 12, Math.PI * 1.2), MAT.goldTrim);
    ear.position.set(s * 0.94, 1.94, 0); ear.rotation.z = s > 0 ? -0.32 : 0.32; g.add(ear);
  });
  // Swept concave gilded pierced pagoda lid & lotus finial
  const lidPts = [
    new THREE.Vector2(0.86, 0.0), new THREE.Vector2(0.64, 0.24),
    new THREE.Vector2(0.32, 0.58), new THREE.Vector2(0.08, 0.84)
  ];
  const lid = new THREE.Mesh(new THREE.LatheGeometry(lidPts, 16), MAT.goldTrim);
  lid.position.y = 1.96; g.add(lid);
  const ember = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), MAT.lantern);
  ember.position.y = 2.86; g.add(ember);
  addGlowHalo(ctx, g, 0, 2.86, 0, 0xffaa42, 1.57, 0.27);
  return g;
}

// V8.3 Carved Baroque White-Marble Garden Bench (西洋楼雕花汉白玉长椅)
function createBaroqueMarbleBench(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 0.95), MAT.marble);
  seat.position.y = 0.68; seat.castShadow = true; seat.receiveShadow = true; g.add(seat);
  [-1.25, 1.25].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.62, 0.82), MAT.marble);
    leg.position.set(lx, 0.31, 0); leg.castShadow = true; g.add(leg);
    const scroll = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), MAT.goldTrim);
    scroll.position.set(lx, 0.85, 0.36); g.add(scroll);
  });
  return g;
}


// V12.6 High-Poly Double-Tier Qing Imperial Yellow Dragon Ceremonial Canopy (清宫双层明黄龙纹仪仗华盖高模)
function createQingImperialCanopy(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const silkMat = new THREE.MeshStandardMaterial({ color: 0xe2a82e, roughness: 0.42, metalness: 0.24, side: THREE.DoubleSide });
  const fringeMat = new THREE.MeshStandardMaterial({ color: 0x9e2218, roughness: 0.62, side: THREE.DoubleSide });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.64, 0.44, 10), MAT.marble);
  base.position.y = 0.22; base.castShadow = true; g.add(base);
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.05, 6, 14).rotateX(Math.PI / 2), MAT.goldTrim);
  baseRing.position.y = 0.44; g.add(baseRing);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.085, 5.05, 10), MAT.crimson);
  pole.position.y = 2.82; pole.castShadow = true; g.add(pole);
  [1.6, 3.2, 4.3].forEach((ry) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.025, 6, 12).rotateX(Math.PI / 2), MAT.goldTrim);
    band.position.y = ry; g.add(band);
  });

  // Lower & upper concave LatheGeometry Imperial yellow silk domes with double crimson-gold tassel skirts
  const lowerPts = [
    new THREE.Vector2(1.56, 0.0), new THREE.Vector2(1.18, 0.24),
    new THREE.Vector2(0.68, 0.54), new THREE.Vector2(0.18, 0.72)
  ];
  const dome1 = new THREE.Mesh(new THREE.LatheGeometry(lowerPts, 16), silkMat);
  dome1.position.y = 4.55; dome1.castShadow = true; g.add(dome1);
  const skirt1 = new THREE.Mesh(new THREE.CylinderGeometry(1.54, 1.58, 0.36, 16, 1, true), fringeMat);
  skirt1.position.y = 4.38; g.add(skirt1);
  const trim1 = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.042, 6, 18).rotateX(Math.PI / 2), MAT.goldTrim);
  trim1.position.y = 4.56; g.add(trim1);

  const upperPts = [
    new THREE.Vector2(0.98, 0.0), new THREE.Vector2(0.64, 0.22), new THREE.Vector2(0.08, 0.52)
  ];
  const dome2 = new THREE.Mesh(new THREE.LatheGeometry(upperPts, 14), silkMat);
  dome2.position.y = 5.22; g.add(dome2);
  const skirt2 = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.98, 0.22, 14, 1, true), fringeMat);
  skirt2.position.y = 5.12; g.add(skirt2);

  // Gilded pagoda-spire finial
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), MAT.goldTrim);
  finial.position.y = 5.84; g.add(finial);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 8), MAT.goldTrim);
  tip.position.y = 6.12; g.add(tip);
  addGlowHalo(ctx, g, 0, 5.88, 0, 0xffd072, 1.34, 0.23);
  return g;
}

// V25.3 Museum-Grade Qing Jesuit-Court Baroque Gilded Celestial Star-Chart Globe & Armillary (盛清圆明园西洋楼·乾隆御制巴洛克鎏金浑天赤道天球仪高模)
function createBaroqueCelestialGlobe(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b94c, roughness: 0.22, metalness: 0.90 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x4b3620, roughness: 0.36, metalness: 0.80 });
  const lapisMat = new THREE.MeshStandardMaterial({ color: 0x13325c, roughness: 0.34, metalness: 0.28 });

  // 1. Sculpted Baroque-Qing White-Marble Xumizuo Pedestal with Recessed Lapis-Gold Cartouches & Corner Volutes
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.18, 1.92), MAT.marble);
  step1.position.y = 0.09; step1.castShadow = true; step1.receiveShadow = true; g.add(step1);
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.16, 1.68), MAT.marble);
  step2.position.y = 0.26; step2.receiveShadow = true; g.add(step2);
  const baseFillet = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.04, 1.72), goldMat);
  baseFillet.position.y = 0.35; g.add(baseFillet);

  const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.92, 1.42), MAT.marble);
  shaft.position.y = 0.83; shaft.castShadow = true; g.add(shaft);
  // Four recessed lapis-enamel Baroque cartouche relief panels with gilded frames & central rosettes
  [
    [0, 0.83, 0.715, 0],
    [0, 0.83, -0.715, Math.PI],
    [0.715, 0.83, 0, Math.PI / 2],
    [-0.715, 0.83, 0, -Math.PI / 2]
  ].forEach(([px, py, pz, ry]) => {
    const panelGrp = new THREE.Group();
    panelGrp.position.set(px, py, pz);
    panelGrp.rotation.y = ry;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.68, 0.04), goldMat);
    panelGrp.add(frame);
    const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 0.055), lapisMat);
    panelGrp.add(inlay);
    const rosette = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 8, 16), goldMat);
    rosette.position.z = 0.036; panelGrp.add(rosette);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), goldMat);
    boss.scale.set(1, 1, 0.55); boss.position.z = 0.036; panelGrp.add(boss);
    g.add(panelGrp);
  });

  // Four corner S-curved Baroque volute scroll brackets
  for (let ci = 0; ci < 4; ci++) {
    const a = (ci / 4) * Math.PI * 2 + Math.PI / 4;
    const dx = Math.cos(a), dz = Math.sin(a);
    const volCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dx * 1.12, 0.36, dz * 1.12),
      new THREE.Vector3(dx * 1.04, 0.72, dz * 1.04),
      new THREE.Vector3(dx * 0.96, 1.06, dz * 0.96),
      new THREE.Vector3(dx * 1.08, 1.32, dz * 1.08)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(volCurve, 12, 0.062, 8, false), MAT.marble));
    const vBoss = new THREE.Mesh(new THREE.SphereGeometry(0.082, 8, 8), goldMat);
    vBoss.position.set(dx * 1.10, 1.32, dz * 1.10); g.add(vBoss);
  }

  // Overhanging carved Baroque marble cornice & gilded bronze top plate
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.16, 1.76), MAT.marble);
  cornice.position.y = 1.37; cornice.castShadow = true; g.add(cornice);
  const capGold = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.06, 1.82), goldMat);
  capGold.position.y = 1.48; g.add(capGold);

  // 2. Sculpted LatheGeometry Gilded-Bronze Pedestal Stem & 4 Baroque-Dragon Cradle Arms (四龙托海支架)
  const stemPts = [
    new THREE.Vector2(0.46, 0.00), new THREE.Vector2(0.40, 0.08),
    new THREE.Vector2(0.22, 0.16), new THREE.Vector2(0.16, 0.34),
    new THREE.Vector2(0.28, 0.48), new THREE.Vector2(0.18, 0.62),
    new THREE.Vector2(0.12, 0.72)
  ];
  const stem = new THREE.Mesh(new THREE.LatheGeometry(stemPts, 20), bronzeMat);
  stem.position.y = 1.51; stem.castShadow = true; g.add(stem);
  const stemRing = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.032, 8, 20).rotateX(Math.PI / 2), goldMat);
  stemRing.position.y = 1.99; g.add(stemRing);

  const globeCenterY = 2.66;
  for (let ai = 0; ai < 4; ai++) {
    const a = (ai / 4) * Math.PI * 2 + Math.PI / 4;
    const dx = Math.cos(a), dz = Math.sin(a);
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dx * 0.56, 1.52, dz * 0.56),
      new THREE.Vector3(dx * 0.88, 1.82, dz * 0.88),
      new THREE.Vector3(dx * 1.06, 2.24, dz * 1.06),
      new THREE.Vector3(dx * 0.96, globeCenterY - 0.04, dz * 0.96)
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 14, 0.052, 8, false), goldMat);
    arm.castShadow = true; g.add(arm);
    const claw = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), bronzeMat);
    claw.position.set(dx * 0.56, 1.54, dz * 0.56); g.add(claw);
  }

  // 3. Procedural 512x512 Graduated Horizon Ring (二十四山向刻度地平环)
  const hCanvas = document.createElement('canvas');
  hCanvas.width = 512; hCanvas.height = 512;
  const hc = hCanvas.getContext('2d');
  hc.fillStyle = '#c89b3c';
  hc.fillRect(0, 0, 512, 512);
  const hcx = 256, hcy = 256;
  hc.beginPath(); hc.arc(hcx, hcy, 250, 0, Math.PI * 2); hc.fillStyle = '#e5be62'; hc.fill();
  hc.beginPath(); hc.arc(hcx, hcy, 208, 0, Math.PI * 2); hc.fillStyle = '#2d2012'; hc.fill();
  const bearings = ['子','癸','丑','艮','寅','甲','卯','乙','辰','巽','巳','丙','午','丁','未','坤','申','庚','酉','辛','戌','乾','亥','壬'];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    hc.strokeStyle = i % 3 === 0 ? '#5c1814' : '#3a2410';
    hc.lineWidth = i % 3 === 0 ? 3 : 1.5;
    hc.beginPath();
    hc.moveTo(hcx + Math.cos(a) * 208, hcy + Math.sin(a) * 208);
    hc.lineTo(hcx + Math.cos(a) * (i % 3 === 0 ? 250 : 226), hcy + Math.sin(a) * (i % 3 === 0 ? 250 : 226));
    hc.stroke();
  }
  hc.font = 'bold 18px serif';
  hc.textAlign = 'center'; hc.textBaseline = 'middle';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
    hc.save();
    hc.translate(hcx + Math.cos(a) * 232, hcy + Math.sin(a) * 232);
    hc.rotate(a + Math.PI / 2);
    hc.fillStyle = i % 6 === 0 ? '#8e1410' : '#2a1808';
    hc.fillText(bearings[i], 0, 0);
    hc.restore();
  }
  const horizonTex = new THREE.CanvasTexture(hCanvas);
  horizonTex.colorSpace = THREE.SRGBColorSpace;
  const horizonMat = new THREE.MeshStandardMaterial({ map: horizonTex, roughness: 0.28, metalness: 0.72, side: THREE.DoubleSide });

  const horizonDisk = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.06, 40).rotateX(-Math.PI / 2), horizonMat);
  horizonDisk.position.y = globeCenterY + 0.025; g.add(horizonDisk);
  const horizonOuter = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.036, 8, 40).rotateX(Math.PI / 2), goldMat);
  horizonOuter.position.y = globeCenterY; g.add(horizonOuter);
  const horizonInner = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.024, 8, 36).rotateX(Math.PI / 2), bronzeMat);
  horizonInner.position.y = globeCenterY; g.add(horizonInner);

  // 4. Procedural 1024x512 Cloisonné Lapis-Blue Imperial Star-Chart Celestial Globe (赤道南北两总星图掐丝珐琅天球)
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 1024; sCanvas.height = 512;
  const sc = sCanvas.getContext('2d');
  const sGrad = sc.createLinearGradient(0, 0, 0, 512);
  sGrad.addColorStop(0, '#0a1d3d');
  sGrad.addColorStop(0.5, '#13376a');
  sGrad.addColorStop(1, '#0a1d3d');
  sc.fillStyle = sGrad;
  sc.fillRect(0, 0, 1024, 512);

  // Shimmering Milky Way swath (天河星带)
  sc.save();
  sc.strokeStyle = 'rgba(218, 200, 148, 0.22)';
  sc.lineWidth = 42;
  sc.beginPath();
  for (let x = 0; x <= 1024; x += 16) {
    const y = 256 + Math.sin((x / 1024) * Math.PI * 2 + 0.6) * 142;
    if (x === 0) sc.moveTo(x, y); else sc.lineTo(x, y);
  }
  sc.stroke();
  sc.restore();

  // Golden RA/Dec celestial coordinate grid (赤经赤纬网格)
  sc.strokeStyle = 'rgba(232, 192, 92, 0.42)';
  sc.lineWidth = 1.6;
  for (let i = 0; i < 24; i++) {
    const x = (i / 24) * 1024;
    sc.beginPath(); sc.moveTo(x, 0); sc.lineTo(x, 512); sc.stroke();
  }
  for (let j = 1; j < 8; j++) {
    const y = (j / 8) * 512;
    sc.lineWidth = j === 4 ? 3.5 : 1.5;
    sc.strokeStyle = j === 4 ? '#f2c962' : 'rgba(232, 192, 92, 0.42)';
    sc.beginPath(); sc.moveTo(0, y); sc.lineTo(1024, y); sc.stroke();
  }

  // Crimson-gold sinusoidal Ecliptic band (黄道圈)
  sc.strokeStyle = '#d94832';
  sc.lineWidth = 5;
  sc.beginPath();
  for (let x = 0; x <= 1024; x += 8) {
    const y = 256 - Math.sin((x / 1024) * Math.PI * 2) * 84;
    if (x === 0) sc.moveTo(x, y); else sc.lineTo(x, y);
  }
  sc.stroke();
  sc.strokeStyle = '#f8d878';
  sc.lineWidth = 2;
  sc.stroke();

  // 28 Chinese Lunar Mansions labels along celestial equator (二十八宿星官铭文)
  const xiu28 = '角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸';
  sc.font = 'bold 20px "Noto Serif CJK SC", serif';
  sc.fillStyle = '#fce08b';
  sc.textAlign = 'center'; sc.textBaseline = 'middle';
  for (let i = 0; i < 28; i++) {
    const x = ((i + 0.5) / 28) * 1024;
    sc.fillText(xiu28[i], x, 240);
  }

  // Crisp golden star constellations & connecting lines (星官连线与亮星)
  for (let c = 0; c < 18; c++) {
    const bx = ((c * 137 + 40) % 940) + 42;
    const by = ((c * 83 + 55) % 360) + 76;
    const pts = [];
    for (let s = 0; s < 5; s++) {
      const sx = bx + Math.cos(c + s * 1.3) * (18 + s * 8);
      const sy = by + Math.sin(c * 1.7 + s * 1.1) * (14 + s * 6);
      pts.push([sx, sy]);
    }
    sc.strokeStyle = 'rgba(255, 224, 130, 0.72)';
    sc.lineWidth = 1.6;
    sc.beginPath();
    pts.forEach(([px, py], idx) => (idx === 0 ? sc.moveTo(px, py) : sc.lineTo(px, py)));
    sc.stroke();
    pts.forEach(([px, py], idx) => {
      sc.fillStyle = idx % 2 === 0 ? '#fff2b8' : '#ffd25a';
      sc.beginPath(); sc.arc(px, py, idx === 0 ? 4.2 : 2.8, 0, Math.PI * 2); sc.fill();
    });
  }
  // Background starfield dust
  for (let k = 0; k < 220; k++) {
    const sx = (k * 263 + 17) % 1024;
    const sy = (k * 149 + 31) % 512;
    sc.fillStyle = k % 3 === 0 ? '#fff6cc' : 'rgba(255, 232, 160, 0.72)';
    sc.beginPath(); sc.arc(sx, sy, 1.2 + (k % 3) * 0.6, 0, Math.PI * 2); sc.fill();
  }

  const starTex = new THREE.CanvasTexture(sCanvas);
  starTex.colorSpace = THREE.SRGBColorSpace;
  const starGlobeMat = new THREE.MeshStandardMaterial({
    map: starTex, roughness: 0.24, metalness: 0.32,
    emissive: 0x163668, emissiveIntensity: 0.36
  });

  // 5. Rotating Armillary Meridian Rings, Polar Axis, Ecliptic Studs & Star-Chart Globe
  const rings = new THREE.Group();
  rings.position.y = globeCenterY;

  // Outer calibrated meridian ring + orthogonal colure ring
  const meridianRing = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.036, 10, 40), goldMat);
  meridianRing.castShadow = true; rings.add(meridianRing);
  const colureRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.026, 8, 36), bronzeMat);
  colureRing.rotation.y = Math.PI / 2; rings.add(colureRing);

  // Tilted Celestial Assembly (Beijing 39.9° polar tilt)
  const tiltedAssembly = new THREE.Group();
  tiltedAssembly.rotation.z = 0.56;
  // Polar axis rod & north/south gilded polar caps
  const polarAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.66, 8), goldMat);
  tiltedAssembly.add(polarAxis);
  [-0.56, 0.56].forEach((py) => {
    const pCap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), goldMat);
    pCap.scale.set(1.2, 0.6, 1.2); pCap.position.y = py; tiltedAssembly.add(pCap);
  });
  // Equatorial ring & inclined ecliptic ring with 12 zodiac gilded bosses
  const eqRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.028, 8, 36).rotateX(Math.PI / 2), goldMat);
  tiltedAssembly.add(eqRing);
  const ecRing = new THREE.Mesh(new THREE.TorusGeometry(0.70, 0.026, 8, 36).rotateX(Math.PI / 2 + 0.41), bronzeMat);
  tiltedAssembly.add(ecRing);
  for (let zi = 0; zi < 12; zi++) {
    const za = (zi / 12) * Math.PI * 2;
    const zBoss = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), goldMat);
    zBoss.position.set(Math.cos(za) * 0.72, 0, Math.sin(za) * 0.72);
    tiltedAssembly.add(zBoss);
  }
  // Cloisonné Lapis-Blue Star-Chart Globe
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.56, 32, 24), starGlobeMat);
  core.castShadow = true; tiltedAssembly.add(core);
  rings.add(tiltedAssembly);

  // Apex Baroque gilded flame finial atop meridian ring
  const apexBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.08, 12), goldMat);
  apexBase.position.y = 0.86; rings.add(apexBase);
  const apexPearl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), MAT.lantern);
  apexPearl.position.y = 0.96; rings.add(apexPearl);
  const apexSpire = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 8), goldMat);
  apexSpire.position.y = 1.12; rings.add(apexSpire);

  g.add(rings);
  addGlowHalo(ctx, g, 0, globeCenterY + 0.12, 0, 0x8cc8ff, 1.35, 0.18);
  g.rings = rings;
  return g;
}

// V9.3 Qing Imperial Fuhai Lake Dragon Pleasure Barge (盛清圆明园福海龙舟御舫)
function createV93FuhaiImperialBarge(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.35, 13.8), MAT.crimson);
  hull.position.y = 0.55; hull.castShadow = true; g.add(hull);
  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.24, 14.0), MAT.goldTrim);
  goldTrim.position.y = 1.25; g.add(goldTrim);

  // Sculpted Golden Dragon Bow Proscenium
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 2.2, 8), MAT.goldTrim);
  neck.rotation.x = 0.42; neck.position.set(0, 1.65, 7.6); g.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 1.25), MAT.goldTrim);
  head.position.set(0, 2.62, 8.25); g.add(head);

  // Two-tier Imperial Yellow-Glazed Pavilion Cabin
  const cabin1 = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.1, 7.8), MAT.palaceWall);
  cabin1.position.set(0, 2.35, -0.4); cabin1.castShadow = true; g.add(cabin1);
  const winL = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.25), MAT.windowGlow);
  winL.rotation.y = -Math.PI / 2; winL.position.set(-1.68, 2.38, -0.4); g.add(winL);
  const winR = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.25), MAT.windowGlow);
  winR.rotation.y = Math.PI / 2; winR.position.set(1.68, 2.38, -0.4); g.add(winR);

  const roof1 = createCurvedChineseRoof(ctx, 4.3, 8.8, 1.0, MAT.goldTile, MAT.goldTrim);
  roof1.position.set(0, 3.45, -0.4); g.add(roof1);

  const cabin2 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.65, 5.0), MAT.palaceWall);
  cabin2.position.set(0, 4.65, -0.4); g.add(cabin2);
  const roof2 = createCurvedChineseRoof(ctx, 3.3, 5.8, 0.95, MAT.goldTile, MAT.goldTrim);
  roof2.position.set(0, 5.55, -0.4); g.add(roof2);

  // Glowing Imperial Lanterns on bow and stern
  [[0, 2.8, 6.2], [0, 2.9, -6.4]].forEach(([lx, ly, lz]) => {
    const lan = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), MAT.lantern);
    lan.position.set(lx, ly, lz); g.add(lan);
    addGlowHalo(ctx, g, lx, ly, lz, 0xffaa3e, 1.79, 0.32);
  });

  // Soft water ripple ring beneath barge
  const wake = new THREE.Mesh(
    new THREE.RingGeometry(2.5, 3.3, 20),
    new THREE.MeshBasicMaterial({ color: 0xe4f2f8, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
  );
  wake.rotation.x = -Math.PI / 2;
  wake.scale.set(1.0, 2.8, 1.0);
  wake.position.y = 0.05;
  g.add(wake);

  return g;
}

// V12.6 High-Poly Sino-European Rococo Lathe Tiered Marble Fountain Urn with 6 Cascading Water Arcs (西洋楼洛可可叠水大理石喷泉高模)
function createV93RococoFountainUrn(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Sculpted LatheGeometry Rococo marble pedestal & lower basin
  const pedPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(1.24, 0.04),
    new THREE.Vector2(1.12, 0.36), new THREE.Vector2(0.56, 0.52),
    new THREE.Vector2(0.36, 0.88), new THREE.Vector2(0.48, 1.18),
    new THREE.Vector2(1.26, 1.56), new THREE.Vector2(1.18, 1.72)
  ];
  const lower = new THREE.Mesh(new THREE.LatheGeometry(pedPts, 18), MAT.marble);
  lower.castShadow = true; lower.receiveShadow = true; g.add(lower);
  const rim1 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.06, 6, 20).rotateX(Math.PI / 2), MAT.goldTrim);
  rim1.position.y = 1.72; g.add(rim1);

  const waterMat = new THREE.MeshBasicMaterial({ color: 0xa8e8f8, transparent: true, opacity: 0.74 });
  const water1 = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.05, 18), waterMat);
  water1.position.y = 1.69; g.add(water1);

  // Upper baluster stem & gilded scalloped upper bowl
  const upperPts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.28, 0.08),
    new THREE.Vector2(0.18, 0.42), new THREE.Vector2(0.66, 0.76), new THREE.Vector2(0.62, 0.86)
  ];
  const upper = new THREE.Mesh(new THREE.LatheGeometry(upperPts, 16), MAT.marble);
  upper.position.y = 1.68; g.add(upper);
  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.045, 6, 16).rotateX(Math.PI / 2), MAT.goldTrim);
  rim2.position.y = 2.54; g.add(rim2);

  // Six curved cascading water arcs falling from upper bowl into lower basin
  const arcMat = new THREE.MeshBasicMaterial({ color: 0xdcf8ff, transparent: true, opacity: 0.62 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.56, 2.52, Math.sin(a) * 0.56),
      new THREE.Vector3(Math.cos(a) * 0.84, 2.28, Math.sin(a) * 0.84),
      new THREE.Vector3(Math.cos(a) * 0.96, 1.70, Math.sin(a) * 0.96)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 8, 0.028, 5, false), arcMat));
  }

  // V22.0 Multi-strand translucent Rococo water spray crown
  const plume = new THREE.Group();
  plume.position.y = 2.55;
  const urnSprayMat = new THREE.MeshStandardMaterial({
    color: 0xdaf4ff, emissive: 0x72ccf5, emissiveIntensity: 0.45,
    transparent: true, opacity: 0.54, roughness: 0.12, depthWrite: false
  });
  const urnCore = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.055, 1.15, 8), urnSprayMat);
  urnCore.position.y = 0.58; plume.add(urnCore);
  for (let ui = 0; ui < 6; ui++) {
    const a = (ui / 6) * Math.PI * 2;
    const sc = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.05, 0),
      new THREE.Vector3(Math.cos(a) * 0.28, 1.25, Math.sin(a) * 0.28),
      new THREE.Vector3(Math.cos(a) * 0.58, 0.05, Math.sin(a) * 0.58)
    );
    plume.add(new THREE.Mesh(new THREE.TubeGeometry(sc, 10, 0.022, 5, false), urnSprayMat));
  }
  g.add(plume);
  g.userData.plume = plume;
  return g;
}

// V24.2 Museum-Grade Imperial Garden Displaying Blue-Emerald Peacock with 45-Feather Multi-Tier Fan (圆明园御苑开屏蓝孔雀高模)
function createV93ImperialPeacock(ctx) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  const sapphireNeck = new THREE.MeshStandardMaterial({ color: 0x0e4692, roughness: 0.24, metalness: 0.48 });
  const tealMat = new THREE.MeshStandardMaterial({ color: 0x116a78, roughness: 0.28, metalness: 0.38 });
  const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x198b5f, roughness: 0.32, metalness: 0.30, side: THREE.DoubleSide });
  const jadePlumeMat = new THREE.MeshStandardMaterial({ color: 0x26a672, roughness: 0.34, metalness: 0.26, side: THREE.DoubleSide });
  const wingBronzeMat = new THREE.MeshStandardMaterial({ color: 0x7c5c34, roughness: 0.42, metalness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe8b84c, roughness: 0.22, metalness: 0.86 });
  const ocellusBlue = new THREE.MeshStandardMaterial({ color: 0x1544b8, roughness: 0.22, metalness: 0.55 });
  const ocellusCore = new THREE.MeshStandardMaterial({ color: 0x1a0e38, roughness: 0.16, metalness: 0.45 });
  const cheekWhite = new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.42, metalness: 0.04 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x100e10, roughness: 0.12, metalness: 0.35 });

  // 1. Carved Octagonal Baroque White-Marble Pedestal with Gilded Waist & Cornice (汉白玉八角须弥莲座)
  const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.80, 0.14, 8), MAT.marble);
  pedBase.position.y = 0.07; pedBase.castShadow = true; pedBase.receiveShadow = true; g.add(pedBase);
  const pedWaist = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.18, 8), MAT.marble);
  pedWaist.position.y = 0.23; pedWaist.castShadow = true; g.add(pedWaist);
  const pedBand = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.024, 6, 8).rotateX(Math.PI / 2), goldMat);
  pedBand.position.y = 0.23; g.add(pedBand);
  const pedTop = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.62, 0.10, 8), MAT.marble);
  pedTop.position.y = 0.37; pedTop.castShadow = true; g.add(pedTop);

  // 2. Sculpted Avian Legs with Thighs, Tarsi & Splayed 4-Toed Claws (解剖双足与分趾爪)
  [-0.13, 0.13].forEach((lx) => {
    const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), tealMat);
    thigh.scale.set(0.85, 1.35, 0.95);
    thigh.position.set(lx, 0.82, 0.06); g.add(thigh);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.38, 8), goldMat);
    leg.position.set(lx, 0.60, 0.06); leg.castShadow = true; g.add(leg);
    [-0.45, 0, 0.45].forEach((ta) => {
      const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.015, 0.15, 6).rotateX(Math.PI / 2), goldMat);
      toe.position.set(lx + Math.sin(ta) * 0.065, 0.43, 0.06 + Math.cos(ta) * 0.065);
      toe.rotation.y = ta; g.add(toe);
    });
    const rearToe = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.014, 0.09, 6).rotateX(Math.PI / 2), goldMat);
    rearToe.position.set(lx, 0.43, 0.0); g.add(rearToe);
  });

  // 3. Sculpted LatheGeometry Iridescent Peacock Torso & Layered Folded Wings (孔雀蓝翠躯干与叠羽双翼)
  const bodyPts = [
    new THREE.Vector2(0.01, -0.44),
    new THREE.Vector2(0.18, -0.34),
    new THREE.Vector2(0.30, -0.10),
    new THREE.Vector2(0.32, 0.16),
    new THREE.Vector2(0.24, 0.38),
    new THREE.Vector2(0.12, 0.48),
    new THREE.Vector2(0.01, 0.52)
  ];
  const bodyGeo = new THREE.LatheGeometry(bodyPts, 20);
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, sapphireNeck);
  body.scale.set(0.88, 0.92, 1.0);
  body.position.set(0, 0.96, 0.10);
  body.rotation.x = -0.18;
  body.castShadow = true;
  g.add(body);

  // Layered bronze-and-teal folded wings hugging both flanks
  [-1, 1].forEach((s) => {
    const wingUpper = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), tealMat);
    wingUpper.scale.set(0.32, 0.72, 1.32);
    wingUpper.position.set(s * 0.24, 1.00, 0.08);
    wingUpper.rotation.set(-0.16, s * 0.14, s * 0.16);
    g.add(wingUpper);
    for (let wi = 0; wi < 3; wi++) {
      const feather = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), wi === 0 ? goldMat : wingBronzeMat);
      feather.scale.set(0.24, 0.40, 1.55);
      feather.position.set(s * (0.25 - wi * 0.025), 0.96 - wi * 0.04, -0.04 - wi * 0.08);
      feather.rotation.set(-0.22, s * 0.12, s * 0.14);
      g.add(feather);
    }
  });

  // 4. Tapered Iridescent Sapphire S-Curved Neck, White Cheek Markings & 5-Plume Royal Crown (孔雀颈首与五羽凤冠)
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.08, 0.34),
    new THREE.Vector3(0, 1.32, 0.46),
    new THREE.Vector3(0, 1.58, 0.38),
    new THREE.Vector3(0, 1.72, 0.42)
  ]);
  const nSegs = 12;
  for (let ni = 0; ni < nSegs; ni++) {
    const p0 = neckCurve.getPoint(ni / nSegs);
    const p1 = neckCurve.getPoint((ni + 1) / nSegs);
    const r0 = 0.092 * (1 - (ni / nSegs) * 0.36);
    const r1 = 0.092 * (1 - ((ni + 1) / nSegs) * 0.36);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, p0.distanceTo(p1) * 1.12, 10), sapphireNeck);
    seg.position.copy(p0).lerp(p1, 0.5);
    seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
    seg.castShadow = true;
    g.add(seg);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), sapphireNeck);
  head.scale.set(0.86, 0.90, 1.18);
  head.position.set(0, 1.75, 0.44); g.add(head);
  [-1, 1].forEach((s) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), cheekWhite);
    cheek.scale.set(0.45, 0.72, 1.15);
    cheek.position.set(s * 0.082, 1.74, 0.48); g.add(cheek);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), eyeMat);
    eye.position.set(s * 0.094, 1.76, 0.50); g.add(eye);
  });
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.030, 0.16, 7).rotateX(Math.PI / 2), goldMat);
  beak.position.set(0, 1.73, 0.60); g.add(beak);

  // Five delicate fanned golden-tipped crown aigrettes (五羽鎏金冠羽)
  [-0.08, -0.04, 0, 0.04, 0.08].forEach((cx, idx) => {
    const h = 0.22 + (idx === 2 ? 0.05 : (Math.abs(idx - 2) === 1 ? 0.025 : 0));
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, h, 5), goldMat);
    stem.position.set(cx, 1.88 + h * 0.25, 0.40);
    stem.rotation.z = -cx * 3.4; g.add(stem);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 7, 6), idx % 2 === 0 ? goldMat : tealMat);
    tip.scale.set(1.0, 1.25, 0.55);
    tip.position.set(cx * 2.0, 1.88 + h * 0.72, 0.40); g.add(tip);
  });

  // 5. True Multi-Tier 3D Radial Feather Fan (45 Individual Sculpted Plumes & 4-Layer Ocelli — NO Flat Circle!)
  const fan = new THREE.Group();
  fan.position.set(0, 1.02, -0.18);

  // Subtle translucent emerald-filigree backing arch tying the feather shafts together
  const fanCore = new THREE.Mesh(new THREE.CircleGeometry(0.46, 18, -Math.PI * 0.08, Math.PI * 1.16), tealMat);
  fanCore.position.z = -0.03;
  fan.add(fanCore);

  const shaftGeo = new THREE.CylinderGeometry(0.008, 0.014, 1.0, 5);
  const vaneGeo = new THREE.SphereGeometry(0.11, 8, 6);
  vaneGeo.scale(1.0, 2.25, 0.16);
  const oGoldGeo = new THREE.SphereGeometry(0.082, 10, 8);
  oGoldGeo.scale(1.0, 1.24, 0.22);
  const oEmerGeo = new THREE.SphereGeometry(0.062, 10, 8);
  oEmerGeo.scale(1.0, 1.22, 0.26);
  const oBlueGeo = new THREE.SphereGeometry(0.044, 8, 6);
  oBlueGeo.scale(1.0, 1.20, 0.30);
  const oCoreGeo = new THREE.SphereGeometry(0.024, 8, 6);
  oCoreGeo.scale(1.0, 1.18, 0.34);

  const tiers = [
    { count: 17, len: 1.32, zOff: -0.05, vaneMat: emeraldMat, scale: 1.04, arcStart: -0.12, arcSpan: Math.PI + 0.24 },
    { count: 13, len: 0.98, zOff: 0.00,  vaneMat: jadePlumeMat, scale: 0.90, arcStart: -0.06, arcSpan: Math.PI + 0.12 },
    { count: 9,  len: 0.66, zOff: 0.05,  vaneMat: tealMat, scale: 0.76, arcStart: 0.04, arcSpan: Math.PI - 0.08 }
  ];

  tiers.forEach((tier) => {
    for (let i = 0; i < tier.count; i++) {
      const a = tier.arcStart + (i / (tier.count - 1)) * tier.arcSpan;
      const dx = Math.cos(a), dy = Math.sin(a);
      const rotZ = a - Math.PI / 2;

      // Golden-bronze feather shaft (羽轴)
      const shaft = new THREE.Mesh(shaftGeo, goldMat);
      shaft.scale.set(1, tier.len * 0.92, 1);
      shaft.position.set(dx * tier.len * 0.46, dy * tier.len * 0.46, tier.zOff - 0.01);
      shaft.rotation.z = rotZ;
      fan.add(shaft);

      // Lance-shaped iridescent emerald plume tip (翠羽羽片)
      const tipR = tier.len * 0.84;
      const vane = new THREE.Mesh(vaneGeo, tier.vaneMat);
      vane.scale.setScalar(tier.scale);
      vane.position.set(dx * tipR, dy * tipR, tier.zOff);
      vane.rotation.z = rotZ;
      vane.castShadow = true;
      fan.add(vane);

      // 4-Layer concentric peacock ocellus (金-翠-宝蓝-紫黑四重眼斑)
      const eyeR = tier.len * 0.92;
      const oG = new THREE.Mesh(oGoldGeo, goldMat);
      oG.scale.setScalar(tier.scale);
      oG.position.set(dx * eyeR, dy * eyeR, tier.zOff + 0.022);
      oG.rotation.z = rotZ;
      fan.add(oG);

      const oE = new THREE.Mesh(oEmerGeo, jadePlumeMat);
      oE.scale.setScalar(tier.scale);
      oE.position.set(dx * eyeR, dy * eyeR, tier.zOff + 0.034);
      oE.rotation.z = rotZ;
      fan.add(oE);

      const oB = new THREE.Mesh(oBlueGeo, ocellusBlue);
      oB.scale.setScalar(tier.scale);
      oB.position.set(dx * eyeR, dy * eyeR, tier.zOff + 0.044);
      oB.rotation.z = rotZ;
      fan.add(oB);

      const oC = new THREE.Mesh(oCoreGeo, ocellusCore);
      oC.scale.setScalar(tier.scale);
      oC.position.set(dx * eyeR, dy * eyeR, tier.zOff + 0.052);
      oC.rotation.z = rotZ;
      fan.add(oC);
    }
  });

  g.add(fan);
  g.userData.fan = fan;
  return g;
}

export function buildHallYuanmingyuan(ctx, root) {
  const { MAT, registerLantern, activeUpdaters } = ctx;

  // Shimmering GLSL Fuhai Lake surrounding the Haiyantang Marble Island (福海碧波)
  root.add(createShaderWater(ctx, 280, 280, 0x163242, 0x2f5f70));

  // Grand White Marble Island Terrace with Wet Reflective Courtyard
  const islandBase = new THREE.Mesh(new THREE.BoxGeometry(74, 2.4, 62), MAT.marble);
  islandBase.position.set(0, 0.4, -8); islandBase.receiveShadow = true; root.add(islandBase);
  const courtTop = new THREE.Mesh(new THREE.PlaneGeometry(72, 60).rotateX(-Math.PI / 2), createWetStreetMat(ctx, 0x625f5a));
  courtTop.position.set(0, 1.62, -8); courtTop.receiveShadow = true; root.add(courtTop);
  const rg = new THREE.Group(); rg.position.set(0, 0, -8);
  addTerraceRailing(ctx, rg, 73, 61, 1.62, MAT.marble); root.add(rg);

  // Carved Stone Arch Bridge crossing Fuhai Lake to the Island
  const bridge = createStoneArchBridge(ctx, 18, 6.2, 2.6, MAT.marble, MAT.marble);
  bridge.position.set(0, 0.2, 31.5); bridge.rotation.y = Math.PI / 2; root.add(bridge);

  // Sino-European Baroque Haiyantang Palace + Twin Sweeping Marble Grand Staircases
  const palace = createHaiyantangPalace(ctx);
  palace.position.set(0, 1.62, -23.5); root.add(palace);
  [-1, 1].forEach((side) => {
    const stair = createCurvedBaroqueStaircase(ctx, side);
    stair.position.set(0, 1.62, -6.5); root.add(stair);
  });

  // === ICONIC 12-ZODIAC BRONZE WATER-CLOCK FOUNTAIN (十二生肖兽首水力喷泉) ===
  const basinZ = 2.0;
  // V15.9 Carved Baroque White Marble Fountain Pool Rim with Gilded Trim, Outer Pilasters & Finial Orbs (海晏堂汉白玉雕花水池池壁)
  const basinRim = new THREE.Mesh(new THREE.CylinderGeometry(10.6, 11.4, 1.15, 40, 1, true), MAT.marble);
  basinRim.position.set(0, 2.18, basinZ); root.add(basinRim);
  const basinCap = new THREE.Mesh(new THREE.TorusGeometry(10.6, 0.36, 10, 40), MAT.marble);
  basinCap.rotation.x = Math.PI / 2; basinCap.position.set(0, 2.75, basinZ); root.add(basinCap);
  const basinPlinth = new THREE.Mesh(new THREE.TorusGeometry(11.42, 0.24, 8, 40), MAT.marble);
  basinPlinth.rotation.x = Math.PI / 2; basinPlinth.position.set(0, 1.72, basinZ); root.add(basinPlinth);
  const basinGoldLip = new THREE.Mesh(new THREE.TorusGeometry(10.28, 0.085, 8, 48), MAT.goldTrim);
  basinGoldLip.rotation.x = Math.PI / 2; basinGoldLip.position.set(0, 2.66, basinZ); root.add(basinGoldLip);
  const basinOuterGold = new THREE.Mesh(new THREE.TorusGeometry(11.02, 0.065, 6, 48), MAT.goldTrim);
  basinOuterGold.rotation.x = Math.PI / 2; basinOuterGold.position.set(0, 2.38, basinZ); root.add(basinOuterGold);
  // 16 Baroque carved marble pilasters with gilded scroll medallions around outer basin wall
  for (let bp = 0; bp < 16; bp++) {
    const ba = (bp / 16) * Math.PI * 2;
    const bx = Math.cos(ba) * 11.05, bz = basinZ + Math.sin(ba) * 11.05;
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.16, 0.42), MAT.marble);
    pil.position.set(bx, 2.22, bz); pil.rotation.y = -ba; root.add(pil);
    const med = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), MAT.goldTrim);
    med.scale.set(0.6, 1.0, 1.0);
    med.position.set(Math.cos(ba) * 11.30, 2.26, basinZ + Math.sin(ba) * 11.30); root.add(med);
    if (bp % 2 === 0) {
      const finialOrb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), MAT.goldTrim);
      finialOrb.position.set(Math.cos(ba) * 10.65, 3.16, basinZ + Math.sin(ba) * 10.65); root.add(finialOrb);
    }
  }

  // Turquoise Glowing Fountain Pool Water Surface
  const poolMat = new THREE.MeshStandardMaterial({
    color: 0x3ba6b8, emissive: 0x164a5c, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.35
  });
  const poolWater = new THREE.Mesh(new THREE.CircleGeometry(10.4, 40).rotateX(-Math.PI / 2), poolMat);
  poolWater.position.set(0, 2.45, basinZ); root.add(poolWater);

  // V15.9 Sculpted Baroque Giant Clam-Shell Tiered Waterfall Pedestal (巴洛克雕花巨贝叠水喷泉台)
  const centerPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(2.75, 0.16),
    new THREE.Vector2(1.48, 0.92),
    new THREE.Vector2(2.58, 1.78),
    new THREE.Vector2(1.16, 2.38),
    new THREE.Vector2(1.78, 2.88),
    new THREE.Vector2(0.01, 2.88)
  ];
  const centerPed = new THREE.Mesh(new THREE.LatheGeometry(centerPts, 28), MAT.marble);
  centerPed.position.set(0, 2.1, basinZ); root.add(centerPed);

  // Gilded Baroque Shell Rim Rings, 16 Radial Clam-Shell Scallop Flutes & 8 Scroll Volute Brackets
  [
    { r: 2.62, y: 3.88, t: 0.085 },
    { r: 1.80, y: 4.98, t: 0.075 },
    { r: 0.72, y: 5.04, t: 0.08 }
  ].forEach((rg) => {
    const tr = new THREE.Mesh(new THREE.TorusGeometry(rg.r, rg.t, 8, 32), MAT.goldTrim);
    tr.rotation.x = Math.PI / 2; tr.position.set(0, rg.y, basinZ); root.add(tr);
  });
  for (let sf = 0; sf < 16; sf++) {
    const sa = (sf / 16) * Math.PI * 2;
    const cs = Math.cos(sa), sn = Math.sin(sa);
    const lowFluteCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cs * 1.48, 3.05, basinZ + sn * 1.48),
      new THREE.Vector3(cs * 2.18, 3.45, basinZ + sn * 2.18),
      new THREE.Vector3(cs * 2.68, 3.92, basinZ + sn * 2.68)
    ]);
    const lowFlute = new THREE.Mesh(new THREE.TubeGeometry(lowFluteCurve, 7, 0.075, 6, false), sf % 2 === 0 ? MAT.goldTrim : MAT.marble);
    root.add(lowFlute);
    const topFluteCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cs * 1.15, 4.46, basinZ + sn * 1.15),
      new THREE.Vector3(cs * 1.56, 4.72, basinZ + sn * 1.56),
      new THREE.Vector3(cs * 1.84, 5.02, basinZ + sn * 1.84)
    ]);
    const topFlute = new THREE.Mesh(new THREE.TubeGeometry(topFluteCurve, 6, 0.055, 5, false), MAT.goldTrim);
    root.add(topFlute);
    if (sf % 2 === 0) {
      const volute = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.065, 6, 12, Math.PI * 1.25), MAT.goldTrim);
      volute.position.set(cs * 1.82, 3.32, basinZ + sn * 1.82);
      volute.rotation.y = -sa; root.add(volute);
    }
  }
  const nozzleCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 0.56, 12), MAT.goldTrim);
  nozzleCrown.position.set(0, 5.18, basinZ); root.add(nozzleCrown);

  // Translucent Shimmering Water Jet Material
  const waterArcMat = new THREE.MeshStandardMaterial({
    color: 0xdff6ff, emissive: 0x82d8ff, emissiveIntensity: 0.72,
    transparent: true, opacity: 0.78, roughness: 0.1
  });
  // 8 Secondary Cascading Waterfall Arcs spilling from upper clam-shell bowl down into the pool (八股贝壳溢流叠水弧)
  for (let ca = 0; ca < 8; ca++) {
    const ang = (ca / 8) * Math.PI * 2 + Math.PI / 8;
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const spillCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(cs * 1.76, 4.96, basinZ + sn * 1.76),
      new THREE.Vector3(cs * 2.95, 4.42, basinZ + sn * 2.95),
      new THREE.Vector3(cs * 3.65, 2.50, basinZ + sn * 3.65)
    );
    const spill = new THREE.Mesh(new THREE.TubeGeometry(spillCurve, 12, 0.058, 6, false), waterArcMat);
    root.add(spill);
  }

  // V22.0 Grand Multi-Strand Imperial Cascading Water Crown (圆明园十二生肖大水法凌空喷珠玉柱)
  const plume = new THREE.Group();
  plume.position.set(0, 5.15, basinZ);
  const plumeMat = new THREE.MeshStandardMaterial({
    color: 0xdcf6ff, emissive: 0x7ad2f8, emissiveIntensity: 0.46,
    transparent: true, opacity: 0.58, roughness: 0.12, depthWrite: false
  });
  const centralColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.16, 4.4, 10), plumeMat);
  centralColumn.position.y = 2.2; plume.add(centralColumn);
  // 8 soaring upper parabolic arcs + 8 mid-tier spray arcs arching gracefully into the clam-shell basin
  for (let pi = 0; pi < 8; pi++) {
    const a = (pi / 8) * Math.PI * 2;
    const upperArc = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.25, 0),
      new THREE.Vector3(Math.cos(a) * 0.82, 4.85, Math.sin(a) * 0.82),
      new THREE.Vector3(Math.cos(a) * 1.85, -0.15, Math.sin(a) * 1.85)
    );
    plume.add(new THREE.Mesh(new THREE.TubeGeometry(upperArc, 14, 0.048, 6, false), plumeMat));
    const a2 = a + Math.PI / 8;
    const midArc = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.18, 0),
      new THREE.Vector3(Math.cos(a2) * 1.15, 2.85, Math.sin(a2) * 1.15),
      new THREE.Vector3(Math.cos(a2) * 2.25, -0.18, Math.sin(a2) * 2.25)
    );
    plume.add(new THREE.Mesh(new THREE.TubeGeometry(midArc, 12, 0.038, 6, false), plumeMat));
  }
  root.add(plume);
  addGlowHalo(ctx, root, 0, 6.2, basinZ, 0x9ce2ff, 2.91, 0.23);

  // 12 Sculpted Bronze Zodiac Statues in Two Symmetrical Curved Arcs (左右各六尊 · 正午齐喷)
  const arcs = [];
  const sprays = [];
  for (let i = 0; i < 12; i++) {
    const isLeft = i < 6;
    const localIdx = isLeft ? i : i - 6; // 0..5
    const t = localIdx / 5; // 0..1
    const arcAng = (isLeft ? Math.PI * 0.68 : Math.PI * 0.32) + (isLeft ? 1 : -1) * (t * Math.PI * 0.64);
    const sx = Math.cos(arcAng) * 9.3;
    const sz = basinZ + Math.sin(arcAng) * 7.8;

    const statue = createZodiacStatue(ctx, i);
    statue.position.set(sx, 1.62, sz);
    statue.lookAt(0, 1.62, basinZ);
    root.add(statue);

    // Real Parabolic Water Arc (TubeGeometry along QuadraticBezierCurve3) from Zodiac Mouth to Center Basin!
    const mouthPos = new THREE.Vector3(sx * 0.94, 4.55, basinZ + (sz - basinZ) * 0.94);
    const midPeak = new THREE.Vector3(sx * 0.48, 6.45 + (i % 2) * 0.35, basinZ + (sz - basinZ) * 0.48);
    const targetPos = new THREE.Vector3(sx * 0.14, 4.75, basinZ + (sz - basinZ) * 0.14);
    const curve = new THREE.QuadraticBezierCurve3(mouthPos, midPeak, targetPos);
    const arcMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.085, 8, false), waterArcMat);
    root.add(arcMesh);
    arcs.push({ mesh: arcMesh, phase: i * 0.55 });

    // Splash mist halo at impact point
    const splash = addGlowHalo(ctx, root, targetPos.x, targetPos.y + 0.3, targetPos.z, 0xc8f0ff, 1.05, 0.18);
    sprays.push({ sprite: splash, phase: i * 0.8 });
  }

  // Flanking Garden Cypress Topiaries & Palace Lanterns
  [[-24, 6], [-24, -8], [24, 6], [24, -8], [-16, 15], [16, 15]].forEach(([tx, tz]) => {
    const cyp = createGardenCypress(ctx, 1.15);
    cyp.position.set(tx, 1.62, tz); root.add(cyp);
  });
  [-14, 14].forEach((lx) => {
    registerLantern(root, lx, 6.5, 11, 1.7, 28, 0xffaa44);
    addGlowHalo(ctx, root, lx, 6.5, 11, 0xff9a38, 2.13, 0.29);
  });

  // Animated water-clock fountain pressure pulse & central plume shimmer
  activeUpdaters.push((t) => {
    plume.scale.set(0.92 + Math.sin(t * 5.2) * 0.1, 0.9 + Math.sin(t * 4.1) * 0.14, 0.92 + Math.sin(t * 5.2) * 0.1);
    arcs.forEach((a) => {
      const pulse = 0.88 + Math.sin(t * 3.8 + a.phase) * 0.14;
      a.mesh.scale.set(1, pulse, 1);
    });
    sprays.forEach((s) => {
      const sc = 1.5 + Math.sin(t * 5.5 + s.phase) * 0.4;
      s.sprite.scale.set(sc, sc, 1);
    });
  });

  // V6.2 Baroque Marble Lamp Posts, Floral Urns & Flanking Baroque Archways (西洋楼雕花灯柱与花门)
  [[-14, -2], [14, -2], [-14, 11], [14, 11]].forEach(([lx, lz]) => {
    const lp = createBaroqueLampPost(ctx);
    lp.position.set(lx, 1.62, lz); root.add(lp);
  });
  [[-18, 4.5], [18, 4.5], [-10, 14.5], [10, 14.5]].forEach(([ux, uz]) => {
    const urn = createBaroqueMarbleUrn(ctx);
    urn.position.set(ux, 1.62, uz); root.add(urn);
  });
  [-23.5, 23.5].forEach((ax) => {
    const arch = createBaroqueArchway(ctx);
    arch.position.set(ax, 1.62, -2.5);
    arch.rotation.y = ax < 0 ? Math.PI / 2 : -Math.PI / 2;
    root.add(arch);
  });

  // V6.2 Shimmering Animated Fountain Water-Droplet Spray Particles (喷泉飞溅水珠粒子)
  const dropCount = 140;
  const dropGeo = new THREE.BufferGeometry();
  const dropPos = new Float32Array(dropCount * 3);
  const dropPhase = new Float32Array(dropCount);
  const dropAng = new Float32Array(dropCount);
  for (let i = 0; i < dropCount; i++) {
    dropPhase[i] = Math.random();
    dropAng[i] = Math.random() * Math.PI * 2;
    dropPos[i * 3] = 0; dropPos[i * 3 + 1] = 5.0; dropPos[i * 3 + 2] = basinZ;
  }
  dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPos, 3));
  root.add(new THREE.Points(dropGeo, new THREE.PointsMaterial({
    color: 0xdff7ff, map: MAT.snowTex, size: 0.46, transparent: true, opacity: 0.88,
    blending: THREE.AdditiveBlending, depthWrite: false
  })));
  activeUpdaters.push((t, dt) => {
    const dp = dropGeo.attributes.position.array;
    for (let i = 0; i < dropCount; i++) {
      dropPhase[i] = (dropPhase[i] + dt * (0.55 + (i % 5) * 0.08)) % 1.0;
      const p = dropPhase[i];
      const rad = p * (3.2 + (i % 4) * 0.85);
      dp[i * 3] = Math.cos(dropAng[i]) * rad;
      dp[i * 3 + 1] = 4.9 + Math.sin(p * Math.PI) * (3.8 + (i % 3) * 0.7) - p * 2.2;
      dp[i * 3 + 2] = basinZ + Math.sin(dropAng[i]) * rad;
    }
    dropGeo.attributes.position.needsUpdate = true;
  });

  // V6.8 Flanking Sino-European Octagonal Pavilions on Fuhai Islets (谐奇趣左右八角音乐亭)
  [-38, 38].forEach((px) => {
    const pav = createXieqiquPavilion(ctx);
    pav.position.set(px, 0, -28);
    root.add(pav);
  });

  // V6.8 Imperial Qing Dragon Pleasure Barges moored on Fuhai Lake (福海御用龙舟画舫)
  const barges = [];
  [[-46, 2, 0.28], [46, 2, Math.PI - 0.28]].forEach(([bx, bz, rot], idx) => {
    const barge = createFuhaiDragonBarge(ctx);
    barge.position.set(bx, 0, bz);
    barge.rotation.y = rot;
    root.add(barge);
    barges.push({ mesh: barge, baseZ: bz, phase: idx * 2.1 });
  });
  activeUpdaters.push((t) => {
    barges.forEach((b) => {
      b.mesh.position.y = Math.sin(t * 1.4 + b.phase) * 0.14;
      b.mesh.rotation.z = Math.sin(t * 1.1 + b.phase) * 0.025;
    });
  });

  // V6.8 Qing Courtiers, Imperial Painters & Guards admiring the 12-Zodiac Fountain (御苑朝服画师与侍卫)
  [
    [-11.8, 9.2, 0.55, 'official'],
    [-10.2, 10.6, 0.35, 'lady'],
    [11.8, 9.2, -0.55, 'official'],
    [10.2, 10.6, -0.35, 'lady'],
    [-12.8, -5.8, 0.12, 'guard'],
    [12.8, -5.8, -0.12, 'guard']
  ].forEach(([cx, cz, rot, role]) => {
    const fig = createQingCourtier(ctx, role);
    fig.position.set(cx, 1.62, cz);
    fig.rotation.y = rot;
    root.add(fig);
  });

  // V7.3 Iconic Rear Water-Reservoir Tower (海晏堂后方蓄水楼), Baroque Shell Fountains & Gilded Cranes
  const reservoirTower = createHaiyantangReservoirTower(ctx);
  reservoirTower.position.set(0, 1.62, -34.5);
  root.add(reservoirTower);

  const shellFountains = [];
  [[-16.2, 6.8], [16.2, 6.8], [-8.6, -7.8], [8.6, -7.8]].forEach(([fx, fz], idx) => {
    const sf = createBaroqueShellFountain(ctx);
    sf.group.position.set(fx, 1.62, fz);
    root.add(sf.group);
    shellFountains.push({ jet: sf.jet, phase: idx * 1.4 });
  });
  activeUpdaters.push((t) => {
    shellFountains.forEach((s) => {
      const sc = 0.88 + Math.sin(t * 4.6 + s.phase) * 0.14;
      s.jet.scale.set(1, sc, 1);
    });
  });

  [-4.8, 4.8].forEach((cx) => {
    const crane = createQingBronzeCrane(ctx);
    crane.position.set(cx, 1.62, 13.8);
    crane.rotation.y = cx < 0 ? 0.45 : -0.45;
    root.add(crane);
  });


  // V7.8 Imperial Equatorial Sundial, Baroque Parterre Flowerbeds & Scroll Wing Walls
  const imperialSundial = createImperialSundial(ctx);
  imperialSundial.position.set(0, 1.62, 13.1);
  imperialSundial.scale.setScalar(1.18);
  root.add(imperialSundial);

  [-18.8, 18.8].forEach((px) => {
    const bed = createBaroqueParterreBed(ctx);
    bed.position.set(px, 1.62, 13.2);
    root.add(bed);
  });

  [-1, 1].forEach((side) => {
    const wing = createBaroqueWingWall(ctx, side);
    wing.position.set(side * 19.6, 1.62, -13.2);
    wing.rotation.y = side * -0.18;
    root.add(wing);
  });


  // V8.3 Flanking Baroque Marble Obelisks, Upper-Landing Gilded Braziers & Marble Garden Benches (西洋楼方尖碑、鎏金香炉与石雕长椅)
  [-21.8, 21.8].forEach((ox) => {
    const obeliskMonument = createBaroqueObeliskMonument(ctx);
    obeliskMonument.position.set(ox, 1.62, 2.8);
    root.add(obeliskMonument);
  });

  [-3.8, 3.8].forEach((bx) => {
    const qingBrazier = createQingImperialBrazier(ctx);
    qingBrazier.position.set(bx, 6.22, -15.4);
    root.add(qingBrazier);
  });

  [[-9.2, 16.5, 0.25], [9.2, 16.5, -0.25]].forEach(([bx, bz, brot]) => {
    const marbleBench = createBaroqueMarbleBench(ctx);
    marbleBench.position.set(bx, 1.62, bz);
    marbleBench.rotation.y = brot;
    root.add(marbleBench);
  });


  // V8.8 Animated 12-Zodiac Fountain Basin Ripples, Qing Imperial Yellow Canopies & Baroque Celestial Globes
  const fountainBasinRipples = [];
  const bRipGeo = new THREE.RingGeometry(0.45, 0.68, 28);
  for (let i = 0; i < 6; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: 0xdff8ff, transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false
    });
    const ring = new THREE.Mesh(bRipGeo, rMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 2.48 + i * 0.004, basinZ);
    root.add(ring);
    fountainBasinRipples.push({ mesh: ring, mat: rMat, phase: i / 6 });
  }

  // Twin Qing Imperial Yellow Dragon Canopies flanking Haiyantang grand staircases
  [-13.5, 13.5].forEach((cx) => {
    const can = createQingImperialCanopy(ctx);
    can.position.set(cx, 1.62, -11.5);
    root.add(can);
  });

  // Twin rotating Sino-European Baroque Celestial Globes on outer courtyard wings
  const globes = [];
  [-26.5, 26.5].forEach((gx, gi) => {
    const gl = createBaroqueCelestialGlobe(ctx);
    gl.position.set(gx, 1.62, -5.5);
    root.add(gl);
    globes.push({ rings: gl.rings, dir: gi === 0 ? 1 : -1 });
  });

  activeUpdaters.push((t) => {
    fountainBasinRipples.forEach((r) => {
      const p = (t * 0.42 + r.phase) % 1.0;
      const sc = 1.2 + p * 12.2;
      r.mesh.scale.set(sc, sc, 1);
      r.mat.opacity = (1.0 - p) * (1.0 - p) * 0.52;
    });
    globes.forEach((g) => {
      g.rings.rotation.y = t * 0.35 * g.dir;
    });
  });


  // V9.3 Fuhai Lake Imperial Dragon Barges, Rococo Tiered Fountain Urns & Displaying Garden Peacocks
  const v93FuhaiBarges = [];
  [
    [-47, 0, -28, 0.42, 0.95],
    [47, 0, -28, -0.42, 0.95]
  ].forEach(([bx, by, bz, ry, sc], idx) => {
    const barge = createV93FuhaiImperialBarge(ctx);
    barge.position.set(bx, by, bz);
    barge.rotation.y = ry;
    barge.scale.setScalar(sc);
    root.add(barge);
    v93FuhaiBarges.push({ mesh: barge, baseY: by, phase: idx * 1.8 });
  });

  const v93Urns = [];
  [[-16.2, 1.62, 14.2], [16.2, 1.62, 14.2]].forEach(([ux, uy, uz], idx) => {
    const urn = createV93RococoFountainUrn(ctx);
    urn.position.set(ux, uy, uz);
    root.add(urn);
    v93Urns.push({ plume: urn.userData.plume, phase: idx * 1.4 });
  });

  const v93Peacocks = [];
  [[-12.2, 1.62, 12.6, 0.42], [12.2, 1.62, 12.6, -0.42]].forEach(([px, py, pz, ry], idx) => {
    const pc = createV93ImperialPeacock(ctx);
    pc.position.set(px, py, pz);
    pc.rotation.y = ry;
    root.add(pc);
    v93Peacocks.push({ fan: pc.userData.fan, phase: idx * 1.6 });
  });

  activeUpdaters.push((t) => {
    v93FuhaiBarges.forEach((b) => {
      b.mesh.position.y = b.baseY + Math.sin(t * 1.15 + b.phase) * 0.14;
      b.mesh.rotation.z = Math.sin(t * 0.95 + b.phase) * 0.025;
    });
    v93Urns.forEach((u) => {
      u.plume.scale.y = 0.85 + Math.sin(t * 5.2 + u.phase) * 0.22;
    });
    v93Peacocks.forEach((p) => {
      p.fan.rotation.x = -0.1 + Math.sin(t * 1.6 + p.phase) * 0.08;
    });
  });

  addSunShafts(ctx, root, 4, 68, 68);
  addLayeredMountains(root, 180, 235, 0x394b56, 42);
  addMistCloud(ctx, root, 10, 92, 92, 4.8);
}
