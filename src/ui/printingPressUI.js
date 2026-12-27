import * as THREE from 'three';

/**
 * V32.0 「天工百工 · 宋代毕昇胶泥活字排印工坊」
 * - Reuses shared miniStage3d auxiliary WebGL renderer (strictly <= 2 WebGL contexts total)
 * - 3D Iron-Framed Pine-Resin Type Chase (铁范松脂字盘) with 20 sculpted clay movable-type blocks
 *   featuring authentic horizontally-mirrored relief characters (反字阳文胶泥活字)
 * - 3-stage interactive craft loop:
 *     1. 检字排盘 (Pick missing clay characters from the Type Cabinet into glowing chase slots)
 *     2. 松烟刷墨 (Sweep 3D horsehair brush to coat raised clay characters in glossy pine-soot ink)
 *     3. 覆纸拓印 (Lay down 3D Xuan paper, rub with coir pad, peel up in 3D & engrave Song leaf)
 * - High-res 2D Song Thread-Bound Book Leaf (宋刻乌丝栏鱼尾线装书叶) preview + custom seal + PNG export
 */

const PRINT_STORAGE_KEY = 'huaxia_v32_printing';

export const PRINT_EDITIONS = [
  {
    id: 'su_westlake',
    title: '饮湖上初晴后雨',
    author: '北宋 · 苏轼',
    colophon: '庆历毕昇活字法 · 临安书棚印',
    cols: [
      ['水', '光', '潋', '滟', '晴'],
      ['山', '色', '空', '蒙', '雨'],
      ['欲', '把', '西', '湖', '比'],
      ['淡', '妆', '浓', '抹', '宜']
    ],
    fullLines: ['水光潋滟晴方好', '山色空蒙雨亦奇', '欲把西湖比西子', '淡妆浓抹总相宜'],
    missing: [
      { col: 0, row: 4, ch: '晴' },
      { col: 1, row: 4, ch: '雨' },
      { col: 2, row: 2, ch: '西' },
      { col: 3, row: 1, ch: '妆' }
    ],
    distractors: ['月', '风']
  },
  {
    id: 'zhang_maple',
    title: '枫桥夜泊',
    author: '盛唐 · 张继',
    colophon: '松脂铁范胶泥字 · 姑苏寒山印',
    cols: [
      ['月', '落', '乌', '啼', '霜'],
      ['江', '枫', '渔', '火', '眠'],
      ['姑', '苏', '城', '外', '寺'],
      ['夜', '半', '钟', '声', '船']
    ],
    fullLines: ['月落乌啼霜满天', '江枫渔火对愁眠', '姑苏城外寒山寺', '夜半钟声到客船'],
    missing: [
      { col: 0, row: 4, ch: '霜' },
      { col: 1, row: 2, ch: '渔' },
      { col: 2, row: 4, ch: '寺' },
      { col: 3, row: 2, ch: '钟' }
    ],
    distractors: ['云', '雪']
  },
  {
    id: 'wang_daming',
    title: '早朝大明宫',
    author: '盛唐 · 王维',
    colophon: '梦溪笔谈活板法 · 长安翰林印',
    cols: [
      ['绛', '帻', '鸡', '人', '晓'],
      ['尚', '衣', '方', '进', '翠'],
      ['九', '天', '阊', '阖', '宫'],
      ['万', '国', '衣', '冠', '冕']
    ],
    fullLines: ['绛帻鸡人报晓筹', '尚衣方进翠云裘', '九天阊阖开宫殿', '万国衣冠拜冕旒'],
    missing: [
      { col: 0, row: 4, ch: '晓' },
      { col: 1, row: 4, ch: '翠' },
      { col: 2, row: 4, ch: '宫' },
      { col: 3, row: 4, ch: '冕' }
    ],
    distractors: ['星', '剑']
  },
  {
    id: 'wang_stork',
    title: '登鹳雀楼',
    author: '盛唐 · 王之涣',
    colophon: '胶泥刻字火烧令坚 · 河东书院印',
    cols: [
      ['白', '日', '依', '山', '尽'],
      ['黄', '河', '入', '海', '流'],
      ['欲', '穷', '千', '里', '目'],
      ['更', '上', '一', '层', '楼']
    ],
    fullLines: ['白日依山尽', '黄河入海流', '欲穷千里目', '更上一层楼'],
    missing: [
      { col: 0, row: 3, ch: '山' },
      { col: 1, row: 3, ch: '海' },
      { col: 2, row: 2, ch: '千' },
      { col: 3, row: 4, ch: '楼' }
    ],
    distractors: ['川', '阁']
  }
];

function loadPrintState() {
  try {
    const raw = localStorage.getItem(PRINT_STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p === 'object') return { printed: p.printed || {} };
    }
  } catch (e) { /* ignore */ }
  return { printed: {} };
}

function savePrintState(st) {
  try { localStorage.setItem(PRINT_STORAGE_KEY, JSON.stringify(st)); } catch (e) { /* ignore */ }
}

function makeClayCharTexture(ch, inked = false) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');

  // Base recessed clay vs inked recessed clay
  g.fillStyle = inked ? '#1e1b18' : '#7b492e';
  g.fillRect(0, 0, 128, 128);

  // Inner carved plinth bevel
  g.strokeStyle = inked ? 'rgba(90, 86, 82, 0.55)' : 'rgba(218, 152, 108, 0.55)';
  g.lineWidth = 5;
  g.strokeRect(8, 8, 112, 112);

  // Authentic MIRRORED relief character (反字阳文)
  g.save();
  g.translate(64, 66);
  g.scale(-1, 1);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '700 80px "Songti SC","Noto Serif SC","STSong","SimSun",serif';
  // Subtle relief shadow
  g.fillStyle = inked ? '#050506' : '#4a2614';
  g.fillText(ch, 3, 4);
  // Raised character face: warm baked terracotta OR glossy pine-soot black ink with silver sheen
  g.fillStyle = inked ? '#14161b' : '#df9f72';
  g.fillText(ch, 0, 0);
  if (inked) {
    g.strokeStyle = 'rgba(210, 220, 238, 0.32)';
    g.lineWidth = 1.6;
    g.strokeText(ch, 0, 0);
  }
  g.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createPrintingPressUI(app, MAT, miniStage) {
  const persist = loadPrintState();
  const modal = document.getElementById('printing-modal');
  const openBtn = document.getElementById('btn-printing');
  const closeBtn = document.getElementById('btn-close-printing');
  const host = document.getElementById('printing-stage-host');
  const editionTabsEl = document.getElementById('printing-editions');
  const trayCabinetEl = document.getElementById('printing-cabinet');
  const statusEl = document.getElementById('printing-status');
  const autoSetBtn = document.getElementById('btn-printing-autoset');
  const inkBtn = document.getElementById('btn-printing-ink');
  const pressBtn = document.getElementById('btn-printing-press');
  const resetBtn = document.getElementById('btn-printing-reset');
  const sealInput = document.getElementById('printing-seal-input');
  const downloadBtn = document.getElementById('btn-printing-download');
  const leafCanvas = document.getElementById('printing-leaf-canvas');
  const leafCtx = leafCanvas ? leafCanvas.getContext('2d') : null;

  // 3D Scene mounted on shared miniStage3d
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 460 / 340, 0.1, 30);

  scene.add(new THREE.AmbientLight(0xb29876, 0.88));
  const keyLight = new THREE.DirectionalLight(0xffe9c4, 2.25);
  keyLight.position.set(3.6, 5.8, 4.2);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x88b4ff, 0.95);
  rimLight.position.set(-4.0, 3.2, -3.5);
  scene.add(rimLight);

  const pressRoot = new THREE.Group();
  scene.add(pressRoot);

  // Sculpted Rosewood Worktable + Iron Chase Frame (铁范松脂字盘)
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x382015, roughness: 0.72 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.42, metalness: 0.72 });
  const resinMat = new THREE.MeshStandardMaterial({ color: 0x1c1510, roughness: 0.52 });
  const claySideMat = new THREE.MeshStandardMaterial({ color: 0x9c5a38, roughness: 0.82 });
  const inkedSideMat = new THREE.MeshStandardMaterial({ color: 0x222022, roughness: 0.48 });
  const ghostMat = new THREE.MeshBasicMaterial({
    color: 0xffd878, wireframe: true, transparent: true, opacity: 0.65
  });

  const table = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 2.95), woodMat);
  table.position.y = -0.14;
  pressRoot.add(table);

  // Iron perimeter bars
  const chaseW = 1.88, chaseD = 2.24;
  const barLR = new THREE.BoxGeometry(0.10, 0.18, chaseD + 0.16);
  [-chaseW * 0.5 - 0.05, chaseW * 0.5 + 0.05].forEach((x) => {
    const m = new THREE.Mesh(barLR, ironMat);
    m.position.set(x, 0.02, 0);
    pressRoot.add(m);
  });
  const barTB = new THREE.BoxGeometry(chaseW + 0.22, 0.18, 0.10);
  [-chaseD * 0.5 - 0.05, chaseD * 0.5 + 0.05].forEach((z) => {
    const m = new THREE.Mesh(barTB, ironMat);
    m.position.set(0, 0.02, z);
    pressRoot.add(m);
  });
  // Pine-resin & wax bed
  const bed = new THREE.Mesh(new THREE.BoxGeometry(chaseW, 0.06, chaseD), resinMat);
  bed.position.y = -0.04;
  pressRoot.add(bed);
  // Thin brass column dividers (界行铜片)
  for (let i = 1; i < 4; i++) {
    const x = chaseW * 0.5 - i * (chaseW / 4);
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.15, chaseD - 0.04), MAT.goldTrim);
    div.position.set(x, 0.02, 0);
    pressRoot.add(div);
  }

  const blocksGroup = new THREE.Group();
  pressRoot.add(blocksGroup);

  // 3D Pine-Soot Brush (松烟墨刷)
  const brushGroup = new THREE.Group();
  brushGroup.visible = false;
  const brushHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.52, 12), woodMat);
  brushHandle.position.y = 0.42;
  const brushBristle = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.18, 0.20),
    new THREE.MeshStandardMaterial({ color: 0x16161a, roughness: 0.9 })
  );
  brushBristle.position.y = 0.10;
  brushGroup.add(brushHandle, brushBristle);
  pressRoot.add(brushGroup);

  // 3D Xuan Paper Sheet (澄心堂宣纸覆拓与揭起动画)
  const paperGeo = new THREE.PlaneGeometry(chaseW - 0.06, chaseD - 0.06, 10, 14).rotateX(-Math.PI / 2);
  const paperBasePos = paperGeo.attributes.position.array.slice();
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xf5ecd6, roughness: 0.88, side: THREE.DoubleSide, transparent: true, opacity: 0.96
  });
  const paperMesh = new THREE.Mesh(paperGeo, paperMat);
  paperMesh.position.y = 0.22;
  paperMesh.visible = false;
  pressRoot.add(paperMesh);

  let editionIdx = 0;
  let blockSlots = []; // { col, row, ch, isMissing, placed, inked, mesh, topMat, dropY }
  let activeSlotIdx = 0;
  let stage = 'typeset'; // 'typeset' | 'ready_ink' | 'inking' | 'ready_press' | 'pressing' | 'done'
  let animT = 0;

  const blockGeo = new THREE.BoxGeometry(0.37, 0.22, 0.37);

  function disposeBlocks() {
    blockSlots.forEach((s) => {
      if (s.topMat && s.topMat.map) s.topMat.map.dispose();
      if (s.topMat) s.topMat.dispose();
    });
    blockSlots = [];
    blocksGroup.clear();
  }

  function slotWorldXZ(col, row) {
    // Traditional Chinese vertical layout: col 0 is rightmost (+X), row 0 is top (-Z)
    const colW = chaseW / 4;
    const rowD = chaseD / 5;
    const x = chaseW * 0.5 - (col + 0.5) * colW;
    const z = -chaseD * 0.5 + (row + 0.5) * rowD;
    return [x, z];
  }

  function updatePaperPeel(progress) {
    // progress 0..0.45: paper lowers flat onto blocks (y = 0.222);
    // 0.45..1.0: peels gracefully from front edge (+Z) upward to reveal printed impression
    const pos = paperGeo.attributes.position;
    const peel = Math.max(0, (progress - 0.45) / 0.55);
    for (let i = 0; i < pos.count; i++) {
      const bx = paperBasePos[i * 3];
      const bz = paperBasePos[i * 3 + 2];
      const normZ = (bz + chaseD * 0.5) / chaseD; // 0 at back (-Z), 1 at front (+Z)
      const curl = peel * Math.pow(normZ, 1.65) * 0.88;
      const pullBack = peel * Math.pow(normZ, 2.0) * 0.22;
      pos.setXYZ(i, bx, curl, bz - pullBack);
    }
    pos.needsUpdate = true;
    paperGeo.computeVertexNormals();
    const descend = Math.min(1, progress / 0.25);
    paperMesh.position.y = THREE.MathUtils.lerp(0.62, 0.218, descend);
  }

  function setSlotInked(slot, inked) {
    if (slot.inked === inked) return;
    slot.inked = inked;
    if (slot.topMat.map) slot.topMat.map.dispose();
    slot.topMat.map = makeClayCharTexture(slot.ch, inked);
    slot.topMat.roughness = inked ? 0.22 : 0.78;
    slot.topMat.metalness = inked ? 0.15 : 0.02;
    slot.topMat.needsUpdate = true;
    const side = inked ? inkedSideMat : claySideMat;
    slot.mesh.material = [side, side, slot.topMat, side, side, side];
  }

  function drawBookLeaf() {
    if (!leafCtx || !leafCanvas) return;
    const ed = PRINT_EDITIONS[editionIdx];
    const W = leafCanvas.width;
    const H = leafCanvas.height;
    const g = leafCtx;

    // Warm handmade Xuan paper background
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#f6eed9');
    bg.addColorStop(0.5, '#efe2c4');
    bg.addColorStop(1, '#e7d5b0');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Subtle paper fibers
    g.strokeStyle = 'rgba(150, 122, 82, 0.10)';
    g.lineWidth = 1;
    for (let i = 0; i < 36; i++) {
      const y = ((i * 37) % H);
      g.beginPath();
      g.moveTo(16, y);
      g.lineTo(W - 16, y + ((i % 3) - 1) * 8);
      g.stroke();
    }

    // Song Dynasty Wusilan (乌丝栏) double outer border + inner border
    const inkRule = stage === 'done' ? '#1e1b18' : 'rgba(54, 44, 34, 0.62)';
    g.strokeStyle = inkRule;
    g.lineWidth = 3.2;
    g.strokeRect(22, 24, W - 44, H - 48);
    g.lineWidth = 1.1;
    g.strokeRect(28, 30, W - 56, H - 60);

    // Left Banxin (版心 + 鱼尾纹) spine column
    const spineW = 54;
    g.beginPath();
    g.moveTo(28 + spineW, 30);
    g.lineTo(28 + spineW, H - 30);
    g.stroke();

    // Fish-tail folding mark (黑鱼尾)
    g.fillStyle = inkRule;
    g.beginPath();
    g.moveTo(28 + 6, 118);
    g.lineTo(28 + spineW - 6, 118);
    g.lineTo(28 + spineW - 6, 136);
    g.lineTo(28 + spineW * 0.5, 127);
    g.lineTo(28 + 6, 136);
    g.closePath();
    g.fill();

    // Vertical spine title
    g.fillStyle = inkRule;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '700 15px "Songti SC","Noto Serif SC","STSong","SimSun",serif';
    Array.from('庆历活字本').forEach((ch, i) => {
      g.fillText(ch, 28 + spineW * 0.5, 170 + i * 21);
    });
    g.font = '600 13px "Songti SC","Noto Serif SC",serif';
    Array.from(ed.title.slice(0, 6)).forEach((ch, i) => {
      g.fillText(ch, 28 + spineW * 0.5, 320 + i * 19);
    });

    // 4 vertical ruled poem columns (right-to-left)
    const contentLeft = 28 + spineW;
    const contentW = (W - 28) - contentLeft;
    const colW = contentW / 4;
    for (let c = 1; c < 4; c++) {
      g.beginPath();
      g.moveTo(contentLeft + c * colW, 30);
      g.lineTo(contentLeft + c * colW, H - 30);
      g.stroke();
    }

    // Header strip inside top margin
    g.fillStyle = '#7e241a';
    g.font = '700 14px "Songti SC","Noto Serif SC",serif';
    g.textAlign = 'right';
    g.fillText(`${ed.title} · ${ed.author}`, W - 34, 52);

    // Draw the 4x5 character matrix matching the 3D chase
    g.textAlign = 'center';
    const topY = 112;
    const rowStep = 84;
    for (let col = 0; col < 4; col++) {
      const cx = (W - 28) - (col + 0.5) * colW;
      for (let row = 0; row < 5; row++) {
        const cy = topY + row * rowStep;
        const slot = blockSlots.find((s) => s.col === col && s.row === row);
        if (!slot) continue;
        if (!slot.placed) {
          g.strokeStyle = 'rgba(184, 58, 43, 0.55)';
          g.setLineDash([4, 3]);
          g.lineWidth = 1.4;
          g.strokeRect(cx - 22, cy - 22, 44, 44);
          g.setLineDash([]);
          g.fillStyle = 'rgba(184, 58, 43, 0.55)';
          g.font = '600 12px sans-serif';
          g.fillText('待排', cx, cy);
        } else if (stage === 'done') {
          g.fillStyle = '#141312';
          g.font = '700 42px "Songti SC","Noto Serif SC","STSong","SimSun",serif';
          g.fillText(slot.ch, cx, cy);
        } else {
          g.fillStyle = slot.inked ? 'rgba(26, 24, 22, 0.58)' : 'rgba(138, 86, 52, 0.36)';
          g.font = '700 40px "Songti SC","Noto Serif SC","STSong","SimSun",serif';
          g.fillText(slot.ch, cx, cy);
        }
      }
    }

    // Bottom full poem note & Vermilion Collector Seal
    g.fillStyle = 'rgba(72, 54, 36, 0.82)';
    g.font = '600 12px "Songti SC","Noto Serif SC",serif';
    g.textAlign = 'right';
    g.fillText(ed.colophon, W - 36, H - 46);

    const sealRaw = ((sealInput && sealInput.value) || '华夏藏印').trim().slice(0, 4) || '毕昇天工';
    const sealChars = Array.from(sealRaw.padEnd(4, '印')).slice(0, 4);
    const sx = contentLeft + 18, sy = H - 108, sw = 58;
    g.save();
    g.globalAlpha = stage === 'done' ? 0.92 : 0.32;
    g.fillStyle = '#a8261b';
    g.fillRect(sx, sy, sw, sw);
    g.strokeStyle = '#f6eed9';
    g.lineWidth = 1.6;
    g.strokeRect(sx + 3.5, sy + 3.5, sw - 7, sw - 7);
    g.fillStyle = '#fff5e4';
    g.font = '700 19px "Songti SC","Noto Serif SC",serif';
    g.textAlign = 'center';
    g.fillText(sealChars[0], sx + sw * 0.70, sy + sw * 0.32);
    g.fillText(sealChars[1], sx + sw * 0.70, sy + sw * 0.72);
    g.fillText(sealChars[2], sx + sw * 0.30, sy + sw * 0.32);
    g.fillText(sealChars[3], sx + sw * 0.30, sy + sw * 0.72);
    g.restore();
  }

  function syncButtonsAndCabinet() {
    const ed = PRINT_EDITIONS[editionIdx];
    if (editionTabsEl) {
      editionTabsEl.querySelectorAll('.pill-btn').forEach((b, idx) => {
        b.classList.toggle('active', idx === editionIdx);
      });
    }

    const unplaced = blockSlots.filter((s) => !s.placed);
    const nextSlot = unplaced[0] || null;

    if (trayCabinetEl) {
      const choices = [...ed.missing.map((m) => m.ch), ...ed.distractors];
      trayCabinetEl.innerHTML = choices.map((ch) => {
        const needed = ed.missing.some((m) => m.ch === ch);
        const alreadyPlaced = needed && blockSlots.some((s) => s.isMissing && s.ch === ch && s.placed);
        const isTargetNow = nextSlot && nextSlot.ch === ch;
        return `
          <button type="button" class="clay-tile-btn${alreadyPlaced ? ' placed' : ''}${isTargetNow ? ' next' : ''}" data-ch="${ch}" ${alreadyPlaced || stage !== 'typeset' ? 'disabled' : ''}>
            <span class="clay-mirror">${ch}</span>
            <small>${alreadyPlaced ? '已入范' : `正字:${ch}`}</small>
          </button>
        `;
      }).join('');

      trayCabinetEl.querySelectorAll('.clay-tile-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (stage !== 'typeset') return;
          const ch = btn.dataset.ch;
          const matchSlot = blockSlots.find((s) => s.isMissing && !s.placed && s.ch === ch);
          if (!matchSlot) {
            if (app.audio && app.audio.playChime) app.audio.playChime('wrong');
            if (statusEl) statusEl.textContent = `「${ch}」字非本句缺字，请对照字盘金框检字`;
            return;
          }
          placeSlot(matchSlot);
        });
      });
    }

    if (autoSetBtn) autoSetBtn.disabled = stage !== 'typeset';
    if (inkBtn) {
      inkBtn.disabled = stage !== 'ready_ink';
      inkBtn.classList.toggle('active', stage === 'ready_ink');
    }
    if (pressBtn) {
      pressBtn.disabled = stage !== 'ready_press';
      pressBtn.classList.toggle('active', stage === 'ready_press');
    }
    if (downloadBtn) downloadBtn.disabled = stage !== 'done';

    if (statusEl) {
      if (stage === 'typeset' && nextSlot) {
        statusEl.textContent = `第一步 · 检字排盘：请从字架点选胶泥反字「${nextSlot.ch}」填入铁范金框（余 ${unplaced.length} 字）`;
      } else if (stage === 'ready_ink') {
        statusEl.textContent = '第二步 · 松脂固字完毕！请点击「挥毫刷墨」为凸起阳文均匀刷上松烟墨';
      } else if (stage === 'inking') {
        statusEl.textContent = '正在挥刷松烟墨汁……';
      } else if (stage === 'ready_press') {
        statusEl.textContent = '第三步 · 墨色匀净如漆！请点击「覆纸拓印」铺上澄心堂宣纸压印揭卷';
      } else if (stage === 'pressing') {
        statusEl.textContent = '宣纸覆压棕刷匀拓中……';
      } else if (stage === 'done') {
        statusEl.textContent = `拓印大成！《${ed.title}》宋刻线装书叶已成，获「毕昇活字天工印」，可保存高清 PNG`;
      }
    }
  }

  function placeSlot(slot, silent = false) {
    slot.placed = true;
    slot.dropY = 0.52;
    const topMat = new THREE.MeshStandardMaterial({
      map: makeClayCharTexture(slot.ch, false),
      roughness: 0.78,
      metalness: 0.02
    });
    slot.topMat = topMat;
    slot.mesh.material = [claySideMat, claySideMat, topMat, claySideMat, claySideMat, claySideMat];
    slot.mesh.position.y = 0.08 + slot.dropY;
    if (!silent && app.audio && app.audio.playPrintStep) app.audio.playPrintStep('place');

    if (blockSlots.every((s) => s.placed)) {
      stage = 'ready_ink';
    }
    syncButtonsAndCabinet();
    drawBookLeaf();
    miniStage.renderNow();
  }

  function loadEdition(idx) {
    editionIdx = THREE.MathUtils.clamp(idx, 0, PRINT_EDITIONS.length - 1);
    const ed = PRINT_EDITIONS[editionIdx];
    disposeBlocks();
    stage = 'typeset';
    animT = 0;
    activeSlotIdx = 0;
    brushGroup.visible = false;
    paperMesh.visible = false;

    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 5; row++) {
        const ch = ed.cols[col][row];
        const isMissing = ed.missing.some((m) => m.col === col && m.row === row);
        const [x, z] = slotWorldXZ(col, row);
        let mesh;
        let topMat = null;
        if (isMissing) {
          mesh = new THREE.Mesh(blockGeo, ghostMat);
          mesh.position.set(x, 0.08, z);
        } else {
          topMat = new THREE.MeshStandardMaterial({
            map: makeClayCharTexture(ch, false),
            roughness: 0.78,
            metalness: 0.02
          });
          mesh = new THREE.Mesh(blockGeo, [claySideMat, claySideMat, topMat, claySideMat, claySideMat, claySideMat]);
          mesh.position.set(x, 0.08, z);
        }
        blocksGroup.add(mesh);
        blockSlots.push({
          col, row, ch, isMissing,
          placed: !isMissing,
          inked: false,
          mesh, topMat,
          dropY: 0
        });
      }
    }

    syncButtonsAndCabinet();
    drawBookLeaf();
    miniStage.renderNow();
  }

  function onStageUpdate(dt, elapsed) {
    // Animate newly placed clay blocks dropping into pine-resin bed
    blockSlots.forEach((s) => {
      if (s.placed && s.dropY > 0.001) {
        s.dropY = Math.max(0, s.dropY - dt * 2.6);
        s.mesh.position.y = 0.08 + s.dropY;
      } else if (!s.placed) {
        s.mesh.position.y = 0.08 + Math.sin(elapsed * 3.8 + s.col + s.row) * 0.018;
      }
    });

    if (stage === 'inking') {
      animT += dt;
      const p = Math.min(1, animT / 0.95);
      const z = THREE.MathUtils.lerp(-chaseD * 0.52, chaseD * 0.52, p);
      brushGroup.visible = true;
      brushGroup.position.set(Math.sin(p * Math.PI * 3) * 0.08, 0.20, z);
      blockSlots.forEach((s) => {
        const [, sz] = slotWorldXZ(s.col, s.row);
        if (sz <= z + 0.12) setSlotInked(s, true);
      });
      drawBookLeaf();
      if (p >= 1) {
        brushGroup.visible = false;
        stage = 'ready_press';
        syncButtonsAndCabinet();
        drawBookLeaf();
      }
    } else if (stage === 'pressing') {
      animT += dt;
      const p = Math.min(1, animT / 1.25);
      paperMesh.visible = true;
      updatePaperPeel(p);
      if (p >= 1) {
        markPrinted();
      }
    }
  }

  function markPrinted() {
    stage = 'done';
    const ed = PRINT_EDITIONS[editionIdx];
    if (!persist.printed[ed.id]) {
      persist.printed[ed.id] = true;
      savePrintState(persist);
    }
    syncButtonsAndCabinet();
    drawBookLeaf();
    if (app.gameplay && app.gameplay.updateGlobalCounters) {
      app.gameplay.updateGlobalCounters();
    }
  }

  function typesetAllImmediate() {
    blockSlots.forEach((s) => {
      if (!s.placed) {
        placeSlot(s, true);
        s.dropY = 0;
        s.mesh.position.y = 0.08;
      }
    });
    stage = 'ready_ink';
    if (app.audio && app.audio.playPrintStep) app.audio.playPrintStep('place');
    syncButtonsAndCabinet();
    drawBookLeaf();
    miniStage.renderNow();
  }

  function inkImmediate() {
    typesetAllImmediate();
    blockSlots.forEach((s) => setSlotInked(s, true));
    brushGroup.visible = false;
    stage = 'ready_press';
    syncButtonsAndCabinet();
    drawBookLeaf();
    miniStage.renderNow();
  }

  function printImmediate() {
    inkImmediate();
    paperMesh.visible = true;
    updatePaperPeel(0.92);
    markPrinted();
    miniStage.renderNow();
  }

  function open(forceOpen) {
    if (!modal) return;
    const willOpen = typeof forceOpen === 'boolean' ? forceOpen : modal.classList.contains('hidden');
    if (!willOpen) {
      close();
      return;
    }
    if (typeof app.closeFloatingPanels === 'function') app.closeFloatingPanels('printing');
    modal.classList.remove('hidden');
    if (openBtn) openBtn.classList.add('active');

    if (blockSlots.length === 0) {
      loadEdition(0);
    }
    const w = (host && host.clientWidth) || 460;
    const h = (host && host.clientHeight) || 340;
    miniStage.mount(host, scene, camera, {
      width: w,
      height: h,
      target: [0, 0.06, 0.04],
      radius: 3.15,
      theta: 0.30,
      phi: 0.84,
      minRadius: 1.9,
      maxRadius: 5.4,
      autoSpin: false,
      onUpdate: onStageUpdate
    });
    drawBookLeaf();
    miniStage.renderNow();
  }

  function close() {
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    if (openBtn) openBtn.classList.remove('active');
    miniStage.unmount(host);
  }

  // Bind UI Controls
  if (editionTabsEl) {
    editionTabsEl.innerHTML = PRINT_EDITIONS.map((ed, idx) =>
      `<button type="button" class="pill-btn${idx === 0 ? ' active' : ''}" data-eidx="${idx}">${ed.title}</button>`
    ).join('');
    editionTabsEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-eidx]');
      if (!b) return;
      loadEdition(Number(b.dataset.eidx));
    });
  }

  if (openBtn) openBtn.addEventListener('click', () => open());
  if (closeBtn) closeBtn.addEventListener('click', close);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
  }
  if (autoSetBtn) {
    autoSetBtn.addEventListener('click', () => typesetAllImmediate());
  }
  if (inkBtn) {
    inkBtn.addEventListener('click', () => {
      if (stage !== 'ready_ink') return;
      stage = 'inking';
      animT = 0;
      if (app.audio && app.audio.playPrintStep) app.audio.playPrintStep('ink');
      syncButtonsAndCabinet();
    });
  }
  if (pressBtn) {
    pressBtn.addEventListener('click', () => {
      if (stage !== 'ready_press') return;
      stage = 'pressing';
      animT = 0;
      if (app.audio && app.audio.playPrintStep) app.audio.playPrintStep('press');
      syncButtonsAndCabinet();
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', () => loadEdition(editionIdx));
  }
  if (sealInput) {
    sealInput.addEventListener('input', () => drawBookLeaf());
  }
  if (downloadBtn && leafCanvas) {
    downloadBtn.addEventListener('click', () => {
      drawBookLeaf();
      const ed = PRINT_EDITIONS[editionIdx];
      const link = document.createElement('a');
      link.download = `毕昇活字宋刻本_${ed.title}.png`;
      link.href = leafCanvas.toDataURL('image/png');
      link.click();
    });
  }

  return {
    open,
    close,
    selectEdition: loadEdition,
    typesetAllImmediate,
    inkImmediate,
    printImmediate,
    renderNow: () => { drawBookLeaf(); miniStage.renderNow(); },
    isPrinted: (id) => !!persist.printed[id],
    getPrintedCount: () => PRINT_EDITIONS.filter((e) => !!persist.printed[e.id]).length,
    getEditions: () => PRINT_EDITIONS
  };
}
