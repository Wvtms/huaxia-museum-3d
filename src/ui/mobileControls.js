/**
 * V31.1 Mobile & Tablet Touch Controls («触屏摇杆与双指缩放适配»)
 * - Analog floating thumbstick on bottom-left with dedicated pointerId capture
 * - Right-side circular lacquer-gold action pad (轻功跃 / 互动 E / 疾跑 / 视角切换)
 * - Auto-activates on coarse-pointer touch devices or viewports <= 1024px
 * - Zero extra WebGL contexts, zero native emoji, 100% offline
 */
export function createMobileControls(app) {
  const root = document.getElementById('mobile-controls');
  const stickZone = document.getElementById('touch-stick-zone');
  const stickKnob = document.getElementById('touch-stick-knob');
  const jumpBtn = document.getElementById('btn-touch-jump');
  const dashBtn = document.getElementById('btn-touch-dash');
  const trialBtn = document.getElementById('btn-touch-trial');
  const interactBtn = document.getElementById('btn-touch-interact');
  const interactLabel = document.getElementById('touch-interact-label');
  const sprintBtn = document.getElementById('btn-touch-sprint');
  const switchBtn = document.getElementById('btn-touch-switch');
  const switchLabel = document.getElementById('touch-switch-label');

  const input = { x: 0, y: 0, active: false };
  app.touchInput = input;

  let stickPointerId = null;
  let stickOriginX = 0;
  let stickOriginY = 0;
  const MAX_R = 38;
  let forceTouch = false;
  let lastSprint = false;

  function isTouchLayout() {
    if (forceTouch) return true;
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const hasTouch = (navigator.maxTouchPoints || 0) > 0;
    return coarse || hasTouch || window.innerWidth <= 1024;
  }

  function syncDeviceClass() {
    document.body.classList.toggle('touch-device', isTouchLayout());
  }
  syncDeviceClass();
  window.addEventListener('resize', syncDeviceClass);

  function resetStick() {
    stickPointerId = null;
    input.x = 0;
    input.y = 0;
    input.active = false;
    if (stickKnob) stickKnob.style.transform = 'translate(-50%, -50%)';
    if (stickZone) stickZone.classList.remove('active');
  }

  function updateStickFromClient(cx, cy) {
    let dx = cx - stickOriginX;
    let dy = cy - stickOriginY;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_R) {
      dx = (dx / dist) * MAX_R;
      dy = (dy / dist) * MAX_R;
    }
    input.x = dx / MAX_R;   // +1 right
    input.y = -dy / MAX_R;  // +1 forward (up)
    if (stickKnob) {
      stickKnob.style.transform = `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px))`;
    }
  }

  if (stickZone) {
    stickZone.addEventListener('pointerdown', (e) => {
      if (stickPointerId !== null) return;
      e.preventDefault();
      e.stopPropagation();
      stickPointerId = e.pointerId;
      const rect = stickZone.getBoundingClientRect();
      stickOriginX = rect.left + rect.width * 0.5;
      stickOriginY = rect.top + rect.height * 0.5;
      input.active = true;
      stickZone.classList.add('active');
      if (stickZone.setPointerCapture) {
        try { stickZone.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      }
      updateStickFromClient(e.clientX, e.clientY);
    }, { passive: false });

    stickZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== stickPointerId) return;
      e.preventDefault();
      e.stopPropagation();
      updateStickFromClient(e.clientX, e.clientY);
    }, { passive: false });

    const endStick = (e) => {
      if (e.pointerId !== stickPointerId) return;
      e.stopPropagation();
      resetStick();
    };
    stickZone.addEventListener('pointerup', endStick);
    stickZone.addEventListener('pointercancel', endStick);
    stickZone.addEventListener('lostpointercapture', resetStick);
  }

  const stopBtnPropagation = (el) => {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('pointerup', (e) => e.stopPropagation());
  };

  if (jumpBtn) {
    stopBtnPropagation(jumpBtn);
    jumpBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (app.thirdPerson && app.thirdPerson.isActive()) {
        app.thirdPerson.jump();
      }
    });
  }

  if (dashBtn) {
    stopBtnPropagation(dashBtn);
    dashBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (app.thirdPerson && app.thirdPerson.isActive() && app.thirdPerson.dash) {
        app.thirdPerson.dash();
      }
    });
  }

  if (trialBtn) {
    stopBtnPropagation(trialBtn);
    trialBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (app.thirdPerson && app.thirdPerson.isActive() && app.qinggongTrial && app.qinggongTrial.toggleTrial) {
        app.qinggongTrial.toggleTrial();
      }
    });
  }

  if (interactBtn) {
    stopBtnPropagation(interactBtn);
    interactBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (app.riverSail && app.riverSail.isActive && app.riverSail.isActive()) {
        app.riverSail.dockNearest();
      } else if (app.thirdPerson && app.thirdPerson.isActive()) {
        app.thirdPerson.interactNearest();
      } else if (app.nightWalk && app.nightWalk.isActive()) {
        app.nightWalk.approachSage();
      }
    });
  }

  if (sprintBtn) {
    stopBtnPropagation(sprintBtn);
    sprintBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const sailOn = !!(app.riverSail && app.riverSail.isActive && app.riverSail.isActive());
      if (sailOn) {
        lastSprint = !lastSprint;
        app.riverSail.setBoost(lastSprint);
        sprintBtn.classList.toggle('active', lastSprint);
      } else if (app.thirdPerson && app.thirdPerson.isActive()) {
        lastSprint = !lastSprint;
        app.thirdPerson.setSprintLocked(lastSprint);
        sprintBtn.classList.toggle('active', lastSprint);
      }
    });
  }

  if (switchBtn) {
    stopBtnPropagation(switchBtn);
    switchBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (app.thirdPerson && app.thirdPerson.isActive()) {
        if (app.nightWalk && app.nightWalk.setActive) app.nightWalk.setActive(true);
      } else if (app.nightWalk && app.nightWalk.isActive()) {
        if (app.thirdPerson && app.thirdPerson.setActive) app.thirdPerson.setActive(true);
      }
    });
  }

  window.addEventListener('blur', resetStick);

  function syncUI() {
    if (!root) return;
    const tpOn = !!(app.thirdPerson && app.thirdPerson.isActive());
    const sailOn = !!(app.riverSail && app.riverSail.isActive && app.riverSail.isActive());
    const nwOn = !!(app.nightWalk && app.nightWalk.isActive());
    const isExplore = !!(app.getAppMode && app.getAppMode() === 'explore');
    const modalOpen = !!document.querySelector('.museum-modal:not(.hidden)');
    const exploreMenuEl = document.getElementById('explore-menu-drawer');
    const exploreMenuOpen = !!(exploreMenuEl && !exploreMenuEl.classList.contains('hidden'));
    const hideAll = modalOpen || exploreMenuOpen || document.body.classList.contains('cover-active') || document.body.classList.contains('cinema-mode');
    root.classList.toggle('hidden', hideAll || (!tpOn && !nwOn && !sailOn));
    if (hideAll || (!tpOn && !nwOn && !sailOn)) {
      if (input.active) resetStick();
      return;
    }

    const sprintLabel = sprintBtn ? sprintBtn.querySelector('span') : null;
    if (sailOn) {
      if (jumpBtn) jumpBtn.style.display = 'none';
      if (dashBtn) dashBtn.style.display = 'none';
      if (trialBtn) trialBtn.style.display = 'none';
      if (switchBtn) switchBtn.style.display = 'none';
      if (sprintBtn) {
        sprintBtn.style.display = 'flex';
        if (sprintLabel) sprintLabel.textContent = '加速';
      }
      if (interactBtn && interactLabel) {
        const dock = app.riverSail.getDockableStop ? app.riverSail.getDockableStop() : null;
        interactBtn.classList.toggle('ready', !!dock);
        interactBtn.style.opacity = dock ? '1' : '0.55';
        interactLabel.textContent = dock ? '登岸' : '待渡';
      }
      return;
    }

    if (jumpBtn) jumpBtn.style.display = tpOn ? 'flex' : 'none';
    if (dashBtn) dashBtn.style.display = tpOn ? 'flex' : 'none';
    if (trialBtn) {
      trialBtn.style.display = (tpOn && !isExplore) ? 'flex' : 'none';
      trialBtn.classList.toggle('active', !!(app.qinggongTrial && app.qinggongTrial.isRunning()));
    }
    if (switchBtn) switchBtn.style.display = (tpOn && isExplore) ? 'none' : 'flex';
    if (sprintBtn) {
      sprintBtn.style.display = tpOn ? 'flex' : 'none';
      if (sprintLabel) sprintLabel.textContent = '疾跑';
    }
    if (switchLabel) switchLabel.textContent = tpOn ? '掌灯' : '游侠';

    if (interactBtn && interactLabel) {
      if (tpOn) {
        const near = app.thirdPerson.getNearestInteractable ? app.thirdPerson.getNearestInteractable() : null;
        interactBtn.classList.toggle('ready', !!near);
        interactBtn.style.opacity = near ? '1' : '0.62';
        let lbl = '互动';
        if (near) {
          if (near.type === 'sage') lbl = '拜谒';
          else if (near.type === 'relic') lbl = '鉴宝';
          else if (near.type === 'portal_river') lbl = '回长河';
          else if (near.type === 'station_trial') lbl = '试炼';
          else if (near.type === 'station_craft') lbl = '百工';
          else lbl = '考据';
        }
        interactLabel.textContent = lbl;
      } else {
        interactBtn.classList.add('ready');
        interactBtn.style.opacity = '1';
        interactLabel.textContent = '名士';
      }
    }
  }

  return {
    input,
    syncUI,
    resetStick,
    setForceTouch(v) {
      forceTouch = !!v;
      syncDeviceClass();
      syncUI();
    }
  };
}
