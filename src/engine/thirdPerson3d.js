import * as THREE from 'three';
import { createCollisionWorld } from './collisionWorld.js';
import { createRangerAvatar, RANGER_OUTFITS } from '../assets/rangerAvatar.js';
import { getSageByHall } from '../data/sagesData.js';

/**
 * V32.0 「游侠入画 · 第三人称十朝实景漫游 + 御风冲刺 + 四朝霓裳 + 踏云试炼」
 * - Procedural articulated hanfu ranger avatar ("青衫游侠") with 4 historical dynasty outfits
 * - Lazy per-hall triangle-grid collision baking (stairs, bridges, walls, railings, water)
 * - Over-the-shoulder spring camera with wall anti-clipping raycast & sprint/dash FOV boost
 * - WASD / Touch Thumbstick movement, Shift sprint, Space double-jump qinggong, Q Gale Dash (御风冲刺)
 * - Proximity RPG interactions ([E]) for Sages, 20 Relics (360° Studio), and Curatorial Landmarks
 * - 2D Canvas rotating radar minimap with live Qinggong Trial ring waypoints (zero extra WebGL context)
 */

export const TP_HALL_ZONES = {
  qingming:  { spawn: [-18.2, 1.85, 24.2, -0.22], bounds: [-28, 28, -52, 48], label: '汴京虹桥与两岸长街' },
  daming:    { spawn: [0.0, 0.12, 31.0, 0.0],     bounds: [-34, 34, -22, 50], label: '大明宫龙尾道与含元殿高台' },
  qin:       { spawn: [-3.4, 0.0, 23.5, -0.10],   bounds: [-26, 26, -34, 30], label: '秦俑一号坑军阵与咸阳宫阶' },
  han:       { spawn: [0.0, 0.16, 21.0, 0.0],     bounds: [-26, 26, -28, 34], label: '未央宫沧池与丝路御道' },
  dunhuang:  { spawn: [0.0, 0.14, 18.5, 0.0],     bounds: [-24, 24, -12, 28], label: '莫高窟九层楼礼佛庭院' },
  westlake:  { spawn: [-14.2, 1.25, 21.0, 0.0],   bounds: [-24, 20, -28, 30], label: '西湖苏堤六桥与烟柳长堤' },
  forbidden: { spawn: [0.0, 0.04, 34.5, 0.0],     bounds: [-34, 34, -18, 46], label: '紫禁城太和殿三台须弥座' },
  shipyard:  { spawn: [-14.2, 2.76, 21.5, -0.10], bounds: [-24, 24, -22, 30], label: '南京龙江宝船厂船坞与甲板' },
  yuanming:  { spawn: [0.0, 1.62, 18.5, 0.0],     bounds: [-26, 26, -22, 28], label: '圆明园海晏堂十二生肖水法' },
  maple:     { spawn: [-12.2, 1.82, 17.5, 0.05],  bounds: [-22, 22, -16, 24], label: '姑苏枫桥古运河与石拱桥' }
};

const EXPLORE_STORAGE_KEY = 'huaxia_v31_explore';
const WALK_SPEED = 5.5;
const RUN_SPEED = 9.6;
const DASH_SPEED = 15.8;
const DASH_DUR = 0.24;
const DASH_COOLDOWN = 0.68;
const GRAVITY = -18.5;
const JUMP_V1 = 6.9;
const JUMP_V2 = 7.9;
const STEP_UP = 0.68;
const STEP_DOWN = 0.72;
const CAPSULE_R = 0.42;
const WATER_SKIM_MAX = 1.65;
const BASE_FOV = 44;
const SPRINT_FOV = 47.8;
const DEFAULT_HINT = 'WASD 移动 · Space 二段轻功 · Q 御风冲刺 · R 踏云试炼';

function loadExploreState() {
  try {
    const raw = localStorage.getItem(EXPLORE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          visitedPins: parsed.visitedPins || {},
          outfitId: parsed.outfitId || RANGER_OUTFITS[0].id
        };
      }
    }
  } catch (e) { /* ignore */ }
  return { visitedPins: {}, outfitId: RANGER_OUTFITS[0].id };
}

function saveExploreState(st) {
  try { localStorage.setItem(EXPLORE_STORAGE_KEY, JSON.stringify(st)); } catch (e) { /* ignore */ }
}

function shortestAngleDiff(from, to) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

export function createThirdPersonController(app, ctx, scene, camera) {
  const exploreState = loadExploreState();
  const collision = createCollisionWorld();

  // DOM Elements
  const toggleBtn = document.getElementById('btn-thirdperson');
  const tpHud = document.getElementById('tp-hud');
  const placeEl = document.getElementById('tp-place');
  const progressEl = document.getElementById('tp-progress');
  const statusEl = document.getElementById('tp-status');
  const jumpBtn = document.getElementById('btn-tp-jump');
  const dashBtn = document.getElementById('btn-tp-dash');
  const trialBtn = document.getElementById('btn-tp-trial');
  const outfitBtn = document.getElementById('btn-tp-outfit');
  const sprintBtn = document.getElementById('btn-tp-sprint');
  const fpvBtn = document.getElementById('btn-tp-fpv');
  const exitBtn = document.getElementById('btn-tp-exit');
  const minimapCanvas = document.getElementById('tp-minimap');
  const northEl = tpHud ? tpHud.querySelector('.tp-north') : null;
  const promptBtn = document.getElementById('tp-interact-prompt');
  const promptTitleEl = document.getElementById('tp-prompt-title');
  const promptSubEl = document.getElementById('tp-prompt-sub');

  const mmCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;
  const MM_SIZE = 116;
  let mmDpr = 1;
  if (minimapCanvas && mmCtx) {
    mmDpr = Math.min(window.devicePixelRatio || 1, 2);
    minimapCanvas.width = Math.round(MM_SIZE * mmDpr);
    minimapCanvas.height = Math.round(MM_SIZE * mmDpr);
    mmCtx.setTransform(mmDpr, 0, 0, mmDpr, 0, 0);
  }

  // Scene Rig
  const group = new THREE.Group();
  group.name = 'v31-thirdperson-rig';
  group.visible = false;
  const avatar = createRangerAvatar(ctx);
  avatar.setOutfit(exploreState.outfitId);
  group.add(avatar.root);

  // Click-to-walk destination lotus ring
  const destRingMat = new THREE.MeshBasicMaterial({
    color: 0xffdc80, transparent: true, opacity: 0, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const destRing = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.68, 28).rotateX(-Math.PI / 2),
    destRingMat
  );
  destRing.visible = false;
  group.add(destRing);

  // Pool of 4 expanding Qinggong / water-ripple rings
  const fxRingGeo = new THREE.RingGeometry(0.32, 0.72, 32).rotateX(-Math.PI / 2);
  const fxRings = Array.from({ length: 4 }, () => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffdc80, transparent: true, opacity: 0, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const mesh = new THREE.Mesh(fxRingGeo, mat);
    mesh.visible = false;
    group.add(mesh);
    return { mesh, mat, life: 0, maxLife: 0.7, startScale: 0.6, endScale: 2.6 };
  });
  let fxCursor = 0;

  // Proximity focus highlight ring under active [E] interactable
  const focusRingMat = new THREE.MeshBasicMaterial({
    color: 0xffe082, transparent: true, opacity: 0.78,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const focusRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.028, 8, 36).rotateX(Math.PI / 2),
    focusRingMat
  );
  focusRing.visible = false;
  group.add(focusRing);

  const gtaoExcludes = [
    destRing,
    focusRing,
    ...fxRings.map((r) => r.mesh),
    avatar.disc,
    ...(avatar.lanternHalo ? [avatar.lanternHalo] : [])
  ];

  scene.add(group);

  // State
  let active = false;
  let currentHallId = 'timeriver';
  let currentHall = null;
  let bakedHallId = null;
  let zone = TP_HALL_ZONES.qingming;
  let pos = new THREE.Vector3(-18.2, 1.85, 24.2);
  let lastSafeDryPos = new THREE.Vector3(-18.2, 1.85, 24.2);
  let vy = 0;
  let grounded = true;
  let coyoteTimer = 0;
  let jumpsUsed = 0;
  let waterSkimTimer = 0;
  let waterRippleCooldown = 0;
  let waterSoundCooldown = 0;
  let camYaw = -0.22;
  let camPitch = 0.26;
  let desiredCamDist = 4.5;
  let curCamDist = 4.5;
  let facingYaw = Math.atan2(-Math.sin(-0.22), -Math.cos(-0.22));
  let sprintLocked = false;
  let moveTarget = null;
  let destOpacity = 0;
  let fxTime = 0;
  let statusMsg = '';
  let statusTimer = 0;
  let nearestTarget = null;
  let curSpeed = 0;
  let curRun = 0;
  let curTurnRate = 0;
  let dashTimer = 0;
  let dashCooldown = 0;
  let dashDirX = 0;
  let dashDirZ = 0;
  let stepAccum = 0;

  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPoint = new THREE.Vector3();
  const groundInfo = { water: false };
  const wallHit = { nx: 0, ny: 0, nz: 0, water: false };

  function showStatus(msg, dur = 2.1) {
    statusMsg = msg;
    statusTimer = dur;
    if (statusEl) {
      statusEl.textContent = msg;
      statusEl.classList.add('flash');
    }
  }

  function syncOutfitBtn() {
    if (!outfitBtn || !avatar.getOutfit) return;
    const o = avatar.getOutfit();
    if (!o) return;
    const shortName = o.name.length > 2 ? o.name.slice(2) : o.name;
    outfitBtn.textContent = `霓裳·${shortName}`;
    outfitBtn.title = `四朝侠客换装 · 当前：${o.name}（${o.era}）`;
  }
  syncOutfitBtn();

  function setOutfit(id) {
    if (!avatar.setOutfit) return null;
    const o = avatar.setOutfit(id);
    exploreState.outfitId = o.id;
    saveExploreState(exploreState);
    syncOutfitBtn();
    if (app.riverSail && app.riverSail.syncOutfit) app.riverSail.syncOutfit(o.id);
    if (active) {
      spawnFxRing(pos.x, pos.y + 0.16, pos.z, 0xffe08a, 0.52, 2.5, 0.62, 0.92);
      showStatus(`已换装 · ${o.name}（${o.era}）`, 2.0);
    }
    if (app.audio && app.audio.playChime) app.audio.playChime('discover');
    return o;
  }

  function cycleOutfit() {
    if (!avatar.cycleOutfit) return null;
    const o = avatar.cycleOutfit();
    exploreState.outfitId = o.id;
    saveExploreState(exploreState);
    syncOutfitBtn();
    if (app.riverSail && app.riverSail.syncOutfit) app.riverSail.syncOutfit(o.id);
    if (active) {
      spawnFxRing(pos.x, pos.y + 0.16, pos.z, 0xffe08a, 0.52, 2.5, 0.62, 0.92);
      showStatus(`已换装 · ${o.name}（${o.era}）`, 2.0);
    }
    if (app.audio && app.audio.playChime) app.audio.playChime('discover');
    return o;
  }

  function spawnFxRing(x, y, z, colorHex = 0xffdc80, startScale = 0.65, endScale = 2.6, maxLife = 0.68, opacity = 0.92) {
    const r = fxRings[fxCursor % fxRings.length];
    fxCursor++;
    r.mesh.position.set(x, y, z);
    r.mat.color.setHex(colorHex);
    r.mat.opacity = opacity;
    r.life = maxLife;
    r.maxLife = maxLife;
    r.startScale = startScale;
    r.endScale = endScale;
    r.mesh.scale.setScalar(startScale);
    r.mesh.visible = true;
  }

  function collectWaterMaterials(worldGroup) {
    const set = new Set(ctx.waterShaders || []);
    if (worldGroup) {
      worldGroup.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (m && m.uniforms && m.uniforms.uRain && m.uniforms.uSunDir) {
          set.add(m);
        }
      });
    }
    return set;
  }

  function ensureCollisionBaked() {
    if (bakedHallId === currentHallId && collision.isReady()) return;
    if (currentHallId === 'timeriver') return;
    const wg = app.getWorldGroup && app.getWorldGroup();
    if (!wg) return;
    zone = TP_HALL_ZONES[currentHallId] || TP_HALL_ZONES.qingming;
    const waterMats = collectWaterMaterials(wg);
    collision.build(wg, zone.bounds, zone.spawn[1], waterMats);
    bakedHallId = currentHallId;
    if (app.worldPortals && app.worldPortals.onHallLoaded && currentHall) {
      app.worldPortals.onHallLoaded(currentHall, collision, zone.spawn[1]);
    }
  }

  function snapToSpawn(hallId) {
    zone = TP_HALL_ZONES[hallId] || TP_HALL_ZONES.qingming;
    pos.set(zone.spawn[0], zone.spawn[1], zone.spawn[2]);
    ensureCollisionBaked();
    const gy = collision.groundAt(pos.x, pos.z, zone.spawn[1] + 0.9, groundInfo);
    if (gy > -Infinity && !groundInfo.water) {
      pos.y = gy;
    }
    lastSafeDryPos.copy(pos);
    camYaw = zone.spawn[3] || 0;
    camPitch = 0.19;
    desiredCamDist = 5.35;
    curCamDist = 5.35;
    // Ranger local forward is +Z; face away from camera into the hall
    facingYaw = Math.atan2(-Math.sin(camYaw), -Math.cos(camYaw));
    vy = 0;
    grounded = true;
    coyoteTimer = 0;
    jumpsUsed = 0;
    waterSkimTimer = 0;
    dashTimer = 0;
    dashCooldown = 0;
    moveTarget = null;
    destRing.visible = false;
    destOpacity = 0;
    if (placeEl) placeEl.textContent = zone.label;
    if (avatar.resetSpin) avatar.resetSpin();
    avatar.root.position.copy(pos);
    avatar.setFacing(facingYaw);
    avatar.animate(0.016, { speed: 0, run: 0, grounded: true, vy: 0, turnRate: 0 });
  }

  function applyCamera(dt = 0.016, immediate = false) {
    const fwdX = -Math.sin(camYaw);
    const fwdZ = -Math.cos(camYaw);
    const rightX = Math.cos(camYaw);
    const rightZ = -Math.sin(camYaw);

    const ax = pos.x + rightX * 0.24;
    const ay = pos.y + 1.36;
    const az = pos.z + rightZ * 0.24;

    const clampedPitch = THREE.MathUtils.clamp(camPitch, -0.28, 1.10);
    const horiz = Math.cos(clampedPitch) * desiredCamDist;
    const desX = ax - fwdX * horiz;
    const desY = ay + Math.sin(clampedPitch) * desiredCamDist;
    const desZ = az - fwdZ * horiz;

    let rx = desX - ax;
    let ry = desY - ay;
    let rz = desZ - az;
    const len = Math.max(0.001, Math.hypot(rx, ry, rz));
    rx /= len; ry /= len; rz /= len;

    let effDist = len;
    if (collision.isReady()) {
      const hitD = collision.raycast(ax, ay, az, rx, ry, rz, len + 0.25, null);
      if (hitD < Infinity) effDist = Math.max(1.15, hitD - 0.28);
    }

    if (immediate) {
      curCamDist = effDist;
    } else {
      const rate = effDist < curCamDist ? 20 : 8;
      curCamDist += (effDist - curCamDist) * (1 - Math.exp(-dt * rate));
    }

    const cx = ax + rx * curCamDist;
    const cy = Math.max(pos.y + 0.35, ay + ry * curCamDist);
    const cz = az + rz * curCamDist;
    camera.position.set(cx, cy, cz);
    camera.lookAt(
      ax + fwdX * 2.6,
      pos.y + 1.04 - Math.sin(clampedPitch) * 0.24,
      az + fwdZ * 2.6
    );

    const targetFov = dashTimer > 0 ? (SPRINT_FOV + 2.8) : (curRun > 0.35 && curSpeed > 1.0 ? SPRINT_FOV : BASE_FOV);
    const nextFov = immediate ? targetFov : THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-dt * 8));
    if (Math.abs(camera.fov - nextFov) > 0.05) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  }

  function resolveWallSlide(startX, startZ, mx, mz) {
    let stepX = mx;
    let stepZ = mz;
    const heights = [0.80, 1.42];
    const angles = [0, 0.52, -0.52];

    for (let pass = 0; pass < 2; pass++) {
      const stepLen = Math.hypot(stepX, stepZ);
      if (stepLen < 1e-4) break;
      const dirX = stepX / stepLen;
      const dirZ = stepZ / stepLen;
      let hitAny = false;

      for (let hi = 0; hi < heights.length; hi++) {
        const oy = pos.y + heights[hi];
        for (let ai = 0; ai < angles.length; ai++) {
          const ang = angles[ai];
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const rx = dirX * ca - dirZ * sa;
          const rz = dirX * sa + dirZ * ca;
          const maxT = stepLen + CAPSULE_R;
          const d = collision.raycast(startX, oy, startZ, rx, 0, rz, maxT, wallHit);
          if (d < Infinity && Math.abs(wallHit.ny) < 0.58) {
            const dot = stepX * wallHit.nx + stepZ * wallHit.nz;
            if (dot < 0) {
              stepX -= wallHit.nx * dot;
              stepZ -= wallHit.nz * dot;
              // Gently push out if penetrating inside capsule radius
              if (d < CAPSULE_R) {
                const push = Math.min(0.18, CAPSULE_R - d);
                stepX += wallHit.nx * push;
                stepZ += wallHit.nz * push;
              }
              hitAny = true;
            }
          }
        }
      }
      if (!hitAny) break;
    }

    return [stepX, stepZ];
  }

  function scanInteractables() {
    const candidates = [];
    const sage = getSageByHall(currentHallId);
    if (sage) {
      const dist = Math.hypot(pos.x - sage.pos[0], pos.z - sage.pos[2]);
      const dy = Math.abs(pos.y - sage.pos[1]);
      if (dist <= 4.8 && dy < 4.5) {
        const isMet = app.nightWalk && app.nightWalk.isBefriended && app.nightWalk.isBefriended(sage.id);
        candidates.push({
          type: 'sage',
          dist,
          score: dist - 0.6,
          x: sage.pos[0], y: sage.pos[1], z: sage.pos[2],
          label: `拜谒名士 · ${sage.name}`,
          sub: isMet ? `${sage.title} · 已成知音` : `${sage.title} · 对话领知音印`,
          payload: sage
        });
      }
    }

    const relics = (app.getRelicEntries && app.getRelicEntries()) || [];
    for (let i = 0; i < relics.length; i++) {
      const r = relics[i];
      const dist = Math.hypot(pos.x - r.worldPos.x, pos.z - r.worldPos.z);
      const dy = Math.abs(pos.y - r.worldPos.y);
      if (dist <= 4.8 && dy < 4.5) {
        const solved = app.gameplay && app.gameplay.isSolved && app.gameplay.isSolved(r.relic.id);
        candidates.push({
          type: 'relic',
          dist,
          score: dist - 0.6,
          x: r.worldPos.x, y: r.worldPos.y, z: r.worldPos.z,
          label: `鉴赏遗珍 · ${r.relic.name}`,
          sub: solved ? '已通达考工 · 重温360°微距鉴宝' : '360°微距鉴宝与考工雅试',
          payload: r.relic
        });
      }
    }

    const pins = (currentHall && currentHall.pins) || [];
    for (let i = 0; i < pins.length; i++) {
      const p = pins[i];
      const dist = Math.hypot(pos.x - p.pos[0], pos.z - p.pos[2]);
      const dy = Math.abs(pos.y - p.pos[1]);
      if (dist <= 6.4 && dy < 6.5) {
        const key = `${currentHallId}:${i}`;
        const seen = !!exploreState.visitedPins[key];
        candidates.push({
          type: 'pin',
          dist,
          score: dist,
          x: p.pos[0], y: p.pos[1], z: p.pos[2],
          label: `驻足考据 · ${p.label}`,
          sub: seen ? `${p.title} · 已考据` : p.title,
          payload: { pin: p, key }
        });
      }
    }

    if (app.worldPortals && app.worldPortals.getInteractables) {
      candidates.push(...app.worldPortals.getInteractables(pos));
    }

    candidates.sort((a, b) => a.score - b.score);
    nearestTarget = candidates[0] || null;

    const modalOpen = !!document.querySelector('.museum-modal:not(.hidden)');
    if (nearestTarget && !modalOpen) {
      if (promptBtn) {
        promptBtn.classList.remove('hidden');
        if (promptTitleEl) promptTitleEl.textContent = nearestTarget.label;
        if (promptSubEl) promptSubEl.textContent = nearestTarget.sub;
      }
      focusRing.visible = true;
      const ringY = (nearestTarget.type === 'pin' && collision.isReady())
        ? Math.max(pos.y, collision.groundAt(nearestTarget.x, nearestTarget.z, nearestTarget.y + 0.5, groundInfo) > -Infinity
          ? collision.groundAt(nearestTarget.x, nearestTarget.z, nearestTarget.y + 0.5, groundInfo)
          : pos.y)
        : nearestTarget.y;
      focusRing.position.set(nearestTarget.x, ringY + 0.08, nearestTarget.z);
      const pulse = 1.0 + Math.sin(fxTime * 4.2) * 0.08;
      focusRing.scale.setScalar(pulse);
      const focusHex = nearestTarget.type === 'portal_river'
        ? 0x62f2e0
        : (nearestTarget.type === 'station_craft'
          ? 0x76e0b8
          : (nearestTarget.type === 'relic' ? 0x6ce8ba : 0xffe082));
      focusRingMat.color.setHex(focusHex);
    } else {
      if (promptBtn) promptBtn.classList.add('hidden');
      focusRing.visible = !!nearestTarget && !modalOpen;
    }
  }

  function updateProgressPill() {
    if (!progressEl) return;
    const sage = getSageByHall(currentHallId);
    const sageMet = (sage && app.nightWalk && app.nightWalk.isBefriended && app.nightWalk.isBefriended(sage.id)) ? 1 : 0;
    const relics = (app.getRelicEntries && app.getRelicEntries()) || [];
    const relicSolved = relics.filter((r) => app.gameplay && app.gameplay.isSolved && app.gameplay.isSolved(r.relic.id)).length;
    const pins = (currentHall && currentHall.pins) || [];
    let pinsVisited = 0;
    for (let i = 0; i < pins.length; i++) {
      if (exploreState.visitedPins[`${currentHallId}:${i}`]) pinsVisited++;
    }
    progressEl.textContent = `名士 ${sageMet}/${sage ? 1 : 0} · 遗珍 ${relicSolved}/${relics.length} · 胜迹 ${pinsVisited}/${pins.length}`;
  }

  function drawMinimap() {
    if (!mmCtx || !active) return;
    const S = MM_SIZE;
    const cx = S * 0.5, cy = S * 0.5;
    const R = S * 0.5 - 4;
    const scale = R / 32; // 32m radius visible radar

    const fwdX = -Math.sin(camYaw);
    const fwdZ = -Math.cos(camYaw);
    const rightX = Math.cos(camYaw);
    const rightZ = -Math.sin(camYaw);
    const toMap = (wx, wz) => {
      const dx = wx - pos.x;
      const dz = wz - pos.z;
      return [cx + (dx * rightX + dz * rightZ) * scale, cy - (dx * fwdX + dz * fwdZ) * scale];
    };

    mmCtx.clearRect(0, 0, S, S);
    mmCtx.save();
    mmCtx.beginPath();
    mmCtx.arc(cx, cy, R, 0, Math.PI * 2);
    mmCtx.clip();

    // Dark lacquer radial background
    const bg = mmCtx.createRadialGradient(cx, cy, 4, cx, cy, R);
    bg.addColorStop(0, 'rgba(26, 22, 18, 0.94)');
    bg.addColorStop(1, 'rgba(8, 11, 18, 0.96)');
    mmCtx.fillStyle = bg;
    mmCtx.fillRect(0, 0, S, S);

    // Concentric range rings (15m, 30m)
    mmCtx.strokeStyle = 'rgba(232, 194, 126, 0.16)';
    mmCtx.lineWidth = 1;
    [15, 30].forEach((m) => {
      mmCtx.beginPath();
      mmCtx.arc(cx, cy, m * scale, 0, Math.PI * 2);
      mmCtx.stroke();
    });

    // Subtle crosshairs
    mmCtx.beginPath();
    mmCtx.moveTo(cx - R, cy); mmCtx.lineTo(cx + R, cy);
    mmCtx.moveTo(cx, cy - R); mmCtx.lineTo(cx, cy + R);
    mmCtx.stroke();

    // Walk zone bounds outline
    if (zone && zone.bounds) {
      const [bx0, bx1, bz0, bz1] = zone.bounds;
      const corners = [toMap(bx0, bz0), toMap(bx1, bz0), toMap(bx1, bz1), toMap(bx0, bz1)];
      mmCtx.strokeStyle = 'rgba(232, 194, 126, 0.34)';
      mmCtx.fillStyle = 'rgba(232, 194, 126, 0.06)';
      mmCtx.beginPath();
      mmCtx.moveTo(corners[0][0], corners[0][1]);
      for (let i = 1; i < 4; i++) mmCtx.lineTo(corners[i][0], corners[i][1]);
      mmCtx.closePath();
      mmCtx.fill();
      mmCtx.stroke();
    }

    // Golden viewing-cone sector (always pointing straight up = camera forward)
    const coneGrad = mmCtx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.72);
    coneGrad.addColorStop(0, 'rgba(255, 214, 122, 0.30)');
    coneGrad.addColorStop(1, 'rgba(255, 214, 122, 0.0)');
    mmCtx.fillStyle = coneGrad;
    mmCtx.beginPath();
    mmCtx.moveTo(cx, cy);
    mmCtx.arc(cx, cy, R * 0.72, -Math.PI * 0.5 - 0.42, -Math.PI * 0.5 + 0.42);
    mmCtx.closePath();
    mmCtx.fill();

    // Landmark pins (soft gold dots)
    const pins = (currentHall && currentHall.pins) || [];
    for (let i = 0; i < pins.length; i++) {
      const [px, py] = toMap(pins[i].pos[0], pins[i].pos[2]);
      const seen = !!exploreState.visitedPins[`${currentHallId}:${i}`];
      mmCtx.fillStyle = seen ? 'rgba(130, 224, 186, 0.78)' : 'rgba(244, 212, 138, 0.65)';
      mmCtx.beginPath();
      mmCtx.arc(px, py, 2.3, 0, Math.PI * 2);
      mmCtx.fill();
    }

    // Relics (amber / emerald when solved)
    const relics = (app.getRelicEntries && app.getRelicEntries()) || [];
    for (let i = 0; i < relics.length; i++) {
      const r = relics[i];
      const [px, py] = toMap(r.worldPos.x, r.worldPos.z);
      const solved = app.gameplay && app.gameplay.isSolved && app.gameplay.isSolved(r.relic.id);
      mmCtx.fillStyle = solved ? '#5fe8b2' : '#ffbd4a';
      mmCtx.strokeStyle = 'rgba(12, 10, 8, 0.9)';
      mmCtx.lineWidth = 1.2;
      mmCtx.beginPath();
      mmCtx.arc(px, py, 4.0, 0, Math.PI * 2);
      mmCtx.fill();
      mmCtx.stroke();
    }

    // Sage (vermilion-gold diamond)
    const sage = getSageByHall(currentHallId);
    if (sage) {
      const [sx, sy] = toMap(sage.pos[0], sage.pos[2]);
      const isMet = app.nightWalk && app.nightWalk.isBefriended && app.nightWalk.isBefriended(sage.id);
      mmCtx.save();
      mmCtx.translate(sx, sy);
      mmCtx.rotate(Math.PI * 0.25);
      mmCtx.fillStyle = isMet ? '#6ee8bc' : '#d94838';
      mmCtx.strokeStyle = '#ffe59c';
      mmCtx.lineWidth = 1.2;
      mmCtx.fillRect(-3.6, -3.6, 7.2, 7.2);
      mmCtx.strokeRect(-3.6, -3.6, 7.2, 7.2);
      mmCtx.restore();
    }

    // Qinggong Trial ring waypoints & active gold beacon on radar
    const trialTarget = app.qinggongTrial && app.qinggongTrial.getActiveTarget && app.qinggongTrial.getActiveTarget();
    if (trialTarget && Array.isArray(trialTarget.allRings)) {
      const rem = trialTarget.allRings.slice(trialTarget.index);
      if (rem.length > 0) {
        const [tx, ty] = toMap(trialTarget.x, trialTarget.z);
        mmCtx.save();
        mmCtx.strokeStyle = 'rgba(255, 224, 118, 0.72)';
        mmCtx.lineWidth = 1.4;
        mmCtx.setLineDash([3, 3]);
        mmCtx.beginPath();
        mmCtx.moveTo(cx, cy);
        mmCtx.lineTo(tx, ty);
        mmCtx.stroke();
        mmCtx.setLineDash([]);
        for (let i = 0; i < rem.length; i++) {
          const [rx, ry] = toMap(rem[i][0], rem[i][2]);
          if (i === 0) {
            const pulse = 5.2 + Math.sin(fxTime * 6.5) * 1.4;
            mmCtx.strokeStyle = '#ffe88a';
            mmCtx.lineWidth = 1.8;
            mmCtx.beginPath();
            mmCtx.arc(rx, ry, pulse, 0, Math.PI * 2);
            mmCtx.stroke();
            mmCtx.fillStyle = '#fff3b8';
            mmCtx.beginPath();
            mmCtx.arc(rx, ry, 2.8, 0, Math.PI * 2);
            mmCtx.fill();
          } else {
            mmCtx.strokeStyle = 'rgba(244, 198, 92, 0.72)';
            mmCtx.lineWidth = 1.2;
            mmCtx.beginPath();
            mmCtx.arc(rx, ry, 3.2, 0, Math.PI * 2);
            mmCtx.stroke();
          }
        }
        mmCtx.restore();
      }
    }

    // V33.0 Time-River return portal & diegetic trial/craft beacon markers
    const wm = (app.worldPortals && app.worldPortals.getMinimapMarkers) ? app.worldPortals.getMinimapMarkers() : [];
    for (let i = 0; i < wm.length; i++) {
      const [mx, my] = toMap(wm[i].x, wm[i].z);
      if (wm[i].kind === 'portal') {
        mmCtx.fillStyle = '#56f0dc';
        mmCtx.strokeStyle = '#ffe59c';
        mmCtx.lineWidth = 1.4;
        mmCtx.fillRect(mx - 4.2, my - 4.2, 8.4, 8.4);
        mmCtx.strokeRect(mx - 4.2, my - 4.2, 8.4, 8.4);
      } else {
        mmCtx.fillStyle = wm[i].kind === 'trial' ? '#ffe27a' : '#76e0b8';
        mmCtx.beginPath();
        mmCtx.arc(mx, my, 3.2, 0, Math.PI * 2);
        mmCtx.fill();
      }
    }

    // V34.0 Off-radar directional edge wayfinder triangles (never lose the next landmark!)
    const drawEdgeWayfinder = (wx, wz, fillHex, strokeHex) => {
      const rx = ((wx - pos.x) * rightX + (wz - pos.z) * rightZ) * scale;
      const ry = -((wx - pos.x) * fwdX + (wz - pos.z) * fwdZ) * scale;
      const distPx = Math.hypot(rx, ry);
      if (distPx <= R - 6 || distPx < 1e-3) return;
      const ux = rx / distPx;
      const uy = ry / distPx;
      const ex = cx + ux * (R - 5.5);
      const ey = cy + uy * (R - 5.5);
      mmCtx.save();
      mmCtx.translate(ex, ey);
      mmCtx.rotate(Math.atan2(uy, ux) + Math.PI * 0.5);
      mmCtx.fillStyle = fillHex;
      mmCtx.strokeStyle = strokeHex;
      mmCtx.lineWidth = 1.0;
      mmCtx.beginPath();
      mmCtx.moveTo(0, -5.2);
      mmCtx.lineTo(4.0, 3.8);
      mmCtx.lineTo(-4.0, 3.8);
      mmCtx.closePath();
      mmCtx.fill();
      mmCtx.stroke();
      mmCtx.restore();
    };
    if (trialTarget && Array.isArray(trialTarget.allRings) && trialTarget.index < trialTarget.allRings.length) {
      drawEdgeWayfinder(trialTarget.x, trialTarget.z, '#ffe88a', '#2a190a');
    }
    let nearestUnsolved = null;
    let nearestUnsolvedD = Infinity;
    for (let i = 0; i < relics.length; i++) {
      const r = relics[i];
      const solved = app.gameplay && app.gameplay.isSolved && app.gameplay.isSolved(r.relic.id);
      if (!solved) {
        const d = Math.hypot(r.worldPos.x - pos.x, r.worldPos.z - pos.z);
        if (d < nearestUnsolvedD) { nearestUnsolvedD = d; nearestUnsolved = r; }
      }
    }
    if (nearestUnsolved) {
      drawEdgeWayfinder(nearestUnsolved.worldPos.x, nearestUnsolved.worldPos.z, '#ffbd4a', '#140e08');
    }
    if (sage) {
      const isMet = app.nightWalk && app.nightWalk.isBefriended && app.nightWalk.isBefriended(sage.id);
      if (!isMet) drawEdgeWayfinder(sage.pos[0], sage.pos[2], '#e85644', '#ffe59c');
    }
    for (let i = 0; i < wm.length; i++) {
      if (wm[i].kind === 'portal') drawEdgeWayfinder(wm[i].x, wm[i].z, '#56f0dc', '#ffe59c');
    }

    // Center player chevron (oriented along ranger facing relative to camera)
    const avFwdX = Math.sin(facingYaw);
    const avFwdZ = Math.cos(facingYaw);
    const avSx = avFwdX * rightX + avFwdZ * rightZ;
    const avSy = avFwdX * fwdX + avFwdZ * fwdZ;
    const avAng = Math.atan2(avSx, avSy);
    mmCtx.save();
    mmCtx.translate(cx, cy);
    mmCtx.rotate(avAng);
    mmCtx.fillStyle = '#fff5da';
    mmCtx.strokeStyle = '#b83a2b';
    mmCtx.lineWidth = 1.4;
    mmCtx.beginPath();
    mmCtx.moveTo(0, -6.5);
    mmCtx.lineTo(4.6, 4.8);
    mmCtx.lineTo(0, 2.2);
    mmCtx.lineTo(-4.6, 4.8);
    mmCtx.closePath();
    mmCtx.fill();
    mmCtx.stroke();
    mmCtx.restore();

    mmCtx.restore();

    // Outer compass rim
    mmCtx.strokeStyle = 'rgba(240, 204, 126, 0.72)';
    mmCtx.lineWidth = 1.5;
    mmCtx.beginPath();
    mmCtx.arc(cx, cy, R, 0, Math.PI * 2);
    mmCtx.stroke();

    // Position the floating North ("北") badge along the outer rim
    if (northEl) {
      const nX = -rightZ; // world north (0, -1) dotted with right (cos, -sin) -> sin(camYaw)
      const nY = -fwdZ;   // world north (0, -1) dotted with fwd (-sin, -cos) -> cos(camYaw)
      const nr = R + 1;
      northEl.style.left = `${cx + nX * nr}px`;
      northEl.style.top = `${cy - nY * nr}px`;
    }
  }

  function jump() {
    if (!active) return false;
    if (grounded || (coyoteTimer > 0 && jumpsUsed === 0)) {
      vy = JUMP_V1;
      grounded = false;
      coyoteTimer = 0;
      jumpsUsed = 1;
      spawnFxRing(pos.x, pos.y + 0.06, pos.z, 0xffdc80, 0.55, 2.1, 0.52, 0.85);
      if (app.audio && app.audio.playQinggong) app.audio.playQinggong(1);
      return true;
    }
    if (jumpsUsed === 1) {
      vy = JUMP_V2;
      grounded = false;
      jumpsUsed = 2;
      avatar.triggerSpin();
      // Small forward impulse along ranger facing
      const imp = 1.05;
      const fx = Math.sin(facingYaw) * imp;
      const fz = Math.cos(facingYaw) * imp;
      const [sx, sz] = resolveWallSlide(pos.x, pos.z, fx, fz);
      pos.x = THREE.MathUtils.clamp(pos.x + sx * 0.45, zone.bounds[0], zone.bounds[1]);
      pos.z = THREE.MathUtils.clamp(pos.z + sz * 0.45, zone.bounds[2], zone.bounds[3]);
      spawnFxRing(pos.x, pos.y + 0.08, pos.z, 0xffe494, 0.72, 3.1, 0.85, 0.96);
      if (app.audio && app.audio.playQinggong) app.audio.playQinggong(2);
      showStatus('凌波二段轻功 · 踏云登高', 1.8);
      return true;
    }
    return false;
  }

  function dash() {
    if (!active || dashCooldown > 0) return false;
    dashTimer = DASH_DUR;
    dashCooldown = DASH_COOLDOWN;
    dashDirX = Math.sin(facingYaw);
    dashDirZ = Math.cos(facingYaw);
    moveTarget = null;
    if (!grounded) {
      vy = Math.max(vy, 2.1);
    }
    if (avatar.triggerDash) avatar.triggerDash(0.28);
    spawnFxRing(pos.x, pos.y + 0.25, pos.z, 0xffe494, 0.55, 2.85, 0.54, 0.94);
    if (app.audio && app.audio.playDash) app.audio.playDash();
    showStatus('御风冲刺 · 踏雪无痕', 1.3);
    return true;
  }

  function interactNearest() {
    if (!active) return false;
    scanInteractables();
    if (!nearestTarget) return false;
    const t = nearestTarget;
    if (t.type === 'portal_river' || t.type === 'station_trial' || t.type === 'station_craft') {
      if (promptBtn) promptBtn.classList.add('hidden');
      return !!(app.worldPortals && app.worldPortals.triggerInteractable(t));
    }
    if (t.type === 'sage') {
      // Turn ranger gracefully toward sage
      facingYaw = Math.atan2(t.x - pos.x, t.z - pos.z);
      avatar.setFacing(facingYaw);
      if (promptBtn) promptBtn.classList.add('hidden');
      if (app.nightWalk && app.nightWalk.openSageModal) app.nightWalk.openSageModal(t.payload);
      return true;
    }
    if (t.type === 'relic') {
      facingYaw = Math.atan2(t.x - pos.x, t.z - pos.z);
      avatar.setFacing(facingYaw);
      if (promptBtn) promptBtn.classList.add('hidden');
      if (app.gameplay && app.gameplay.openRelic) app.gameplay.openRelic(t.payload.id, false);
      return true;
    }
    if (t.type === 'pin') {
      const { pin, key } = t.payload;
      if (!exploreState.visitedPins[key]) {
        exploreState.visitedPins[key] = true;
        saveExploreState(exploreState);
      }
      if (app.hud && app.hud.openPinInfo) {
        app.hud.openPinInfo(pin);
      } else {
        const card = document.getElementById('info-card');
        const ti = document.getElementById('info-title');
        const de = document.getElementById('info-desc');
        if (ti) ti.textContent = pin.title;
        if (de) de.textContent = pin.desc;
        if (card) card.classList.remove('hidden');
      }
      if (app.audio && app.audio.playChime) app.audio.playChime('discover');
      updateProgressPill();
      showStatus(`已考据 · ${pin.label}`, 2.0);
      return true;
    }
    return false;
  }

  function setActive(on, opts = {}) {
    const willBeActive = typeof on === 'boolean' ? on : !active;
    if (willBeActive && currentHallId === 'timeriver') {
      const tr = app.getTimeRiverController && app.getTimeRiverController();
      const targetHall = (tr && tr.getActiveStop && tr.getActiveStop().hallId) || 'qingming';
      app.enterHallById(targetHall);
    }

    let handoffPose = null;
    if (willBeActive && app.nightWalk && app.nightWalk.isActive && app.nightWalk.isActive()) {
      handoffPose = app.nightWalk.getPose ? app.nightWalk.getPose() : null;
      app.nightWalk.setActive(false);
    }

    active = willBeActive;
    document.body.classList.toggle('thirdperson-active', active);
    if (toggleBtn) toggleBtn.classList.toggle('active', active);
    if (tpHud) tpHud.classList.toggle('hidden', !active);
    group.visible = active;

    if (active) {
      if (typeof app.closeFloatingPanels === 'function') app.closeFloatingPanels('thirdperson');
      zone = TP_HALL_ZONES[currentHallId] || TP_HALL_ZONES.qingming;
      ensureCollisionBaked();
      if (avatar.resetSpin) avatar.resetSpin();
      if (handoffPose && Number.isFinite(handoffPose.x) && Number.isFinite(handoffPose.z)) {
        pos.set(
          THREE.MathUtils.clamp(handoffPose.x, zone.bounds[0], zone.bounds[1]),
          handoffPose.feetY,
          THREE.MathUtils.clamp(handoffPose.z, zone.bounds[2], zone.bounds[3])
        );
        const gy = collision.groundAt(pos.x, pos.z, pos.y + 1.2, groundInfo);
        if (gy > -Infinity) pos.y = gy;
        lastSafeDryPos.copy(pos);
        camYaw = handoffPose.yaw || 0;
        camPitch = 0.19;
        desiredCamDist = 5.35;
        curCamDist = 5.35;
        facingYaw = Math.atan2(-Math.sin(camYaw), -Math.cos(camYaw));
        vy = 0; grounded = true; jumpsUsed = 0; waterSkimTimer = 0;
        dashTimer = 0; dashCooldown = 0;
        if (placeEl) placeEl.textContent = zone.label;
        avatar.root.position.copy(pos);
        avatar.setFacing(facingYaw);
      } else if (!opts.keepPos) {
        snapToSpawn(currentHallId);
      }
      moveTarget = null;
      destRing.visible = false;
      curSpeed = 0; curRun = 0; curTurnRate = 0;
      applyCamera(0.016, true);
      scanInteractables();
      updateProgressPill();
      syncOutfitBtn();
      drawMinimap();
      if (statusEl) { statusEl.textContent = DEFAULT_HINT; statusEl.classList.remove('flash'); }
      if (app.audio && app.audio.playChime) app.audio.playChime('dock');
    } else {
      moveTarget = null;
      destRing.visible = false;
      focusRing.visible = false;
      dashTimer = 0;
      dashCooldown = 0;
      if (app.qinggongTrial && app.qinggongTrial.isRunning && app.qinggongTrial.isRunning()) {
        app.qinggongTrial.stopTrial();
      }
      if (avatar.resetSpin) avatar.resetSpin();
      if (promptBtn) promptBtn.classList.add('hidden');
      camera.fov = BASE_FOV;
      camera.updateProjectionMatrix();
    }
  }

  function setPose(x, z, newCamYaw = 0, newCamPitch = 0.19, forceY = null, camDistOverride = null) {
    ensureCollisionBaked();
    const cx = THREE.MathUtils.clamp(x, zone.bounds[0], zone.bounds[1]);
    const cz = THREE.MathUtils.clamp(z, zone.bounds[2], zone.bounds[3]);
    let cy = forceY;
    if (cy === null || cy === undefined) {
      const gy = collision.groundAt(cx, cz, zone.spawn[1] + 12.0, groundInfo);
      cy = gy > -Infinity ? gy : zone.spawn[1];
    }
    pos.set(cx, cy, cz);
    if (!groundInfo.water && forceY === null) lastSafeDryPos.copy(pos);
    camYaw = newCamYaw;
    camPitch = THREE.MathUtils.clamp(newCamPitch, -0.28, 1.10);
    if (Number.isFinite(camDistOverride)) {
      desiredCamDist = THREE.MathUtils.clamp(camDistOverride, 2.6, 9.8);
      curCamDist = desiredCamDist;
    }
    facingYaw = Math.atan2(-Math.sin(camYaw), -Math.cos(camYaw));
    vy = 0;
    grounded = forceY === null;
    jumpsUsed = 0;
    waterSkimTimer = 0;
    dashTimer = 0;
    dashCooldown = 0;
    moveTarget = null;
    if (avatar.resetSpin) avatar.resetSpin();
    avatar.root.position.copy(pos);
    avatar.setFacing(facingYaw);
    avatar.animate(0.016, { speed: 0, run: 0, grounded, vy, turnRate: 0 });
    applyCamera(0.016, true);
    scanInteractables();
    updateProgressPill();
    drawMinimap();
  }

  function approachSage() {
    const sage = getSageByHall(currentHallId);
    if (!sage) return false;
    const dx = pos.x - sage.pos[0];
    const dz = pos.z - sage.pos[2];
    const len = Math.max(0.01, Math.hypot(dx, dz));
    const tx = sage.pos[0] + (dx / len) * 2.45;
    const tz = sage.pos[2] + (dz / len) * 2.45;
    const yawToSage = Math.atan2(tx - sage.pos[0], tz - sage.pos[2]);
    setPose(tx, tz, yawToSage + 0.22, 0.19, null);
    facingYaw = Math.atan2(sage.pos[0] - pos.x, sage.pos[2] - pos.z);
    avatar.setFacing(facingYaw);
    scanInteractables();
    drawMinimap();
    return true;
  }

  // Bind UI buttons
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (app.enterExploreMode && app.getAppMode && app.getAppMode() !== 'explore') {
        app.enterExploreMode((currentHallId && currentHallId !== 'timeriver') ? currentHallId : 'timeriver');
      } else if (app.enterMuseumMode && app.getAppMode && app.getAppMode() === 'explore') {
        app.enterMuseumMode();
      } else {
        setActive();
      }
    });
  }
  if (exitBtn) exitBtn.addEventListener('click', () => {
    if (app.enterMuseumMode && app.getAppMode && app.getAppMode() === 'explore') {
      app.enterMuseumMode();
    } else {
      setActive(false);
    }
  });
  if (jumpBtn) jumpBtn.addEventListener('click', () => jump());
  if (dashBtn) dashBtn.addEventListener('click', () => dash());
  if (trialBtn) {
    trialBtn.addEventListener('click', () => {
      if (app.qinggongTrial && app.qinggongTrial.toggleTrial) {
        app.qinggongTrial.toggleTrial();
      }
    });
  }
  if (outfitBtn) outfitBtn.addEventListener('click', () => cycleOutfit());
  if (sprintBtn) {
    sprintBtn.addEventListener('click', () => {
      sprintLocked = !sprintLocked;
      sprintBtn.classList.toggle('active', sprintLocked);
      showStatus(sprintLocked ? '已开启轻身疾跑' : '已切换常步漫行', 1.4);
    });
  }
  if (fpvBtn) {
    fpvBtn.addEventListener('click', () => {
      if (app.nightWalk && app.nightWalk.setActive) app.nightWalk.setActive(true);
    });
  }
  if (promptBtn) {
    promptBtn.addEventListener('click', () => {
      if (app.riverSail && app.riverSail.isActive && app.riverSail.isActive()) {
        app.riverSail.dockNearest();
      } else {
        interactNearest();
      }
    });
  }

  return {
    group,
    avatar,
    onHallLoaded(worldGroup, hall) {
      currentHall = hall || null;
      currentHallId = hall ? hall.id : 'timeriver';
      bakedHallId = null;
      collision.clear();
      nearestTarget = null;
      if (currentHallId === 'timeriver') {
        if (active) setActive(false);
        return;
      }
      zone = TP_HALL_ZONES[currentHallId] || TP_HALL_ZONES.qingming;
      if (active) {
        snapToSpawn(currentHallId);
        applyCamera(0.016, true);
        scanInteractables();
        updateProgressPill();
        drawMinimap();
      }
    },

    update(dt, keysDown) {
      fxTime += dt;
      // Update expanding FX rings
      for (let i = 0; i < fxRings.length; i++) {
        const r = fxRings[i];
        if (r.life > 0) {
          r.life = Math.max(0, r.life - dt);
          const p = 1 - r.life / r.maxLife;
          const sc = THREE.MathUtils.lerp(r.startScale, r.endScale, 1 - Math.pow(1 - p, 2.2));
          r.mesh.scale.setScalar(sc);
          r.mat.opacity = (1 - p) * 0.88;
          r.mesh.visible = r.life > 0.005;
        }
      }

      if (!active) return;

      ensureCollisionBaked();

      dashCooldown = Math.max(0, dashCooldown - dt);
      if (dashBtn) dashBtn.classList.toggle('active', dashTimer > 0);
      if (trialBtn) trialBtn.classList.toggle('active', !!(app.qinggongTrial && app.qinggongTrial.isRunning()));

      const fwdX = -Math.sin(camYaw);
      const fwdZ = -Math.cos(camYaw);
      const rightX = Math.cos(camYaw);
      const rightZ = -Math.sin(camYaw);

      let inX = 0, inZ = 0;
      if (keysDown['w'] || keysDown['arrowup']) { inX += fwdX; inZ += fwdZ; moveTarget = null; }
      if (keysDown['s'] || keysDown['arrowdown']) { inX -= fwdX; inZ -= fwdZ; moveTarget = null; }
      if (keysDown['d'] || keysDown['arrowright']) { inX += rightX; inZ += rightZ; moveTarget = null; }
      if (keysDown['a'] || keysDown['arrowleft']) { inX -= rightX; inZ -= rightZ; moveTarget = null; }
      if (app.touchInput && Math.hypot(app.touchInput.x, app.touchInput.y) > 0.08) {
        inX += fwdX * app.touchInput.y + rightX * app.touchInput.x;
        inZ += fwdZ * app.touchInput.y + rightZ * app.touchInput.x;
        moveTarget = null;
      }

      let hasMove = false;
      let moveDirX = 0, moveDirZ = 0;
      const isSprint = !!(keysDown['shift'] || sprintLocked);

      if (Math.hypot(inX, inZ) > 0.01) {
        const l = Math.hypot(inX, inZ);
        moveDirX = inX / l;
        moveDirZ = inZ / l;
        hasMove = true;
      } else if (moveTarget) {
        const dx = moveTarget.x - pos.x;
        const dz = moveTarget.z - pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.35) {
          moveDirX = dx / dist;
          moveDirZ = dz / dist;
          hasMove = true;
        } else {
          moveTarget = null;
        }
      }

      let nx = pos.x, nz = pos.z;
      let turnRate = 0;
      if (dashTimer > 0) {
        dashTimer = Math.max(0, dashTimer - dt);
        curSpeed = DASH_SPEED;
        curRun = 1;
        const rawX = dashDirX * DASH_SPEED * dt;
        const rawZ = dashDirZ * DASH_SPEED * dt;
        const [sx, sz] = resolveWallSlide(pos.x, pos.z, rawX, rawZ);
        nx = THREE.MathUtils.clamp(pos.x + sx, zone.bounds[0], zone.bounds[1]);
        nz = THREE.MathUtils.clamp(pos.z + sz, zone.bounds[2], zone.bounds[3]);
      } else {
        const targetSpeed = hasMove ? (isSprint ? RUN_SPEED : WALK_SPEED) : 0;
        curSpeed += (targetSpeed - curSpeed) * (1 - Math.exp(-dt * (hasMove ? 14 : 18)));
        curRun += ((hasMove && isSprint ? 1 : 0) - curRun) * (1 - Math.exp(-dt * 12));

        if (hasMove && curSpeed > 0.08) {
          const rawX = moveDirX * curSpeed * dt;
          const rawZ = moveDirZ * curSpeed * dt;
          const [sx, sz] = resolveWallSlide(pos.x, pos.z, rawX, rawZ);
          nx = THREE.MathUtils.clamp(pos.x + sx, zone.bounds[0], zone.bounds[1]);
          nz = THREE.MathUtils.clamp(pos.z + sz, zone.bounds[2], zone.bounds[3]);

          const targetFacing = Math.atan2(moveDirX, moveDirZ);
          const diff = shortestAngleDiff(facingYaw, targetFacing);
          const stepAng = diff * (1 - Math.exp(-dt * 14));
          facingYaw += stepAng;
          turnRate = THREE.MathUtils.clamp(diff * 2.2, -1.6, 1.6);
        }
      }
      curTurnRate = turnRate;

      // Ground height & Water-Skimming (凌波踏水)
      const probeMax = grounded ? pos.y + STEP_UP : pos.y + 0.32;
      let gy = collision.groundAt(nx, nz, probeMax, groundInfo);
      if (gy === -Infinity) {
        gy = zone.spawn[1];
        groundInfo.water = false;
      }

      pos.x = nx;
      pos.z = nz;

      if (groundInfo.water) {
        if (pos.y <= gy + 0.15 && vy <= 0) {
          if (waterSkimTimer < WATER_SKIM_MAX) {
            pos.y = gy + 0.03;
            vy = 0;
            grounded = true;
            coyoteTimer = 0.12;
            jumpsUsed = 0;
            waterSkimTimer += dt;
            waterRippleCooldown -= dt;
            waterSoundCooldown -= dt;
            if (waterRippleCooldown <= 0) {
              spawnFxRing(pos.x, gy + 0.04, pos.z, 0x8ce8ff, 0.35, 1.9, 0.72, 0.85);
              waterRippleCooldown = 0.22;
            }
            if (waterSoundCooldown <= 0) {
              if (app.audio && app.audio.playQinggong) app.audio.playQinggong(3);
              waterSoundCooldown = 0.48;
            }
          } else {
            // Water skim stamina spent — rescue cleanly back to dry shore
            pos.copy(lastSafeDryPos);
            vy = 0;
            grounded = true;
            jumpsUsed = 0;
            waterSkimTimer = 0;
            spawnFxRing(pos.x, pos.y + 0.08, pos.z, 0xffdc80, 0.65, 2.8, 0.82, 0.96);
            if (app.audio && app.audio.playQinggong) app.audio.playQinggong(2);
            showStatus('凌波气尽 · 已施轻功返岸', 2.2);
          }
        } else {
          vy += GRAVITY * dt;
          pos.y += vy * dt;
        }
      } else {
        if (grounded && vy <= 0) {
          if (pos.y - gy <= STEP_DOWN) {
            pos.y = gy;
            vy = 0;
            jumpsUsed = 0;
            coyoteTimer = 0.12;
            waterSkimTimer = 0;
            lastSafeDryPos.copy(pos);
          } else {
            grounded = false;
            coyoteTimer = 0.12;
          }
        } else {
          coyoteTimer = Math.max(0, coyoteTimer - dt);
          vy += GRAVITY * dt;
          pos.y += vy * dt;
          if (vy <= 0 && pos.y <= gy + 0.05) {
            const hardFall = vy < -6.0;
            pos.y = gy;
            vy = 0;
            grounded = true;
            jumpsUsed = 0;
            waterSkimTimer = 0;
            lastSafeDryPos.copy(pos);
            if (hardFall) {
              spawnFxRing(pos.x, pos.y + 0.05, pos.z, 0xffdc80, 0.42, 1.85, 0.46, 0.72);
            }
          }
        }
      }

      if (pos.y < zone.spawn[1] - 6) {
        pos.copy(lastSafeDryPos);
        vy = 0;
        grounded = true;
        jumpsUsed = 0;
        waterSkimTimer = 0;
        showStatus('凌波气尽 · 已施轻功返岸', 2.2);
      }

      // Procedural stone/timber footstep audio synchronized to stride distance
      if (grounded && !groundInfo.water && curSpeed > 0.65 && dashTimer <= 0) {
        stepAccum += curSpeed * dt;
        const strideLen = curRun > 0.5 ? 2.15 : 1.72;
        if (stepAccum >= strideLen) {
          stepAccum = 0;
          if (app.audio && app.audio.playFootstep) app.audio.playFootstep(curRun > 0.5);
        }
      } else if (!grounded || curSpeed <= 0.35) {
        stepAccum = 0;
      }

      // Click-to-walk destination ring fade
      if (destOpacity > 0.01) {
        destOpacity = Math.max(0, destOpacity - dt * 0.65);
        destRingMat.opacity = destOpacity;
        destRing.scale.setScalar(1.0 + (1 - destOpacity) * 0.65);
        destRing.visible = destOpacity > 0.01;
      }

      // Transient status message restore
      if (statusTimer > 0) {
        statusTimer -= dt;
        if (statusTimer <= 0 && statusEl) {
          statusEl.textContent = DEFAULT_HINT;
          statusEl.classList.remove('flash');
        }
      }

      avatar.root.position.copy(pos);
      avatar.setFacing(facingYaw);
      avatar.animate(dt, { speed: curSpeed, run: curRun, grounded, vy, turnRate: curTurnRate });
      applyCamera(dt, false);
      scanInteractables();
      updateProgressPill();
      drawMinimap();
    },

    applyCameraOverride() {
      if (!active) return false;
      applyCamera(0.016, true);
      return true;
    },

    handleLookDrag(dx, dy) {
      if (!active) return false;
      camYaw -= dx * 0.0055;
      camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.0046, -0.28, 1.10);
      applyCamera(0.016, true);
      drawMinimap();
      return true;
    },

    handleWheel(deltaY) {
      if (!active) return false;
      desiredCamDist = THREE.MathUtils.clamp(desiredCamDist + deltaY * 0.0045, 2.6, 9.8);
      applyCamera(0.016, true);
      return true;
    },

    handlePointerClick(raycaster) {
      if (!active) return false;
      // Clicking ground walks ranger there via click-to-move lotus ring
      groundPlane.constant = -pos.y;
      if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
        if (
          hitPoint.x >= zone.bounds[0] && hitPoint.x <= zone.bounds[1] &&
          hitPoint.z >= zone.bounds[2] && hitPoint.z <= zone.bounds[3]
        ) {
          const tx = hitPoint.x, tz = hitPoint.z;
          const gy = collision.groundAt(tx, tz, pos.y + 4.0, groundInfo);
          const ty = gy > -Infinity ? gy : pos.y;
          moveTarget = new THREE.Vector3(tx, ty, tz);
          destRing.position.set(tx, ty + 0.06, tz);
          destOpacity = 0.92;
          destRingMat.opacity = destOpacity;
          destRing.visible = true;
          return true;
        }
      }
      return false;
    },

    setActive,
    isActive: () => active,
    jump,
    dash,
    setOutfit,
    cycleOutfit,
    getOutfit: () => (avatar.getOutfit ? avatar.getOutfit() : RANGER_OUTFITS[0]),
    getAllOutfits: () => RANGER_OUTFITS,
    notifyStatus: showStatus,
    interactNearest,
    approachSage,
    setPose,
    getPose: () => ({ x: pos.x, feetY: pos.y, z: pos.z, yaw: camYaw }),
    getVectorPos: () => pos,
    getCollision: () => (bakedHallId === currentHallId && collision.isReady() ? collision : null),
    getGtaoExcludes: () => gtaoExcludes,
    ensureCollisionBaked,
    getNearestInteractable: () => nearestTarget,
    spawnFxRing,
    setSprintLocked: (v) => {
      sprintLocked = !!v;
      if (sprintBtn) sprintBtn.classList.toggle('active', sprintLocked);
    }
  };
}
