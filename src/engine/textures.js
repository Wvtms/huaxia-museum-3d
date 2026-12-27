import * as THREE from 'three';

function makeWoodPair(base, grain, planks) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const b = document.createElement('canvas'); b.width = 512; b.height = 512;
  const ctx = c.getContext('2d'), bctx = b.getContext('2d');
  ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) {
    const y = Math.random() * 512;
    const lw = 1 + Math.random() * 2.5;
    ctx.strokeStyle = grain; ctx.globalAlpha = 0.08 + Math.random() * 0.14; ctx.lineWidth = lw;
    bctx.strokeStyle = i % 2 === 0 ? '#5c5c5c' : '#a4a4a4'; bctx.globalAlpha = 0.28; bctx.lineWidth = lw;
    const cy1 = y + (Math.random() - 0.5) * 18, cy2 = y + (Math.random() - 0.5) * 18;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(170, cy1, 340, cy2, 512, y); ctx.stroke();
    bctx.beginPath(); bctx.moveTo(0, y); bctx.bezierCurveTo(170, cy1, 340, cy2, 512, y); bctx.stroke();
  }
  if (planks) {
    ctx.globalAlpha = 0.44; ctx.strokeStyle = '#150d07'; ctx.lineWidth = 3;
    bctx.globalAlpha = 0.85; bctx.strokeStyle = '#181818'; bctx.lineWidth = 4;
    for (let y = 48; y < 512; y += 48) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
      bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(512, y); bctx.stroke();
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  return { map, bump };
}

// V16.4 High-Detail Glazed Chinese Cylindrical Roof Tiles with Overlapping Scallop Shadows & Specular Ridges (琉璃/青黛筒瓦滴水高模纹理)
function makeTilePair(darkCol, midCol, hiCol) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const b = document.createElement('canvas'); b.width = 512; b.height = 512;
  const ctx = c.getContext('2d'), bctx = b.getContext('2d');
  ctx.fillStyle = darkCol; ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#323232'; bctx.fillRect(0, 0, 512, 512);
  const cols = 16, colW = 512 / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * colW;
    const g = ctx.createLinearGradient(x, 0, x + colW, 0);
    g.addColorStop(0, darkCol);
    g.addColorStop(0.24, midCol);
    g.addColorStop(0.50, hiCol);
    g.addColorStop(0.76, midCol);
    g.addColorStop(1, darkCol);
    ctx.fillStyle = g; ctx.fillRect(x, 0, colW, 512);
    // Subtle mineral glaze sheen along barrel tile crest
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(x + colW * 0.42, 0, colW * 0.16, 512);
    const bg = bctx.createLinearGradient(x, 0, x + colW, 0);
    bg.addColorStop(0, '#141414'); bg.addColorStop(0.5, '#f4f4f4'); bg.addColorStop(1, '#141414');
    bctx.fillStyle = bg; bctx.fillRect(x, 0, colW, 512);
  }
  // Overlapping curved tile lip shadows & bright top bevels (叠瓦弧形阴影与高光沿)
  for (let y = 32; y < 512; y += 32) {
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(0, y - 2, 512, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, y + 2, 512, 2);
    bctx.fillStyle = '#121212';
    bctx.fillRect(0, y - 2, 512, 4);
    bctx.fillStyle = '#dcdcdc';
    bctx.fillRect(0, y + 2, 512, 2);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(3, 2); map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(3, 2);
  return { map, bump };
}

function makeStonePair(baseRgb, variation, repX = 6, repY = 2) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const b = document.createElement('canvas'); b.width = 512; b.height = 512;
  const ctx = c.getContext('2d'), bctx = b.getContext('2d');
  ctx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`; ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#888888'; bctx.fillRect(0, 0, 512, 512);
  const rows = 12, rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 42;
    for (let x = -42; x < 512; x += 84) {
      const dv = (Math.random() - 0.5) * variation;
      const bx = x + offset + 2, by = r * rowH + 2, bw = 80, bh = rowH - 4;
      ctx.fillStyle = `rgb(${Math.min(255, Math.max(0, baseRgb[0] + dv))},${Math.min(255, Math.max(0, baseRgb[1] + dv))},${Math.min(255, Math.max(0, baseRgb[2] + dv))})`;
      ctx.fillRect(bx, by, bw, bh);
      // V16.4 Chiseled ashlar top highlight & lower mortar shadow bevel (青石块倒角勾缝立体感)
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(bx, by, bw, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(bx, by + bh - 2, bw, 2);
      const bv = 124 + Math.floor(Math.random() * 52);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(bx, by, bw, bh);
      bctx.strokeStyle = '#303030'; bctx.lineWidth = 2;
      bctx.strokeRect(bx, by, bw, bh);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(repX, repY); map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(repX, repY);
  return { map, bump };
}

function makeRammedEarthPair() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const b = document.createElement('canvas'); b.width = 512; b.height = 512;
  const ctx = c.getContext('2d'), bctx = b.getContext('2d');
  ctx.fillStyle = '#5a4939'; ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#7a7a7a'; bctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) {
    const t = 64 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${t + 20},${t + 6},${t - 10})`;
    ctx.fillRect(0, y, 512, 13 + Math.random() * 4);
    ctx.fillStyle = 'rgba(24,16,10,0.34)'; ctx.fillRect(0, y + 13, 512, 3);
    bctx.fillStyle = '#404040'; bctx.fillRect(0, y + 13, 512, 3);
  }
  for (let i = 0; i < 800; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(28,20,14,0.22)' : 'rgba(155,130,102,0.16)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 5 + Math.random() * 20, 2 + Math.random() * 3);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(4, 1); map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(4, 1);
  return { map, bump };
}

function makeLamellarArmorPair() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const b = document.createElement('canvas'); b.width = 512; b.height = 512;
  const ctx = c.getContext('2d'), bctx = b.getContext('2d');
  ctx.fillStyle = '#2b231e'; ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#404040'; bctx.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) {
    for (let col = 0; col < 16; col++) {
      const x = col * 32, y = r * 32;
      const g = ctx.createLinearGradient(x, y, x, y + 30);
      g.addColorStop(0, '#463932'); g.addColorStop(0.5, '#332924'); g.addColorStop(1, '#1d1714');
      ctx.fillStyle = g; ctx.fillRect(x + 2, y + 2, 28, 28);
      // Crimson Qin leather lacing stitches (朱红甲绳)
      ctx.fillStyle = '#9c2c1e';
      ctx.fillRect(x + 7, y + 8, 4, 6); ctx.fillRect(x + 21, y + 8, 4, 6);
      bctx.fillStyle = '#d4d4d4'; bctx.fillRect(x + 3, y + 3, 26, 26);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(2, 2); map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(2, 2);
  return { map, bump };
}

function makeLatticeWindowTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  // V22.3 Authentic 3-tier Chinese Imperial Gesha (横披 + 三交六椀菱花隔心 + 绦环板/裙板)
  // 1. Warm backlit mulberry Xuan-paper (桑皮纸) base for upper transom + central lattice heart
  const g = ctx.createRadialGradient(256, 212, 24, 256, 224, 310);
  g.addColorStop(0, '#fffce8');
  g.addColorStop(0.28, '#ffdc86');
  g.addColorStop(0.62, '#e88f32');
  g.addColorStop(1, '#7a2c0c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 372);

  // Subtle indoor depth silhouettes behind the translucent rice paper (palace columns + hanging lantern)
  const colL = ctx.createLinearGradient(28, 0, 88, 0);
  colL.addColorStop(0, 'rgba(92, 26, 10, 0.34)');
  colL.addColorStop(1, 'rgba(92, 26, 10, 0.0)');
  ctx.fillStyle = colL; ctx.fillRect(28, 104, 60, 264);
  const colR = ctx.createLinearGradient(484, 0, 424, 0);
  colR.addColorStop(0, 'rgba(92, 26, 10, 0.34)');
  colR.addColorStop(1, 'rgba(92, 26, 10, 0.0)');
  ctx.fillStyle = colR; ctx.fillRect(424, 104, 60, 264);

  // Warm indoor hanging palace lantern silhouette + soft halo behind upper center
  const innerLan = ctx.createRadialGradient(256, 194, 14, 256, 194, 128);
  innerLan.addColorStop(0, 'rgba(255, 254, 236, 0.72)');
  innerLan.addColorStop(0.45, 'rgba(255, 206, 104, 0.28)');
  innerLan.addColorStop(1, 'rgba(255, 148, 42, 0.0)');
  ctx.fillStyle = innerLan; ctx.fillRect(0, 96, 512, 276);

  // Subtle translucent lantern body & silk tassel shadow behind paper
  ctx.save();
  ctx.fillStyle = 'rgba(138, 46, 14, 0.14)';
  ctx.beginPath();
  ctx.ellipse(256, 196, 36, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(253, 108, 6, 42);
  ctx.fillRect(252, 242, 8, 36);
  ctx.restore();

  // Horizontal mulberry Xuan-paper fiber weave
  ctx.strokeStyle = 'rgba(255, 248, 224, 0.16)'; ctx.lineWidth = 1.1;
  for (let y = 5; y < 370; y += 6) {
    ctx.beginPath(); ctx.moveTo(16, y); ctx.lineTo(496, y); ctx.stroke();
  }

  // Slight eave shadow cast across upper transom (横披)
  const eaveShade = ctx.createLinearGradient(0, 0, 0, 108);
  eaveShade.addColorStop(0, 'rgba(58, 18, 6, 0.44)');
  eaveShade.addColorStop(1, 'rgba(58, 18, 6, 0.06)');
  ctx.fillStyle = eaveShade; ctx.fillRect(0, 0, 512, 108);

  // 2. Lower opaque vermilion-lacquer waist panel (绦环板 y=366..406) & wainscot (裙板 y=406..512)
  const waistGrad = ctx.createLinearGradient(0, 366, 0, 512);
  waistGrad.addColorStop(0, '#5a180d');
  waistGrad.addColorStop(0.32, '#471209');
  waistGrad.addColorStop(1, '#2b0a05');
  ctx.fillStyle = waistGrad; ctx.fillRect(0, 366, 512, 146);

  // Subtle vertical wood grain on wainscot panels
  ctx.strokeStyle = 'rgba(24, 6, 3, 0.35)'; ctx.lineWidth = 1.5;
  for (let x = 22; x < 494; x += 9) {
    ctx.beginPath(); ctx.moveTo(x, 368); ctx.lineTo(x, 502); ctx.stroke();
  }

  // Carved gilded medallions inside 绦环板 (waist panel)
  const bayW = (464) / 3;
  for (let i = 0; i < 3; i++) {
    const bx = 24 + i * bayW;
    ctx.strokeStyle = '#220804'; ctx.lineWidth = 3;
    ctx.strokeRect(bx + 8, 374, bayW - 16, 26);
    ctx.strokeStyle = 'rgba(224, 174, 82, 0.72)'; ctx.lineWidth = 1.8;
    ctx.strokeRect(bx + 12, 378, bayW - 24, 18);
    // Center gilded lotus boss in waist panel
    ctx.fillStyle = 'rgba(232, 184, 88, 0.78)';
    ctx.beginPath();
    ctx.ellipse(bx + bayW * 0.5, 387, 16, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Recessed begonia-cornered wainscot panel (海棠框裙板)
    const px = bx + 10, py = 416, pw = bayW - 20, ph = 74;
    ctx.fillStyle = '#360d06';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = '#1d0603'; ctx.lineWidth = 4;
    ctx.strokeRect(px, py, pw, ph);
    // Gilded inner begonia-beaded frame
    ctx.strokeStyle = 'rgba(218, 166, 76, 0.65)'; ctx.lineWidth = 2;
    ctx.strokeRect(px + 8, py + 8, pw - 16, ph - 16);
    // Corner gilded ruyi dots
    ctx.fillStyle = 'rgba(236, 190, 96, 0.72)';
    for (const [cx, cy] of [[px+8, py+8], [px+pw-8, py+8], [px+8, py+ph-8], [px+pw-8, py+ph-8]]) {
      ctx.beginPath(); ctx.arc(cx, cy, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    // Subtle carved floral medallion inside skirt panel
    ctx.strokeStyle = 'rgba(214, 162, 74, 0.42)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(bx + bayW * 0.5, py + ph * 0.5, 22, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 3. Upper Transom (横披 y=24..104) with 3-bay gilded cloud-fretwork
  for (let i = 0; i < 3; i++) {
    const bx = 24 + i * bayW;
    ctx.strokeStyle = '#2c1007'; ctx.lineWidth = 5;
    ctx.strokeRect(bx + 6, 28, bayW - 12, 70);
    ctx.strokeStyle = '#6c2411'; ctx.lineWidth = 2;
    ctx.strokeRect(bx + 12, 34, bayW - 24, 58);
    // Gilded fretwork diamond + horizontal bars
    ctx.strokeStyle = '#3a1409'; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(bx + 12, 63); ctx.lineTo(bx + bayW - 12, 63);
    ctx.moveTo(bx + bayW * 0.5, 34); ctx.lineTo(bx + bayW * 0.5, 92);
    ctx.moveTo(bx + bayW * 0.5, 34); ctx.lineTo(bx + bayW - 18, 63);
    ctx.lineTo(bx + bayW * 0.5, 92); ctx.lineTo(bx + 18, 63); ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = 'rgba(236, 188, 92, 0.78)';
    ctx.beginPath(); ctx.arc(bx + bayW * 0.5, 63, 4.5, 0, Math.PI * 2); ctx.fill();
  }

  // 4. Central Lattice Heart (隔心 y=108..366) — Imperial 三交六椀菱花 (3-col x 2-row)
  const cellW = 464 / 3;
  const cellH = (366 - 108) / 2;
  for (let col = 0; col < 3; col++) {
    for (let row = 0; row < 2; row++) {
      const cx = 24 + col * cellW + cellW * 0.5;
      const cy = 108 + row * cellH + cellH * 0.5;
      const rx = cellW * 0.44, ry = cellH * 0.43;

      // Outer cell mullion frame
      ctx.strokeStyle = '#2a0f07'; ctx.lineWidth = 4.2;
      ctx.strokeRect(24 + col * cellW + 4, 108 + row * cellH + 4, cellW - 8, cellH - 8);

      // 三交六椀 intersecting diagonal + horizontal/vertical lattice ribs
      ctx.strokeStyle = '#331208'; ctx.lineWidth = 3.4;
      ctx.beginPath();
      // Main diamond
      ctx.moveTo(cx, cy - ry); ctx.lineTo(cx + rx, cy);
      ctx.lineTo(cx, cy + ry); ctx.lineTo(cx - rx, cy); ctx.closePath();
      // 6-ray star / hex-petal ribs
      ctx.moveTo(cx - rx, cy); ctx.lineTo(cx + rx, cy);
      ctx.moveTo(cx - rx * 0.62, cy - ry * 0.78); ctx.lineTo(cx + rx * 0.62, cy + ry * 0.78);
      ctx.moveTo(cx + rx * 0.62, cy - ry * 0.78); ctx.lineTo(cx - rx * 0.62, cy + ry * 0.78);
      ctx.stroke();

      // Inner crimson-gold bevel highlight on lattice bars
      ctx.strokeStyle = 'rgba(182, 92, 42, 0.52)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry + 3); ctx.lineTo(cx + rx - 3, cy);
      ctx.lineTo(cx, cy + ry - 3); ctx.lineTo(cx - rx + 3, cy); ctx.closePath();
      ctx.stroke();

      // Six-petal 菱花 floral blossom around center boss
      ctx.fillStyle = '#3b1509';
      for (let p = 0; p < 6; p++) {
        const a = (p * Math.PI) / 3;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 14, cy + Math.sin(a) * 13, 8.5, 4.2, a, 0, Math.PI * 2);
        ctx.fill();
      }
      // Gleaming gilded brass center flower boss (金漆花心)
      ctx.fillStyle = '#e8ba58';
      ctx.beginPath(); ctx.arc(cx, cy, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#240b04'; ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  // 5. Structural crimson-lacquer outer sash & major horizontal transoms
  ctx.strokeStyle = '#220b05'; ctx.lineWidth = 22; ctx.strokeRect(11, 11, 490, 490);
  ctx.strokeStyle = '#732312'; ctx.lineWidth = 6; ctx.strokeRect(21, 21, 470, 470);
  ctx.strokeStyle = 'rgba(232, 184, 92, 0.58)'; ctx.lineWidth = 2; ctx.strokeRect(25, 25, 462, 462);

  // Heavy horizontal dividers separating 横披 / 隔心 / 绦环板 / 裙板
  for (const hy of [106, 366, 408]) {
    ctx.fillStyle = '#260d06'; ctx.fillRect(18, hy - 5, 476, 10);
    ctx.fillStyle = '#7c2714'; ctx.fillRect(20, hy - 2.5, 472, 5);
    ctx.fillStyle = 'rgba(234, 186, 94, 0.52)'; ctx.fillRect(22, hy - 1, 468, 1.5);
  }
  // Vertical stiles dividing the 3 Gesha bays
  for (let i = 1; i <= 2; i++) {
    const vx = 24 + i * bayW;
    ctx.fillStyle = '#260d06'; ctx.fillRect(vx - 5, 18, 10, 476);
    ctx.fillStyle = '#762412'; ctx.fillRect(vx - 2.5, 20, 5, 472);
  }

  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeDougongTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const ctx = c.getContext('2d');
  // V22.5 Imperial 金龙和玺彩画 (azurite-blue 石青 & malachite-green 石绿 architrave with gilded dragon-lotus medallions & carved bracket AO)
  ctx.fillStyle = '#0f3636'; ctx.fillRect(0, 0, 1024, 256);

  // Upper vermilion eaves plate & lower crimson architrave trim
  ctx.fillStyle = '#7c1c14'; ctx.fillRect(0, 0, 1024, 42); ctx.fillRect(0, 212, 1024, 44);
  // Multi-line 沥粉贴金 gold-leaf horizontal borders
  ctx.fillStyle = '#f2cc6c'; ctx.fillRect(0, 42, 1024, 6); ctx.fillRect(0, 206, 1024, 6);
  ctx.fillStyle = '#26120c'; ctx.fillRect(0, 48, 1024, 4); ctx.fillRect(0, 202, 1024, 4);

  // Deep under-eave bracket shadow AO
  const ao = ctx.createLinearGradient(0, 52, 0, 112);
  ao.addColorStop(0, 'rgba(4, 10, 12, 0.62)');
  ao.addColorStop(1, 'rgba(4, 10, 12, 0.0)');
  ctx.fillStyle = ao; ctx.fillRect(0, 52, 1024, 60);

  // Alternating 石青 (azurite) & 石绿 (malachite) 和玺彩画 bays with 找头 cloud scrolls & gilded lotus-dragon medallions
  for (let i = 0; i < 8; i++) {
    const x = i * 128;
    const isBlue = i % 2 === 0;
    // Upper cantilevered bracket cap (坐斗 / 华拱)
    ctx.fillStyle = '#d89f3c'; ctx.fillRect(x + 8, 54, 112, 26);
    ctx.strokeStyle = '#381a08'; ctx.lineWidth = 2.5; ctx.strokeRect(x + 8, 54, 112, 26);
    // Tiny carved bracket notches
    ctx.fillStyle = '#2a1208';
    ctx.fillRect(x + 36, 54, 8, 26); ctx.fillRect(x + 84, 54, 8, 26);

    // Main 和玺彩画 panel (枋心)
    ctx.fillStyle = isBlue ? '#153159' : '#165249';
    ctx.fillRect(x + 10, 86, 108, 110);
    ctx.strokeStyle = '#f4d27c'; ctx.lineWidth = 3.2;
    ctx.strokeRect(x + 14, 90, 100, 102);
    ctx.strokeStyle = 'rgba(255, 232, 166, 0.45)'; ctx.lineWidth = 1.4;
    ctx.strokeRect(x + 21, 97, 86, 88);

    // Corner gilded S-curve cloud scrolls (找头卷云纹)
    ctx.strokeStyle = '#f2cc6c'; ctx.lineWidth = 2.2;
    for (const [cx, cy] of [[x + 28, 105], [x + 100, 105], [x + 28, 177], [x + 100, 177]]) {
      ctx.beginPath(); ctx.arc(cx, cy, 7.5, 0, Math.PI * 1.65); ctx.stroke();
    }

    // Central gilded imperial lotus-dragon medallion (团龙宝相花)
    const mx = x + 64, my = 141;
    ctx.strokeStyle = '#f8d87e'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(mx, my, 27, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = isBlue ? '#1b4744' : '#1b3662';
    ctx.beginPath(); ctx.arc(mx, my, 22, 0, Math.PI * 2); ctx.fill();
    // 8 gilded lotus petals around crimson heart
    ctx.fillStyle = '#f6d272';
    for (let p = 0; p < 8; p++) {
      const a = (p * Math.PI) / 4;
      ctx.beginPath();
      ctx.ellipse(mx + Math.cos(a) * 14, my + Math.sin(a) * 14, 7.5, 3.8, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#a82216';
    ctx.beginPath(); ctx.arc(mx, my, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff0b8';
    ctx.beginPath(); ctx.arc(mx, my, 3.0, 0, Math.PI * 2); ctx.fill();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeFoliageTex(type) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  if (type === 'willow') {
    for (let s = 0; s < 16; s++) {
      const x0 = 24 + s * 13.5;
      ctx.strokeStyle = '#536442'; ctx.lineWidth = 2.4; ctx.beginPath();
      ctx.moveTo(x0, 8); ctx.quadraticCurveTo(x0 + (Math.random() - 0.5) * 22, 130, x0 + (Math.random() - 0.5) * 16, 246); ctx.stroke();
      for (let y = 20; y < 240; y += 13) {
        ctx.fillStyle = y % 26 === 0 ? '#6a7d50' : '#4d5f3a';
        ctx.beginPath(); ctx.ellipse(x0 + (Math.random() - 0.5) * 14, y, 3.5, 9, (Math.random() - 0.5) * 0.7, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else {
    const palette = type === 'maple'
      ? ['#b63622', '#cf4f2e', '#8e2416', '#e07a38']
      : ['#2c4a34', '#3d5f41', '#1e3626', '#4f734e'];
    for (let i = 0; i < 95; i++) {
      const ang = Math.random() * Math.PI * 2, rad = Math.pow(Math.random(), 0.7) * 96;
      ctx.fillStyle = palette[i % palette.length];
      ctx.beginPath();
      ctx.ellipse(128 + Math.cos(ang) * rad, 128 + Math.sin(ang) * rad * 0.85, 10 + Math.random() * 14, 7 + Math.random() * 10, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSoftGlowTex() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(255, 248, 224, 1.0)');
  g.addColorStop(0.24, 'rgba(255, 196, 108, 0.72)');
  g.addColorStop(0.56, 'rgba(255, 118, 42, 0.24)');
  g.addColorStop(1, 'rgba(255, 80, 20, 0.0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSoftSnowTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1.0)'); g.addColorStop(0.45, 'rgba(235,244,255,0.72)'); g.addColorStop(1, 'rgba(220,236,255,0.0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function makeMistTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 126);
  g.addColorStop(0, 'rgba(232,238,242,0.38)'); g.addColorStop(0.5, 'rgba(214,224,232,0.14)'); g.addColorStop(1, 'rgba(205,216,226,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export function makePlaqueTex(text, bg = '#19120e', fg = '#ffe399', borderCol = '#e8be66') {
  const c = document.createElement('canvas'); c.width = 768; c.height = 240;
  const ctx = c.getContext('2d');
  // V22.3 Imperial carved lacquer plaque with satin wood-grain sheen, 回纹 key-fret border, 如意 corners & 朱文玉玺印
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 768, 240);

  // Satin lacquer sheen & warm vignette
  const sheen = ctx.createRadialGradient(384, 96, 30, 384, 120, 420);
  sheen.addColorStop(0, 'rgba(255, 224, 168, 0.14)');
  sheen.addColorStop(0.55, 'rgba(255, 198, 118, 0.04)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.36)');
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, 768, 240);

  // Subtle horizontal lacquered cedar wood grain
  ctx.strokeStyle = 'rgba(255, 220, 165, 0.045)'; ctx.lineWidth = 1.5;
  for (let y = 18; y < 224; y += 7) {
    ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(748, y); ctx.stroke();
  }

  // Outer carved gilded frame + recessed lacquer channel
  ctx.strokeStyle = borderCol; ctx.lineWidth = 14; ctx.strokeRect(10, 10, 748, 220);
  ctx.strokeStyle = 'rgba(32, 14, 6, 0.72)'; ctx.lineWidth = 4; ctx.strokeRect(20, 20, 728, 200);
  ctx.strokeStyle = borderCol; ctx.lineWidth = 3.5; ctx.strokeRect(30, 30, 708, 180);

  // Geometric 回纹 (key-fret) border motifs along top/bottom & side rails
  ctx.strokeStyle = 'rgba(246, 206, 118, 0.58)'; ctx.lineWidth = 2;
  for (let x = 58; x <= 694; x += 28) {
    for (const y of [22, 210]) {
      ctx.strokeRect(x, y, 16, 8);
      ctx.fillStyle = 'rgba(246, 206, 118, 0.45)';
      ctx.fillRect(x + 5, y + 2.5, 6, 3);
    }
  }

  // Four ornate gilded 如意云头 corner brackets
  ctx.strokeStyle = borderCol; ctx.lineWidth = 3.2;
  for (const [cx, cy, sx, sy] of [[38, 38, 1, 1], [730, 38, -1, 1], [38, 202, 1, -1], [730, 202, -1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + sy * 28); ctx.lineTo(cx, cy); ctx.lineTo(cx + sx * 28, cy);
    ctx.moveTo(cx + sx * 10, cy + sy * 22); ctx.lineTo(cx + sx * 10, cy + sy * 10); ctx.lineTo(cx + sx * 22, cy + sy * 10);
    ctx.stroke();
    ctx.fillStyle = borderCol;
    ctx.beginPath(); ctx.arc(cx + sx * 15, cy + sy * 15, 3.2, 0, Math.PI * 2); ctx.fill();
  }

  // Imperial vermilion seal stamp (朱文玉玺印) at top-center
  const sx = 371, sy = 36, sw = 26, sh = 26;
  ctx.fillStyle = '#b92418';
  ctx.fillRect(sx, sy, sw, sh);
  ctx.strokeStyle = '#ffdfc4'; ctx.lineWidth = 1.6;
  ctx.strokeRect(sx + 3, sy + 3, sw - 6, sh - 6);
  ctx.beginPath();
  ctx.moveTo(sx + 13, sy + 5); ctx.lineTo(sx + 13, sy + 21);
  ctx.moveTo(sx + 6, sy + 10); ctx.lineTo(sx + 20, sy + 10);
  ctx.moveTo(sx + 6, sy + 16); ctx.lineTo(sx + 20, sy + 16);
  ctx.stroke();

  // Carved 3D gold-leaf calligraphy with drop shadow & bevel highlight
  const fs = text.length <= 3 ? 116 : (text.length === 4 ? 102 : 82);
  ctx.font = `bold ${fs}px "Songti SC", "STKaiti", "KaiTi", "Noto Serif SC", "SimSun", serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(18, 6, 2, 0.78)';
  ctx.fillText(text, 388, 136);
  ctx.shadowColor = 'rgba(255, 184, 72, 0.55)'; ctx.shadowBlur = 12;
  ctx.fillStyle = fg;
  ctx.fillText(text, 384, 132);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 248, 214, 0.32)'; ctx.lineWidth = 1.2;
  ctx.strokeText(text, 384, 132);

  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeBannerTex(text, bg = '#8a2319', fg = '#ffe6a8') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 640;
  const ctx = c.getContext('2d');
  // V22.3 Woven Song silk brocade winehouse/ceremonial banner with cloud-scroll trims & vermilion seal
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 640);

  // Subtle vertical silk drape shading + horizontal brocade weave slubs
  const drape = ctx.createLinearGradient(0, 0, 256, 0);
  drape.addColorStop(0, 'rgba(0, 0, 0, 0.24)');
  drape.addColorStop(0.28, 'rgba(255, 226, 176, 0.10)');
  drape.addColorStop(0.55, 'rgba(0, 0, 0, 0.08)');
  drape.addColorStop(0.82, 'rgba(255, 224, 170, 0.08)');
  drape.addColorStop(1, 'rgba(0, 0, 0, 0.28)');
  ctx.fillStyle = drape; ctx.fillRect(0, 0, 256, 640);

  ctx.strokeStyle = 'rgba(255, 232, 188, 0.065)'; ctx.lineWidth = 1.2;
  for (let y = 8; y < 632; y += 6) {
    ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(246, y); ctx.stroke();
  }

  // Ornate top & bottom brocade header/footer bands (云纹锦边)
  for (const by of [14, 580]) {
    ctx.fillStyle = 'rgba(42, 12, 8, 0.52)';
    ctx.fillRect(16, by, 224, 46);
    ctx.strokeStyle = 'rgba(246, 208, 128, 0.85)'; ctx.lineWidth = 2.4;
    ctx.strokeRect(16, by, 224, 46);
    // Decorative cloud-scroll fret diamonds inside brocade bands
    for (let x = 40; x <= 216; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, by + 10); ctx.lineTo(x + 14, by + 23);
      ctx.lineTo(x, by + 36); ctx.lineTo(x - 14, by + 23); ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = 'rgba(248, 214, 134, 0.72)';
      ctx.beginPath(); ctx.arc(x, by + 23, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Double gilded inner brocade border + corner brackets
  ctx.strokeStyle = 'rgba(248, 214, 142, 0.92)'; ctx.lineWidth = 7; ctx.strokeRect(12, 12, 232, 616);
  ctx.strokeStyle = 'rgba(246, 206, 126, 0.56)'; ctx.lineWidth = 2.2; ctx.strokeRect(24, 68, 208, 504);

  // Embossed vertical calligraphy
  const chars = text.split('');
  const step = 468 / Math.max(chars.length, 1);
  const fs = chars.length <= 4 ? 86 : 70;
  ctx.font = `bold ${fs}px "Songti SC", "STKaiti", "KaiTi", "Noto Serif SC", serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  chars.forEach((ch, idx) => {
    const cy = 84 + step * idx + step * 0.48;
    ctx.fillStyle = 'rgba(22, 6, 4, 0.65)';
    ctx.fillText(ch, 131, cy + 3);
    ctx.shadowColor = 'rgba(255, 192, 86, 0.45)'; ctx.shadowBlur = 10;
    ctx.fillStyle = fg;
    ctx.fillText(ch, 128, cy);
    ctx.shadowBlur = 0;
  });

  // Traditional vermilion winehouse seal (朱文印) near lower-right
  ctx.fillStyle = '#c8281a';
  ctx.fillRect(184, 524, 30, 32);
  ctx.strokeStyle = '#ffdfbe'; ctx.lineWidth = 1.6;
  ctx.strokeRect(188, 528, 22, 24);
  ctx.beginPath();
  ctx.moveTo(199, 530); ctx.lineTo(199, 550);
  ctx.moveTo(191, 539); ctx.lineTo(207, 539);
  ctx.stroke();

  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeCliffStrataPair() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const b = document.createElement('canvas'); b.width = 512; b.height = 512;
  const ctx = c.getContext('2d'), bctx = b.getContext('2d');
  ctx.fillStyle = '#a86e44'; ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, 512, 512);
  // Horizontal wind-eroded Dunhuang sedimentary conglomerate strata
  for (let y = 0; y < 512; y += 6) {
    const wave = Math.sin(y * 0.045) * 18 + (Math.random() - 0.5) * 16;
    const r = Math.min(255, Math.max(95, 168 + wave));
    const g = Math.min(255, Math.max(65, 112 + wave * 0.72));
    const bl = Math.min(255, Math.max(40, 72 + wave * 0.45));
    ctx.fillStyle = `rgb(${r|0},${g|0},${bl|0})`;
    ctx.fillRect(0, y, 512, 7);
    const bv = Math.min(230, Math.max(40, 128 + wave * 2.2));
    bctx.fillStyle = `rgb(${bv|0},${bv|0},${bv|0})`;
    bctx.fillRect(0, y, 512, 7);
  }
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(65,36,20,0.24)' : 'rgba(224,174,122,0.18)';
    const sx = Math.random() * 512, sy = Math.random() * 512;
    ctx.fillRect(sx, sy, 3 + Math.random() * 14, 2 + Math.random() * 3);
    bctx.fillStyle = i % 2 === 0 ? '#505050' : '#b8b8b8';
    bctx.fillRect(sx, sy, 3 + Math.random() * 8, 2);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(6, 3); map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(6, 3);
  return { map, bump };
}

function makeDesertSandPair() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const b = document.createElement('canvas'); b.width = 512; b.height = 512;
  const ctx = c.getContext('2d'), bctx = b.getContext('2d');
  ctx.fillStyle = '#c89a64'; ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 8) {
    const g = ctx.createLinearGradient(0, y, 0, y + 8);
    g.addColorStop(0, '#b98852'); g.addColorStop(0.5, '#dcb27c'); g.addColorStop(1, '#b98852');
    ctx.fillStyle = g; ctx.fillRect(0, y, 512, 8);
    const bg = bctx.createLinearGradient(0, y, 0, y + 8);
    bg.addColorStop(0, '#5a5a5a'); bg.addColorStop(0.5, '#b6b6b6'); bg.addColorStop(1, '#5a5a5a');
    bctx.fillStyle = bg; bctx.fillRect(0, y, 512, 8);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(16, 16); map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(16, 16);
  return { map, bump };
}

// V20.0 Procedural Tangent-Space Normal Map + Micro-Surface Roughness Map Synthesizer
function buildNormalAndRoughness(bumpTex, strength = 2.4, roughMin = 0.25, roughMax = 0.85, anisotropy = 8) {
  const srcCanvas = bumpTex.image;
  const w = srcCanvas.width, h = srcCanvas.height;
  const sctx = srcCanvas.getContext('2d');
  const srcData = sctx.getImageData(0, 0, w, h).data;

  const nCanvas = document.createElement('canvas'); nCanvas.width = w; nCanvas.height = h;
  const nctx = nCanvas.getContext('2d');
  const nImg = nctx.createImageData(w, h);
  const nd = nImg.data;

  const rCanvas = document.createElement('canvas'); rCanvas.width = w; rCanvas.height = h;
  const rctx = rCanvas.getContext('2d');
  const rImg = rctx.createImageData(w, h);
  const rd = rImg.data;

  const rSpan = roughMax - roughMin;
  for (let y = 0; y < h; y++) {
    const ym = ((y - 1 + h) % h) * w;
    const y0 = y * w;
    const yp = ((y + 1) % h) * w;
    for (let x = 0; x < w; x++) {
      const xm = (x - 1 + w) % w;
      const xp = (x + 1) % w;
      const hL = srcData[(y0 + xm) << 2] * 0.00392157;
      const hR = srcData[(y0 + xp) << 2] * 0.00392157;
      const hU = srcData[(ym + x) << 2] * 0.00392157;
      const hD = srcData[(yp + x) << 2] * 0.00392157;
      const hC = srcData[(y0 + x) << 2] * 0.00392157;

      const dx = (hL - hR) * strength;
      const dy = (hU - hD) * strength;
      const dz = 1.0;
      const invLen = 1.0 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y0 + x) << 2;
      nd[idx] = Math.min(255, Math.max(0, ((dx * invLen) * 0.5 + 0.5) * 255)) | 0;
      nd[idx + 1] = Math.min(255, Math.max(0, ((dy * invLen) * 0.5 + 0.5) * 255)) | 0;
      nd[idx + 2] = Math.min(255, Math.max(0, ((dz * invLen) * 0.5 + 0.5) * 255)) | 0;
      nd[idx + 3] = 255;

      // Crevices (low hC) are rougher; raised glazed/polished ridges (high hC) are smoother
      const rv = Math.min(255, Math.max(0, (roughMax - hC * rSpan) * 255)) | 0;
      rd[idx] = rv; rd[idx + 1] = rv; rd[idx + 2] = rv; rd[idx + 3] = 255;
    }
  }
  nctx.putImageData(nImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const normalMap = new THREE.CanvasTexture(nCanvas);
  normalMap.wrapS = bumpTex.wrapS; normalMap.wrapT = bumpTex.wrapT;
  normalMap.repeat.copy(bumpTex.repeat);
  normalMap.anisotropy = anisotropy;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = bumpTex.wrapS; roughnessMap.wrapT = bumpTex.wrapT;
  roughnessMap.repeat.copy(bumpTex.repeat);
  roughnessMap.anisotropy = anisotropy;

  return { normalMap, roughnessMap };
}

export function createMaterials(maxAnisotropy = 8) {
  const pDarkWood = makeWoodPair('#5c3e26', '#2b190d', true);
  const pWarmWood = makeWoodPair('#8a603d', '#492e18', true);
  const pCrimson = makeWoodPair('#a82e24', '#56120c', false);
  const pGreyTile = makeTilePair('#27303a', '#424e5a', '#687686');
  const pGoldTile = makeTilePair('#a87518', '#e5ad2e', '#ffea85');
  const pSnowTile = makeTilePair('#b8c8d8', '#e4eef8', '#ffffff');
  const pStone = makeStonePair([132, 126, 116], 28, 6, 2);
  const pCobble = makeStonePair([116, 118, 124], 26, 10, 28);
  const pMarble = makeStonePair([234, 230, 222], 14, 5, 2);
  const pPlaster = makeStonePair([224, 214, 196], 16, 2, 2);
  const pWhiteWall = makeStonePair([242, 239, 234], 10, 2, 2);
  const pPalaceWall = makeStonePair([168, 52, 42], 18, 4, 2);
  const pSandstone = makeStonePair([192, 146, 100], 28, 5, 3);
  const pRammed = makeRammedEarthPair();
  const pArmor = makeLamellarArmorPair();
  const pCliff = makeCliffStrataPair();
  const pDesert = makeDesertSandPair();
  const pTurquoiseTile = makeTilePair('#154a4d', '#247c78', '#52b8ac');
  const winTex = makeLatticeWindowTex();
  const dougongTex = makeDougongTex();

  // Apply crisp anisotropic filtering to all albedo textures
  [pDarkWood, pWarmWood, pCrimson, pGreyTile, pGoldTile, pSnowTile, pStone, pCobble, pMarble,
   pPlaster, pWhiteWall, pPalaceWall, pSandstone, pRammed, pArmor, pCliff, pDesert, pTurquoiseTile].forEach((p) => {
    p.map.anisotropy = maxAnisotropy;
  });
  winTex.anisotropy = maxAnisotropy;
  dougongTex.anisotropy = maxAnisotropy;

  // Synthesize real tangent-space Normal + Roughness maps from height fields
  const nDarkWood = buildNormalAndRoughness(pDarkWood.bump, 2.2, 0.56, 0.86, maxAnisotropy);
  const nWarmWood = buildNormalAndRoughness(pWarmWood.bump, 2.0, 0.54, 0.84, maxAnisotropy);
  const nCrimson = buildNormalAndRoughness(pCrimson.bump, 1.5, 0.24, 0.52, maxAnisotropy);
  const nGreyTile = buildNormalAndRoughness(pGreyTile.bump, 3.6, 0.22, 0.62, maxAnisotropy);
  const nGoldTile = buildNormalAndRoughness(pGoldTile.bump, 3.6, 0.14, 0.48, maxAnisotropy);
  const nSnowTile = buildNormalAndRoughness(pSnowTile.bump, 2.2, 0.38, 0.72, maxAnisotropy);
  const nTurqTile = buildNormalAndRoughness(pTurquoiseTile.bump, 3.4, 0.16, 0.50, maxAnisotropy);
  const nStone = buildNormalAndRoughness(pStone.bump, 3.2, 0.64, 0.94, maxAnisotropy);
  const nCobble = buildNormalAndRoughness(pCobble.bump, 3.0, 0.36, 0.78, maxAnisotropy);
  const nMarble = buildNormalAndRoughness(pMarble.bump, 1.8, 0.22, 0.54, maxAnisotropy);
  const nPalaceWall = buildNormalAndRoughness(pPalaceWall.bump, 2.4, 0.58, 0.86, maxAnisotropy);
  const nRammed = buildNormalAndRoughness(pRammed.bump, 3.4, 0.78, 0.98, maxAnisotropy);
  const nArmor = buildNormalAndRoughness(pArmor.bump, 2.8, 0.28, 0.68, maxAnisotropy);
  const nSandstone = buildNormalAndRoughness(pSandstone.bump, 3.2, 0.72, 0.96, maxAnisotropy);
  const nCliff = buildNormalAndRoughness(pCliff.bump, 4.2, 0.78, 0.98, maxAnisotropy);
  const nDesert = buildNormalAndRoughness(pDesert.bump, 2.4, 0.82, 0.98, maxAnisotropy);

  const matSet = {
    darkWood: new THREE.MeshStandardMaterial({ map: pDarkWood.map, normalMap: nDarkWood.normalMap, normalScale: new THREE.Vector2(0.85, 0.85), roughnessMap: nDarkWood.roughnessMap, roughness: 1.0, metalness: 0.06, envMapIntensity: 0.85 }),
    warmWood: new THREE.MeshStandardMaterial({ map: pWarmWood.map, normalMap: nWarmWood.normalMap, normalScale: new THREE.Vector2(0.8, 0.8), roughnessMap: nWarmWood.roughnessMap, roughness: 1.0, metalness: 0.06, envMapIntensity: 0.85 }),
    crimson: new THREE.MeshPhysicalMaterial({ map: pCrimson.map, normalMap: nCrimson.normalMap, normalScale: new THREE.Vector2(0.75, 0.75), roughnessMap: nCrimson.roughnessMap, roughness: 1.0, metalness: 0.06, clearcoat: 0.62, clearcoatRoughness: 0.24, envMapIntensity: 1.08 }),
    palaceWall: new THREE.MeshStandardMaterial({ map: pPalaceWall.map, normalMap: nPalaceWall.normalMap, normalScale: new THREE.Vector2(0.9, 0.9), roughnessMap: nPalaceWall.roughnessMap, roughness: 1.0, metalness: 0.04, envMapIntensity: 0.75 }),
    qinBlack: new THREE.MeshPhysicalMaterial({ color: 0x221f1d, roughness: 0.44, metalness: 0.24, clearcoat: 0.35, clearcoatRoughness: 0.34, envMapIntensity: 1.05 }),
    dougong: new THREE.MeshPhysicalMaterial({ map: dougongTex, roughness: 0.52, metalness: 0.36, clearcoat: 0.32, clearcoatRoughness: 0.28, envMapIntensity: 1.08 }),
    greyTile: new THREE.MeshPhysicalMaterial({ map: pGreyTile.map, normalMap: nGreyTile.normalMap, normalScale: new THREE.Vector2(1.4, 1.4), roughnessMap: nGreyTile.roughnessMap, roughness: 1.0, metalness: 0.18, clearcoat: 0.48, clearcoatRoughness: 0.28, envMapIntensity: 1.18 }),
    goldTile: new THREE.MeshPhysicalMaterial({ map: pGoldTile.map, normalMap: nGoldTile.normalMap, normalScale: new THREE.Vector2(1.45, 1.45), roughnessMap: nGoldTile.roughnessMap, roughness: 1.0, metalness: 0.44, clearcoat: 0.86, clearcoatRoughness: 0.16, envMapIntensity: 1.30, emissive: 0x1e1102, emissiveIntensity: 0.03 }),
    snowTile: new THREE.MeshPhysicalMaterial({ map: pSnowTile.map, normalMap: nSnowTile.normalMap, normalScale: new THREE.Vector2(0.85, 0.85), roughnessMap: nSnowTile.roughnessMap, roughness: 1.0, metalness: 0.06, clearcoat: 0.25, clearcoatRoughness: 0.45, envMapIntensity: 1.0 }),
    stone: new THREE.MeshStandardMaterial({ map: pStone.map, normalMap: nStone.normalMap, normalScale: new THREE.Vector2(1.3, 1.3), roughnessMap: nStone.roughnessMap, roughness: 1.0, metalness: 0.04, envMapIntensity: 0.82 }),
    rammedEarth: new THREE.MeshStandardMaterial({ map: pRammed.map, normalMap: nRammed.normalMap, normalScale: new THREE.Vector2(1.2, 1.2), roughnessMap: nRammed.roughnessMap, roughness: 1.0, metalness: 0.03, envMapIntensity: 0.7 }),
    lamellarArmor: new THREE.MeshPhysicalMaterial({ map: pArmor.map, normalMap: nArmor.normalMap, normalScale: new THREE.Vector2(1.1, 1.1), roughnessMap: nArmor.roughnessMap, roughness: 1.0, metalness: 0.48, clearcoat: 0.45, clearcoatRoughness: 0.3, envMapIntensity: 1.25 }),
    cobble: new THREE.MeshStandardMaterial({ map: pCobble.map, normalMap: nCobble.normalMap, normalScale: new THREE.Vector2(1.2, 1.2), roughnessMap: nCobble.roughnessMap, roughness: 1.0, metalness: 0.10, envMapIntensity: 1.02 }),
    marble: new THREE.MeshPhysicalMaterial({ map: pMarble.map, normalMap: nMarble.normalMap, normalScale: new THREE.Vector2(1.15, 1.15), roughnessMap: nMarble.roughnessMap, roughness: 1.0, metalness: 0.04, clearcoat: 0.26, clearcoatRoughness: 0.34, envMapIntensity: 0.96 }),
    plaster: new THREE.MeshStandardMaterial({ map: pPlaster.map, bumpMap: pPlaster.bump, bumpScale: 0.08, roughness: 0.82, envMapIntensity: 0.75 }),
    whiteWall: new THREE.MeshStandardMaterial({ map: pWhiteWall.map, bumpMap: pWhiteWall.bump, bumpScale: 0.06, roughness: 0.8, envMapIntensity: 0.8 }),
    sandstone: new THREE.MeshStandardMaterial({ map: pSandstone.map, normalMap: nSandstone.normalMap, normalScale: new THREE.Vector2(1.15, 1.15), roughnessMap: nSandstone.roughnessMap, roughness: 1.0, envMapIntensity: 0.8 }),
    dunhuangCliff: new THREE.MeshStandardMaterial({ map: pCliff.map, normalMap: nCliff.normalMap, normalScale: new THREE.Vector2(1.4, 1.4), roughnessMap: nCliff.roughnessMap, roughness: 1.0, metalness: 0.04, envMapIntensity: 0.7 }),
    desertSand: new THREE.MeshStandardMaterial({ map: pDesert.map, normalMap: nDesert.normalMap, normalScale: new THREE.Vector2(0.95, 0.95), roughnessMap: nDesert.roughnessMap, roughness: 1.0, metalness: 0.02, envMapIntensity: 0.75 }),
    turquoiseTile: new THREE.MeshPhysicalMaterial({ map: pTurquoiseTile.map, normalMap: nTurqTile.normalMap, normalScale: new THREE.Vector2(1.2, 1.2), roughnessMap: nTurqTile.roughnessMap, roughness: 1.0, metalness: 0.32, clearcoat: 0.88, clearcoatRoughness: 0.16, envMapIntensity: 1.35 }),
    earth: new THREE.MeshStandardMaterial({ color: 0x6f6756, roughness: 0.94, envMapIntensity: 0.65 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x4f6842, roughness: 0.92, envMapIntensity: 0.7 }),
    snowGround: new THREE.MeshPhysicalMaterial({ color: 0xeaf1f8, roughness: 0.62, metalness: 0.04, clearcoat: 0.22, clearcoatRoughness: 0.4, envMapIntensity: 1.0 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0x826c5a, roughness: 0.84, metalness: 0.06, envMapIntensity: 0.8 }),
    cordRed: new THREE.MeshStandardMaterial({ color: 0x9c2c1e, roughness: 0.68, envMapIntensity: 0.85 }),
    bronze: new THREE.MeshPhysicalMaterial({ color: 0x56705b, roughness: 0.28, metalness: 0.82, clearcoat: 0.35, clearcoatRoughness: 0.26, envMapIntensity: 1.55 }),
    goldTrim: new THREE.MeshPhysicalMaterial({ color: 0xf4c85c, roughness: 0.20, metalness: 0.88, clearcoat: 0.55, clearcoatRoughness: 0.15, envMapIntensity: 1.65, emissive: 0x2a1a03, emissiveIntensity: 0.06 }),
    bamboo: new THREE.MeshStandardMaterial({ color: 0x9c865e, roughness: 0.74, envMapIntensity: 0.85 }),
    sailRed: new THREE.MeshStandardMaterial({ color: 0xa43e2a, roughness: 0.82, side: THREE.DoubleSide, envMapIntensity: 0.8 }),
    umbrella: new THREE.MeshStandardMaterial({ color: 0xd4ae72, roughness: 0.78, side: THREE.DoubleSide, envMapIntensity: 0.85 }),
    clothBlue: new THREE.MeshStandardMaterial({ color: 0x3a546b, roughness: 0.86, side: THREE.DoubleSide, envMapIntensity: 0.8 }),
    lotusGreen: new THREE.MeshStandardMaterial({ color: 0x3e7848, roughness: 0.72, envMapIntensity: 0.9 }),
    lotusPink: new THREE.MeshPhysicalMaterial({ color: 0xf6a6bc, roughness: 0.42, clearcoat: 0.25, envMapIntensity: 1.0 }),
    windowGlow: new THREE.MeshStandardMaterial({ map: winTex, color: 0xffecc2, emissive: 0xff9b32, emissiveMap: winTex, emissiveIntensity: 1.28, roughness: 0.36, envMapIntensity: 0.9 }),
    lantern: new THREE.MeshStandardMaterial({ color: 0xffd388, emissive: 0xff6e1a, emissiveIntensity: 2.25, roughness: 0.25 }),
    willowLeaf: new THREE.MeshStandardMaterial({ map: makeFoliageTex('willow'), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.84 }),
    mapleLeaf: new THREE.MeshStandardMaterial({ map: makeFoliageTex('maple'), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.84 }),
    pineLeaf: new THREE.MeshStandardMaterial({ map: makeFoliageTex('pine'), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.84 }),
    mistTex: makeMistTex(),
    glowTex: makeSoftGlowTex(),
    snowTex: makeSoftSnowTex()
  };
  matSet.ancientBrick = matSet.stone;
  matSet.bluestone = matSet.cobble;
  return matSet;
}

// V27.0 Asynchronous Hydration for Real Photorealistic PBR Triplets (21 offline maps in assets/textures/)
export function loadRealPBRTextures(MAT, maxAnisotropy = 8, onProgress = null) {
  const loader = new THREE.TextureLoader();
  const specs = [
    { name: 'tile_yellow',        targets: [MAT.goldTile],    rep: [3, 2],  wrapT: THREE.RepeatWrapping, nScale: 1.55 },
    { name: 'tile_grey',          targets: [MAT.greyTile],    rep: [3, 2],  wrapT: THREE.RepeatWrapping, nScale: 1.50 },
    { name: 'marble_hanbaiyu',    targets: [MAT.marble],      rep: [2.5, 1.5], wrapT: THREE.RepeatWrapping, nScale: 1.25 },
    { name: 'brick_ancient',      targets: [MAT.stone],       rep: [4, 2],  wrapT: THREE.RepeatWrapping, nScale: 1.45 },
    { name: 'wood_vermilion',     targets: [MAT.crimson],     rep: [1.5, 2], wrapT: THREE.RepeatWrapping, nScale: 0.95 },
    { name: 'hexi_caihua',        targets: [MAT.dougong],     rep: [2, 1],  wrapT: THREE.ClampToEdgeWrapping, nScale: 1.20 },
    { name: 'bluestone_imperial', targets: [MAT.cobble],      rep: [6, 14], wrapT: THREE.RepeatWrapping, nScale: 1.30 }
  ];

  const loadOne = (url, isColor, rep, wrapT) => new Promise((resolve) => {
    loader.load(
      url,
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = wrapT;
        tex.repeat.set(rep[0], rep[1]);
        tex.anisotropy = maxAnisotropy;
        tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      () => resolve(null)
    );
  });

  let loadedSets = 0;
  const jobs = specs.map(async (s) => {
    const base = `./assets/textures/${s.name}`;
    const [alb, nrm, rgh] = await Promise.all([
      loadOne(`${base}_albedo.jpg`, true, s.rep, s.wrapT),
      loadOne(`${base}_normal.jpg`, false, s.rep, s.wrapT),
      loadOne(`${base}_roughness.jpg`, false, s.rep, s.wrapT)
    ]);
    s.targets.forEach((m) => {
      if (!m) return;
      if (alb) m.map = alb;
      if (nrm) {
        m.normalMap = nrm;
        if (!m.normalScale) m.normalScale = new THREE.Vector2(s.nScale, s.nScale);
        else m.normalScale.set(s.nScale, s.nScale);
      }
      if (rgh) {
        m.roughnessMap = rgh;
        m.roughness = 1.0;
      }
      m.needsUpdate = true;
    });
    loadedSets++;
    if (onProgress) onProgress(loadedSets, specs.length, s.name);
  });

  return Promise.all(jobs).then(() => loadedSets);
}
