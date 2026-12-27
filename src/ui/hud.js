import { MICRO_HISTORY_BY_HALL } from '../data/gameplayData.js';

export function createHUDController(app) {
  const histDrawer = document.getElementById('history-drawer');
  const histBody = document.getElementById('hist-body');
  const sideDrawer = document.getElementById('side-drawer');
  const modal = document.getElementById('museum-modal');
  const infoCard = document.getElementById('info-card');
  const infoTitle = document.getElementById('info-title');
  const infoDesc = document.getElementById('info-desc');
  const pinsLayer = document.getElementById('pins-layer');
  let currentHistTab = 'overview';
  let showPins = true;

  function renderHistory(hall) {
    const h = hall.history;
    document.getElementById('hist-title').textContent = hall.shortName;
    document.getElementById('hist-era').textContent = h.period;
    document.querySelectorAll('#hist-tabs .hist-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === currentHistTab));

    if (currentHistTab === 'overview') {
      const factsHtml = h.facts.map((f) => `<div class="fact-box"><div class="fact-k">${f.k}</div><div class="fact-v">${f.v}</div></div>`).join('');
      const parasHtml = h.overview.map((p) => `<p class="hist-para">${p}</p>`).join('');
      histBody.innerHTML = `<div class="fact-grid">${factsHtml}</div><div class="hist-section-title">时代背景与历史意义</div>${parasHtml}`;
    } else if (currentHistTab === 'craft') {
      histBody.innerHTML = `<div class="hist-section-title">建筑营造与工程工艺解码</div>` + h.craft.map((p) => `<p class="hist-para">${p}</p>`).join('');
    } else if (currentHistTab === 'classics') {
      histBody.innerHTML = `
        <div class="hist-section-title">传世古籍与诗词原典</div>
        <div class="quote-card">
          <div class="quote-text">${h.quote.text}</div>
          <div class="quote-src">${h.quote.source}</div>
          <div class="quote-note">${h.quote.note}</div>
        </div>`;
    } else if (currentHistTab === 'synchrony') {
      const micro = MICRO_HISTORY_BY_HALL[hall.id];
      if (!micro) {
        histBody.innerHTML = `<p class="hist-para">暂无此馆时空知微档案。</p>`;
      } else {
        histBody.innerHTML = `
          <div class="hist-section-title">${micro.worldSyncTitle}</div>
          <div class="sync-list">${micro.worldSync.map((t) => `<div class="sync-item">${t}</div>`).join('')}</div>
          <div class="hist-section-title">${micro.dayTitle}</div>
          <div class="sync-list">${micro.dayInLife.map((t) => `<div class="sync-item">${t}</div>`).join('')}</div>
          <div class="hist-section-title">博物冷知识速览</div>
          ${micro.funFacts.map((t) => `<p class="hist-para">• ${t}</p>`).join('')}
        `;
      }
    } else {
      histBody.innerHTML = `<div class="hist-section-title">重点馆藏看点（点击直达机位）</div>` +
        h.artifacts.map((a, idx) => `<button class="artifact-item" data-art="${idx}"><div class="artifact-name">▶ ${a.name}</div><div class="artifact-desc">${a.desc}</div></button>`).join('');
      histBody.querySelectorAll('.artifact-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          const a = h.artifacts[Number(btn.dataset.art)];
          if (a && a.cam) {
            if (app.thirdPerson && app.thirdPerson.isActive()) app.thirdPerson.setActive(false);
            if (app.nightWalk && app.nightWalk.isActive()) app.nightWalk.setActive(false);
            app.flyToCam({ target: [a.cam[0], a.cam[1], a.cam[2]], radius: a.cam[3] || 28, theta: 0.25, phi: 1.32 }, false);
          }
        });
      });
    }
  }

  // Bind Toolbar & Drawers
  const styleBtn = document.getElementById('btn-style-mode');
  if (styleBtn) {
    styleBtn.addEventListener('click', () => app.toggleStyleMode());
  }
  document.querySelectorAll('#style-group .pill-btn').forEach((b) => {
    b.addEventListener('click', () => app.setStyleMode(b.dataset.style));
  });

  document.getElementById('btn-history').addEventListener('click', (e) => {
    const open = histDrawer.classList.toggle('closed') === false;
    e.currentTarget.classList.toggle('active', open);
  });
  document.getElementById('btn-close-hist').addEventListener('click', () => {
    histDrawer.classList.add('closed');
    document.getElementById('btn-history').classList.remove('active');
  });
  document.querySelectorAll('#hist-tabs .hist-tab').forEach((t) => {
    t.addEventListener('click', () => { currentHistTab = t.dataset.tab; renderHistory(app.getCurrentHall()); });
  });
  document.getElementById('btn-modal').addEventListener('click', () => modal.classList.toggle('hidden'));
  document.getElementById('btn-close-modal').addEventListener('click', () => modal.classList.add('hidden'));
  document.getElementById('btn-drawer').addEventListener('click', (e) => {
    const open = sideDrawer.classList.toggle('closed') === false;
    e.currentTarget.classList.toggle('active', open);
  });
  document.getElementById('btn-close-drawer').addEventListener('click', () => {
    sideDrawer.classList.add('closed');
    document.getElementById('btn-drawer').classList.remove('active');
  });
  document.getElementById('btn-close-info').addEventListener('click', () => infoCard.classList.add('hidden'));
  document.getElementById('btn-pins').addEventListener('click', (e) => {
    showPins = !showPins;
    e.currentTarget.classList.toggle('active', showPins);
    pinsLayer.style.display = showPins ? 'block' : 'none';
  });
  document.getElementById('btn-cinema').addEventListener('click', () => document.body.classList.toggle('cinema-mode'));
  document.getElementById('cinema-exit').addEventListener('click', () => document.body.classList.remove('cinema-mode'));
  document.getElementById('btn-dolly').addEventListener('click', () => app.triggerDollyZoom(false));
  document.getElementById('btn-tour').addEventListener('click', (e) => {
    app.orbit.autoTour = !app.orbit.autoTour;
    e.currentTarget.classList.toggle('active', app.orbit.autoTour);
  });
  document.getElementById('btn-audio').addEventListener('click', () => app.audio.toggle());

  document.querySelectorAll('#time-group .pill-btn').forEach((b) => {
    b.addEventListener('click', () => app.applyAtmosphere(b.dataset.time));
  });

  // Sliders
  document.getElementById('slider-bloom').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    document.getElementById('val-bloom').textContent = `${v}%`;
    app.setBloomScale(v / 100);
  });
  const aoSlider = document.getElementById('slider-ao');
  if (aoSlider) {
    aoSlider.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      document.getElementById('val-ao').textContent = `${v}%`;
      app.setAOScale(v / 100);
    });
  }
  const inkSlider = document.getElementById('slider-ink');
  if (inkSlider) {
    inkSlider.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      document.getElementById('val-ink').textContent = `${v}%`;
      app.setInkScale(v / 100);
    });
  }
  document.getElementById('slider-fog').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    document.getElementById('val-fog').textContent = `${v}%`;
    app.setFogScale(v / 100);
  });
  document.getElementById('slider-speed').addEventListener('input', (e) => {
    const v = Number(e.target.value) / 10;
    document.getElementById('val-speed').textContent = `${v.toFixed(1)}x`;
    app.setFlowSpeed(v);
  });
  document.getElementById('slider-lantern').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    document.getElementById('val-lantern').textContent = `${v}%`;
    app.setLanternScale(v / 100);
  });

  // Populate 10-Hall Modal & Bottom Strip
  const hallGrid = document.getElementById('hall-grid');
  const hallStrip = document.getElementById('hall-strip');
  app.halls.forEach((h, idx) => {
    const card = document.createElement('button');
    card.className = 'hall-card';
    card.innerHTML = `<div class="hall-card-top"><span class="hall-num">${h.num}</span><span class="hall-era">${h.era}</span></div><div class="hall-title">${h.shortName}</div><div class="hall-desc">${h.desc}</div>`;
    card.addEventListener('click', () => { app.loadHall(idx); modal.classList.add('hidden'); });
    hallGrid.appendChild(card);

    const chip = document.createElement('button');
    chip.className = 'hall-chip'; chip.textContent = `${h.num}·${h.shortName}`;
    chip.addEventListener('click', () => app.loadHall(idx));
    hallStrip.appendChild(chip);
  });

  // V33.0 Streamlined Museum Toolbar Dropdowns
  const dropAnchors = Array.from(document.querySelectorAll('.hud-drop-anchor'));
  function clampDropdown(menu) {
    if (!menu) return;
    menu.style.transform = '';
    const r = menu.getBoundingClientRect();
    const pad = 10;
    let shiftX = 0;
    if (r.right > window.innerWidth - pad) shiftX -= (r.right - (window.innerWidth - pad));
    if (r.left + shiftX < pad) shiftX += (pad - (r.left + shiftX));
    if (Math.abs(shiftX) > 0.5) {
      menu.style.transform = `translateX(${Math.round(shiftX)}px)`;
    }
  }
  function closeDropdowns() {
    dropAnchors.forEach((a) => {
      const m = a.querySelector('.hud-dropdown');
      const b = a.querySelector('.hud-drop-btn');
      if (m) {
        m.classList.add('hidden');
        m.style.transform = '';
      }
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  dropAnchors.forEach((a) => {
    const btn = a.querySelector('.hud-drop-btn');
    const menu = a.querySelector('.hud-dropdown');
    if (!btn || !menu) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = menu.classList.contains('hidden');
      closeDropdowns();
      if (willOpen) {
        menu.classList.remove('hidden');
        btn.setAttribute('aria-expanded', 'true');
        clampDropdown(menu);
      }
    });
    menu.addEventListener('click', (e) => {
      if (e.target.closest('button')) {
        closeDropdowns();
      }
    });
  });
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.hud-drop-anchor')) closeDropdowns();
  });

  // V33.0 Minimalist Third-Person Explore Menu Drawer ("行囊 · 菜单")
  const exploreMenuBtn = document.getElementById('btn-explore-menu');
  const exploreDrawer = document.getElementById('explore-menu-drawer');
  const exploreCloseBtn = document.getElementById('btn-close-explore-menu');
  if (exploreMenuBtn) {
    exploreMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (app.toggleExploreMenu) app.toggleExploreMenu();
      if (app.mobileControls && app.mobileControls.syncUI) app.mobileControls.syncUI();
      syncExploreMenuState();
    });
  }
  if (exploreCloseBtn) {
    exploreCloseBtn.addEventListener('click', () => {
      if (app.modeManager) app.modeManager.closeExploreMenu();
      if (app.mobileControls && app.mobileControls.syncUI) app.mobileControls.syncUI();
    });
  }

  function syncExploreMenuState() {
    if (!exploreDrawer) return;
    const curO = app.thirdPerson && app.thirdPerson.getOutfit ? app.thirdPerson.getOutfit() : null;
    exploreDrawer.querySelectorAll('[data-ex-outfit]').forEach((b) => {
      b.classList.toggle('active', !!(curO && curO.id === b.dataset.exOutfit));
    });
    const styleLbl = document.getElementById('ex-style-label');
    if (styleLbl) styleLbl.textContent = app.getStyleMode && app.getStyleMode() === 'gongbi' ? '工笔三渲二' : '纯3D雕塑';
    const h = app.getCurrentHall && app.getCurrentHall();
    const inHall = !!(h && h.id !== 'timeriver');
    const retRiver = document.getElementById('btn-ex-river');
    if (retRiver) retRiver.style.display = inHall ? 'inline-flex' : 'none';
    const exTrial = document.getElementById('btn-ex-trial');
    if (exTrial) exTrial.style.display = inHall ? '' : 'none';
    const exNight = document.getElementById('btn-ex-nightwalk');
    if (exNight) exNight.style.display = inHall ? '' : 'none';
  }

  if (exploreDrawer) {
    exploreDrawer.querySelectorAll('[data-ex-outfit]').forEach((b) => {
      b.addEventListener('click', () => {
        if (app.thirdPerson && app.thirdPerson.setOutfit) app.thirdPerson.setOutfit(b.dataset.exOutfit);
        syncExploreMenuState();
      });
    });
    const bindEx = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => {
        if (app.modeManager) app.modeManager.closeExploreMenu();
        fn();
        if (app.mobileControls && app.mobileControls.syncUI) app.mobileControls.syncUI();
      });
    };
    bindEx('btn-ex-passport', () => app.gameplay && app.gameplay.openPassport('codex'));
    bindEx('btn-ex-printing', () => app.printingPress && app.printingPress.open(true));
    bindEx('btn-ex-dougong', () => app.dougongLab && app.dougongLab.open(true));
    bindEx('btn-ex-explode', () => app.explode && app.explode.openPanel(true));
    bindEx('btn-ex-bianzhong', () => app.bianzhong && app.bianzhong.open(true));
    bindEx('btn-ex-blessing', () => app.blessing && app.blessing.open(true));
    bindEx('btn-ex-postcard', () => app.postcard && app.postcard.open(true));
    bindEx('btn-ex-nightwalk', () => {
      const h = app.getCurrentHall && app.getCurrentHall();
      if (h && h.id !== 'timeriver' && app.nightWalk) app.nightWalk.setActive(true);
    });
    bindEx('btn-ex-trial', () => {
      const h = app.getCurrentHall && app.getCurrentHall();
      if (h && h.id !== 'timeriver' && app.qinggongTrial) app.qinggongTrial.toggleTrial();
    });
    bindEx('btn-ex-style', () => { if (app.toggleStyleMode) app.toggleStyleMode(); });
    bindEx('btn-ex-audio', () => { if (app.audio && app.audio.toggle) app.audio.toggle(); });
    bindEx('btn-ex-time', () => {
      const order = ['dusk', 'rain_night', 'mist', 'noon', 'night'];
      const cur = document.querySelector('#time-group .pill-btn.active')?.dataset.time || 'dusk';
      const next = order[(order.indexOf(cur) + 1) % order.length];
      app.applyAtmosphere(next);
    });
    bindEx('btn-ex-river', () => {
      const h = app.getCurrentHall && app.getCurrentHall();
      if (app.returnToExploreRiver) app.returnToExploreRiver(h ? h.id : null);
    });
    bindEx('btn-ex-museum', () => { if (app.enterMuseumMode) app.enterMuseumMode(); });
    bindEx('btn-ex-cover', () => { if (app.showCover) app.showCover(); });
  }

  return {
    onHallLoaded(hall, idx) {
      document.getElementById('hud-seal').textContent = hall.seal;
      document.getElementById('hud-title').textContent = hall.title;
      document.getElementById('hud-sub').textContent = hall.sub;
      infoCard.classList.add('hidden');
      closeDropdowns();
      document.querySelectorAll('.hall-chip').forEach((ch, ci) => ch.classList.toggle('active', ci === idx));
      document.querySelectorAll('.hall-card').forEach((cd, ci) => cd.classList.toggle('active', ci === idx));

      const camGroup = document.getElementById('camera-group');
      camGroup.innerHTML = '';
      hall.cameras.forEach((c, ci) => {
        const btn = document.createElement('button');
        btn.className = `pill-btn ${ci === 0 ? 'active' : ''}`;
        btn.textContent = c.label;
        btn.addEventListener('click', () => {
          camGroup.querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          app.orbit.autoTour = false;
          document.getElementById('btn-tour').classList.remove('active');
          if (app.thirdPerson && app.thirdPerson.isActive()) app.thirdPerson.setActive(false);
          if (app.nightWalk && app.nightWalk.isActive()) app.nightWalk.setActive(false);
          app.setScrollFly(!!c.scrollFly);
          if (app.setBoatFollow) app.setBoatFollow(!!c.boatFollow);
          app.flyToCam(c, false);
        });
        camGroup.appendChild(btn);
      });

      pinsLayer.innerHTML = '';
      const pins = (hall.pins || []).map((item) => {
        const el = document.createElement('button');
        el.className = 'pin-marker';
        el.innerHTML = `<span class="pin-dot"></span><span>${item.label}</span>`;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          if (app.thirdPerson && app.thirdPerson.isActive()) {
            infoTitle.textContent = item.title; infoDesc.textContent = item.desc; infoCard.classList.remove('hidden');
            return;
          }
          app.flyToCam({ target: [item.pos[0], item.pos[1] * 0.65, item.pos[2]], radius: 26, theta: 0.35, phi: 1.32 }, false);
          infoTitle.textContent = item.title; infoDesc.textContent = item.desc; infoCard.classList.remove('hidden');
        });
        pinsLayer.appendChild(el);
        return { pos: item.pos, el };
      });
      renderHistory(hall);
      syncExploreMenuState();
      return pins;
    },
    openPinInfo(item) {
      if (!item) return;
      infoTitle.textContent = item.title;
      infoDesc.textContent = item.desc;
      infoCard.classList.remove('hidden');
    },
    closeDropdowns,
    syncExploreMenuState
  };
}
