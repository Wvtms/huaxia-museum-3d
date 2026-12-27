import * as THREE from 'three';

/**
 * V32.0 「凌波踏云 · 十朝轻功飞檐试炼」
 * - 10 architecturally grounded 5-ring aerial/bridge/staircase courses across all 10 Dynasty Halls
 * - Sculptural 3D Golden Cloud-Lotus Rings (五重金莲踏云环) with counter-rotating inner halos & ground beacons
 * - Live timer, rising pentatonic chimes, celebratory firework finish, and persistent medals in localStorage
 */

export const QINGGONG_COURSES = {
  qingming: {
    title: '飞跃汴河贯木虹桥',
    seal: '虹',
    parSec: 17.5,
    startPose: [-17.8, 20.2, 0.04],
    rings: [
      [-17.6, 3.05, 14.5],
      [-16.2, 4.15, 2.2],
      [-8.2, 8.35, 0.0],
      [0.0, 9.85, 0.0],
      [9.5, 7.65, 0.0]
    ]
  },
  daming: {
    title: '龙尾道跃登含元高台',
    seal: '唐',
    parSec: 16.5,
    startPose: [0.0, 31.2, 0.0],
    rings: [
      [0.0, 1.35, 26.0],
      [0.0, 3.85, 18.0],
      [0.0, 6.45, 11.0],
      [0.0, 8.95, 4.0],
      [0.0, 11.15, -2.5]
    ]
  },
  qin: {
    title: '虎狼军阵腾跃咸阳阶',
    seal: '秦',
    parSec: 19.5,
    startPose: [-3.2, 23.8, -0.05],
    rings: [
      [-2.8, 1.25, 19.0],
      [0.0, 1.85, 10.5],
      [0.0, 2.45, 1.0],
      [0.0, 1.55, -11.5],
      [0.0, 5.15, -20.5]
    ]
  },
  han: {
    title: '丝路御道登临未央殿',
    seal: '汉',
    parSec: 18.0,
    startPose: [0.0, 22.0, 0.0],
    rings: [
      [0.0, 1.35, 17.0],
      [0.0, 1.75, 9.0],
      [0.0, 2.25, 0.5],
      [0.0, 3.75, -9.0],
      [0.0, 8.25, -17.5]
    ]
  },
  dunhuang: {
    title: '莫高九层飞天踏云环',
    seal: '敦',
    parSec: 16.0,
    startPose: [0.0, 19.5, 0.0],
    rings: [
      [0.0, 1.35, 15.0],
      [-6.8, 2.35, 11.0],
      [-5.2, 3.35, 4.8],
      [5.2, 3.35, 4.8],
      [6.8, 2.15, 11.5]
    ]
  },
  westlake: {
    title: '苏堤六桥凌波踏烟水',
    seal: '杭',
    parSec: 18.5,
    startPose: [-14.2, 22.2, 0.0],
    rings: [
      [-14.2, 2.55, 17.5],
      [-14.2, 4.55, 7.5],
      [-10.2, 1.65, 0.5],
      [-14.2, 2.85, -8.5],
      [-14.2, 4.55, -16.0]
    ]
  },
  forbidden: {
    title: '太和三台云龙御阶跃',
    seal: '明',
    parSec: 16.5,
    startPose: [0.0, 34.5, 0.0],
    rings: [
      [0.0, 1.25, 29.0],
      [0.0, 2.15, 21.5],
      [0.0, 4.75, 14.5],
      [0.0, 6.95, 8.2],
      [-5.6, 8.25, 3.2]
    ]
  },
  shipyard: {
    title: '龙江船坞飞登九桅船',
    seal: '郑',
    parSec: 17.5,
    startPose: [-14.2, 21.5, -0.05],
    rings: [
      [-14.2, 3.95, 16.5],
      [-14.2, 4.45, 7.5],
      [-8.2, 4.85, 3.0],
      [-1.2, 8.35, 2.5],
      [0.0, 8.35, 11.0]
    ]
  },
  yuanming: {
    title: '海晏水法弧阶踏云行',
    seal: '清',
    parSec: 16.5,
    startPose: [0.0, 19.5, 0.0],
    rings: [
      [0.0, 2.85, 15.0],
      [-7.5, 3.15, 10.5],
      [-9.2, 5.85, 1.5],
      [0.0, 5.65, -0.5],
      [9.2, 5.85, 1.5]
    ]
  },
  maple: {
    title: '寒山夜钟飞渡古枫桥',
    seal: '苏',
    parSec: 17.0,
    startPose: [-12.5, 17.8, 0.02],
    rings: [
      [-12.5, 3.35, 12.5],
      [-11.8, 3.95, 2.2],
      [-5.5, 8.65, 0.0],
      [0.0, 9.75, 0.0],
      [7.5, 7.55, 0.0]
    ]
  }
};

const TRIAL_STORAGE_KEY = 'huaxia_v32_trials';

function loadTrialRecords() {
  try {
    const raw = localStorage.getItem(TRIAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (e) { /* ignore */ }
  return {};
}

function saveTrialRecords(rec) {
  try { localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify(rec)); } catch (e) { /* ignore */ }
}

export function computeTrialRank(sec, parSec) {
  if (sec <= parSec) return { grade: 'gold', title: '神行太保 · 金印' };
  if (sec <= parSec * 1.45) return { grade: 'silver', title: '踏雪无痕 · 银印' };
  return { grade: 'bronze', title: '御风游侠 · 铜印' };
}

export function createQinggongTrialController(app, ctx, scene) {
  const records = loadTrialRecords();
  const group = new THREE.Group();
  group.name = 'v32-qinggong-trial';
  group.visible = false;
  scene.add(group);

  const barEl = document.getElementById('tp-trial-bar');
  const barTitleEl = document.getElementById('tp-trial-title');
  const barProgEl = document.getElementById('tp-trial-prog');
  const barTimeEl = document.getElementById('tp-trial-time');
  const stopBtn = document.getElementById('btn-tp-trial-stop');

  const outerGeo = new THREE.TorusGeometry(1.18, 0.052, 10, 44);
  const innerGeo = new THREE.TorusGeometry(0.92, 0.026, 8, 36);
  const jewelGeo = new THREE.OctahedronGeometry(0.11, 0);
  const beamGeo = new THREE.CylinderGeometry(0.06, 0.28, 3.0, 12, 1, true);

  const ringNodes = Array.from({ length: 5 }, (_, idx) => {
    const root = new THREE.Group();
    const orient = new THREE.Group();
    root.add(orient);

    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xffdf78, transparent: true, opacity: 0.94
    });
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xfff3c4, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    orient.add(outerMesh, innerMesh);

    const jewels = [];
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2;
      const j = new THREE.Mesh(jewelGeo, innerMat);
      j.position.set(Math.cos(ang) * 1.18, Math.sin(ang) * 1.18, 0);
      orient.add(j);
      jewels.push(j);
    }

    const haloMat = new THREE.SpriteMaterial({
      map: ctx.MAT.glowTex, color: 0xffbe48, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(3.4, 3.4, 1);
    root.add(halo);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffd272, transparent: true, opacity: 0.16,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = -1.6;
    root.add(beam);

    group.add(root);
    return { idx, root, orient, outerMesh, innerMesh, outerMat, innerMat, halo, haloMat, beam, beamMat, pos: new THREE.Vector3() };
  });

  // Guiding golden ribbon arc connecting current ring -> next ring
  const guideMat = new THREE.MeshBasicMaterial({
    color: 0xffe492, transparent: true, opacity: 0.34,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
  });
  let guideMesh = null;

  let running = false;
  let finishHoldTimer = 0;
  let currentHallId = 'timeriver';
  let activeCourse = null;
  let nextIdx = 0;
  let elapsedSec = 0;
  let animTime = 0;

  function rebuildGuideCurve() {
    if (guideMesh) {
      group.remove(guideMesh);
      guideMesh.geometry.dispose();
      guideMesh = null;
    }
    if (!activeCourse || nextIdx >= activeCourse.rings.length - 1) return;
    const pts = [];
    for (let i = Math.max(0, nextIdx); i < activeCourse.rings.length; i++) {
      const r = activeCourse.rings[i];
      pts.push(new THREE.Vector3(r[0], r[1], r[2]));
    }
    if (pts.length < 2) return;
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, pts.length * 10, 0.035, 6, false);
    guideMesh = new THREE.Mesh(geo, guideMat);
    group.add(guideMesh);
  }

  function syncRingVisuals() {
    if (!activeCourse) return;
    for (let i = 0; i < ringNodes.length; i++) {
      const n = ringNodes[i];
      if (i < nextIdx) {
        n.root.visible = false;
      } else if (i === nextIdx) {
        n.root.visible = true;
        n.outerMat.color.setHex(0xffe27a);
        n.outerMat.opacity = 0.98;
        n.innerMat.color.setHex(0xfff6d2);
        n.innerMat.opacity = 0.92;
        n.haloMat.color.setHex(0xffb83c);
        n.haloMat.opacity = 0.62;
        n.beam.visible = true;
        n.beamMat.opacity = 0.22;
        n.root.scale.setScalar(1.06);
      } else {
        n.root.visible = true;
        n.outerMat.color.setHex(0xd49b42);
        n.outerMat.opacity = 0.48;
        n.innerMat.color.setHex(0xf2cf88);
        n.innerMat.opacity = 0.36;
        n.haloMat.color.setHex(0xd49034);
        n.haloMat.opacity = 0.24;
        n.beam.visible = false;
        n.root.scale.setScalar(0.86);
      }
    }
    rebuildGuideCurve();
  }

  function syncHud() {
    if (!barEl) return;
    const show = running || finishHoldTimer > 0;
    barEl.classList.toggle('hidden', !show);
    const trialBtn = document.getElementById('btn-tp-trial');
    if (trialBtn) trialBtn.classList.toggle('active', running);
    if (!show || !activeCourse) return;
    if (barTitleEl) barTitleEl.textContent = `踏云试炼 · ${activeCourse.title}`;
    if (barProgEl) barProgEl.textContent = running ? `金莲环 ${nextIdx}/5` : '试炼通达 5/5';
    if (barTimeEl) barTimeEl.textContent = `${elapsedSec.toFixed(1)}s`;
  }

  function startTrial(hallIdOverride = null) {
    let targetHall = hallIdOverride || currentHallId;
    if (!targetHall || targetHall === 'timeriver' || !QINGGONG_COURSES[targetHall]) {
      const tr = app.getTimeRiverController && app.getTimeRiverController();
      targetHall = (tr && tr.getActiveStop && tr.getActiveStop().hallId) || 'qingming';
    }
    if (currentHallId !== targetHall && app.enterHallById) {
      app.enterHallById(targetHall);
    }
    const course = QINGGONG_COURSES[targetHall];
    if (!course) return false;

    if (app.thirdPerson && !app.thirdPerson.isActive()) {
      app.thirdPerson.setActive(true);
    }

    activeCourse = course;
    running = true;
    finishHoldTimer = 0;
    nextIdx = 0;
    elapsedSec = 0;
    group.visible = true;

    for (let i = 0; i < 5; i++) {
      const c = course.rings[i];
      const n = ringNodes[i];
      n.pos.set(c[0], c[1], c[2]);
      n.root.position.copy(n.pos);
      const lookRef = i < 4 ? course.rings[i + 1] : course.rings[i - 1];
      n.orient.lookAt(
        n.pos.x + (i < 4 ? lookRef[0] - c[0] : c[0] - lookRef[0]),
        n.pos.y,
        n.pos.z + (i < 4 ? lookRef[2] - c[2] : c[2] - lookRef[2])
      );
    }

    if (app.thirdPerson && app.thirdPerson.setPose) {
      const [sx, sz, syaw] = course.startPose;
      app.thirdPerson.setPose(sx, sz, syaw, 0.17, null, 5.4);
    }

    syncRingVisuals();
    syncHud();
    if (app.audio && app.audio.playRingPass) app.audio.playRingPass(0, false);
    return true;
  }

  function stopTrial() {
    running = false;
    finishHoldTimer = 0;
    group.visible = false;
    if (guideMesh) {
      group.remove(guideMesh);
      guideMesh.geometry.dispose();
      guideMesh = null;
    }
    syncHud();
  }

  function completeRing(idx) {
    const n = ringNodes[idx];
    if (app.thirdPerson && app.thirdPerson.spawnFxRing) {
      app.thirdPerson.spawnFxRing(n.pos.x, n.pos.y - 0.35, n.pos.z, 0x6ce8ba, 0.85, 3.6, 0.78, 0.96);
    }
    const isFinal = idx >= 4;
    if (app.audio && app.audio.playRingPass) app.audio.playRingPass(idx, isFinal);
    nextIdx = idx + 1;

    if (isFinal) {
      running = false;
      finishHoldTimer = 4.2;
      group.visible = false;
      if (guideMesh) {
        group.remove(guideMesh);
        guideMesh.geometry.dispose();
        guideMesh = null;
      }
      const rank = computeTrialRank(elapsedSec, activeCourse.parSec);
      const prev = records[currentHallId];
      const bestSec = (prev && prev.bestSec) ? Math.min(prev.bestSec, Number(elapsedSec.toFixed(2))) : Number(elapsedSec.toFixed(2));
      const bestRank = computeTrialRank(bestSec, activeCourse.parSec);
      records[currentHallId] = {
        cleared: true,
        bestSec,
        grade: bestRank.grade,
        rankTitle: bestRank.title
      };
      saveTrialRecords(records);

      if (app.launchPalaceFireworks) app.launchPalaceFireworks(5);
      if (app.thirdPerson && app.thirdPerson.notifyStatus) {
        app.thirdPerson.notifyStatus(`试炼通达 ${elapsedSec.toFixed(1)}s · 获「${rank.title}」`, 3.6);
      }
      if (app.gameplay && app.gameplay.updateGlobalCounters) {
        app.gameplay.updateGlobalCounters();
      }
    } else {
      syncRingVisuals();
      if (app.thirdPerson && app.thirdPerson.notifyStatus) {
        app.thirdPerson.notifyStatus(`踏云穿环 ${nextIdx}/5 · 可按 Q / 右键施展御风冲刺`, 1.5);
      }
    }
    syncHud();
  }

  if (stopBtn) {
    stopBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      stopTrial();
    });
  }

  return {
    group,
    onHallLoaded(hall) {
      const nextId = hall ? hall.id : 'timeriver';
      if (nextId !== currentHallId && (running || finishHoldTimer > 0)) {
        stopTrial();
      }
      currentHallId = nextId;
    },
    startTrial,
    stopTrial,
    toggleTrial() {
      if (running) { stopTrial(); return false; }
      return startTrial(currentHallId);
    },
    isRunning: () => running,
    update(dt, rangerPos) {
      animTime += dt;
      if (finishHoldTimer > 0) {
        finishHoldTimer = Math.max(0, finishHoldTimer - dt);
        if (finishHoldTimer <= 0) syncHud();
      }
      if (!running || !activeCourse) return;

      elapsedSec += dt;
      for (let i = nextIdx; i < ringNodes.length; i++) {
        const n = ringNodes[i];
        n.innerMesh.rotation.z = animTime * (i === nextIdx ? 1.85 : 0.75);
        n.outerMesh.rotation.z = -animTime * 0.45;
        if (i === nextIdx) {
          const pulse = 1.06 + Math.sin(animTime * 4.5) * 0.065;
          n.root.scale.setScalar(pulse);
        }
      }

      if (rangerPos && nextIdx < 5) {
        const target = ringNodes[nextIdx].pos;
        const dx = rangerPos.x - target.x;
        const dy = (rangerPos.y + 1.0) - target.y;
        const dz = rangerPos.z - target.z;
        const dist3d = Math.hypot(dx, dy * 0.82, dz);
        if (dist3d <= 2.45) {
          completeRing(nextIdx);
        }
      }
      syncHud();
    },
    advanceToRing(ringIndex = 2) {
      if (!running || !activeCourse) return false;
      const clamped = THREE.MathUtils.clamp(ringIndex, 0, 4);
      nextIdx = clamped;
      syncRingVisuals();
      syncHud();
      return ringNodes[clamped].pos.clone();
    },
    getActiveTarget() {
      if (!running || !activeCourse || nextIdx >= 5) return null;
      const c = activeCourse.rings[nextIdx];
      return {
        x: c[0], y: c[1], z: c[2],
        index: nextIdx,
        total: 5,
        allRings: activeCourse.rings
      };
    },
    getRecord: (hallId) => records[hallId] || null,
    getAllRecords: () => ({ ...records }),
    getClearedCount: () => Object.keys(QINGGONG_COURSES).filter((k) => records[k] && records[k].cleared).length,
    getCourses: () => QINGGONG_COURSES
  };
}
