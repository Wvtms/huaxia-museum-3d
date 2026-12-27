import * as THREE from 'three';

/**
 * V30.0 「鲁班天工 · 宋式斗拱榫卯亲手拼装与八级抗震工坊」
 * - 6 authentic Song Yingzao Fashi Dougong bracket components assembled bottom-up
 * - Cross-mortise & tenon locking animation + ghost guide silhouettes
 * - Interactive Magnitude-8 Seismic Shake Table showing friction-damping energy absorption (84%)
 */
const DOUGONG_PARTS = [
  {
    id: 'ludou',
    order: 1,
    name: '栌斗（柱头坐斗）',
    role: '全攒承重总枢纽，顶开十字卯口槽',
    hint: '必须最先安放于金丝楠檐柱头之上，作为承接上下十字拱臂的总基座。'
  },
  {
    id: 'huagong',
    order: 2,
    name: '华拱（出挑主拱）',
    role: '纵向嵌入栌斗卯槽，向殿外悬臂挑出',
    hint: '应嵌入已安放的「栌斗」纵向卯口，向外逐跳承托飞檐重量。'
  },
  {
    id: 'nidaogong',
    order: 3,
    name: '泥道拱（正心横拱）',
    role: '横向正交卡入栌斗，十字榫卯无钉自锁',
    hint: '与「华拱」在栌斗口内十字正交咬合，锁定左右横向刚度。'
  },
  {
    id: 'mandou',
    order: 4,
    name: '散斗与瓜子慢拱',
    role: '落于华拱跳头散斗，横向扩宽承重托面',
    hint: '需在「泥道拱」与「华拱」十字互锁后，方能在跳头安放散斗与横拱。'
  },
  {
    id: 'xiaang',
    order: 5,
    name: '下昂（斜昂挑檐杆）',
    role: '斜穿铺作借内梁重，如杠杆挑起深远飞檐',
    hint: '待中层拱斗咬合完毕，再将斜昂穿入核心，化殿内压重为挑檐升力。'
  },
  {
    id: 'liaoyan',
    order: 6,
    name: '耍头与撩檐槫（压顶圆檩）',
    role: '压顶锁合昂端，直接承接飞檐椽瓦',
    hint: '最后一步架上撩檐圆檩锁合整攒铺作，无一铁钉即稳如磐石。'
  }
];

export function createDougongLabUI(app, MAT, miniStage) {
  const modal = document.getElementById('dougong-modal');
  const openBtn = document.getElementById('btn-dougong');
  const closeBtn = document.getElementById('btn-close-dougong');
  const host = document.getElementById('dougong-stage-host');
  const partsWrap = document.getElementById('dougong-parts-list');
  const statusEl = document.getElementById('dougong-status');
  const quakeReadout = document.getElementById('dougong-quake-readout');
  const demoBtn = document.getElementById('btn-dougong-demo');
  const resetBtn = document.getElementById('btn-dougong-reset');
  const quakeBtn = document.getElementById('btn-dougong-quake');
  const ghostBtn = document.getElementById('btn-dougong-ghost');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 520 / 380, 0.1, 40);

  // Studio Lighting
  scene.add(new THREE.AmbientLight(0x9a8466, 0.78));
  const key = new THREE.DirectionalLight(0xffe7be, 2.3);
  key.position.set(4.8, 6.2, 5.2);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7caeff, 1.15);
  rim.position.set(-5.0, 3.0, -4.0);
  scene.add(rim);
  const warmUp = new THREE.PointLight(0xffa43c, 1.4, 16, 1.3);
  warmUp.position.set(0, -1.2, 3.2);
  scene.add(warmUp);

  // Studio floor ring grid (seismic shake table platform)
  const tableGrp = new THREE.Group();
  scene.add(tableGrp);
  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.75, 0.22, 36),
    new THREE.MeshStandardMaterial({ color: 0x1e2028, roughness: 0.52, metalness: 0.45 })
  );
  platform.position.y = -1.68;
  tableGrp.add(platform);
  const platGold = new THREE.Mesh(new THREE.TorusGeometry(2.56, 0.032, 8, 48).rotateX(Math.PI / 2), MAT.goldTrim);
  platGold.position.y = -1.57;
  tableGrp.add(platGold);

  // Base carved marble drum + crimson nanmu column stub
  const baseStone = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.80, 0.34, 24), MAT.marble);
  baseStone.position.y = -1.40;
  tableGrp.add(baseStone);
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 1.08, 24), MAT.crimson);
  column.position.y = -0.69;
  tableGrp.add(column);
  const colCollar = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.035, 8, 24).rotateX(Math.PI / 2), MAT.goldTrim);
  colCollar.position.y = -0.18;
  tableGrp.add(colCollar);

  // Authentic Painted Timber Materials
  const mTimber = new THREE.MeshStandardMaterial({ color: 0xb97a38, roughness: 0.56, metalness: 0.08 });
  const mVermilion = new THREE.MeshStandardMaterial({ color: 0xa62f20, roughness: 0.48, metalness: 0.08 });
  const mGold = new THREE.MeshStandardMaterial({ color: 0xdcb45c, roughness: 0.32, metalness: 0.72 });
  const mJade = new THREE.MeshStandardMaterial({ color: 0x3b7a68, roughness: 0.44, metalness: 0.16 });
  const mGhost = new THREE.MeshBasicMaterial({ color: 0xffd278, transparent: true, opacity: 0.16, wireframe: true });

  // Glowing friction damping halo ring inside mortise joints (lit during Magnitude-8 quake test)
  const dampGlowMat = new THREE.MeshBasicMaterial({
    color: 0xff9d38, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const dampRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.045, 8, 36).rotateX(Math.PI / 2), dampGlowMat);
  dampRing.position.y = 0.25;
  tableGrp.add(dampRing);

  function buildPartMesh(id, ghost = false) {
    const g = new THREE.Group();
    const matA = ghost ? mGhost : mVermilion;
    const matB = ghost ? mGhost : mTimber;
    const matC = ghost ? mGhost : mJade;
    const matG = ghost ? mGhost : mGold;

    if (id === 'ludou') {
      // Lower trapezoidal Ludou base block + upper cross-mortise cheeks
      const low = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.48, 0.24, 4).rotateY(Math.PI / 4), matA);
      low.position.y = -0.02;
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.10, 0.72), matG);
      neck.position.y = 0.12;
      g.add(low, neck);
      // 4 corner mortise ears leaving central cross slot visible
      [[-0.26, -0.26], [0.26, -0.26], [-0.26, 0.26], [0.26, 0.26]].forEach(([ex, ez]) => {
        const ear = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.28), matA);
        ear.position.set(ex, 0.24, ez);
        g.add(ear);
      });
    } else if (id === 'huagong') {
      // Fore-and-aft cantilevered Hua-Gong bracket arm with curved upturned ends
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 1.98), matB);
      arm.position.y = 0.26;
      g.add(arm);
      [-0.92, 0.92].forEach((sz) => {
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.24), matG);
        tip.position.set(0, 0.36, sz);
        g.add(tip);
      });
    } else if (id === 'nidaogong') {
      // Transverse Nidao-Gong cross-locking orthogonally through Ludou
      const beam = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.30, 0.28), matC);
      beam.position.y = 0.26;
      g.add(beam);
      [-1.02, 1.02].forEach((sx) => {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.32), matG);
        cap.position.set(sx, 0.42, 0);
        g.add(cap);
      });
    } else if (id === 'mandou') {
      // Four small Sandou spacer blocks + flanking Man-Gong transverse beam
      [[-0.92, 0], [0.92, 0], [0, -0.84], [0, 0.84]].forEach(([dx, dz]) => {
        const sd = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.16, 4).rotateY(Math.PI / 4), matG);
        sd.position.set(dx, 0.50, dz);
        g.add(sd);
      });
      const mangong = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.24, 0.24), matB);
      mangong.position.set(0, 0.68, 0.84);
      g.add(mangong);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.22, 0.22), matB);
      inner.position.set(0, 0.68, -0.84);
      g.add(inner);
      const midTie = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 1.98), matA);
      midTie.position.set(0, 0.68, 0);
      g.add(midTie);
    } else if (id === 'xiaang') {
      // Iconic angled Xia-Ang lever cantilever beam projecting sharply downward toward eaves
      const ang = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 3.05), matA);
      ang.position.set(0, 0.90, 0.16);
      ang.rotation.x = 0.26;
      g.add(ang);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 4).rotateX(Math.PI * 0.58).rotateY(Math.PI / 4), matG);
      beak.position.set(0, 0.52, 1.72);
      g.add(beak);
    } else if (id === 'liaoyan') {
      // Top cap beam + round Liaoyan-Tuan eave purlin tying the whole bracket set
      const shu = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.24, 0.30), matC);
      shu.position.set(0, 1.12, 1.05);
      const purlin = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 3.35, 16).rotateZ(Math.PI / 2), matG);
      purlin.position.set(0, 1.38, 1.10);
      const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 2.75, 14).rotateZ(Math.PI / 2), matB);
      ridge.position.set(0, 1.24, -0.68);
      g.add(shu, purlin, ridge);
    }
    return g;
  }

  const partGroups = {};
  const ghostGroups = {};
  const animOffsets = {};
  DOUGONG_PARTS.forEach((p) => {
    const grp = buildPartMesh(p.id, false);
    grp.visible = false;
    tableGrp.add(grp);
    partGroups[p.id] = grp;

    const gh = buildPartMesh(p.id, true);
    gh.visible = true;
    tableGrp.add(gh);
    ghostGroups[p.id] = gh;
    animOffsets[p.id] = 0;
  });

  let placedCount = 0;
  let showGhost = true;
  let quakeActive = false;
  let quakeTime = 0;

  function renderButtons() {
    if (!partsWrap) return;
    partsWrap.innerHTML = DOUGONG_PARTS.map((p, idx) => {
      const done = idx < placedCount;
      const next = idx === placedCount;
      return `
        <button type="button" class="dg-part-btn${done ? ' done' : ''}${next ? ' next' : ''}" data-idx="${idx}">
          <span class="dg-order">${done ? '已装' : `第${p.order}步`}</span>
          <strong>${p.name}</strong>
          <small>${p.role}</small>
        </button>
      `;
    }).join('');
    partsWrap.querySelectorAll('.dg-part-btn').forEach((btn) => {
      btn.addEventListener('click', () => tryPlacePart(Number(btn.dataset.idx)));
    });
    if (quakeBtn) {
      quakeBtn.disabled = placedCount < DOUGONG_PARTS.length;
      quakeBtn.classList.toggle('active', quakeActive);
      quakeBtn.textContent = quakeActive ? '停止抗震模拟' : '八级强震抗震台实测';
    }
    if (ghostBtn) {
      ghostBtn.classList.toggle('active', showGhost);
      ghostBtn.textContent = showGhost ? '虚影指引 · 开' : '虚影指引 · 关';
    }
  }

  function updateVisibility() {
    DOUGONG_PARTS.forEach((p, idx) => {
      partGroups[p.id].visible = idx < placedCount;
      ghostGroups[p.id].visible = showGhost && idx >= placedCount;
    });
  }

  function tryPlacePart(idx) {
    if (idx < placedCount) return;
    const part = DOUGONG_PARTS[idx];
    if (idx === placedCount) {
      placedCount++;
      animOffsets[part.id] = 1.15;
      updateVisibility();
      renderButtons();
      if (app.audio && app.audio.playWoodLock) app.audio.playWoodLock(placedCount);
      if (placedCount === DOUGONG_PARTS.length) {
        if (statusEl) statusEl.textContent = '全攒宋式五铺作斗拱拼装完成！请点击「八级强震抗震台实测」检验榫卯减震威力。';
        if (app.audio && app.audio.playChime) app.audio.playChime('solve');
      } else {
        if (statusEl) statusEl.textContent = `已锁合「${part.name}」，下一步请安放「${DOUGONG_PARTS[placedCount].name}」。`;
      }
    } else {
      if (statusEl) statusEl.textContent = `顺序未妥：${part.hint}`;
      if (app.audio && app.audio.playChime) app.audio.playChime('wrong');
    }
  }

  function assembleAllImmediate() {
    placedCount = DOUGONG_PARTS.length;
    DOUGONG_PARTS.forEach((p) => { animOffsets[p.id] = 0; partGroups[p.id].position.set(0, 0, 0); });
    updateVisibility();
    renderButtons();
    if (statusEl) statusEl.textContent = '六重榫卯全攒已咬合就绪！点击「八级强震抗震台实测」直观感受「墙倒屋不塌」。';
  }

  function resetAll() {
    quakeActive = false;
    quakeTime = 0;
    tableGrp.position.x = 0;
    dampGlowMat.opacity = 0;
    placedCount = 0;
    DOUGONG_PARTS.forEach((p) => { animOffsets[p.id] = 0; partGroups[p.id].position.set(0, 0, 0); });
    updateVisibility();
    renderButtons();
    if (quakeReadout) quakeReadout.textContent = '抗震监测：待完成全部 6 步拼装后可启动模拟';
    if (statusEl) statusEl.textContent = '请按由下至上受力顺序，从「栌斗（柱头坐斗）」开始亲手拼合。';
  }

  function setQuakeMode(on, seedPhase = 0) {
    if (on && placedCount < DOUGONG_PARTS.length) assembleAllImmediate();
    quakeActive = !!on;
    if (seedPhase > 0) quakeTime = seedPhase;
    if (quakeActive && app.audio && app.audio.playQuakePulse) app.audio.playQuakePulse();
    renderButtons();
    applySimulationStep(0);
  }

  function applySimulationStep(dt) {
    DOUGONG_PARTS.forEach((p, idx) => {
      if (animOffsets[p.id] > 0.001) {
        animOffsets[p.id] *= Math.pow(0.08, dt);
        partGroups[p.id].position.y = animOffsets[p.id];
      } else {
        partGroups[p.id].position.y = 0;
      }
      if (quakeActive) {
        const lag = idx * 0.42;
        const slide = Math.sin(quakeTime * 11.5 - lag) * (0.045 + idx * 0.018);
        partGroups[p.id].position.x = slide;
        partGroups[p.id].rotation.z = Math.sin(quakeTime * 9.2 - lag) * 0.018;
      } else {
        partGroups[p.id].position.x = 0;
        partGroups[p.id].rotation.z = 0;
      }
    });
    if (quakeActive) {
      quakeTime += dt;
      tableGrp.position.x = Math.sin(quakeTime * 11.5) * 0.16;
      dampGlowMat.opacity = 0.48 + Math.abs(Math.sin(quakeTime * 11.5)) * 0.42;
      const pct = 81 + Math.round(Math.abs(Math.sin(quakeTime * 3.4)) * 6);
      if (quakeReadout) {
        quakeReadout.textContent = `八级烈度模拟中 · 榫卯摩擦阻尼耗能 ${pct}% · 构架完好零损`;
      }
    } else {
      tableGrp.position.x = 0;
      dampGlowMat.opacity = 0;
      if (quakeReadout && placedCount === DOUGONG_PARTS.length) {
        quakeReadout.textContent = '全攒已锁合就绪：可启动八级强震抗震台实测';
      }
    }
  }

  function open(show) {
    if (!modal) return;
    const willOpen = typeof show === 'boolean' ? show : modal.classList.contains('hidden');
    if (willOpen && typeof app.closeFloatingPanels === 'function') {
      app.closeFloatingPanels('dougong');
    }
    modal.classList.toggle('hidden', !willOpen);
    if (openBtn) openBtn.classList.toggle('active', willOpen);
    if (willOpen && host) {
      updateVisibility();
      renderButtons();
      miniStage.mount(host, scene, camera, {
        width: host.clientWidth || 520,
        height: host.clientHeight || 380,
        target: [0, 0.05, 0],
        radius: 5.2,
        theta: 0.62,
        phi: 1.24,
        minRadius: 2.8,
        maxRadius: 9.0,
        autoSpin: false,
        onUpdate: (dt) => applySimulationStep(dt)
      });
    } else {
      quakeActive = false;
      miniStage.unmount(host);
    }
  }

  if (openBtn) openBtn.addEventListener('click', () => open());
  if (closeBtn) closeBtn.addEventListener('click', () => open(false));
  if (demoBtn) demoBtn.addEventListener('click', assembleAllImmediate);
  if (resetBtn) resetBtn.addEventListener('click', resetAll);
  if (quakeBtn) quakeBtn.addEventListener('click', () => setQuakeMode(!quakeActive));
  if (ghostBtn) {
    ghostBtn.addEventListener('click', () => {
      showGhost = !showGhost;
      updateVisibility();
      renderButtons();
    });
  }

  renderButtons();
  updateVisibility();

  return {
    open,
    close: () => open(false),
    assembleAllImmediate,
    resetAll,
    setQuakeMode,
    isOpen: () => modal ? !modal.classList.contains('hidden') : false,
    renderNow: () => miniStage.renderNow()
  };
}
