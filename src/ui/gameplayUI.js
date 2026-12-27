import { ALL_RELICS, HALL_RELICS, TIME_RIVER_STOPS, getRelicById, getCuratorRank } from '../data/gameplayData.js';

const STORAGE_KEY = 'huaxia_v28_state';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        collected: parsed && typeof parsed.collected === 'object' ? parsed.collected : {},
        solved: parsed && typeof parsed.solved === 'object' ? parsed.solved : {}
      };
    }
  } catch (e) { /* ignore storage restrictions */ }
  return { collected: {}, solved: {} };
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) { /* ignore storage restrictions */ }
}

const SVG_ICON_SEAL = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2.2" y="2.2" width="11.6" height="11.6" rx="1"/><path d="M5 6h6M8 4v8M5.2 10h5.6"/></svg>';
const SVG_ICON_CHECK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8.2 6.5 11.7 13 4.8"/></svg>';
const SVG_ICON_SPARK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M8 2l1.6 4.4L14 8l-4.4 1.6L8 14l-1.6-4.4L2 8l4.4-1.6L8 2Z"/></svg>';

export function createGameplayUI(app) {
  const state = loadState();
  let currentHall = null;
  let activeRelicEntries = [];
  let relicBadges = [];
  let activeRelicModalId = null;
  let currentPassportTab = 'codex';
  let quizRun = null;

  // DOM References
  const passportBtn = document.getElementById('btn-passport');
  const passportCountEl = document.getElementById('btn-passport-count');
  const timeRiverBtn = document.getElementById('btn-timeriver');
  const riverHud = document.getElementById('timeriver-hud');
  const riverSlider = document.getElementById('timeriver-slider');
  const riverTicks = document.getElementById('timeriver-ticks');
  const riverYearLabel = document.getElementById('timeriver-year-label');
  const riverBackBtn = document.getElementById('btn-river-back');
  const riverAutoBtn = document.getElementById('btn-river-auto');
  const riverFwdBtn = document.getElementById('btn-river-fwd');
  const dockCard = document.getElementById('timeriver-dock-card');
  const dockSeal = document.getElementById('dock-card-seal');
  const dockYear = document.getElementById('dock-card-year');
  const dockTitle = document.getElementById('dock-card-title');
  const dockHeadline = document.getElementById('dock-card-headline');
  const dockWorld = document.getElementById('dock-card-world');
  const dockRelicProg = document.getElementById('dock-card-relic-prog');
  const dockEnterBtn = document.getElementById('btn-dock-enter');

  const relicsLayer = document.getElementById('relics-layer');
  const compassEl = document.getElementById('relic-compass');
  const compassProg = document.getElementById('compass-progress');
  const compassList = document.getElementById('compass-list');

  const relicModal = document.getElementById('relic-modal');
  const relicModalClose = document.getElementById('btn-close-relic');
  const relicTitle = document.getElementById('relic-modal-title');
  const relicEra = document.getElementById('relic-modal-era');
  const relicCollection = document.getElementById('relic-modal-collection');
  const relicSecret = document.getElementById('relic-modal-secret');
  const relicStamp = document.getElementById('relic-modal-stamp');
  const relicQuizQ = document.getElementById('relic-quiz-question');
  const relicQuizOpts = document.getElementById('relic-quiz-options');
  const relicQuizExplain = document.getElementById('relic-quiz-explain');

  const passportModal = document.getElementById('passport-modal');
  const passportClose = document.getElementById('btn-close-passport');
  const passportRankSeal = document.getElementById('passport-rank-seal');
  const passportRankTitle = document.getElementById('passport-rank-title');
  const passportRankDesc = document.getElementById('passport-rank-desc');
  const passportStat = document.getElementById('passport-stat');
  const passportBar = document.getElementById('passport-progress-bar');
  const passportTabs = Array.from(document.querySelectorAll('#passport-tabs .pass-tab'));
  const passportBody = document.getElementById('passport-body');

  function solvedCount() {
    return ALL_RELICS.filter((r) => !!state.solved[r.id]).length;
  }
  function collectedCount() {
    return ALL_RELICS.filter((r) => !!state.collected[r.id]).length;
  }
  function hallSolvedCount(hallId) {
    const list = HALL_RELICS[hallId] || [];
    return list.filter((r) => !!state.solved[r.id]).length;
  }

  function updateGlobalCounters() {
    const sc = solvedCount();
    const total = ALL_RELICS.length;
    if (passportCountEl) passportCountEl.textContent = `${sc}/${total}`;
    const rank = getCuratorRank(sc);
    if (passportRankSeal) passportRankSeal.textContent = rank.seal;
    if (passportRankTitle) passportRankTitle.textContent = rank.title;
    if (passportRankDesc) passportRankDesc.textContent = rank.desc;
    if (passportStat) passportStat.textContent = `已拾遗 ${collectedCount()}/${total} · 考工通达 ${sc}/${total}`;
    if (passportBar) passportBar.style.width = `${((sc / total) * 100).toFixed(1)}%`;

    // Update 3D relic ring colors & screen badges in current hall
    activeRelicEntries.forEach((entry) => {
      entry.setCollectedVisual(!!state.solved[entry.relic.id]);
    });
    relicBadges.forEach((b) => {
      const done = !!state.solved[b.entry.relic.id];
      b.el.classList.toggle('solved', done);
      const tag = b.el.querySelector('.relic-badge-state');
      if (tag) tag.innerHTML = done ? `${SVG_ICON_CHECK}已入印谱` : `${SVG_ICON_SPARK}点击寻访`;
    });
    renderCompass();
  }

  // Build chronological tick buttons along Time River rudder
  if (riverTicks) {
    riverTicks.innerHTML = TIME_RIVER_STOPS.map((s, i) => `
      <button class="river-tick" data-stop-idx="${i}" data-u="${s.u}" type="button" title="${s.year} · ${s.dynasty}">
        <span class="tick-dot"></span>
        <span class="tick-label">${s.seal}</span>
        <span class="tick-year">${s.shortYear}</span>
      </button>
    `).join('');
    riverTicks.addEventListener('click', (e) => {
      const btn = e.target.closest('.river-tick');
      if (!btn) return;
      const u = Number(btn.dataset.u);
      const ctrl = app.getTimeRiverController && app.getTimeRiverController();
      if (ctrl && !Number.isNaN(u)) {
        ctrl.setAutoSail(false);
        if (riverAutoBtn) riverAutoBtn.classList.remove('active');
        ctrl.setU(u, false);
        if (riverSlider) riverSlider.value = String(Math.round(((u - 0.04) / 0.91) * 1000));
        if (app.audio && app.audio.playChime) app.audio.playChime('dock');
      }
    });
  }

  let currentStop = TIME_RIVER_STOPS[0];
  function renderDockCard(stop, u, idx) {
    if (!stop) return;
    currentStop = stop;
    if (dockSeal) dockSeal.textContent = stop.seal;
    if (dockYear) dockYear.textContent = `${stop.year} · ${stop.dynasty}`;
    if (dockTitle) dockTitle.textContent = stop.title;
    if (dockHeadline) dockHeadline.textContent = stop.headline;
    if (dockWorld) dockWorld.textContent = stop.worldSync;
    if (dockRelicProg) dockRelicProg.textContent = `遗珍 ${hallSolvedCount(stop.hallId)}/2`;
    if (riverYearLabel) riverYearLabel.textContent = `${stop.year} · ${stop.dynasty}`;
    if (riverSlider && typeof u === 'number') {
      const val = Math.round(Math.min(1, Math.max(0, (u - 0.04) / 0.91)) * 1000);
      if (document.activeElement !== riverSlider) riverSlider.value = String(val);
    }
    if (riverTicks) {
      riverTicks.querySelectorAll('.river-tick').forEach((el, ti) => {
        el.classList.toggle('active', ti === idx);
      });
    }
  }

  if (riverSlider) {
    riverSlider.addEventListener('input', (e) => {
      const u = 0.04 + (Number(e.target.value) / 1000) * 0.91;
      const ctrl = app.getTimeRiverController && app.getTimeRiverController();
      if (ctrl) {
        ctrl.setAutoSail(false);
        if (riverAutoBtn) riverAutoBtn.classList.remove('active');
        ctrl.setU(u, false);
      }
    });
  }
  if (riverBackBtn) {
    riverBackBtn.addEventListener('click', () => {
      const ctrl = app.getTimeRiverController && app.getTimeRiverController();
      if (ctrl) { ctrl.nudgeU(-0.095); if (riverAutoBtn) riverAutoBtn.classList.remove('active'); }
    });
  }
  if (riverFwdBtn) {
    riverFwdBtn.addEventListener('click', () => {
      const ctrl = app.getTimeRiverController && app.getTimeRiverController();
      if (ctrl) { ctrl.nudgeU(0.095); if (riverAutoBtn) riverAutoBtn.classList.remove('active'); }
    });
  }
  if (riverAutoBtn) {
    riverAutoBtn.addEventListener('click', () => {
      const ctrl = app.getTimeRiverController && app.getTimeRiverController();
      if (!ctrl) return;
      const next = !ctrl.isAutoSail();
      ctrl.setAutoSail(next);
      riverAutoBtn.classList.toggle('active', next);
    });
  }
  if (dockEnterBtn) {
    dockEnterBtn.addEventListener('click', () => {
      if (currentStop && app.enterHallById) {
        app.enterHallById(currentStop.hallId);
      }
    });
  }
  const dockRangerBtn = document.getElementById('btn-dock-ranger');
  if (dockRangerBtn) {
    dockRangerBtn.addEventListener('click', () => {
      const ctrl = app.getTimeRiverController && app.getTimeRiverController();
      const targetHall = (currentStop && currentStop.hallId) || (ctrl && ctrl.getActiveStop && ctrl.getActiveStop().hallId) || 'qingming';
      if (app.enterExploreMode) {
        app.enterExploreMode(targetHall);
      } else {
        if (app.enterHallById) app.enterHallById(targetHall);
        if (app.thirdPerson && app.thirdPerson.setActive) app.thirdPerson.setActive(true);
      }
    });
  }

  if (timeRiverBtn) {
    timeRiverBtn.addEventListener('click', () => {
      if (app.returnToTimeRiver) {
        app.returnToTimeRiver(currentHall ? currentHall.id : null);
      }
    });
  }

  // In-Hall Relic Compass Widget
  function renderCompass() {
    if (!compassEl || !compassList) return;
    if (!currentHall || currentHall.id === 'timeriver' || activeRelicEntries.length === 0) {
      compassEl.classList.add('hidden');
      return;
    }
    compassEl.classList.remove('hidden');
    const sc = hallSolvedCount(currentHall.id);
    if (compassProg) compassProg.textContent = `${sc}/${activeRelicEntries.length}`;

    compassList.innerHTML = activeRelicEntries.map((entry) => {
      const r = entry.relic;
      const done = !!state.solved[r.id];
      const dist = app.orbit && app.orbit.target
        ? Math.round(app.orbit.target.distanceTo(entry.worldPos))
        : 0;
      return `
        <div class="compass-item${done ? ' solved' : ''}" data-relic-id="${r.id}">
          <div class="compass-item-top">
            <span class="compass-icon">${done ? SVG_ICON_CHECK : SVG_ICON_SPARK}</span>
            <strong class="compass-name">${r.name}</strong>
            <span class="compass-dist" data-dist-id="${r.id}">${dist}m</span>
          </div>
          <div class="compass-clue">${r.clue}</div>
          <div class="compass-btns">
            <button class="compass-btn" data-act="focus" data-id="${r.id}" type="button">镜头指引</button>
            <button class="compass-btn primary" data-act="inspect" data-id="${r.id}" type="button">${done ? '重温揭秘' : '拾取考工'}</button>
          </div>
        </div>
      `;
    }).join('');
  }

  if (compassList) {
    compassList.addEventListener('click', (e) => {
      const btn = e.target.closest('.compass-btn');
      if (!btn) return;
      const id = btn.dataset.id;
      const act = btn.dataset.act;
      const entry = activeRelicEntries.find((en) => en.relic.id === id);
      if (!entry) return;
      if (act === 'focus') {
        app.flyToCam({
          target: [entry.relic.pos[0], entry.relic.pos[1] + 1.35, entry.relic.pos[2]],
          radius: 13.5, theta: 0.36, phi: 1.24
        }, false);
      } else {
        openRelicModal(id, true);
      }
    });
  }

  // Relic Inspection & Interactive Craft Quiz Modal
  function renderRelicQuiz(relic) {
    if (!relicQuizQ || !relicQuizOpts || !relicQuizExplain) return;
    const isSolved = !!state.solved[relic.id];
    if (relicStamp) {
      relicStamp.classList.toggle('visible', isSolved);
    }
    relicQuizQ.textContent = relic.quiz.q;
    relicQuizOpts.innerHTML = relic.quiz.options.map((opt, idx) => {
      const cls = isSolved && idx === relic.quiz.answer ? 'quiz-opt correct' : 'quiz-opt';
      return `<button class="${cls}" data-opt="${idx}" type="button"><span class="opt-key">${['甲', '乙', '丙'][idx] || (idx + 1)}</span><span>${opt}</span></button>`;
    }).join('');

    if (isSolved) {
      relicQuizExplain.textContent = `【考工解谜】${relic.quiz.explain}`;
      relicQuizExplain.classList.remove('hidden', 'wrong');
    } else {
      relicQuizExplain.classList.add('hidden');
      relicQuizExplain.classList.remove('wrong');
      relicQuizExplain.textContent = '';
    }
  }

  function answerRelicQuiz(relicId, optIdx) {
    const relic = getRelicById(relicId);
    if (!relic || !relic.quiz) return false;
    const correct = optIdx === relic.quiz.answer;
    const buttons = relicQuizOpts ? Array.from(relicQuizOpts.querySelectorAll('.quiz-opt')) : [];
    if (correct) {
      state.collected[relic.id] = true;
      state.solved[relic.id] = true;
      saveState(state);
      buttons.forEach((b, i) => {
        b.classList.remove('wrong');
        if (i === optIdx) b.classList.add('correct');
      });
      if (relicStamp) relicStamp.classList.add('visible');
      if (relicQuizExplain) {
        relicQuizExplain.textContent = `【考工通达 · 已入印谱】${relic.quiz.explain}`;
        relicQuizExplain.classList.remove('hidden', 'wrong');
      }
      if (app.audio && app.audio.playChime) app.audio.playChime('solve');
      updateGlobalCounters();
      if (currentHall && currentHall.id === 'timeriver') {
        renderDockCard(currentStop, app.getTimeRiverController?.().getU(), undefined);
      }
    } else {
      if (buttons[optIdx]) buttons[optIdx].classList.add('wrong');
      if (relicQuizExplain) {
        relicQuizExplain.textContent = '此项略有偏差，再参详上方“格物揭秘”提示试试看。';
        relicQuizExplain.classList.remove('hidden');
        relicQuizExplain.classList.add('wrong');
      }
      if (app.audio && app.audio.playChime) app.audio.playChime('wrong');
    }
    return correct;
  }

  if (relicQuizOpts) {
    relicQuizOpts.addEventListener('click', (e) => {
      const btn = e.target.closest('.quiz-opt');
      if (!btn || !activeRelicModalId) return;
      answerRelicQuiz(activeRelicModalId, Number(btn.dataset.opt));
    });
  }

  function openRelicModal(relicId, shouldFly = false) {
    const relic = getRelicById(relicId);
    if (!relic || !relicModal) return;
    activeRelicModalId = relicId;
    if (!state.collected[relicId]) {
      state.collected[relicId] = true;
      saveState(state);
      if (app.audio && app.audio.playChime) app.audio.playChime('discover');
    }
    if (shouldFly) {
      app.flyToCam({
        target: [relic.pos[0], relic.pos[1] + 1.35, relic.pos[2]],
        radius: 13.5, theta: 0.36, phi: 1.24
      }, false);
    }
    if (relicTitle) relicTitle.textContent = relic.name;
    if (relicEra) relicEra.textContent = relic.era;
    if (relicCollection) relicCollection.textContent = relic.collection;
    if (relicSecret) relicSecret.textContent = relic.secret;
    renderRelicQuiz(relic);
    relicModal.classList.remove('hidden');
    if (passportModal) passportModal.classList.add('hidden');
    if (app.relicStudio && app.relicStudio.showRelic) {
      requestAnimationFrame(() => app.relicStudio.showRelic(relic));
      app.relicStudio.showRelic(relic);
    }
    updateGlobalCounters();
  }

  if (relicModalClose) {
    relicModalClose.addEventListener('click', () => {
      if (relicModal) relicModal.classList.add('hidden');
      if (app.relicStudio && app.relicStudio.hide) app.relicStudio.hide();
      activeRelicModalId = null;
    });
  }

  // 《华夏十朝拾遗印谱》Passport & 5-Question Rapid Challenge Modal
  function startQuizChallenge() {
    const pool = [...ALL_RELICS].sort(() => Math.random() - 0.5).slice(0, 5);
    quizRun = { items: pool, index: 0, score: 0, answered: false, chosen: -1 };
    renderPassportContent();
  }

  function renderPassportContent() {
    if (!passportBody) return;
    passportTabs.forEach((t) => t.classList.toggle('active', t.dataset.ptab === currentPassportTab));

    if (currentPassportTab === 'codex') {
      passportBody.innerHTML = `<div class="codex-grid">` + ALL_RELICS.map((r) => {
        const done = !!state.solved[r.id];
        const found = !!state.collected[r.id];
        const statusCls = done ? 'solved' : (found ? 'found' : 'locked');
        const statusTxt = done ? '已入印谱' : (found ? '待解考工' : '待寻访');
        const hall = app.halls.find((h) => h.id === r.hallId);
        return `
          <div class="codex-card ${statusCls}">
            <div class="codex-card-head">
              <span class="codex-hall">${hall ? `${hall.num}·${hall.shortName}` : r.hallId}</span>
              <span class="codex-status">${statusTxt}</span>
            </div>
            <h4 class="codex-name">${r.name}</h4>
            <p class="codex-era">${r.era}</p>
            <p class="codex-clue">${done ? r.collection : `线索：${r.clue}`}</p>
            <button class="codex-go-btn" data-hall="${r.hallId}" data-relic="${r.id}" type="button">
              ${done ? '前往鉴赏' : '前往寻访'}
            </button>
          </div>
        `;
      }).join('') + `</div>`;

      passportBody.querySelectorAll('.codex-go-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const hid = btn.dataset.hall;
          const rid = btn.dataset.relic;
          const r = getRelicById(rid);
          if (passportModal) passportModal.classList.add('hidden');
          if (app.enterHallById) app.enterHallById(hid);
          if (r) {
            app.flyToCam({
              target: [r.pos[0], r.pos[1] + 1.35, r.pos[2]],
              radius: 14.0, theta: 0.36, phi: 1.24
            }, false);
            setTimeout(() => openRelicModal(rid, false), 120);
          }
        });
      });
    } else if (currentPassportTab === 'sages') {
      const sages = (app.nightWalk && app.nightWalk.getAllSages) ? app.nightWalk.getAllSages() : [];
      const metCount = (app.nightWalk && app.nightWalk.getBefriendedCount) ? app.nightWalk.getBefriendedCount() : 0;
      passportBody.innerHTML = `
        <p class="v29-sub" style="margin-bottom:10px;">十座朝代展馆各驻守一位历史名士，点击可跨馆开启掌灯漫步并拜谒对话 · 已结知音 <strong>${metCount}/${sages.length}</strong></p>
        <div class="codex-grid">` + sages.map((s) => {
          const met = app.nightWalk && app.nightWalk.isBefriended && app.nightWalk.isBefriended(s.id);
          const hall = app.halls.find((h) => h.id === s.hallId);
          return `
            <div class="codex-card ${met ? 'solved' : 'found'}">
              <div class="codex-card-head">
                <span class="codex-hall">${hall ? `${hall.num}·${hall.shortName}` : s.hallId}</span>
                <span class="codex-status">${met ? '名士知音' : '待拜谒'}</span>
              </div>
              <h4 class="codex-name">${s.name}</h4>
              <p class="codex-era">${s.title}</p>
              <p class="codex-clue">${met ? s.giftNote : s.greeting.slice(0, 42) + '……'}</p>
              <button class="codex-go-btn sage-visit-btn" data-hall="${s.hallId}" type="button">
                ${met ? '重逢对话' : '掌灯拜谒'}
              </button>
            </div>
          `;
        }).join('') + `</div>`;
      passportBody.querySelectorAll('.sage-visit-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const hid = btn.dataset.hall;
          if (passportModal) passportModal.classList.add('hidden');
          if (app.enterHallById) app.enterHallById(hid);
          if (app.nightWalk && app.nightWalk.setActive) {
            app.nightWalk.setActive(true);
            app.nightWalk.approachSage();
          }
        });
      });
    } else if (currentPassportTab === 'trials') {
      const outfits = (app.thirdPerson && app.thirdPerson.getAllOutfits) ? app.thirdPerson.getAllOutfits() : [];
      const curOutfit = (app.thirdPerson && app.thirdPerson.getOutfit) ? app.thirdPerson.getOutfit() : null;
      const courses = (app.qinggongTrial && app.qinggongTrial.getCourses) ? app.qinggongTrial.getCourses() : {};
      const clearedTrials = (app.qinggongTrial && app.qinggongTrial.getClearedCount) ? app.qinggongTrial.getClearedCount() : 0;
      const printedCnt = (app.printingPress && app.printingPress.getPrintedCount) ? app.printingPress.getPrintedCount() : 0;
      const totalEditions = (app.printingPress && app.printingPress.getEditions) ? app.printingPress.getEditions().length : 4;
      const hex = (n) => `#${(n >>> 0).toString(16).padStart(6, '0')}`;

      const outfitHtml = outfits.map((o) => {
        const eq = curOutfit && curOutfit.id === o.id;
        return `
          <div class="outfit-card${eq ? ' equipped' : ''}">
            <div class="outfit-swatch-row">
              <span class="outfit-swatches">
                <i class="outfit-swatch" style="background:${hex(o.robe)}"></i>
                <i class="outfit-swatch" style="background:${hex(o.trim)}"></i>
                <i class="outfit-swatch" style="background:${hex(o.sash)}"></i>
              </span>
              <span class="codex-status">${eq ? '穿戴中' : o.era}</span>
            </div>
            <h4>${o.name}</h4>
            <small>${o.era}侠客形制</small>
            <button class="codex-go-btn outfit-pick-btn" data-outfit="${o.id}" type="button">
              ${eq ? '已着此装' : '即时换装'}
            </button>
          </div>
        `;
      }).join('');

      const trialHtml = Object.entries(courses).map(([hallId, c]) => {
        const rec = app.qinggongTrial && app.qinggongTrial.getRecord ? app.qinggongTrial.getRecord(hallId) : null;
        const hall = app.halls.find((h) => h.id === hallId);
        const done = !!(rec && rec.cleared);
        return `
          <div class="codex-card ${done ? 'solved' : 'found'}">
            <div class="codex-card-head">
              <span class="codex-hall">${hall ? `${hall.num}·${hall.shortName}` : hallId}</span>
              <span class="codex-status">${done ? rec.rankTitle : `金印基准 ${c.parSec.toFixed(1)}s`}</span>
            </div>
            <h4 class="codex-name">${c.title}</h4>
            <p class="codex-era">${done ? `最佳成绩 ${rec.bestSec.toFixed(2)} 秒` : '五重金莲踏云环 · 轻功与御风冲刺'}</p>
            <button class="codex-go-btn trial-go-btn" data-hall="${hallId}" type="button">
              ${done ? '再破纪录' : '开启试炼'}
            </button>
          </div>
        `;
      }).join('');

      passportBody.innerHTML = `
        <div class="v32-section-head">
          <h3>霓裳羽衣 · 四朝侠客换装</h3>
          <span>实时切换游侠 3D 冠服、甲胄与飘带配色</span>
        </div>
        <div class="outfit-grid">${outfitHtml}</div>

        <div class="craft-banner-card">
          <div>
            <strong>毕昇活字 · 宋代胶泥活字排印工坊（已拓印 ${printedCnt}/${totalEditions} 卷名诗宋刻本）</strong>
            <p>三维铁范松脂字盘检字排盘 · 松烟刷墨 · 澄心堂宣纸覆拓揭卷与自定义朱文篆印导出</p>
          </div>
          <button id="btn-passport-open-printing" class="btn-plaque-sm" type="button">步入活字印坊 →</button>
        </div>

        <div class="v32-section-head">
          <h3>凌波踏云 · 十朝轻功飞檐试炼</h3>
          <span>已通达 <strong>${clearedTrials}/10</strong> 馆</span>
        </div>
        <div class="codex-grid">${trialHtml}</div>
      `;

      passportBody.querySelectorAll('.outfit-pick-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (app.thirdPerson && app.thirdPerson.setOutfit) {
            app.thirdPerson.setOutfit(btn.dataset.outfit);
            renderPassportContent();
          }
        });
      });
      const openPrintBtn = document.getElementById('btn-passport-open-printing');
      if (openPrintBtn) {
        openPrintBtn.addEventListener('click', () => {
          if (passportModal) passportModal.classList.add('hidden');
          if (app.printingPress && app.printingPress.open) app.printingPress.open(true);
        });
      }
      passportBody.querySelectorAll('.trial-go-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const hid = btn.dataset.hall;
          if (passportModal) passportModal.classList.add('hidden');
          if (app.qinggongTrial && app.qinggongTrial.startTrial) {
            app.qinggongTrial.startTrial(hid);
          }
        });
      });
    } else {
      if (!quizRun) {
        startQuizChallenge();
        return;
      }
      if (quizRun.index >= quizRun.items.length) {
        const msg = quizRun.score === 5 ? '五题全中 · 博古通今！' : (quizRun.score >= 3 ? '佳绩可嘉 · 已入殿堂' : '再游长河 · 温故知新');
        passportBody.innerHTML = `
          <div class="quiz-summary">
            <div class="quiz-summary-seal">${quizRun.score}/5</div>
            <h3>${msg}</h3>
            <p>本次「博物雅试」答对 ${quizRun.score} / 5 题。所有答对的遗珍均已同步收入《十朝拾遗印谱》！</p>
            <button id="btn-quiz-restart" class="btn-plaque-sm" type="button">再试五题</button>
          </div>
        `;
        const rst = document.getElementById('btn-quiz-restart');
        if (rst) rst.addEventListener('click', () => startQuizChallenge());
        return;
      }
      const item = quizRun.items[quizRun.index];
      const hall = app.halls.find((h) => h.id === item.hallId);
      passportBody.innerHTML = `
        <div class="challenge-card">
          <div class="challenge-meta">
            <span>第 ${quizRun.index + 1} / 5 题</span>
            <span>${hall ? `${hall.num}·${hall.shortName}` : ''} · ${item.name}</span>
          </div>
          <h3 class="challenge-q">${item.quiz.q}</h3>
          <div class="challenge-opts">
            ${item.quiz.options.map((opt, idx) => {
              let cls = 'quiz-opt';
              if (quizRun.answered) {
                if (idx === item.quiz.answer) cls += ' correct';
                else if (idx === quizRun.chosen) cls += ' wrong';
              }
              return `<button class="${cls}" data-copt="${idx}" type="button" ${quizRun.answered ? 'disabled' : ''}>
                <span class="opt-key">${['甲', '乙', '丙'][idx] || idx + 1}</span><span>${opt}</span>
              </button>`;
            }).join('')}
          </div>
          ${quizRun.answered ? `
            <div class="quiz-explain${quizRun.chosen === item.quiz.answer ? '' : ' wrong'}">
              ${quizRun.chosen === item.quiz.answer ? '【回答正确】' : '【略差一筹】'}${item.quiz.explain}
            </div>
            <div class="challenge-foot">
              <button id="btn-challenge-next" class="btn-plaque-sm" type="button">${quizRun.index === 4 ? '查看成绩' : '下一题 →'}</button>
            </div>
          ` : ''}
        </div>
      `;
      passportBody.querySelectorAll('.challenge-opts .quiz-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (quizRun.answered) return;
          const ci = Number(btn.dataset.copt);
          quizRun.answered = true;
          quizRun.chosen = ci;
          if (ci === item.quiz.answer) {
            quizRun.score++;
            state.collected[item.id] = true;
            state.solved[item.id] = true;
            saveState(state);
            if (app.audio && app.audio.playChime) app.audio.playChime('solve');
            updateGlobalCounters();
          } else {
            if (app.audio && app.audio.playChime) app.audio.playChime('wrong');
          }
          renderPassportContent();
        });
      });
      const nextBtn = document.getElementById('btn-challenge-next');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          quizRun.index++;
          quizRun.answered = false;
          quizRun.chosen = -1;
          renderPassportContent();
        });
      }
    }
  }

  function openPassport(tab = 'codex') {
    currentPassportTab = tab;
    if (passportModal) passportModal.classList.remove('hidden');
    if (relicModal) relicModal.classList.add('hidden');
    updateGlobalCounters();
    renderPassportContent();
  }

  if (passportBtn) passportBtn.addEventListener('click', () => openPassport('codex'));
  if (passportClose) passportClose.addEventListener('click', () => passportModal && passportModal.classList.add('hidden'));
  passportTabs.forEach((t) => {
    t.addEventListener('click', () => {
      currentPassportTab = t.dataset.ptab || 'codex';
      if (currentPassportTab === 'challenge' && (!quizRun || quizRun.index >= 5)) startQuizChallenge();
      else renderPassportContent();
    });
  });

  function closeModals() {
    if (relicModal) relicModal.classList.add('hidden');
    if (passportModal) passportModal.classList.add('hidden');
    if (app.relicStudio && app.relicStudio.hide) app.relicStudio.hide();
    activeRelicModalId = null;
  }

  // Close modals on Escape or backdrop click
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModals();
      if (app.dougongLab && app.dougongLab.close) app.dougongLab.close();
      if (app.printingPress && app.printingPress.close) app.printingPress.close();
      if (app.nightWalk && app.nightWalk.closeSageModal) app.nightWalk.closeSageModal();
    }
  });
  [relicModal, passportModal].forEach((m) => {
    if (!m) return;
    m.addEventListener('click', (e) => {
      if (e.target === m) closeModals();
    });
  });

  return {
    isSolved: (id) => !!state.solved[id],
    isCollected: (id) => !!state.collected[id],
    updateGlobalCounters,
    onHallLoaded(hall, idx, relicEntries = []) {
      currentHall = hall;
      activeRelicEntries = relicEntries;

      const isRiver = hall.id === 'timeriver';
      if (riverHud) riverHud.classList.toggle('hidden', !isRiver);
      if (timeRiverBtn) timeRiverBtn.classList.toggle('active', isRiver);

      // Rebuild floating 3D relic screen badges
      relicBadges = [];
      if (relicsLayer) {
        relicsLayer.innerHTML = '';
        relicEntries.forEach((entry) => {
          const el = document.createElement('button');
          el.type = 'button';
          el.className = `relic-badge${state.solved[entry.relic.id] ? ' solved' : ''}`;
          el.innerHTML = `
            <span class="relic-badge-dot" aria-hidden="true"></span>
            <span class="relic-badge-name">${entry.relic.name}</span>
            <span class="relic-badge-state">${state.solved[entry.relic.id] ? `${SVG_ICON_CHECK}已入印谱` : `${SVG_ICON_SPARK}点击寻访`}</span>
          `;
          el.addEventListener('click', (e) => {
            e.stopPropagation();
            const inWalk = !!((app.thirdPerson && app.thirdPerson.isActive()) || (app.nightWalk && app.nightWalk.isActive()));
            openRelicModal(entry.relic.id, !inWalk);
          });
          relicsLayer.appendChild(el);
          relicBadges.push({ entry, el });
        });
      }

      if (isRiver) {
        const ctrl = app.getTimeRiverController && app.getTimeRiverController();
        if (ctrl) renderDockCard(ctrl.getActiveStop(), ctrl.getU(), TIME_RIVER_STOPS.indexOf(ctrl.getActiveStop()));
      }
      updateGlobalCounters();
      return relicBadges;
    },
    onTimeRiverStopChange(stop, u, idx) {
      renderDockCard(stop, u, idx);
    },
    updateCompassDistances(targetPos) {
      if (!targetPos || !compassList || !activeRelicEntries.length) return;
      activeRelicEntries.forEach((entry) => {
        const span = compassList.querySelector(`[data-dist-id="${entry.relic.id}"]`);
        if (span) span.textContent = `${Math.round(targetPos.distanceTo(entry.worldPos))}m`;
      });
    },
    openRelic: openRelicModal,
    answerQuiz: answerRelicQuiz,
    openPassport,
    closeModals,
    getState: () => ({ collected: { ...state.collected }, solved: { ...state.solved }, solvedCount: solvedCount(), rank: getCuratorRank(solvedCount()) }),
    getProgressSummary: () => ({ rankTitle: getCuratorRank(solvedCount()).title, solved: solvedCount(), total: ALL_RELICS.length }),
    getBadgeEntries: () => relicBadges
  };
}
