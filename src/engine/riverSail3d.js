import * as THREE from 'three';
import { createRangerAvatar } from '../assets/rangerAvatar.js';

/**
 * V33.0 「泛舟长河 · 第三人称时空枢纽驾舟引擎」
 *
 * Powers the River of Time hub when the user is in Third-Person Explore Mode:
 *  - Places the Ranger avatar (matching the user's equipped Dynasty Outfit) on the bow
 *    of 「太乙时光画舫」 facing downriver.
 *  - Smooth third-person over-the-stern chase camera with drag-to-look orbit offset and
 *    wheel / two-finger pinch zoom.
 *  - Inertial river sailing driven by W/S, ArrowUp/Down, or Mobile Virtual Thumbstick
 *    (app.touchInput.y), with Shift / Touch Boost acceleration.
 *  - Automatic proximity detection for all 10 Dynasty Beacon Islands (|u - stop.u| <= 0.048)
 *    driving the single floating [E] / Tap 「登岸入画」 prompt and minimalist progress HUD.
 */

const BASE_SAIL_SPEED = 0.052;
const BOOST_SAIL_SPEED = 0.105;
const DOCK_RANGE_U = 0.048;
const DEFAULT_YAW_OFFSET = 0.44;
const DEFAULT_PITCH = 0.22;
const DEFAULT_DIST = 13.4;

export function createRiverSailController(app, ctx, scene, camera) {
  let active = false;
  let currentHallId = 'timeriver';
  let velU = 0;
  let boostLocked = false;
  let yawOffset = DEFAULT_YAW_OFFSET;
  let camPitch = DEFAULT_PITCH;
  let desiredDist = DEFAULT_DIST;
  let curDist = DEFAULT_DIST;
  let smoothCamPos = new THREE.Vector3(0, 6, 118);
  let smoothLookAt = new THREE.Vector3(0, 2.5, 96);
  let attachedBoat = null;
  let dockableStop = null;
  let animTime = 0;

  // Dedicated lightweight ranger mounted on the prow of the Time River boat
  const prowAvatar = createRangerAvatar(ctx);
  prowAvatar.root.scale.setScalar(1.08);
  prowAvatar.root.visible = false;

  const tmpFwd = new THREE.Vector3();
  const tmpRight = new THREE.Vector3();
  const desiredCamPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();

  // Optional minimalist river HUD elements (gracefully no-op if DOM not yet mounted)
  function getDom() {
    return {
      bar: document.getElementById('explore-river-bar'),
      dynasty: document.getElementById('er-dynasty'),
      year: document.getElementById('er-year'),
      fill: document.getElementById('er-progress-fill'),
      promptBtn: document.getElementById('tp-interact-prompt'),
      promptTitle: document.getElementById('tp-prompt-title'),
      promptSub: document.getElementById('tp-prompt-sub')
    };
  }

  function syncOutfitFromThirdPerson() {
    if (app.thirdPerson && app.thirdPerson.getOutfit && prowAvatar.setOutfit) {
      const o = app.thirdPerson.getOutfit();
      if (o && o.id) prowAvatar.setOutfit(o.id);
    }
  }

  function attachProwRanger() {
    const tr = app.getTimeRiverController && app.getTimeRiverController();
    const boat = tr && tr.boat;
    if (!boat) return;
    if (attachedBoat && attachedBoat !== boat) {
      attachedBoat.remove(prowAvatar.root);
    }
    if (prowAvatar.root.parent !== boat) {
      boat.add(prowAvatar.root);
    }
    // Stand heroically on the open starboard-bow foredeck, clear of the mast/sail and boatman
    prowAvatar.root.position.set(-0.34, 1.05, 4.02);
    prowAvatar.root.rotation.set(0, 0.08, 0);
    if (prowAvatar.resetSpin) prowAvatar.resetSpin();
    syncOutfitFromThirdPerson();
    prowAvatar.root.visible = active;
    attachedBoat = boat;
  }

  function detachProwRanger() {
    prowAvatar.root.visible = false;
    if (attachedBoat) {
      attachedBoat.remove(prowAvatar.root);
      attachedBoat = null;
    }
  }

  function computeCamera(dt, immediate = false) {
    const tr = app.getTimeRiverController && app.getTimeRiverController();
    if (!tr || !tr.boatPos) return false;
    tr.getBoatForward(tmpFwd);
    tmpRight.set(tmpFwd.z, 0, -tmpFwd.x).normalize();

    // Rotate trailing vector horizontally by user drag yawOffset (default 3/4 starboard-quarter view)
    const baseYaw = Math.atan2(tmpFwd.x, tmpFwd.z) + yawOffset;
    const dirX = Math.sin(baseYaw);
    const dirZ = Math.cos(baseYaw);
    const clampedPitch = THREE.MathUtils.clamp(camPitch, 0.08, 0.72);
    curDist = immediate ? desiredDist : THREE.MathUtils.lerp(curDist, desiredDist, 1 - Math.exp(-dt * 10));

    const horiz = Math.cos(clampedPitch) * curDist;
    const elev = Math.sin(clampedPitch) * curDist + 1.9;

    desiredCamPos.set(
      tr.boatPos.x - dirX * horiz,
      tr.boatPos.y + elev,
      tr.boatPos.z - dirZ * horiz
    );
    desiredLook.set(
      tr.boatPos.x + tmpFwd.x * 5.6,
      tr.boatPos.y + 2.1,
      tr.boatPos.z + tmpFwd.z * 5.6
    );

    if (immediate) {
      smoothCamPos.copy(desiredCamPos);
      smoothLookAt.copy(desiredLook);
    } else {
      const k = 1 - Math.exp(-dt * 6.5);
      smoothCamPos.lerp(desiredCamPos, k);
      smoothLookAt.lerp(desiredLook, k);
    }

    camera.position.copy(smoothCamPos);
    camera.lookAt(smoothLookAt);
    return true;
  }

  function syncHud(tr) {
    const dom = getDom();
    const stop = tr ? tr.getActiveStop() : null;
    const u = tr ? tr.getU() : 0.07;

    if (dom.bar) {
      const hide = !active || document.body.classList.contains('cover-active') || document.body.classList.contains('cinema-mode');
      dom.bar.classList.toggle('hidden', hide);
      if (!hide && stop) {
        if (dom.dynasty) dom.dynasty.textContent = `${stop.dynasty} · ${stop.title}`;
        if (dom.year) dom.year.textContent = stop.year;
        if (dom.fill) {
          const pct = THREE.MathUtils.clamp(((u - 0.04) / 0.91) * 100, 0, 100);
          dom.fill.style.width = `${pct.toFixed(1)}%`;
        }
      }
    }

    const modalOpen = !!document.querySelector('.museum-modal:not(.hidden)');
    const near = !!(stop && Math.abs(u - stop.u) <= DOCK_RANGE_U);
    dockableStop = (active && near) ? stop : null;

    if (active && dom.promptBtn) {
      if (dockableStop && !modalOpen && !document.body.classList.contains('cover-active')) {
        dom.promptBtn.classList.remove('hidden');
        if (dom.promptTitle) dom.promptTitle.textContent = `登岸入画 · ${dockableStop.dynasty}`;
        if (dom.promptSub) dom.promptSub.textContent = `${dockableStop.title}（${dockableStop.year}）`;
      } else {
        dom.promptBtn.classList.add('hidden');
      }
    }
  }

  function dockNearest() {
    if (!active) return false;
    const tr = app.getTimeRiverController && app.getTimeRiverController();
    const stop = dockableStop || (tr && tr.getActiveStop && tr.getActiveStop());
    if (!stop) return false;
    if (app.audio && app.audio.playChime) app.audio.playChime('dock');
    if (app.enterHallFromRiver) {
      app.enterHallFromRiver(stop.hallId);
      return true;
    }
    return false;
  }

  function setActive(on) {
    const next = !!on && currentHallId === 'timeriver';
    active = next;
    document.body.classList.toggle('explore-river', active);
    if (active) {
      velU = 0;
      yawOffset = DEFAULT_YAW_OFFSET;
      camPitch = DEFAULT_PITCH;
      desiredDist = DEFAULT_DIST;
      curDist = DEFAULT_DIST;
      attachProwRanger();
      const tr = app.getTimeRiverController && app.getTimeRiverController();
      if (tr) {
        tr.setAutoSail(false);
        computeCamera(0.016, true);
        syncHud(tr);
      }
    } else {
      velU = 0;
      dockableStop = null;
      detachProwRanger();
      const dom = getDom();
      if (dom.bar) dom.bar.classList.add('hidden');
      if (dom.promptBtn && !(app.thirdPerson && app.thirdPerson.isActive())) {
        dom.promptBtn.classList.add('hidden');
      }
    }
  }

  return {
    onHallLoaded(hall) {
      currentHallId = hall ? hall.id : 'timeriver';
      if (currentHallId !== 'timeriver') {
        setActive(false);
        return;
      }
      if (app.getAppMode && app.getAppMode() === 'explore') {
        setActive(true);
      } else {
        setActive(false);
      }
    },

    update(dt, keysDown) {
      if (!active || currentHallId !== 'timeriver') return;
      const tr = app.getTimeRiverController && app.getTimeRiverController();
      if (!tr) return;

      animTime += dt;
      if (!attachedBoat || prowAvatar.root.parent !== tr.boat) {
        attachProwRanger();
      }

      // Forward/backward throttle from WASD, Arrows, or Mobile Thumbstick Y
      let throttle = 0;
      let steer = 0;
      if (keysDown['w'] || keysDown['arrowup']) throttle += 1;
      if (keysDown['s'] || keysDown['arrowdown']) throttle -= 1;
      if (keysDown['a'] || keysDown['arrowleft']) steer -= 1;
      if (keysDown['d'] || keysDown['arrowright']) steer += 1;
      if (app.touchInput && Math.hypot(app.touchInput.x, app.touchInput.y) > 0.08) {
        throttle += app.touchInput.y;
        steer += app.touchInput.x;
      }
      throttle = THREE.MathUtils.clamp(throttle, -1, 1);
      steer = THREE.MathUtils.clamp(steer, -1, 1);

      const isBoost = !!(keysDown['shift'] || boostLocked);
      const maxSpd = isBoost ? BOOST_SAIL_SPEED : BASE_SAIL_SPEED;
      const targetVel = throttle * maxSpd;
      velU += (targetVel - velU) * (1 - Math.exp(-dt * (Math.abs(throttle) > 0.05 ? 4.5 : 3.2)));

      if (Math.abs(velU) > 0.0004) {
        tr.nudgeU(velU * dt);
      }

      // Gentle steering yaw offset drift + auto-recenter toward 3/4 heroic bow view when sailing
      if (Math.abs(steer) > 0.05) {
        yawOffset = THREE.MathUtils.clamp(yawOffset - steer * dt * 0.95, -1.35, 1.35);
      } else if (Math.abs(throttle) > 0.1) {
        yawOffset += (DEFAULT_YAW_OFFSET - yawOffset) * (1 - Math.exp(-dt * 1.4));
      }

      // Subtle wind-swept idle animation for prow ranger
      prowAvatar.animate(dt, {
        speed: Math.min(2.2, Math.abs(velU) * 18),
        run: isBoost && Math.abs(throttle) > 0.2 ? 0.6 : 0,
        grounded: true,
        vy: 0,
        turnRate: steer * 0.5
      });

      computeCamera(dt, false);
      syncHud(tr);
    },

    applyCameraOverride() {
      if (!active) return false;
      return computeCamera(0.016, true);
    },

    handleLookDrag(dx, dy) {
      if (!active) return false;
      yawOffset = THREE.MathUtils.clamp(yawOffset - dx * 0.0052, -2.4, 2.4);
      camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.0038, 0.08, 0.72);
      computeCamera(0.016, true);
      return true;
    },

    handleWheel(deltaY) {
      if (!active) return false;
      desiredDist = THREE.MathUtils.clamp(desiredDist + deltaY * 0.012, 9.0, 28.0);
      computeCamera(0.016, true);
      return true;
    },

    setActive,
    isActive: () => active,
    dockNearest,
    getDockableStop: () => dockableStop,
    setBoost: (v) => { boostLocked = !!v; },
    syncOutfit: (id) => { if (prowAvatar.setOutfit && id) prowAvatar.setOutfit(id); }
  };
}
