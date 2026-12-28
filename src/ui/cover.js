import { HALL_CATALOG } from '../data/curation.js';

/**
 * V27.0 3A Frameless Cinema Prologue Controller
 * - Zero glass-box card, zero native emojis, >80% unobstructed live 3D world
 * - Compact popovers for Style & Atmosphere (closed by default)
 * - Filmstrip 10-dynasty gold timeline rail with smooth progress fill
 * - Direct pointer-drag orbit on open cover + gentle ambient parallax
 */
export function createCoverController(app) {
  const coverEl = document.getElementById('cover-screen');
  if (!coverEl) {
    return {
      markReady() {},
      show() {},
      hide() {},
      isVisible: () => false,
      getParallax: () => ({ x: 0, y: 0 }),
      syncState() {},
      togglePopover() {}
    };
  }

  const fxCanvas = document.getElementById('cover-fx-canvas');
  const heroEl = document.getElementById('cover-hero');
  const statusDot = document.getElementById('cover-status-dot');
  const statusText = document.getElementById('cover-status-text');
  const previewLabel = document.getElementById('cover-preview-name');
  const previewDesc = document.getElementById('cover-preview-desc');
  const activeHint = document.getElementById('cover-active-hint');
  const nodesWrap = document.getElementById('cover-filmstrip-nodes');
  const progressLine = document.getElementById('cover-filmstrip-progress');
  const enterExploreBtn = document.getElementById('btn-enter-explore');
  const enterBtn = document.getElementById('btn-enter-museum');
  const catalogBtn = document.getElementById('btn-cover-catalog');
  const audioBtn = document.getElementById('btn-cover-audio');
  const reelBtn = document.getElementById('btn-cover-reel');
  const reelLabel = document.getElementById('cover-reel-label');
  const stylePopBtn = document.getElementById('btn-cover-style-pop');
  const weatherPopBtn = document.getElementById('btn-cover-weather-pop');
  const stylePop = document.getElementById('pop-cover-style');
  const weatherPop = document.getElementById('pop-cover-weather');
  const styleBtns = Array.from(coverEl.querySelectorAll('.cover-style-btn'));
  const weatherBtns = Array.from(coverEl.querySelectorAll('.cover-weather-btn'));
  const returnCoverBtn = document.getElementById('btn-cover');

  const NODE_CHARS = ['河', '宋', '唐', '秦', '汉', '敦', '杭', '明', '郑', '清', '苏'];

  let activeHallIdx = 0;
  let activeTimeKey = 'dusk';
  let isVisible = true;
  let autoReel = true;
  let reelStartMs = performance.now();
  const REEL_DURATION_MS = 10500;
  let fxRaf = 0;
  let pointerX = 0.5;
  let pointerY = 0.5;
  let smoothPx = 0;
  let smoothPy = 0;

  function closePopovers() {
    if (stylePop) stylePop.classList.add('hidden');
    if (weatherPop) weatherPop.classList.add('hidden');
    if (stylePopBtn) stylePopBtn.setAttribute('aria-expanded', 'false');
    if (weatherPopBtn) weatherPopBtn.setAttribute('aria-expanded', 'false');
  }

  function togglePopover(which) {
    const isStyle = which === 'style';
    const target = isStyle ? stylePop : weatherPop;
    const trigger = isStyle ? stylePopBtn : weatherPopBtn;
    if (!target) return;
    const willOpen = target.classList.contains('hidden');
    closePopovers();
    if (willOpen) {
      target.classList.remove('hidden');
      if (trigger) trigger.setAttribute('aria-expanded', 'true');
    }
  }

  if (stylePopBtn) {
    stylePopBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePopover('style'); });
  }
  if (weatherPopBtn) {
    weatherPopBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePopover('weather'); });
  }
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.popover-anchor')) closePopovers();
  });

  // Build 10-node Filmstrip Gold Timeline (宋·唐·秦·汉·敦·杭·明·郑·清·苏)
  if (nodesWrap) {
    nodesWrap.innerHTML = HALL_CATALOG.map((h, i) => {
      const ch = h.seal || NODE_CHARS[i] || '华';
      const eraShort = (h.era || '').split('·')[0].trim();
      return `
        <button class="film-node${i === 0 ? ' active' : ''}" data-idx="${i}" type="button" aria-label="${h.title}">
          <span class="film-node-tip">${eraShort} · ${h.shortName}</span>
          <span class="film-node-dot" aria-hidden="true"></span>
          <span class="film-node-char">${ch}</span>
        </button>
      `;
    }).join('');

    nodesWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.film-node');
      if (!btn) return;
      const idx = Number(btn.dataset.idx);
      if (Number.isNaN(idx)) return;
      selectHall(idx, true);
    });

    nodesWrap.addEventListener('dblclick', (e) => {
      const btn = e.target.closest('.film-node');
      if (!btn) return;
      const idx = Number(btn.dataset.idx);
      if (!Number.isNaN(idx)) {
        selectHall(idx, true);
        enterMode('museum', false);
      }
    });
  }

  function updateProgressLine(fracWithinHall = 0) {
    if (!progressLine) return;
    const totalSegs = Math.max(HALL_CATALOG.length - 1, 1);
    const pct = Math.min(100, ((activeHallIdx + fracWithinHall * (activeHallIdx < totalSegs ? 1 : 0)) / totalSegs) * 100);
    progressLine.style.width = `${pct.toFixed(2)}%`;
  }

  function updatePreviewInfo(idx) {
    activeHallIdx = idx;
    const h = HALL_CATALOG[idx] || HALL_CATALOG[0];
    if (previewLabel) previewLabel.textContent = h.title;
    if (previewDesc) previewDesc.textContent = h.sub || h.era || '';
    if (activeHint) {
      const eraShort = (h.era || '').split('·')[0].trim();
      activeHint.textContent = `${h.seal || NODE_CHARS[idx]} · ${eraShort}《${h.shortName}》`;
    }
    if (nodesWrap) {
      nodesWrap.querySelectorAll('.film-node').forEach((el) => {
        const nodeIdx = Number(el.dataset.idx);
        el.classList.toggle('active', nodeIdx === idx);
        el.classList.toggle('passed', nodeIdx < idx);
      });
    }
    updateProgressLine(0);
  }

  function selectHall(idx, resetTimer = false) {
    updatePreviewInfo(idx);
    if (resetTimer) reelStartMs = performance.now();
    if (app.getCurrentHallIndex() !== idx) {
      app.loadHall(idx);
      app.applyAtmosphere(activeTimeKey);
    }
  }

  function syncStyleButtons(mode) {
    styleBtns.forEach((b) => {
      b.classList.toggle('active', b.dataset.style === mode);
    });
  }

  function syncWeatherButtons(timeKey) {
    activeTimeKey = timeKey;
    weatherBtns.forEach((b) => {
      b.classList.toggle('active', b.dataset.time === timeKey);
    });
  }

  styleBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const mode = btn.dataset.style;
      if (!mode) return;
      app.setStyleMode(mode);
      syncStyleButtons(mode);
      closePopovers();
    });
  });

  weatherBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const tk = btn.dataset.time;
      if (!tk) return;
      syncWeatherButtons(tk);
      app.applyAtmosphere(tk);
      closePopovers();
    });
  });

  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      if (app.audio && app.audio.toggle) app.audio.toggle();
    });
  }

  if (reelBtn) {
    reelBtn.addEventListener('click', () => {
      autoReel = !autoReel;
      reelStartMs = performance.now();
      reelBtn.classList.toggle('active', autoReel);
      if (reelLabel) reelLabel.textContent = autoReel ? '巡演中' : '已暂停';
    });
  }

  function enterMode(mode = 'museum', openCatalog = false) {
    if (!isVisible) return;
    closePopovers();
    isVisible = false;
    coverEl.classList.add('leaving');
    document.body.classList.remove('cover-active');
    stopFxLoop();
    if (app.audio && app.audio.fadeInOnEnter) app.audio.fadeInOnEnter();

    if (mode === 'explore') {
      if (app.enterExploreMode) app.enterExploreMode('timeriver');
    } else {
      if (app.enterMuseumMode) app.enterMuseumMode();
    }

    setTimeout(() => {
      coverEl.classList.add('hidden');
      coverEl.classList.remove('leaving');
      if (openCatalog) {
        const modalBtn = document.getElementById('btn-modal');
        if (modalBtn) modalBtn.click();
      }
    }, 640);
  }

  function showCover() {
    if (isVisible) return;
    if (typeof app.closeFloatingPanels === 'function') app.closeFloatingPanels();
    if (typeof app.dismissTransitions === 'function') app.dismissTransitions();
    isVisible = true;
    reelStartMs = performance.now();
    updatePreviewInfo(app.getCurrentHallIndex());
    syncStyleButtons(app.getStyleMode());
    coverEl.classList.remove('hidden', 'leaving');
    document.body.classList.add('cover-active');
    if (app.mobileControls && app.mobileControls.syncUI) app.mobileControls.syncUI();
    startFxLoop();
  }

  if (enterExploreBtn) enterExploreBtn.addEventListener('click', () => enterMode('explore', false));
  if (enterBtn) enterBtn.addEventListener('click', () => enterMode('museum', false));
  if (catalogBtn) catalogBtn.addEventListener('click', () => enterMode('museum', true));
  if (returnCoverBtn) returnCoverBtn.addEventListener('click', () => showCover());

  window.addEventListener('keydown', (e) => {
    if (!isVisible) return;
    if (e.key === 'Escape') { closePopovers(); return; }
    if (e.key === 'Enter' || e.key === ' ') {
      if (document.activeElement && document.activeElement.tagName === 'BUTTON' &&
          document.activeElement !== enterBtn && document.activeElement !== enterExploreBtn) return;
      e.preventDefault();
      enterMode('explore', false);
    }
  });

  // Subtle floating dust particles & ambient parallax (zero heavy ribbons cluttering 3D scene)
  const wakeSparks = [];
  window.addEventListener('pointermove', (e) => {
    if (!isVisible) return;
    pointerX = e.clientX / Math.max(window.innerWidth, 1);
    pointerY = e.clientY / Math.max(window.innerHeight, 1);
    if (heroEl) {
      const tx = (pointerX - 0.5) * -6;
      const ty = (pointerY - 0.5) * -4;
      heroEl.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
    }
    if (wakeSparks.length < 32 && Math.random() > 0.35) {
      wakeSparks.push({
        x: pointerX, y: pointerY,
        vx: (Math.random() - 0.5) * 0.0008,
        vy: -0.0005 - Math.random() * 0.0008,
        life: 1.0, r: 1.1 + Math.random() * 1.6
      });
    }
  });

  const embers = Array.from({ length: 40 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.8 + Math.random() * 1.8,
    vx: (Math.random() - 0.35) * 0.00018,
    vy: -0.00015 - Math.random() * 0.00028,
    phase: Math.random() * Math.PI * 2
  }));

  function resizeFx() {
    if (!fxCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.floor(window.innerWidth * dpr);
    fxCanvas.height = Math.floor(window.innerHeight * dpr);
  }

  function renderFx(now) {
    if (!isVisible || !fxCanvas) return;
    const ctx = fxCanvas.getContext('2d');
    const w = fxCanvas.width;
    const h = fxCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const t = now * 0.001;
    smoothPx += ((pointerX - 0.5) - smoothPx) * 0.08;
    smoothPy += ((pointerY - 0.5) - smoothPy) * 0.08;

    if (autoReel) {
      const elapsedReel = now - reelStartMs;
      const frac = Math.min(1, elapsedReel / REEL_DURATION_MS);
      updateProgressLine(frac);
      if (elapsedReel >= REEL_DURATION_MS) {
        reelStartMs = now;
        selectHall((activeHallIdx + 1) % HALL_CATALOG.length, false);
      }
    }

    const pxOff = smoothPx * 22;
    const pyOff = smoothPy * 14;
    for (let i = 0; i < embers.length; i++) {
      const p = embers[i];
      p.x += p.vx + Math.sin(t * 0.8 + p.phase) * 0.00008;
      p.y += p.vy;
      if (p.y < -0.04) { p.y = 1.04; p.x = Math.random(); }
      if (p.x < -0.04) p.x = 1.04;
      if (p.x > 1.04) p.x = -0.04;

      const twinkle = 0.35 + 0.65 * Math.sin(t * 1.9 + p.phase);
      const cx = p.x * w + pxOff * (p.r * 0.5);
      const cy = p.y * h + pyOff * (p.r * 0.5);
      const rad = p.r * (w / 1440) * 1.4;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad * 3.4);
      grad.addColorStop(0, `rgba(255, 236, 178, ${(0.62 * twinkle).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(242, 184, 88, ${(0.20 * twinkle).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(242, 184, 88, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, rad * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = wakeSparks.length - 1; i >= 0; i--) {
      const s = wakeSparks[i];
      s.x += s.vx; s.y += s.vy; s.life -= 0.032;
      if (s.life <= 0) { wakeSparks.splice(i, 1); continue; }
      const cx = s.x * w, cy = s.y * h;
      const rad = s.r * s.life * (w / 1440) * 2.2;
      const g2 = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g2.addColorStop(0, `rgba(255, 240, 192, ${(0.68 * s.life).toFixed(3)})`);
      g2.addColorStop(1, 'rgba(242, 188, 92, 0)');
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    fxRaf = requestAnimationFrame(renderFx);
  }

  function startFxLoop() {
    if (!fxCanvas) return;
    resizeFx();
    cancelAnimationFrame(fxRaf);
    fxRaf = requestAnimationFrame(renderFx);
  }
  function stopFxLoop() { cancelAnimationFrame(fxRaf); }

  window.addEventListener('resize', resizeFx);
  updatePreviewInfo(0);
  syncStyleButtons(app.getStyleMode());
  syncWeatherButtons(activeTimeKey);
  startFxLoop();

  return {
    markReady(msg = '实时三维引擎就绪 · 云水破镜与灵犀踏浪 · V34.0') {
      if (statusDot) statusDot.classList.add('ready');
      if (statusText) statusText.textContent = msg;
      if (enterExploreBtn) enterExploreBtn.classList.add('ready');
      if (enterBtn) enterBtn.classList.add('ready');
    },
    show: showCover,
    hide: (mode = 'museum') => enterMode(mode, false),
    hideAndEnter: (mode = 'explore') => enterMode(mode, false),
    isVisible: () => isVisible,
    getParallax: () => ({ x: smoothPx, y: smoothPy }),
    togglePopover,
    syncState() {
      updatePreviewInfo(app.getCurrentHallIndex());
      syncStyleButtons(app.getStyleMode());
    }
  };
}
