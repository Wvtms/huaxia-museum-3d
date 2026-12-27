import * as THREE from 'three';

/**
 * V29.0 「营造天工 · 古建三维拆解透视系统」
 * - Real-time 5-tier Yingzao Fashi exploded-view animation across all Chinese halls & pagodas
 * - Dynamic golden plumb-line alignment threads & glowing joints around the hero building
 * - 5 projected 3D structural callout tags with interactive engineering principle notes
 */
const ARCH_TIERS_INFO = [
  {
    id: 'roof',
    tier: 5.45,
    title: '反宇举折瓦顶',
    short: '反宇飞檐',
    badge: '第五层',
    desc: '《营造法式》称「举折」之制，屋面呈凹曲面悬链线：上陡下缓以加速泄雨防漏，檐角起翘兼顾采光与殿宇威仪；正脊鸱吻镇脊压瓦，形成天际飞动轮廓。'
  },
  {
    id: 'truss',
    tier: 3.85,
    title: '抬梁式大木梁架',
    short: '大木梁架',
    badge: '第四层',
    desc: '隐藏于琉璃金顶腔体内的核心承重骨骼：四椽栿大梁、蜀柱（瓜柱）、平梁、鎏金驼峰与斜撑叉手层层叠抬，贯通五道槫檩，将数千吨瓦顶荷载精准导至柱头。'
  },
  {
    id: 'dougong',
    tier: 2.35,
    title: '铺作斗拱抗震层',
    short: '斗拱榫卯',
    badge: '第三层',
    desc: '不用一钉一胶的全木弹性缓冲层：坐斗、华拱、斜昂嘴与柱间平身科层层出挑，地震时榫卯产生微滑移与摩擦阻尼，耗散水平剪切力，实现「墙倒屋不塌」。'
  },
  {
    id: 'columns',
    tier: 1.0,
    title: '侧脚生起柱网',
    short: '柱网隔扇',
    badge: '第二层',
    desc: '金丝楠木檐柱按「侧脚」法则柱首微向内倾，并自中向角逐渐「生起」，构成内敛稳固的向心受力框架；其间镶嵌三交六椀隔扇槛窗，采光通风且轻盈可卸。'
  },
  {
    id: 'plinth',
    tier: 0.0,
    title: '须弥座与覆盆柱础',
    short: '台基柱础',
    badge: '第一层',
    desc: '高耸汉白玉须弥座有效隔绝地潮并设螭首排水；檐柱仅「浮搁」于覆盆石雕柱础之上而不深埋地下，强震来袭时柱脚可微幅滑移复位，堪称古代基础隔震杰作。'
  }
];

export function createArchExplodeController(app, ctx) {
  const panel = document.getElementById('explode-panel');
  const toggleBtn = document.getElementById('btn-explode');
  const closeBtn = document.getElementById('btn-close-explode');
  const slider = document.getElementById('explode-slider');
  const valLabel = document.getElementById('explode-val');
  const quickBtn = document.getElementById('btn-explode-toggle');
  const camBtn = document.getElementById('btn-explode-cam');
  const toDougongBtn = document.getElementById('btn-explode-to-dougong');
  const hallHint = document.getElementById('explode-hall-name');
  const noteTitle = document.getElementById('explode-note-title');
  const noteDesc = document.getElementById('explode-note-desc');
  const tierChips = Array.from(document.querySelectorAll('#explode-tier-list .explode-tier-chip'));
  const pinsLayer = document.getElementById('explode-pins-layer');

  let currentFactor = 0;
  let targetFactor = 0;
  let trackedNodes = [];
  let heroBuilding = null;
  let heroWorldCenter = new THREE.Vector3(0, 6, 0);
  let heroDims = { w: 20, d: 12, totalH: 10 };
  let guideGroup = null;
  let guideThreads = [];
  let activeTierId = 'truss';
  let tagEls = [];
  const projVec = new THREE.Vector3();

  function selectTier(id) {
    activeTierId = id;
    const info = ARCH_TIERS_INFO.find((t) => t.id === id) || ARCH_TIERS_INFO[1];
    if (noteTitle) noteTitle.textContent = `${info.badge} · ${info.title}`;
    if (noteDesc) noteDesc.textContent = info.desc;
    tierChips.forEach((c) => c.classList.toggle('active', c.dataset.tier === id));
    tagEls.forEach((t) => t.el.classList.toggle('active', t.info.id === id));
  }

  function clearGuideLines() {
    if (guideGroup && guideGroup.parent) {
      guideGroup.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      guideGroup.parent.remove(guideGroup);
    }
    guideGroup = null;
    guideThreads = [];
  }

  function buildTagElements() {
    if (!pinsLayer) return;
    pinsLayer.innerHTML = '';
    tagEls = ARCH_TIERS_INFO.map((info) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `explode-pin${info.id === activeTierId ? ' active' : ''}`;
      el.innerHTML = `<span class="ep-badge">${info.badge}</span><span class="ep-text">${info.short}</span>`;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        selectTier(info.id);
        openPanel(true);
      });
      pinsLayer.appendChild(el);
      return { info, el };
    });
  }

  function buildGuideLines(worldGroup) {
    clearGuideLines();
    if (!heroBuilding) return;
    heroBuilding.updateMatrixWorld(true);
    const dims = heroBuilding.userData.archDims || { w: 18, d: 12, totalH: 9 };
    heroDims = dims;
    heroBuilding.getWorldPosition(heroWorldCenter);

    guideGroup = new THREE.Group();
    guideGroup.userData.isExplodeGuide = true;
    guideGroup.visible = false;

    const hw = Math.max(2.5, dims.w * 0.46);
    const hd = Math.max(2.0, dims.d * 0.46);
    const corners = [
      [-hw, hd], [hw, hd], [-hw, -hd], [hw, -hd]
    ];

    const lineMat = new THREE.LineBasicMaterial({
      color: 0xffd278, transparent: true, opacity: 0.62,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const nodeMat = new THREE.MeshBasicMaterial({
      color: 0xffe8a8, transparent: true, opacity: 0.88,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const nodeGeo = new THREE.SphereGeometry(0.16, 8, 8);

    // Build vertical alignment threads in world space around hero building
    const invBase = heroWorldCenter;
    const baseTopY = dims.totalH + 0.5;
    corners.forEach(([cx, cz]) => {
      const pts = [
        new THREE.Vector3(invBase.x + cx, invBase.y + 0.2, invBase.z + cz),
        new THREE.Vector3(invBase.x + cx, invBase.y + baseTopY, invBase.z + cz)
      ];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(geo, lineMat);
      guideGroup.add(line);

      const joints = [0, 1.0, 2.35, 3.85, 5.45].map((tier, ti) => {
        const y0 = invBase.y + (ti === 0 ? 0.5 : (ti === 1 ? dims.plinthH + 1.2 : dims.totalH - 0.1));
        const dot = new THREE.Mesh(nodeGeo, nodeMat);
        dot.position.set(invBase.x + cx, y0, invBase.z + cz);
        guideGroup.add(dot);
        return { dot, tier, y0 };
      });
      guideThreads.push({ line, geo, x: invBase.x + cx, z: invBase.z + cz, yMin: invBase.y + 0.2, baseTopY: invBase.y + baseTopY, joints });
    });

    worldGroup.add(guideGroup);
  }

  let currentHallId = '';
  const getUnitLift = () => {
    if (currentHallId === 'timeriver') return 1.8;
    return heroBuilding ? Math.max(2.8, Math.min(4.2, (heroDims.w || 16) * 0.105)) : 1.8;
  };

  function applyPositions() {
    const unitLift = getUnitLift();
    for (let i = 0; i < trackedNodes.length; i++) {
      const n = trackedNodes[i];
      n.obj.position.y = n.baseY + n.tier * unitLift * currentFactor;
    }

    if (guideGroup) {
      guideGroup.visible = currentFactor > 0.03;
      if (guideGroup.visible) {
        const liftMax = 5.45 * unitLift * currentFactor;
        for (let i = 0; i < guideThreads.length; i++) {
          const gt = guideThreads[i];
          const pos = gt.geo.attributes.position;
          pos.setY(1, gt.baseTopY + liftMax);
          pos.needsUpdate = true;
          for (let j = 0; j < gt.joints.length; j++) {
            const jt = gt.joints[j];
            jt.dot.position.y = jt.y0 + jt.tier * unitLift * currentFactor;
          }
        }
      }
    }

    if (slider) slider.value = String(Math.round(targetFactor * 100));
    if (valLabel) valLabel.textContent = `${Math.round(currentFactor * 100)}%`;
    if (quickBtn) {
      quickBtn.textContent = targetFactor > 0.45 ? '合拢归位' : '一键拆解';
    }
    if (toggleBtn) {
      toggleBtn.classList.toggle('active', currentFactor > 0.04 || (panel && !panel.classList.contains('hidden')));
    }
  }

  function openPanel(show) {
    if (!panel) return;
    const isHidden = panel.classList.contains('hidden');
    const willOpen = typeof show === 'boolean' ? show : isHidden;
    if (willOpen && typeof app.closeFloatingPanels === 'function') {
      app.closeFloatingPanels('explode');
    }
    panel.classList.toggle('hidden', !willOpen);
    if (toggleBtn) toggleBtn.classList.toggle('active', willOpen || currentFactor > 0.04);
    if (willOpen && heroBuilding && currentFactor < 0.02) {
      selectTier(activeTierId);
    }
  }

  function focusBestView() {
    if (!heroBuilding) return;
    heroBuilding.getWorldPosition(heroWorldCenter);
    const d = heroDims;
    const unitLift = getUnitLift();
    const dist = Math.min(94, Math.max(44, Math.hypot(d.w, d.totalH) * 1.65 + currentFactor * 18));
    const targetY = heroWorldCenter.y + d.totalH * 0.55 + currentFactor * unitLift * 2.45;
    app.flyToCam({
      target: [heroWorldCenter.x + (d.w > 24 ? 3.5 : 0), targetY, heroWorldCenter.z],
      radius: dist,
      theta: 0.48,
      phi: 1.43
    }, false);
  }

  if (toggleBtn) toggleBtn.addEventListener('click', () => openPanel());
  if (closeBtn) closeBtn.addEventListener('click', () => openPanel(false));
  if (toDougongBtn) {
    toDougongBtn.addEventListener('click', () => {
      openPanel(false);
      if (app.dougongLab && app.dougongLab.open) app.dougongLab.open(true);
    });
  }
  if (slider) {
    slider.addEventListener('input', (e) => {
      targetFactor = Math.max(0, Math.min(1, Number(e.target.value) / 100));
      currentFactor = targetFactor;
      applyPositions();
    });
  }
  if (quickBtn) {
    quickBtn.addEventListener('click', () => {
      const next = targetFactor > 0.45 ? 0 : 0.88;
      targetFactor = next;
      if (next > 0.5 && app.audio && app.audio.playChime) app.audio.playChime('discover');
      if (next > 0.5) focusBestView();
      applyPositions();
    });
  }
  if (camBtn) camBtn.addEventListener('click', focusBestView);
  tierChips.forEach((chip) => {
    chip.addEventListener('click', () => selectTier(chip.dataset.tier));
  });

  buildTagElements();
  selectTier('truss');

  return {
    onHallLoaded(worldGroup, hall) {
      currentHallId = hall ? hall.id : '';
      currentFactor = 0;
      targetFactor = 0;
      trackedNodes = [];
      heroBuilding = null;
      let bestScore = -1;

      // Pass 1: find heroBuilding first
      worldGroup.traverse((o) => {
        if (o.userData && o.userData.isExplodableArch) {
          const d = o.userData.archDims || { w: 8, totalH: 6 };
          const wp = new THREE.Vector3();
          o.getWorldPosition(wp);
          const distPen = 1 / (1 + Math.hypot(wp.x, wp.z) * 0.02);
          const score = (o.userData.isHeroBuilding ? 100000 : 0) + (d.w * d.totalH) * distPen;
          if (score > bestScore) {
            bestScore = score;
            heroBuilding = o;
          }
        }
      });

      // Pass 2: In Dynasty Halls, explode ONLY heroBuilding + its isHeroOverlay companions
      if (currentHallId !== 'timeriver' && heroBuilding) {
        const heroSet = new Set();
        heroBuilding.traverse((c) => heroSet.add(c));
        worldGroup.traverse((o) => {
          if (o.userData && typeof o.userData.archTier === 'number' && (heroSet.has(o) || o.userData.isHeroOverlay)) {
            trackedNodes.push({
              obj: o,
              tier: o.userData.archTier,
              baseY: typeof o.userData.baseY === 'number' ? o.userData.baseY : o.position.y
            });
          }
        });
      } else {
        worldGroup.traverse((o) => {
          if (o.userData && typeof o.userData.archTier === 'number') {
            trackedNodes.push({
              obj: o,
              tier: o.userData.archTier,
              baseY: typeof o.userData.baseY === 'number' ? o.userData.baseY : o.position.y
            });
          }
        });
      }

      buildGuideLines(worldGroup);
      if (hallHint) {
        if (hall && hall.id === 'timeriver') {
          hallHint.textContent = '序卷 · 浮岛群殿同步微拆解（推荐入各朝大殿体验主殿剖视）';
        } else if (heroBuilding) {
          hallHint.textContent = `${hall.shortName} · 五层大木作榫卯凌空透视`;
        } else {
          hallHint.textContent = `${hall.shortName} · 当前场馆无主木构`;
        }
      }
      applyPositions();
    },

    update(dt) {
      const diff = targetFactor - currentFactor;
      if (Math.abs(diff) > 0.0008) {
        currentFactor += diff * Math.min(1, dt * 5.2 + 0.06);
        applyPositions();
      }
    },

    projectTags(camera) {
      if (!pinsLayer) return;
      const show = currentFactor > 0.14 && !!heroBuilding && !document.body.classList.contains('cover-active') && !document.body.classList.contains('cinema-mode');
      pinsLayer.style.display = show ? 'block' : 'none';
      if (!show) return;

      const w = window.innerWidth, h = window.innerHeight;
      const unitLift = getUnitLift();
      const sideX = heroWorldCenter.x + heroDims.w * 0.54 + 1.5;
      const sideZ = heroWorldCenter.z + heroDims.d * 0.25;
      const baseHeights = {
        plinth: heroWorldCenter.y + Math.max(0.4, heroDims.plinthH * 0.5),
        columns: heroWorldCenter.y + heroDims.plinthH + heroDims.floorH * 0.48,
        dougong: heroWorldCenter.y + heroDims.totalH - 0.15,
        truss: heroWorldCenter.y + heroDims.totalH + 1.6,
        roof: heroWorldCenter.y + heroDims.totalH + 3.4
      };
      const maxLeft = panel && !panel.classList.contains('hidden') ? Math.max(180, w - 495) : w - 135;

      tagEls.forEach((t) => {
        const yWorld = (baseHeights[t.info.id] || heroWorldCenter.y) + t.info.tier * unitLift * currentFactor;
        projVec.set(sideX, yWorld, sideZ).project(camera);
        const vis = projVec.z > -1 && projVec.z < 1;
        t.el.style.display = vis ? 'inline-flex' : 'none';
        if (vis) {
          t.el.style.left = `${Math.min(maxLeft, Math.max(90, (projVec.x * 0.5 + 0.5) * w))}px`;
          t.el.style.top = `${Math.min(h - 135, Math.max(82, (-projVec.y * 0.5 + 0.5) * h))}px`;
        }
      });
    },

    setFactor(val, immediate = false) {
      targetFactor = Math.max(0, Math.min(1, Number(val) || 0));
      if (immediate) currentFactor = targetFactor;
      applyPositions();
    },
    getFactor: () => currentFactor,
    openPanel,
    closePanel: () => openPanel(false),
    focusBestView,
    selectTier,
    isPanelOpen: () => panel ? !panel.classList.contains('hidden') : false
  };
}
