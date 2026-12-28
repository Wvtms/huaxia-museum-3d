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

  // V34.0 World-space expanding golden stern wake ring pool
  const wakeGroup = new THREE.Group();
  wakeGroup.name = 'v34-river-stern-wakes';
  wakeGroup.visible = false;
  scene.add(wakeGroup);
  const wakeGeo = new THREE.RingGeometry(0.95, 1.48, 24).rotateX(-Math.PI / 2);
  const wakePool = Array.from({ length: 10 }, () => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffe4a8, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(wakeGeo, mat);
    mesh.visible = false;
    wakeGroup.add(mesh);
    return { mesh, mat, life: 0, maxLife: 1.35 };
  });
  const gtaoExcludes = [
    ...wakePool.map((w) => w.mesh),
    prowAvatar.disc,
    ...(prowAvatar.lanternHalo ? [prowAvatar.lanternHalo] : [])
  ];

  let wakeCooldown = 0;
  let oarAudioCooldown = 0;
  let wakeCursor = 0;
  let builtStopBtns = false;
  let lastActiveStopIdx = -1;
  let lastDockableId = '';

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
      stopsWrap: document.getElementById('er-stops'),
      promptBtn: document.getElementById('tp-interact-prompt'),
      promptTitle: document.getElementById('tp-prompt-title'),
      promptSub: document.getElementById('tp-prompt-sub')
    };
  }

  function ensureCruiseStops(tr) {
    if (builtStopBtns || !tr || !Array.isArray(tr.stops)) return;
    const dom = getDom();
    if (!dom.stopsWrap) return;
    dom.stopsWrap.innerHTML = '';
    tr.stops.forEach((s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'er-stop-btn';
      btn.dataset.stopU = String(s.u);
      btn.dataset.hallId = s.hallId;
      btn.title = `${s.dynasty} · ${s.title}`;
      btn.setAttribute('aria-label', `${s.dynasty} ${s.title}`);
      btn.textContent = s.seal;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const curTr = app.getTimeRiverController && app.getTimeRiverController();
        if (!curTr) return;
        if (Math.abs(curTr.getU() - s.u) <= DOCK_RANGE_U) {
          dockNearest();
        } else {
          curTr.setAutoSail(false);
          curTr.setU(s.u, false);
          if (curTr.setSailActivity) curTr.setSailActivity(1.1);
          if (app.audio && app.audio.playChime) app.audio.playChime('dock');
        }
      });
      dom.stopsWrap.appendChild(btn);
    });
    builtStopBtns = true;
    lastActiveStopIdx = -1;
    lastDockableId = '';
  }

  function clearWakePool() {
    for (let i = 0; i < wakePool.length; i++) {
      wakePool[i].life = 0;
      wakePool[i].mesh.visible = false;
      wakePool[i].mat.opacity = 0;
    }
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
        ensureCruiseStops(tr);
        if (dom.stopsWrap && Array.isArray(tr.stops)) {
          const nearIdx = tr.stops.findIndex((s) => s.hallId === stop.hallId);
          const near = Math.abs(u - stop.u) <= DOCK_RANGE_U;
          const curDockId = near ? stop.hallId : '';
          if (nearIdx !== lastActiveStopIdx || curDockId !== lastDockableId) {
            lastActiveStopIdx = nearIdx;
            lastDockableId = curDockId;
            const btns = dom.stopsWrap.querySelectorAll('.er-stop-btn');
            btns.forEach((b, bi) => {
              b.classList.toggle('active', bi === nearIdx);
              b.classList.toggle('dockable', near && b.dataset.hallId === curDockId);
            });
          }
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
    if (app.audio && app.audio.playPortalTransition) app.audio.playPortalTransition(true);
    else if (app.audio && app.audio.playChime) app.audio.playChime('dock');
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
    wakeGroup.visible = active;
    if (active) {
      velU = 0;
      wakeCooldown = 0;
      oarAudioCooldown = 0;
      yawOffset = DEFAULT_YAW_OFFSET;
      camPitch = DEFAULT_PITCH;
      desiredDist = DEFAULT_DIST;
      curDist = DEFAULT_DIST;
      attachProwRanger();
      const tr = app.getTimeRiverController && app.getTimeRiverController();
      if (tr) {
        tr.setAutoSail(false);
        ensureCruiseStops(tr);
        computeCamera(0.016, true);
        syncHud(tr);
      }
    } else {
      velU = 0;
      dockableStop = null;
      clearWakePool();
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

      // Couple sailing velocity + auto-cruise distance to boat oars, lantern pitch, wakes & oar audio
      const autoCruiseDist = Math.abs((tr.getTargetU ? tr.getTargetU() : tr.getU()) - tr.getU());
      const sailSpeedNorm = THREE.MathUtils.clamp(Math.abs(velU) / BASE_SAIL_SPEED + autoCruiseDist * 14, 0, 1.8);
      if (tr.setSailActivity) tr.setSailActivity(sailSpeedNorm);

      // Step world-space golden stern wake rings
      for (let i = 0; i < wakePool.length; i++) {
        const w = wakePool[i];
        if (w.life > 0) {
          w.life = Math.max(0, w.life - dt);
          const p = 1 - w.life / w.maxLife;
          const sc = THREE.MathUtils.lerp(0.62, 2.75, 1 - Math.pow(1 - p, 2.0));
          w.mesh.scale.setScalar(sc);
          w.mat.opacity = (1 - p) * 0.42;
          w.mesh.visible = w.life > 0.005;
        }
      }
      if (sailSpeedNorm > 0.12 && tr.boatPos) {
        tr.getBoatForward(tmpFwd);
        wakeCooldown -= dt;
        if (wakeCooldown <= 0) {
          const w = wakePool[wakeCursor % wakePool.length];
          wakeCursor++;
          w.mesh.position.set(tr.boatPos.x - tmpFwd.x * 4.5, 0.14, tr.boatPos.z - tmpFwd.z * 4.5);
          w.life = w.maxLife;
          w.mesh.scale.setScalar(0.62);
          w.mat.opacity = 0.42;
          w.mesh.visible = true;
          wakeCooldown = isBoost ? 0.15 : 0.24;
        }
      }

      // Procedural wooden oar water-stroke sound
      oarAudioCooldown -= dt;
      if (sailSpeedNorm > 0.18 && oarAudioCooldown <= 0) {
        if (app.audio && app.audio.playOarStroke) app.audio.playOarStroke(isBoost);
        oarAudioCooldown = isBoost ? 0.44 : 0.68;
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
    getGtaoExcludes: () => gtaoExcludes,
    getWakePoolCount: () => wakePool.length,
    getActiveWakeCount: () => wakePool.reduce((acc, w) => acc + (w.life > 0 ? 1 : 0), 0),
    setBoost: (v) => { boostLocked = !!v; },
    syncOutfit: (id) => { if (prowAvatar.setOutfit && id) prowAvatar.setOutfit(id); }
  };
}
