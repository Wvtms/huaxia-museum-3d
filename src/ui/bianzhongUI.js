/**
 * V29.0 「礼乐中华 · 曾侯乙双层青铜编钟互动演奏台」
 * - 8 custom inline SVG hanging bronze Yongzhong bells scaled by pitch (宫·商·角·徵·羽·高宫·高商·高角)
 * - 3 historical play-along scores with Free Play / Follow-Along / Auto-Perform modes
 * - Completing a score triggers celebratory 3D palace fireworks & calligraphy banner
 */
const MELODIES = [
  {
    id: 'chunjiang',
    title: '《春江花月夜 · 夕阳箫鼓》',
    dynasty: '盛唐江南雅韵',
    bpm: 112,
    notes: [2, 3, 4, 5, 4, 3, 2, 1, 0, 1, 2, 0]
  },
  {
    id: 'yangguan',
    title: '《阳关三叠 · 渭城朝雨》',
    dynasty: '汉唐丝路古曲',
    bpm: 102,
    notes: [4, 5, 4, 3, 2, 3, 4, 2, 1, 2, 0, 0]
  },
  {
    id: 'molihua',
    title: '《茉莉花 · 乾隆鲜花调》',
    dynasty: '明清传世名曲',
    bpm: 118,
    notes: [2, 2, 3, 4, 5, 5, 4, 3, 3, 4, 3, 2, 1, 2]
  }
];

function bellSvg(idx) {
  // Progressive bronze bell silhouette (larger on left low pitch, sleeker on right high pitch)
  const w = 68 - idx * 3.6;
  const h = 88 - idx * 4.6;
  return `
    <svg class="bz-bell-svg" viewBox="0 0 80 108" width="${w.toFixed(1)}" height="${h.toFixed(1)}" aria-hidden="true">
      <defs>
        <linearGradient id="bzGrad${idx}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#8b6f38"/>
          <stop offset="32%" stop-color="#c9a252"/>
          <stop offset="68%" stop-color="#5d4823"/>
          <stop offset="100%" stop-color="#2e2310"/>
        </linearGradient>
        <linearGradient id="bzJade${idx}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3c6e5c" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#192820" stop-opacity="0.6"/>
        </linearGradient>
      </defs>
      <!-- Suspension hook & Yong shank -->
      <rect x="37" y="0" width="6" height="14" rx="1" fill="#d9b466"/>
      <rect x="34" y="10" width="12" height="18" rx="1.5" fill="url(#bzGrad${idx})" stroke="#f1d082" stroke-width="0.9"/>
      <circle cx="40" cy="19" r="3.2" fill="#23190a" stroke="#e4c070" stroke-width="0.8"/>
      <!-- Bell body (合瓦形) -->
      <path d="M22 28 L58 28 L66 86 Q40 98 14 86 Z" fill="url(#bzGrad${idx})" stroke="#f0cd7e" stroke-width="1.4"/>
      <path d="M24 31 L56 31 L63 83 Q40 94 17 83 Z" fill="url(#bzJade${idx})" opacity="0.45"/>
      <!-- Decorative bronze nipples (枚乳纹) -->
      <g fill="#f3d68e" opacity="0.88">
        <circle cx="30" cy="40" r="2.2"/><circle cx="50" cy="40" r="2.2"/>
        <circle cx="29" cy="49" r="2.2"/><circle cx="51" cy="49" r="2.2"/>
        <circle cx="28" cy="58" r="2.2"/><circle cx="52" cy="58" r="2.2"/>
        <circle cx="27" cy="67" r="2.1"/><circle cx="53" cy="67" r="2.1"/>
      </g>
      <!-- Gu/Striking boss (正鼓遂音区) -->
      <circle cx="40" cy="79" r="7.5" fill="none" stroke="#fae2a4" stroke-width="1.2" opacity="0.85"/>
      <path d="M35 79 Q40 73 45 79 Q40 85 35 79 Z" fill="#fae2a4" opacity="0.28"/>
      <line x1="20" y1="31" x2="60" y2="31" stroke="#ffe7a6" stroke-width="1" opacity="0.7"/>
      <line x1="16" y1="84" x2="64" y2="84" stroke="#f0cd7e" stroke-width="0.9" opacity="0.6"/>
    </svg>
  `;
}

export function createBianzhongUI(app) {
  const drawer = document.getElementById('bianzhong-drawer');
  const toggleBtn = document.getElementById('btn-bianzhong');
  const closeBtn = document.getElementById('btn-close-bianzhong');
  const rack = document.getElementById('bianzhong-rack');
  const melodySelect = document.getElementById('bz-melody-select');
  const modeFreeBtn = document.getElementById('bz-mode-free');
  const modeFollowBtn = document.getElementById('bz-mode-follow');
  const autoPlayBtn = document.getElementById('bz-auto-play');
  const scoreRail = document.getElementById('bz-score-rail');
  const statusEl = document.getElementById('bz-status');
  const bellNotes = (app.audio && app.audio.BELL_NOTES) || [
    { solfege: '宫', pitch: 'C4' }, { solfege: '商', pitch: 'D4' },
    { solfege: '角', pitch: 'E4' }, { solfege: '徵', pitch: 'G4' },
    { solfege: '羽', pitch: 'A4' }, { solfege: '高宫', pitch: 'C5' },
    { solfege: '高商', pitch: 'D5' }, { solfege: '高角', pitch: 'E5' }
  ];

  let mode = 'follow'; // 'free' | 'follow'
  let activeMelodyIdx = 0;
  let stepIdx = 0;
  let autoTimer = null;
  let bellButtons = [];

  if (melodySelect) {
    melodySelect.innerHTML = MELODIES.map((m, i) =>
      `<option value="${i}">${m.title}（${m.dynasty}）</option>`
    ).join('');
  }

  function buildRack() {
    if (!rack) return;
    rack.innerHTML = bellNotes.map((n, idx) => `
      <button type="button" class="bz-bell-btn" data-idx="${idx}" aria-label="${n.solfege} (${idx + 1})">
        <span class="bz-bell-hook" aria-hidden="true"></span>
        <span class="bz-bell-body">
          ${bellSvg(idx)}
          <span class="bz-bell-ripple" aria-hidden="true"></span>
        </span>
        <span class="bz-bell-label">${n.solfege}</span>
        <span class="bz-bell-key">${idx + 1}</span>
      </button>
    `).join('');
    bellButtons = Array.from(rack.querySelectorAll('.bz-bell-btn'));
    bellButtons.forEach((btn) => {
      btn.addEventListener('click', () => strike(Number(btn.dataset.idx), true));
    });
  }

  function renderScore() {
    const mel = MELODIES[activeMelodyIdx];
    if (scoreRail && mel) {
      scoreRail.innerHTML = mel.notes.map((nIdx, i) => {
        const cls = i < stepIdx ? 'done' : (i === stepIdx && mode === 'follow' ? 'next' : '');
        return `<span class="bz-note-pill ${cls}">${bellNotes[nIdx].solfege}<em>${nIdx + 1}</em></span>`;
      }).join('');
    }
    bellButtons.forEach((btn, i) => {
      const target = mel && mode === 'follow' && stepIdx < mel.notes.length && mel.notes[stepIdx] === i;
      btn.classList.toggle('is-target', target);
    });
    if (statusEl && mel) {
      if (mode === 'free') {
        statusEl.textContent = '自由击钟：点击青铜编钟或按键盘 1–8 即兴演奏';
      } else if (stepIdx >= mel.notes.length) {
        statusEl.textContent = `「礼乐和鸣」已奏毕${mel.title}，苍穹烟花绽放！`;
      } else {
        const nextNote = mel.notes[stepIdx];
        statusEl.textContent = `跟奏提示 (${stepIdx + 1}/${mel.notes.length})：请敲击「${bellNotes[nextNote].solfege}」[${nextNote + 1}]`;
      }
    }
  }

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
    if (autoPlayBtn) {
      autoPlayBtn.classList.remove('active');
      autoPlayBtn.textContent = '自动雅奏';
    }
  }

  function triggerCelebration() {
    const mel = MELODIES[activeMelodyIdx];
    if (app.celebration && app.celebration.triggerGrandCelebration) {
      app.celebration.triggerGrandCelebration(`礼乐和鸣 · ${mel.title.replace(/[《》]/g, '').split(' ')[0]}`);
    }
  }

  function strike(idx, fromUser = true) {
    if (idx < 0 || idx >= bellNotes.length) return;
    const btn = bellButtons[idx];
    if (btn) {
      btn.classList.remove('swinging');
      // Force reflow for repeatable bell swing animation
      void btn.offsetWidth;
      btn.classList.add('swinging');
    }
    if (app.audio && app.audio.strikeBell) {
      app.audio.strikeBell(idx, 1.0);
    }
    if (fromUser && mode === 'follow') {
      const mel = MELODIES[activeMelodyIdx];
      if (stepIdx < mel.notes.length && mel.notes[stepIdx] === idx) {
        stepIdx++;
        renderScore();
        if (stepIdx >= mel.notes.length) {
          stopAuto();
          triggerCelebration();
        }
      }
    }
  }

  function setMode(nextMode) {
    stopAuto();
    mode = nextMode === 'free' ? 'free' : 'follow';
    stepIdx = 0;
    if (modeFreeBtn) modeFreeBtn.classList.toggle('active', mode === 'free');
    if (modeFollowBtn) modeFollowBtn.classList.toggle('active', mode === 'follow');
    renderScore();
  }

  function startAutoPlay() {
    if (autoTimer) { stopAuto(); return; }
    setMode('follow');
    const mel = MELODIES[activeMelodyIdx];
    const intervalMs = Math.round((60 / (mel.bpm || 110)) * 900);
    if (autoPlayBtn) {
      autoPlayBtn.classList.add('active');
      autoPlayBtn.textContent = '暂停雅奏';
    }
    const playStep = () => {
      if (stepIdx >= mel.notes.length) {
        stopAuto();
        triggerCelebration();
        return;
      }
      const n = mel.notes[stepIdx];
      strike(n, false);
      stepIdx++;
      renderScore();
    };
    playStep();
    autoTimer = setInterval(playStep, intervalMs);
  }

  function open(show) {
    if (!drawer) return;
    const willOpen = typeof show === 'boolean' ? show : drawer.classList.contains('hidden');
    if (willOpen && typeof app.closeFloatingPanels === 'function') {
      app.closeFloatingPanels('bianzhong');
    }
    if (!willOpen) stopAuto();
    drawer.classList.toggle('hidden', !willOpen);
    document.body.classList.toggle('bianzhong-open', willOpen);
    if (toggleBtn) toggleBtn.classList.toggle('active', willOpen);
    if (willOpen) renderScore();
  }

  if (toggleBtn) toggleBtn.addEventListener('click', () => open());
  if (closeBtn) closeBtn.addEventListener('click', () => open(false));
  if (melodySelect) {
    melodySelect.addEventListener('change', (e) => {
      stopAuto();
      activeMelodyIdx = Number(e.target.value) || 0;
      stepIdx = 0;
      renderScore();
    });
  }
  if (modeFreeBtn) modeFreeBtn.addEventListener('click', () => setMode('free'));
  if (modeFollowBtn) modeFollowBtn.addEventListener('click', () => setMode('follow'));
  if (autoPlayBtn) autoPlayBtn.addEventListener('click', startAutoPlay);

  buildRack();
  setMode('follow');

  return {
    open,
    close: () => open(false),
    isOpen: () => drawer ? !drawer.classList.contains('hidden') : false,
    strikeBell: (idx) => strike(idx, true),
    advanceFollowTo: (count) => {
      const mel = MELODIES[activeMelodyIdx];
      stepIdx = Math.max(0, Math.min(mel.notes.length, count));
      renderScore();
      if (bellButtons[mel.notes[Math.min(stepIdx, mel.notes.length - 1)]]) {
        const b = bellButtons[mel.notes[Math.min(stepIdx, mel.notes.length - 1)]];
        b.classList.add('swinging');
      }
    },
    setMelody(idx) {
      if (idx >= 0 && idx < MELODIES.length) {
        activeMelodyIdx = idx;
        if (melodySelect) melodySelect.value = String(idx);
        stepIdx = 0;
        renderScore();
      }
    },
    handleKey(key) {
      if (!drawer || drawer.classList.contains('hidden')) return false;
      const n = Number(key);
      if (n >= 1 && n <= 8) {
        strike(n - 1, true);
        return true;
      }
      return false;
    }
  };
}
