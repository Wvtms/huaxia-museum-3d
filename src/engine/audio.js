export function createAudioEngine() {
  let audioCtx = null;
  let masterGain = null;
  let rainGain = null;
  let ambSource = null;
  let ambBuffer = null;
  let loadingAmb = false;
  let isPlaying = false;
  let manualMuted = false;
  let currentRain = 0.0;
  let timer = null;
  const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];

  function ensureContext() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.0001;
      masterGain.connect(audioCtx.destination);

      // Gentle filtered rain/wind ambience layer
      const bufSize = audioCtx.sampleRate * 2;
      const noiseBuf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = data[i];
      }
      const noiseSrc = audioCtx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      noiseSrc.loop = true;
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'bandpass';
      lp.frequency.value = 820;
      lp.Q.value = 0.55;
      rainGain = audioCtx.createGain();
      rainGain.gain.value = 0.0;
      noiseSrc.connect(lp);
      lp.connect(rainGain);
      rainGain.connect(masterGain);
      noiseSrc.start();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return true;
  }

  async function loadAmbience() {
    if (ambBuffer || loadingAmb || !audioCtx) return;
    loadingAmb = true;
    try {
      const res = await fetch('./assets/audio/palace_ambience.wav');
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      ambBuffer = await audioCtx.decodeAudioData(arr);
      if (isPlaying && !ambSource) startAmbienceBuffer();
    } catch (e) {
      /* offline synth fallback handles audio if decode fails */
    } finally {
      loadingAmb = false;
    }
  }

  function startAmbienceBuffer() {
    if (!audioCtx || !ambBuffer || ambSource) return;
    ambSource = audioCtx.createBufferSource();
    ambSource.buffer = ambBuffer;
    ambSource.loop = true;
    const bedGain = audioCtx.createGain();
    bedGain.gain.value = 0.52;
    ambSource.connect(bedGain);
    bedGain.connect(masterGain);
    ambSource.start();
  }

  function pluck() {
    if (!audioCtx || !masterGain || !isPlaying) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = notes[Math.floor(Math.random() * notes.length)] * (Math.random() > 0.6 ? 0.5 : 1);
    const now = audioCtx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 3.1);
  }

  const BELL_NOTES = [
    { solfege: '宫', pitch: 'C4', freq: 261.63 },
    { solfege: '商', pitch: 'D4', freq: 293.66 },
    { solfege: '角', pitch: 'E4', freq: 329.63 },
    { solfege: '徵', pitch: 'G4', freq: 392.00 },
    { solfege: '羽', pitch: 'A4', freq: 440.00 },
    { solfege: '高宫', pitch: 'C5', freq: 523.25 },
    { solfege: '高商', pitch: 'D5', freq: 587.33 },
    { solfege: '高角', pitch: 'E5', freq: 659.25 }
  ];

  function updateUI() {
    const btn = document.getElementById('btn-audio');
    if (btn) {
      btn.classList.toggle('active', isPlaying);
      btn.setAttribute('aria-pressed', String(isPlaying));
      const txt = btn.querySelector('.btn-label-text');
      if (txt) txt.textContent = isPlaying ? '雅乐·开' : '雅乐';
      else btn.textContent = isPlaying ? '雅乐·开' : '雅乐';
    }
    const coverBtn = document.getElementById('btn-cover-audio');
    if (coverBtn) {
      coverBtn.classList.toggle('active', isPlaying);
      coverBtn.setAttribute('aria-pressed', String(isPlaying));
      const label = coverBtn.querySelector('.cover-action-text');
      if (label) label.textContent = isPlaying ? '雅乐 · 开' : '雅乐';
    }
  }

  function applyRainTarget() {
    if (!audioCtx || !rainGain) return;
    const now = audioCtx.currentTime;
    const target = isPlaying ? (currentRain > 0.1 ? 0.32 : 0.05) : 0.0;
    rainGain.gain.cancelScheduledValues(now);
    rainGain.gain.setTargetAtTime(target, now, 0.35);
  }

  function start(fadeSeconds = 1.6) {
    try {
      if (!ensureContext()) return;
      isPlaying = true;
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
      masterGain.gain.linearRampToValueAtTime(0.85, now + fadeSeconds);
      loadAmbience();
      if (ambBuffer && !ambSource) startAmbienceBuffer();
      if (!timer) {
        pluck();
        timer = setInterval(pluck, 5200);
      }
      applyRainTarget();
      updateUI();
    } catch (e) { /* ignore autoplay restriction */ }
  }

  function stop(fadeSeconds = 0.45) {
    isPlaying = false;
    if (timer) { clearInterval(timer); timer = null; }
    if (audioCtx && masterGain) {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + fadeSeconds);
    }
    applyRainTarget();
    updateUI();
  }

  function strikeBell(noteIdx, velocity = 1.0) {
    try {
      if (!ensureContext() || !audioCtx) return false;
      const note = BELL_NOTES[Math.max(0, Math.min(BELL_NOTES.length - 1, noteIdx))];
      const now = audioCtx.currentTime;
      const f = note.freq;
      const vel = Math.max(0.25, Math.min(1.4, velocity));

      // Dual-tone Zenghouyi bronze Bianzhong synthesis (正鼓基频 + 侧鼓小三度 + 金石高泛音 + 木槌瞬态)
      const partials = [
        { freq: f, type: 'sine', amp: 0.22 * vel, dur: 3.2, atk: 0.008 },
        { freq: f * 1.20, type: 'sine', amp: 0.042 * vel, dur: 1.9, atk: 0.012 },
        { freq: f * 2.003, type: 'triangle', amp: 0.055 * vel, dur: 1.65, atk: 0.006 },
        { freq: f * 2.76, type: 'sine', amp: 0.048 * vel, dur: 0.95, atk: 0.004 },
        { freq: f * 5.15, type: 'sine', amp: 0.025 * vel, dur: 0.18, atk: 0.002 }
      ];
      partials.forEach((p) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = p.type;
        osc.frequency.setValueAtTime(p.freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(p.amp, now + p.atk);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + p.dur + 0.05);
      });
      return true;
    } catch (e) {
      return false;
    }
  }

  function playFireworkSound() {
    if (manualMuted) return;
    try {
      if (!ensureContext() || !audioCtx) return;
      const now = audioCtx.currentTime;
      // Soft booming launch resonance
      const sub = audioCtx.createOscillator();
      const sg = audioCtx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(145, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.48);
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      sub.connect(sg); sg.connect(audioCtx.destination);
      sub.start(now); sub.stop(now + 0.58);

      // Shimmering star-rain sparkle
      [1046.5, 1318.5, 1567.98].forEach((fr, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine';
        const t0 = now + 0.14 + i * 0.07;
        o.frequency.value = fr;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.026, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.72);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(t0); o.stop(t0 + 0.75);
      });
    } catch (e) { /* ignore autoplay restrictions */ }
  }

  function playWoodLock(step = 0) {
    try {
      if (!ensureContext() || !audioCtx) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      const base = 195 + step * 32;
      osc.frequency.setValueAtTime(base * 1.45, now);
      osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + 0.085);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch (e) { /* ignore */ }
  }

  function playQuakePulse() {
    try {
      if (!ensureContext() || !audioCtx) return;
      const now = audioCtx.currentTime;
      const sub = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(64, now);
      sub.frequency.linearRampToValueAtTime(38, now + 0.65);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.14, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      sub.connect(g);
      g.connect(audioCtx.destination);
      sub.start(now);
      sub.stop(now + 0.9);
    } catch (e) { /* ignore */ }
  }

  return {
    BELL_NOTES,
    strikeBell,
    playFireworkSound,
    playWoodLock,
    playQuakePulse,
    toggle() {
      if (!isPlaying) {
        manualMuted = false;
        start(0.9);
      } else {
        manualMuted = true;
        stop(0.35);
      }
    },
    fadeInOnEnter() {
      if (!manualMuted && !isPlaying) start(1.8);
    },
    setAtmosphere(timeKey) {
      currentRain = timeKey === 'rain_night' ? 1.0 : 0.0;
      applyRainTarget();
    },
    playChime(type = 'discover') {
      if (manualMuted) return;
      try {
        if (!ensureContext() || !audioCtx || !masterGain) return;
        const seqMap = {
          discover: [523.25, 659.25, 783.99],
          solve: [523.25, 587.33, 659.25, 783.99, 1046.5],
          dock: [392.0, 523.25],
          wrong: [293.66, 261.63]
        };
        const freqs = seqMap[type] || seqMap.discover;
        const baseNow = audioCtx.currentTime;
        freqs.forEach((f, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = type === 'wrong' ? 'sine' : 'triangle';
          osc.frequency.value = f;
          const t0 = baseNow + idx * (type === 'solve' ? 0.095 : 0.11);
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.exponentialRampToValueAtTime(type === 'wrong' ? 0.045 : 0.065, t0 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.45);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(t0);
          osc.stop(t0 + 1.5);
        });
      } catch (e) { /* ignore autoplay restrictions in headless mode */ }
    },
    playQinggong(tier = 1) {
      if (manualMuted) return;
      try {
        if (!ensureContext() || !audioCtx) return;
        const baseNow = audioCtx.currentTime;
        const seq = tier === 2 ? [659.25, 880.0, 1174.66] : (tier === 3 ? [523.25, 659.25] : [587.33, 783.99]);
        seq.forEach((f, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = tier === 3 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(f, baseNow + idx * 0.045);
          osc.frequency.exponentialRampToValueAtTime(f * (tier === 2 ? 1.06 : 1.03), baseNow + idx * 0.045 + 0.24);
          gain.gain.setValueAtTime(0.0001, baseNow + idx * 0.045);
          gain.gain.exponentialRampToValueAtTime(tier === 3 ? 0.032 : 0.045, baseNow + idx * 0.045 + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, baseNow + idx * 0.045 + (tier === 2 ? 0.48 : 0.30));
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(baseNow + idx * 0.045);
          osc.stop(baseNow + idx * 0.045 + 0.52);
        });
        // Airy highpass-filtered noise whoosh
        const dur = tier === 2 ? 0.36 : (tier === 3 ? 0.16 : 0.22);
        const len = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
        const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const hp = audioCtx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(tier === 2 ? 1100 : (tier === 3 ? 1600 : 850), baseNow);
        const ng = audioCtx.createGain();
        ng.gain.setValueAtTime(0.0001, baseNow);
        ng.gain.exponentialRampToValueAtTime(tier === 2 ? 0.055 : 0.035, baseNow + 0.03);
        ng.gain.exponentialRampToValueAtTime(0.0001, baseNow + dur);
        src.connect(hp);
        hp.connect(ng);
        ng.connect(audioCtx.destination);
        src.start(baseNow);
        src.stop(baseNow + dur + 0.02);
      } catch (e) { /* ignore autoplay restrictions in headless mode */ }
    },
    playDash() {
      if (manualMuted) return;
      try {
        if (!ensureContext() || !audioCtx) return;
        const t0 = audioCtx.currentTime;
        [440.0, 659.25, 987.77].forEach((f, i) => {
          const osc = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, t0 + i * 0.025);
          osc.frequency.exponentialRampToValueAtTime(f * 1.12, t0 + 0.24);
          g.gain.setValueAtTime(0.0001, t0 + i * 0.025);
          g.gain.exponentialRampToValueAtTime(0.038, t0 + i * 0.025 + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
          osc.connect(g); g.connect(audioCtx.destination);
          osc.start(t0 + i * 0.025); osc.stop(t0 + 0.30);
        });
      } catch (e) { /* ignore */ }
    },
    playRingPass(comboIdx = 0, isFinal = false) {
      if (manualMuted) return;
      try {
        if (!ensureContext() || !audioCtx) return;
        const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
        const baseNow = audioCtx.currentTime;
        const notes = isFinal
          ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
          : [scale[comboIdx % scale.length], scale[(comboIdx + 2) % scale.length]];
        notes.forEach((f, idx) => {
          const osc = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          osc.type = 'triangle';
          const st = baseNow + idx * (isFinal ? 0.075 : 0.055);
          osc.frequency.setValueAtTime(f, st);
          g.gain.setValueAtTime(0.0001, st);
          g.gain.exponentialRampToValueAtTime(isFinal ? 0.07 : 0.055, st + 0.016);
          g.gain.exponentialRampToValueAtTime(0.0001, st + (isFinal ? 1.35 : 0.75));
          osc.connect(g); g.connect(audioCtx.destination);
          osc.start(st); osc.stop(st + 1.4);
        });
      } catch (e) { /* ignore */ }
    },
    playPrintStep(step = 'place') {
      if (manualMuted) return;
      try {
        if (!ensureContext() || !audioCtx) return;
        const t0 = audioCtx.currentTime;
        if (step === 'place') {
          const osc = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(1180, t0);
          osc.frequency.exponentialRampToValueAtTime(620, t0 + 0.075);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.006);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
          osc.connect(g); g.connect(audioCtx.destination);
          osc.start(t0); osc.stop(t0 + 0.12);
        } else if (step === 'ink') {
          const dur = 0.26;
          const len = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
          const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
          const src = audioCtx.createBufferSource();
          src.buffer = buf;
          const bp = audioCtx.createBiquadFilter();
          bp.type = 'bandpass'; bp.frequency.value = 620; bp.Q.value = 1.4;
          const g = audioCtx.createGain();
          g.gain.value = 0.055;
          src.connect(bp); bp.connect(g); g.connect(audioCtx.destination);
          src.start(t0); src.stop(t0 + dur + 0.02);
        } else {
          [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
            const osc = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            osc.type = 'triangle';
            const st = t0 + idx * 0.08;
            osc.frequency.setValueAtTime(f, st);
            g.gain.setValueAtTime(0.0001, st);
            g.gain.exponentialRampToValueAtTime(0.06, st + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, st + 1.1);
            osc.connect(g); g.connect(audioCtx.destination);
            osc.start(st); osc.stop(st + 1.15);
          });
        }
      } catch (e) { /* ignore */ }
    },
    playFootstep(isSprint = false) {
      if (manualMuted || !isPlaying) return;
      try {
        if (!ensureContext() || !audioCtx) return;
        const t0 = audioCtx.currentTime;
        // Subtle bluestone / timber heel-toe tap (non-fatiguing low gain)
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'triangle';
        const baseF = (isSprint ? 156 : 128) + (Math.random() - 0.5) * 22;
        osc.frequency.setValueAtTime(baseF * 1.35, t0);
        osc.frequency.exponentialRampToValueAtTime(baseF * 0.58, t0 + 0.055);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(isSprint ? 0.032 : 0.020, t0 + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.070);
        osc.connect(g); g.connect(audioCtx.destination);
        osc.start(t0); osc.stop(t0 + 0.075);
      } catch (e) { /* ignore */ }
    },
    playOarStroke(isBoost = false) {
      if (manualMuted || !isPlaying) return;
      try {
        if (!ensureContext() || !audioCtx) return;
        const t0 = audioCtx.currentTime;
        const dur = isBoost ? 0.30 : 0.38;
        const len = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
        const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          const env = Math.sin((i / len) * Math.PI);
          d[i] = (Math.random() * 2 - 1) * env * env;
        }
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const bp = audioCtx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(isBoost ? 640 : 480, t0);
        bp.frequency.exponentialRampToValueAtTime(280, t0 + dur);
        bp.Q.value = 1.25;
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(isBoost ? 0.042 : 0.026, t0);
        src.connect(bp); bp.connect(g); g.connect(audioCtx.destination);
        src.start(t0); src.stop(t0 + dur + 0.02);
      } catch (e) { /* ignore */ }
    },
    playPortalTransition(toHall = true) {
      if (manualMuted) return;
      try {
        if (!ensureContext() || !audioCtx) return;
        const t0 = audioCtx.currentTime;
        const chord = toHall ? [392.0, 523.25, 659.25, 783.99] : [659.25, 523.25, 392.0, 587.33];
        chord.forEach((f, idx) => {
          const osc = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          osc.type = 'sine';
          const st = t0 + idx * 0.065;
          osc.frequency.setValueAtTime(f, st);
          osc.frequency.exponentialRampToValueAtTime(f * (toHall ? 1.015 : 0.988), st + 0.85);
          g.gain.setValueAtTime(0.0001, st);
          g.gain.exponentialRampToValueAtTime(0.045, st + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, st + 0.95);
          osc.connect(g); g.connect(audioCtx.destination);
          osc.start(st); osc.stop(st + 1.0);
        });
      } catch (e) { /* ignore */ }
    },
    isPlaying: () => isPlaying
  };
}

