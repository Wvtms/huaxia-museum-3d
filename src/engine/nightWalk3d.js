import * as THREE from 'three';
import { createRealisticFigure } from '../assets/humanoid.js';
import { addGlowHalo } from '../assets/architecture.js';
import { HALL_SAGES, HALL_WALK_ZONES, getSageByHall } from '../data/sagesData.js';

/**
 * V30.0 「掌灯漫步 · 第一人称提灯夜游与十朝名士奇遇系统」
 * - Always spawns the hall's historical sage with soft welcome beacon & clickable badge
 * - First-person Lantern Walk mode (key G): 3D hanging handheld gilded lantern swaying in camera view,
 *   warm illumination point light, WASD walk, drag-look, and click-ground golden lotus footsteps
 * - Interactive historical choice dialogue modal with persistent 「名士知音谱」 saved to localStorage
 */
const STORAGE_KEY = 'huaxia_v30_sages';

function loadSageState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore */ }
  return { befriended: {} };
}

function saveSageState(st) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) { /* ignore */ }
}

export function createNightWalkController(app, ctx, scene, camera) {
  const state = loadSageState();
  const toggleBtn = document.getElementById('btn-nightwalk');
  const walkHud = document.getElementById('nightwalk-hud');
  const walkPlaceEl = document.getElementById('nw-place');
  const walkSageBtn = document.getElementById('btn-nw-sage');
  const walkExitBtn = document.getElementById('btn-nw-exit');
  const sagesLayer = document.getElementById('sages-layer');

  const sageModal = document.getElementById('sage-modal');
  const closeSageBtn = document.getElementById('btn-close-sage');
  const sageSealEl = document.getElementById('sage-modal-seal');
  const sageNameEl = document.getElementById('sage-modal-name');
  const sageTitleEl = document.getElementById('sage-modal-title');
  const sageStampEl = document.getElementById('sage-modal-stamp');
  const sageGreetEl = document.getElementById('sage-modal-greeting');
  const sageQEl = document.getElementById('sage-modal-question');
  const sageChoicesEl = document.getElementById('sage-modal-choices');
  const sageReplyEl = document.getElementById('sage-modal-reply');

  // 1. 3D Handheld Gilded Octagonal Lantern attached to camera in First-Person mode
  const handGroup = new THREE.Group();
  handGroup.name = 'v30-handheld-lantern';
  handGroup.visible = false;
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.015, 0.56, 8),
    new THREE.MeshStandardMaterial({ color: 0x3b2216, roughness: 0.6 })
  );
  rod.position.set(0.55, -0.075, -0.87);
  rod.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(-0.14, 0.37, -0.38).normalize()
  );
  handGroup.add(rod);

  const lanternPivot = new THREE.Group();
  lanternPivot.position.set(0.48, 0.11, -1.06);
  lanternPivot.scale.setScalar(0.72);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), ctx.MAT.goldTrim);
  cord.position.y = -0.08;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.06, 8), ctx.MAT.goldTrim);
  cap.position.y = -0.18;
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.082, 0.19, 8),
    new THREE.MeshBasicMaterial({ color: 0xffd27a })
  );
  glass.position.y = -0.29;
  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.055, 0.04, 8), ctx.MAT.goldTrim);
  baseRing.position.y = -0.40;
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.11, 6), ctx.MAT.crimson);
  tassel.position.y = -0.47;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: ctx.MAT.glowTex, color: 0xff9e3c, transparent: true, opacity: 0.58,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  halo.scale.set(0.75, 0.75, 1);
  halo.position.y = -0.29;
  lanternPivot.add(cord, cap, glass, baseRing, tassel, halo);
  handGroup.add(lanternPivot);

  const handLight = new THREE.PointLight(0xffaa48, 3.6, 26, 1.35);
  handLight.position.set(0.40, 0.02, -0.88);
  handGroup.add(handLight);
  scene.add(handGroup);

  // 2. Click-to-walk Golden Lotus Footprint Marker
  const stepRingMat = new THREE.MeshBasicMaterial({
    color: 0xffdc80, transparent: true, opacity: 0.0, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const stepRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.72, 28).rotateX(-Math.PI / 2), stepRingMat);
  stepRing.visible = false;
  scene.add(stepRing);

  let active = false;
  let currentHallId = 'timeriver';
  let currentSageEntry = null;
  let sageBadgeEl = null;
  let walkZone = HALL_WALK_ZONES.qingming;
  let pos = new THREE.Vector3(0, 1.7, 20);
  let yaw = 0; // 0 looks toward -Z
  let pitch = 0.06;
  let moveTarget = null;
  let walkPhase = 0;
  let stepOpacity = 0;
  let swayPhase = 0;
  const projVec = new THREE.Vector3();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPoint = new THREE.Vector3();

  function befriendedCount() {
    return Object.keys(state.befriended).filter((k) => state.befriended[k]).length;
  }

  function updateSageBadge() {
    if (!sageBadgeEl || !currentSageEntry) return;
    const isMet = !!state.befriended[currentSageEntry.sage.id];
    sageBadgeEl.classList.toggle('befriended', isMet);
    sageBadgeEl.innerHTML = `
      <span class="sage-dot" aria-hidden="true"></span>
      <span class="sage-b-name">${currentSageEntry.sage.name}</span>
      <span class="sage-b-tag">${isMet ? '知音' : '奇遇'}</span>
    `;
  }

  function openSageModal(sage) {
    if (!sage || !sageModal) return;
    if (typeof app.closeFloatingPanels === 'function') app.closeFloatingPanels('sage');
    const isMet = !!state.befriended[sage.id];
    if (sageSealEl) sageSealEl.textContent = sage.seal;
    if (sageNameEl) sageNameEl.textContent = sage.name;
    if (sageTitleEl) sageTitleEl.textContent = sage.title;
    if (sageStampEl) sageStampEl.classList.toggle('visible', isMet);
    if (sageGreetEl) sageGreetEl.textContent = sage.greeting;
    if (sageQEl) sageQEl.textContent = sage.question;

    if (sageReplyEl) {
      if (isMet) {
        sageReplyEl.classList.remove('hidden');
        sageReplyEl.textContent = `${sage.giftNote}`;
      } else {
        sageReplyEl.classList.add('hidden');
        sageReplyEl.textContent = '';
      }
    }

    if (sageChoicesEl) {
      sageChoicesEl.innerHTML = sage.choices.map((ch, idx) =>
        `<button type="button" class="quiz-opt sage-choice-btn" data-cidx="${idx}">
          <span class="opt-key">${idx === 0 ? '甲' : '乙'}</span>
          <span>${ch.label}</span>
        </button>`
      ).join('');
      sageChoicesEl.querySelectorAll('.sage-choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ch = sage.choices[Number(btn.dataset.cidx)];
          if (!ch) return;
          sageChoicesEl.querySelectorAll('.sage-choice-btn').forEach((b) => b.classList.remove('correct'));
          btn.classList.add('correct');
          if (!state.befriended[sage.id]) {
            state.befriended[sage.id] = true;
            saveSageState(state);
          }
          if (sageStampEl) sageStampEl.classList.add('visible');
          if (sageReplyEl) {
            sageReplyEl.classList.remove('hidden');
            sageReplyEl.innerHTML = `<strong>${sage.name}回应：</strong>${ch.reply}<br/><span class="sage-gift">${sage.giftNote}</span>`;
          }
          if (app.audio && app.audio.playChime) app.audio.playChime('solve');
          updateSageBadge();
          if (app.gameplay && app.gameplay.updateGlobalCounters) app.gameplay.updateGlobalCounters();
        });
      });
    }
    sageModal.classList.remove('hidden');
  }

  function closeSageModal() {
    if (sageModal) sageModal.classList.add('hidden');
  }

  function syncHandTransform() {
    if (!handGroup.visible) return;
    handGroup.position.copy(camera.position);
    handGroup.quaternion.copy(camera.quaternion);
    lanternPivot.rotation.z = Math.sin(swayPhase * 1.9) * 0.065;
    lanternPivot.rotation.x = Math.cos(swayPhase * 1.3) * 0.04;
    const bob = Math.sin(walkPhase * 2.0) * 0.014;
    lanternPivot.position.y = 0.11 + bob;
    rod.position.y = -0.075 + bob;
  }

  function applyFirstPersonCamera() {
    camera.position.copy(pos);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw;
    camera.rotation.x = THREE.MathUtils.clamp(pitch, -0.52, 0.72);
    camera.rotation.z = 0;
    syncHandTransform();
  }

  function approachSage() {
    if (!currentSageEntry) return;
    const s = currentSageEntry.sage;
    const dx = pos.x - s.pos[0];
    const dz = pos.z - s.pos[2];
    const len = Math.max(0.01, Math.hypot(dx, dz));
    // Stand nicely 3.6m in front of the sage facing them
    pos.set(s.pos[0] + (dx / len) * 3.6, walkZone.spawn[1] + 1.68, s.pos[2] + (dz / len) * 3.6);
    yaw = Math.atan2(pos.x - s.pos[0], pos.z - s.pos[2]) + 0.16;
    pitch = -0.02;
    moveTarget = null;
    applyFirstPersonCamera();
    openSageModal(s);
  }

  function setActive(on, opts = {}) {
    const willBeActive = typeof on === 'boolean' ? on : !active;
    const isExplore = !!(app.getAppMode && app.getAppMode() === 'explore');
    if (willBeActive && currentHallId === 'timeriver') {
      if (isExplore) return;
      const tr = app.getTimeRiverController && app.getTimeRiverController();
      const targetHall = (tr && tr.getActiveStop && tr.getActiveStop().hallId) || 'qingming';
      app.enterHallById(targetHall);
    }
    if (willBeActive && app.riverSail && app.riverSail.isActive && app.riverSail.isActive()) {
      app.riverSail.setActive(false);
    }
    let tpHandoff = null;
    if (willBeActive && app.thirdPerson && app.thirdPerson.isActive && app.thirdPerson.isActive()) {
      tpHandoff = app.thirdPerson.getPose ? app.thirdPerson.getPose() : null;
      app.thirdPerson.setActive(false);
    }
    active = willBeActive;
    document.body.classList.toggle('nightwalk-active', active);
    if (toggleBtn) toggleBtn.classList.toggle('active', active);
    if (walkHud) walkHud.classList.toggle('hidden', !active);
    handGroup.visible = active;

    if (active) {
      if (typeof app.closeFloatingPanels === 'function') app.closeFloatingPanels('nightwalk');
      walkZone = HALL_WALK_ZONES[currentHallId] || HALL_WALK_ZONES.qingming;
      if (tpHandoff && Number.isFinite(tpHandoff.x) && Number.isFinite(tpHandoff.z)) {
        pos.set(tpHandoff.x, tpHandoff.feetY + 1.68, tpHandoff.z);
        yaw = tpHandoff.yaw || 0;
        pitch = 0.04;
      } else if (!opts.keepPos) {
        pos.set(walkZone.spawn[0], walkZone.spawn[1] + 1.68, walkZone.spawn[2]);
        yaw = walkZone.spawn[3] || 0;
        pitch = 0.05;
      }
      moveTarget = null;
      if (walkPlaceEl) walkPlaceEl.textContent = walkZone.label;
      groundPlane.constant = -(tpHandoff ? tpHandoff.feetY : walkZone.spawn[1]);
      applyFirstPersonCamera();
      if (app.audio && app.audio.playChime) app.audio.playChime('dock');
    } else {
      moveTarget = null;
      stepRing.visible = false;
      closeSageModal();
      if (opts.userExit && isExplore && currentHallId !== 'timeriver' && app.thirdPerson && app.thirdPerson.setActive) {
        app.thirdPerson.setActive(true);
      }
    }
    if (app.mobileControls && app.mobileControls.syncUI) app.mobileControls.syncUI();
  }

  if (toggleBtn) toggleBtn.addEventListener('click', () => setActive(undefined, { userExit: true }));
  if (walkExitBtn) walkExitBtn.addEventListener('click', () => setActive(false, { userExit: true }));
  if (walkSageBtn) walkSageBtn.addEventListener('click', approachSage);
  if (closeSageBtn) closeSageBtn.addEventListener('click', closeSageModal);

  return {
    handGroup,
    onHallLoaded(worldGroup, hall) {
      currentHallId = hall ? hall.id : 'timeriver';
      currentSageEntry = null;
      if (sagesLayer) sagesLayer.innerHTML = '';
      sageBadgeEl = null;

      if (currentHallId === 'timeriver' && active) {
        setActive(false);
      }
      const sage = getSageByHall(currentHallId);
      if (!sage) return;

      walkZone = HALL_WALK_ZONES[currentHallId] || HALL_WALK_ZONES.qingming;
      const g = new THREE.Group();
      g.position.set(sage.pos[0], sage.pos[1], sage.pos[2]);
      g.rotation.y = sage.facingYaw || 0;

      const fig = createRealisticFigure({
        robeHex: sage.robeHex,
        style: sage.spriteStyle,
        carryLantern: true,
        scale: 1.06,
        goldMat: ctx.MAT.goldTrim,
        crimsonMat: ctx.MAT.crimson,
        lanternMat: ctx.MAT.lantern,
        darkWoodMat: ctx.MAT.darkWood,
        addHaloFn: (p, x, y, z, col, sc, op) => addGlowHalo(ctx, p, x, y, z, col, sc, op)
      });
      g.add(fig);

      // Welcoming golden floor ring under sage
      const haloRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.92, 0.032, 8, 36).rotateX(Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xffd578, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      haloRing.position.y = 0.06;
      g.add(haloRing);

      // Generous invisible raycast collider
      const hitMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.85, 2.4, 10),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.y = 1.2;
      hitMesh.userData = { isSageHit: true, sageId: sage.id };
      g.add(hitMesh);

      worldGroup.add(g);
      currentSageEntry = {
        sage,
        group: g,
        hitMesh,
        haloRing,
        anchor: new THREE.Vector3(sage.pos[0], sage.pos[1] + 2.55, sage.pos[2])
      };

      if (sagesLayer) {
        sageBadgeEl = document.createElement('button');
        sageBadgeEl.type = 'button';
        sageBadgeEl.className = 'sage-badge';
        updateSageBadge();
        sageBadgeEl.addEventListener('click', (e) => {
          e.stopPropagation();
          if (active) approachSage();
          else openSageModal(sage);
        });
        sagesLayer.appendChild(sageBadgeEl);
      }

      if (active) {
        pos.set(walkZone.spawn[0], walkZone.spawn[1] + 1.68, walkZone.spawn[2]);
        yaw = walkZone.spawn[3] || 0;
        pitch = 0.05;
        if (walkPlaceEl) walkPlaceEl.textContent = walkZone.label;
        groundPlane.constant = -walkZone.spawn[1];
      }
    },

    update(dt, keysDown) {
      swayPhase += dt;
      if (currentSageEntry) {
        currentSageEntry.haloRing.rotation.z += dt * 0.45;
      }
      if (!active) return;

      const speed = 7.4;
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);
      let moving = false;

      if (keysDown['w'] || keysDown['arrowup']) { pos.x += fwdX * speed * dt; pos.z += fwdZ * speed * dt; moveTarget = null; moving = true; }
      if (keysDown['s'] || keysDown['arrowdown']) { pos.x -= fwdX * speed * dt; pos.z -= fwdZ * speed * dt; moveTarget = null; moving = true; }
      if (keysDown['d'] || keysDown['arrowright']) { pos.x += rightX * speed * dt; pos.z += rightZ * speed * dt; moveTarget = null; moving = true; }
      if (keysDown['a'] || keysDown['arrowleft']) { pos.x -= rightX * speed * dt; pos.z -= rightZ * speed * dt; moveTarget = null; moving = true; }
      if (app.touchInput && Math.hypot(app.touchInput.x, app.touchInput.y) > 0.08) {
        pos.x += (fwdX * app.touchInput.y + rightX * app.touchInput.x) * speed * dt;
        pos.z += (fwdZ * app.touchInput.y + rightZ * app.touchInput.x) * speed * dt;
        moveTarget = null;
        moving = true;
      }

      if (moveTarget) {
        const dx = moveTarget.x - pos.x;
        const dz = moveTarget.z - pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.35) {
          const step = Math.min(dist, speed * dt);
          pos.x += (dx / dist) * step;
          pos.z += (dz / dist) * step;
          moving = true;
        } else {
          moveTarget = null;
        }
      }

      if (walkZone && walkZone.bounds) {
        pos.x = THREE.MathUtils.clamp(pos.x, walkZone.bounds[0], walkZone.bounds[1]);
        pos.z = THREE.MathUtils.clamp(pos.z, walkZone.bounds[2], walkZone.bounds[3]);
      }
      if (moving) {
        walkPhase += dt * 4.2;
      }
      if (stepOpacity > 0.01) {
        stepOpacity = Math.max(0, stepOpacity - dt * 0.65);
        stepRingMat.opacity = stepOpacity;
        stepRing.scale.setScalar(1.0 + (1 - stepOpacity) * 0.65);
        stepRing.visible = stepOpacity > 0.01;
      }
      applyFirstPersonCamera();
    },

    projectBadges(cam) {
      if (!sagesLayer) return;
      const hidden = document.body.classList.contains('cover-active') || document.body.classList.contains('cinema-mode');
      if (sagesLayer._hidden !== hidden) {
        sagesLayer._hidden = hidden;
        sagesLayer.style.display = hidden ? 'none' : 'block';
      }
      if (hidden || !currentSageEntry || !sageBadgeEl) return;

      const w = window.innerWidth, h = window.innerHeight;
      const isExplore = document.body.classList.contains('mode-explore');
      projVec.copy(currentSageEntry.anchor).project(cam);
      let vis = projVec.z > -1 && projVec.z < 1 && projVec.x > -1.02 && projVec.x < 1.02 && projVec.y > -1.02 && projVec.y < 1.02;
      let sx = 0, sy = 0, op = 1;
      if (vis) {
        sx = Math.round((projVec.x * 0.5 + 0.5) * w * 2) * 0.5;
        sy = Math.round((-projVec.y * 0.5 + 0.5) * h * 2) * 0.5;
        if (isExplore) {
          const refPos = (app.thirdPerson && app.thirdPerson.isActive && app.thirdPerson.isActive())
            ? app.thirdPerson.getVectorPos()
            : cam.position;
          const d = refPos.distanceTo(currentSageEntry.anchor);
          if (d > 28 || (sx > w - 175 && sy < 72) || (sx < 285 && sy < 112)) {
            vis = false;
          } else if (d > 18) {
            op = Math.round(((28 - d) / 10) * 20) / 20;
          }
        }
      }
      if (sageBadgeEl._vis !== vis) {
        sageBadgeEl._vis = vis;
        sageBadgeEl.style.display = vis ? 'inline-flex' : 'none';
      }
      if (vis) {
        if (sageBadgeEl._lx !== sx) { sageBadgeEl._lx = sx; sageBadgeEl.style.left = `${sx}px`; }
        if (sageBadgeEl._ly !== sy) { sageBadgeEl._ly = sy; sageBadgeEl.style.top = `${sy}px`; }
        if (sageBadgeEl._op !== op) { sageBadgeEl._op = op; sageBadgeEl.style.opacity = String(op); }
      }
    },

    handleLookDrag(dx, dy) {
      if (!active) return false;
      yaw -= dx * 0.0052;
      pitch = THREE.MathUtils.clamp(pitch - dy * 0.0044, -0.52, 0.72);
      applyFirstPersonCamera();
      return true;
    },

    handlePointerClick(raycaster) {
      if (currentSageEntry) {
        const hits = raycaster.intersectObject(currentSageEntry.hitMesh, false);
        if (hits.length > 0 && hits[0].object.userData.isSageHit) {
          openSageModal(currentSageEntry.sage);
          return true;
        }
      }
      if (active) {
        groundPlane.constant = -walkZone.spawn[1];
        if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
          const tx = THREE.MathUtils.clamp(hitPoint.x, walkZone.bounds[0], walkZone.bounds[1]);
          const tz = THREE.MathUtils.clamp(hitPoint.z, walkZone.bounds[2], walkZone.bounds[3]);
          moveTarget = new THREE.Vector3(tx, walkZone.spawn[1] + 1.68, tz);
          stepRing.position.set(tx, walkZone.spawn[1] + 0.06, tz);
          stepOpacity = 0.92;
          stepRingMat.opacity = stepOpacity;
          stepRing.visible = true;
          return true;
        }
      }
      return false;
    },

    applyCameraOverride: () => {
      if (!active) return false;
      applyFirstPersonCamera();
      return true;
    },
    setActive,
    isActive: () => active,
    openSageModal,
    closeSageModal,
    approachSage,
    facePoint(x, y, z, yawOffset = 0) {
      yaw = Math.atan2(pos.x - x, pos.z - z) + yawOffset;
      const dy = y - pos.y;
      const dist = Math.max(0.1, Math.hypot(pos.x - x, pos.z - z));
      pitch = THREE.MathUtils.clamp(Math.atan2(dy, dist), -0.45, 0.6);
      applyFirstPersonCamera();
    },
    setPose(x, z, newYaw, newPitch = 0.04) {
      pos.set(x, walkZone.spawn[1] + 1.68, z);
      yaw = newYaw;
      pitch = newPitch;
      applyFirstPersonCamera();
    },
    isBefriended: (id) => !!state.befriended[id],
    getPose: () => ({ x: pos.x, feetY: pos.y - 1.68, z: pos.z, yaw }),
    getAllSages: () => HALL_SAGES,
    getBefriendedCount: befriendedCount
  };
}
