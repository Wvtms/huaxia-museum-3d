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

  return {
    onHallLoaded(hall, idx) {
      document.getElementById('hud-seal').textContent = hall.seal;
      document.getElementById('hud-title').textContent = hall.title;
      document.getElementById('hud-sub').textContent = hall.sub;
      infoCard.classList.add('hidden');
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
      return pins;
    },
    openPinInfo(item) {
      if (!item) return;
      infoTitle.textContent = item.title;
      infoDesc.textContent = item.desc;
      infoCard.classList.remove('hidden');
    }
  };
}
