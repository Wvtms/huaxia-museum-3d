import * as THREE from 'three';
import { createPlaque, createCurvedChineseRoof } from '../assets/architecture.js';

/**
 * V33.0 「时空渡口门与馆内实景百工台」 (World-Space Diegetic Portals & Craft Beacons)
 *
 * Replaces cluttered screen buttons in Third-Person Explore Mode with diegetic 3D landmarks
 * inside every one of the 10 Dynasty Halls:
 *  1. 「时间长河渡口门」 (Time-River Return Portal): sculpted vermilion-gilded archway with a
 *     custom GLSL swirling starlit water-mirror curtain — walk near + [E] / Tap to sail back
 *     onto the River of Time right beside this dynasty's dock.
 *  2. 「凌波踏云试炼碑」 (Qinggong Trial Pedestal): golden lotus-ring pillar near each hall's
 *     course start — interact to launch that hall's 5-ring aerial trial.
 *  3. 「实景百工台」 (Historically-Matched Craft Stations): Bi Sheng Printing Press, Lu Ban
 *     Dougong Lab, Arch Explode Perspective, Zenghouyi Bianzhong Bells, or Festival Lanterns.
 *
 * Strictly zero extra WebGL contexts, zero native emoji, clean geometry/material disposal on hall change.
 */

export const CRAFT_STATION_META = {
  printing: {
    label: '毕昇活字 · 胶泥排印案',
    sub: '宋代活字检字排盘 · 刷墨拓印宋刻书叶',
    plaque: '毕昇活字印坊',
    color: 0xe6a85c,
    action: (app) => app.printingPress && app.printingPress.open(true)
  },
  dougong: {
    label: '鲁班天工 · 斗拱榫卯台',
    sub: '宋式无钉榫卯六步拼装 · 八级抗震实测',
    plaque: '鲁班榫卯工坊',
    color: 0xffc864,
    action: (app) => app.dougongLab && app.dougongLab.open(true)
  },
  explode: {
    label: '营造法式 · 大木拆解台',
    sub: '五层古建梁架斗拱实时升空透视',
    plaque: '营造天工拆解',
    color: 0xf4b668,
    action: (app) => app.explode && app.explode.openPanel(true)
  },
  bianzhong: {
    label: '礼乐中华 · 青铜编钟台',
    sub: '曾侯乙双音青铜编钟自由击奏与古曲跟奏',
    plaque: '青铜礼乐编钟',
    color: 0x76e0b8,
    action: (app) => app.bianzhong && app.bianzhong.open(true)
  },
  blessing: {
    label: '元夕祈福 · 天灯烟花台',
    sub: '放飞书法孔明灯与燃放盛世鎏金礼花',
    plaque: '元夕祈福放灯',
    color: 0xff9d5c,
    action: (app) => app.blessing && app.blessing.open(true)
  }
};

// Verified open walkable coordinates per hall (avoiding Sages, Relics, buildings & walls)
export const HALL_WORLD_STATIONS = {
  qingming:  { portal: [-18.4, 28.4, 0.0],  trial: [-15.2, 22.8], craft: [-19.4, 17.5, 'printing'] },
  daming:    { portal: [0.0, 36.2, 0.0],    trial: [-4.4, 29.5],  craft: [5.8, 30.2, 'explode'] },
  qin:       { portal: [-3.2, 27.6, 0.0],   trial: [2.4, 22.8],   craft: [4.6, 20.0, 'bianzhong'] },
  han:       { portal: [0.0, 26.2, 0.0],    trial: [-4.8, 19.8],  craft: [5.2, 19.6, 'bianzhong'] },
  dunhuang:  { portal: [0.0, 23.4, 0.0],    trial: [-5.0, 17.2],  craft: [5.4, 16.8, 'blessing'] },
  westlake:  { portal: [-14.2, 25.4, 0.0],  trial: [-12.6, 19.5], craft: [-15.6, 14.2, 'printing'] },
  forbidden: { portal: [0.0, 39.8, 0.0],    trial: [-5.2, 32.8],  craft: [5.6, 32.4, 'dougong'] },
  shipyard:  { portal: [-14.2, 26.0, 0.0],  trial: [-11.8, 19.6], craft: [-16.4, 17.5, 'dougong'] },
  yuanming:  { portal: [0.0, 23.2, 0.0],    trial: [-5.2, 17.4],  craft: [5.4, 17.2, 'blessing'] },
  maple:     { portal: [-12.4, 21.4, 0.0],  trial: [-10.4, 15.8], craft: [-14.2, 14.0, 'blessing'] }
};

function createWaterMirrorMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(0x4be6d4) },
      uColorB: { value: new THREE.Color(0xffd982) }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p * vec2(1.0, 0.82));
        float angle = atan(p.y, p.x);
        float swirl = sin(r * 14.0 - uTime * 3.1 + angle * 2.0) * 0.5 + 0.5;
        float ripple = sin(vUv.y * 22.0 - uTime * 2.4) * 0.5 + 0.5;
        float edge = smoothstep(1.02, 0.62, r);
        float rim = smoothstep(0.55, 0.92, r) * smoothstep(1.04, 0.85, r);
        vec3 col = mix(uColorA, uColorB, swirl * 0.52 + rim * 0.85);
        float alpha = edge * (0.28 + 0.30 * swirl + 0.16 * ripple) + rim * 0.65;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
      }
    `
  });
}

function buildTimeRiverReturnPortal(ctx, mirrorMat) {
  const { MAT } = ctx;
  const g = new THREE.Group();
  g.name = 'v33-timeriver-return-portal';

  // Carved marble lotus plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 1.45), MAT.marble);
  plinth.position.y = 0.14;
  plinth.receiveShadow = true;
  g.add(plinth);
  const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.06, 1.54), MAT.goldTrim);
  plinthTrim.position.y = 0.29;
  g.add(plinthTrim);

  // Twin crimson columns with gilded bronze rings
  const colGeo = new THREE.CylinderGeometry(0.14, 0.17, 3.6, 12);
  [-1.55, 1.55].forEach((x) => {
    const col = new THREE.Mesh(colGeo, MAT.crimson);
    col.position.set(x, 2.05, 0);
    col.castShadow = true;
    g.add(col);
    [0.55, 2.05, 3.55].forEach((y) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.18, 0.032, 6, 14).rotateX(Math.PI / 2),
        MAT.goldTrim
      );
      ring.position.set(x, y, 0);
      g.add(ring);
    });
  });

  // Lintel beam + curved miniature palace roof
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.34, 0.44), MAT.dougong);
  lintel.position.y = 3.85;
  g.add(lintel);
  const roof = createCurvedChineseRoof(ctx, 4.7, 1.65, 0.92, MAT.goldTile, MAT.goldTrim);
  roof.position.y = 4.12;
  g.add(roof);

  // Hanging golden plaque both front & back
  const plaqueF = createPlaque(ctx, '时间长河渡口', {
    w: 2.45, h: 0.58, bg: '#0c1d24', fg: '#9efcf0', borderCol: '#f2ca6e'
  });
  plaqueF.position.set(0, 3.85, 0.28);
  g.add(plaqueF);
  const plaqueB = createPlaque(ctx, '重返时间长河', {
    w: 2.45, h: 0.58, bg: '#0c1d24', fg: '#9efcf0', borderCol: '#f2ca6e'
  });
  plaqueB.position.set(0, 3.85, -0.28);
  plaqueB.rotation.y = Math.PI;
  g.add(plaqueB);

  // Swirling cyan-gold starlit water-mirror portal curtain
  const mirrorPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.76, 3.28), mirrorMat);
  mirrorPlane.position.set(0, 1.98, 0);
  g.add(mirrorPlane);

  // Ground glowing lotus aura ring
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0x62f2e0, transparent: true, opacity: 0.62, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(1.55, 2.05, 36).rotateX(-Math.PI / 2),
    auraMat
  );
  auraRing.position.y = 0.06;
  g.add(auraRing);

  return { group: g, auraRing, auraMat, mirrorPlane };
}

function buildWorldBeaconPedestal(ctx, titleText, accentHex, isTrial = false) {
  const { MAT } = ctx;
  const g = new THREE.Group();

  // Octagonal carved stone base + dark wood lacquer pedestal
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 0.34, 8), MAT.marble);
  base.position.y = 0.17;
  base.receiveShadow = true;
  g.add(base);

  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.92, 8), MAT.crimson);
  stand.position.y = 0.80;
  stand.castShadow = true;
  g.add(stand);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.44, 0.16, 8), MAT.goldTrim);
  cap.position.y = 1.32;
  g.add(cap);

  // Floating rotating golden-jade emblem above pedestal
  const emblemGroup = new THREE.Group();
  emblemGroup.position.y = 2.08;
  const ringMat = new THREE.MeshBasicMaterial({
    color: accentHex, transparent: true, opacity: 0.92
  });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 8, 28), ringMat);
  emblemGroup.add(outerRing);

  if (isTrial) {
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.30, 0.022, 8, 22),
      new THREE.MeshBasicMaterial({ color: 0xfff2be, transparent: true, opacity: 0.88 })
    );
    emblemGroup.add(innerRing);
  } else {
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({
        color: accentHex, emissive: accentHex, emissiveIntensity: 0.65,
        roughness: 0.25, metalness: 0.65
      })
    );
    emblemGroup.add(core);
  }
  g.add(emblemGroup);

  // Soft vertical light beam & ground ring
  const beamMat = new THREE.MeshBasicMaterial({
    color: accentHex, transparent: true, opacity: 0.16, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.42, 4.2, 12, 1, true), beamMat);
  beam.position.y = 2.2;
  g.add(beam);

  const groundRingMat = new THREE.MeshBasicMaterial({
    color: accentHex, transparent: true, opacity: 0.52, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const groundRing = new THREE.Mesh(
    new THREE.RingGeometry(0.88, 1.16, 28).rotateX(-Math.PI / 2),
    groundRingMat
  );
  groundRing.position.y = 0.06;
  g.add(groundRing);

  // Miniature legible plaque on front face
  const plaque = createPlaque(ctx, titleText, {
    w: 1.48, h: 0.38, bg: '#1b120d', fg: '#ffe7a6', borderCol: '#e8be66'
  });
  plaque.position.set(0, 1.56, 0.44);
  g.add(plaque);

  return { group: g, emblemGroup, groundRing, groundRingMat, beam };
}

export function createWorldPortalsController(app, ctx, scene) {
  const group = new THREE.Group();
  group.name = 'v33-world-portals';
  group.visible = false;
  scene.add(group);

  let currentHallId = 'timeriver';
  let builtHallId = null;
  let builtWithCollision = false;
  let activeMirrorMat = null;
  let activePortalRef = null;
  let activeStations = [];
  let gtaoExcludes = [];
  let animTime = 0;

  function clearCurrent() {
    while (group.children.length > 0) {
      const ch = group.children[0];
      group.remove(ch);
      ch.traverse((o) => {
        if (o.geometry && (!o.geometry.userData || !o.geometry.userData.shared)) {
          o.geometry.dispose();
        }
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            if (m && m !== ctx.MAT.marble && m !== ctx.MAT.crimson && m !== ctx.MAT.goldTrim &&
                m !== ctx.MAT.dougong && m !== ctx.MAT.goldTile) {
              if (m.map && m.map.isCanvasTexture) m.map.dispose();
              m.dispose();
            }
          });
        }
      });
    }
    activeMirrorMat = null;
    activePortalRef = null;
    activeStations = [];
    gtaoExcludes.length = 0;
    builtHallId = null;
    builtWithCollision = false;
  }

  function resolveGroundY(collision, x, z, fallbackY) {
    if (collision && collision.isReady && collision.isReady()) {
      const info = { water: false };
      const gy = collision.groundAt(x, z, fallbackY + 2.2, info);
      if (gy > -Infinity && !info.water) return gy;
    }
    return fallbackY;
  }

  function onHallLoaded(hall, collision, defaultY = 0) {
    const nextId = hall ? hall.id : 'timeriver';
    const hasCol = !!(collision && collision.isReady && collision.isReady());
    if (nextId === builtHallId && hasCol === builtWithCollision && (nextId === 'timeriver' || activePortalRef)) {
      currentHallId = nextId;
      syncVisibility();
      return;
    }
    clearCurrent();
    currentHallId = nextId;
    builtHallId = nextId;
    builtWithCollision = hasCol;
    if (currentHallId === 'timeriver') {
      group.visible = false;
      return;
    }

    const cfg = HALL_WORLD_STATIONS[currentHallId];
    if (!cfg) {
      group.visible = false;
      return;
    }

    // 1. Time-River Return Portal Gate (时间长河渡口门)
    activeMirrorMat = createWaterMirrorMaterial();
    const portalBuilt = buildTimeRiverReturnPortal(ctx, activeMirrorMat);
    const [px, pz, pyaw] = cfg.portal;
    const py = resolveGroundY(collision, px, pz, defaultY);
    portalBuilt.group.position.set(px, py, pz);
    portalBuilt.group.rotation.y = pyaw || 0;
    group.add(portalBuilt.group);
    if (portalBuilt.mirrorPlane) gtaoExcludes.push(portalBuilt.mirrorPlane);
    if (portalBuilt.auraRing) gtaoExcludes.push(portalBuilt.auraRing);
    activePortalRef = {
      ...portalBuilt,
      x: px, y: py, z: pz,
      hallId: currentHallId
    };

    // 2. Qinggong Trial Pedestal (凌波踏云试炼碑)
    if (cfg.trial) {
      const [tx, tz] = cfg.trial;
      const ty = resolveGroundY(collision, tx, tz, defaultY);
      const trialBuilt = buildWorldBeaconPedestal(ctx, '踏云轻功试炼', 0xffe27a, true);
      trialBuilt.group.position.set(tx, ty, tz);
      group.add(trialBuilt.group);
      if (trialBuilt.beam) gtaoExcludes.push(trialBuilt.beam);
      if (trialBuilt.groundRing) gtaoExcludes.push(trialBuilt.groundRing);
      activeStations.push({
        kind: 'trial',
        x: tx, y: ty, z: tz,
        emblemGroup: trialBuilt.emblemGroup,
        groundRing: trialBuilt.groundRing,
        label: '开启凌波踏云试炼',
        sub: '五重金莲踏云环 · 轻功与御风冲刺计时赛',
        payload: { hallId: currentHallId }
      });
    }

    // 3. Historically-Matched Craft Station (实景百工台)
    if (cfg.craft) {
      const [cx, cz, craftKey] = cfg.craft;
      const meta = CRAFT_STATION_META[craftKey];
      if (meta) {
        const cy = resolveGroundY(collision, cx, cz, defaultY);
        const craftBuilt = buildWorldBeaconPedestal(ctx, meta.plaque, meta.color, false);
        craftBuilt.group.position.set(cx, cy, cz);
        group.add(craftBuilt.group);
        if (craftBuilt.beam) gtaoExcludes.push(craftBuilt.beam);
        if (craftBuilt.groundRing) gtaoExcludes.push(craftBuilt.groundRing);
        activeStations.push({
          kind: 'craft',
          craftKey,
          x: cx, y: cy, z: cz,
          emblemGroup: craftBuilt.emblemGroup,
          groundRing: craftBuilt.groundRing,
          label: meta.label,
          sub: meta.sub,
          payload: { craftKey }
        });
      }
    }

    syncVisibility();
  }

  function syncVisibility() {
    const isExplore = app.getAppMode ? app.getAppMode() === 'explore' : false;
    const tpOn = !!(app.thirdPerson && app.thirdPerson.isActive && app.thirdPerson.isActive());
    // Show diegetic portals & craft beacons whenever player is roaming in Explore or Third-Person mode
    group.visible = currentHallId !== 'timeriver' && (isExplore || tpOn);
  }

  function update(dt) {
    syncVisibility();
    if (!group.visible) return;
    animTime += dt;
    if (activeMirrorMat) {
      activeMirrorMat.uniforms.uTime.value = animTime;
    }
    if (activePortalRef && activePortalRef.auraRing) {
      const s = 1.0 + Math.sin(animTime * 2.8) * 0.06;
      activePortalRef.auraRing.scale.setScalar(s);
    }
    for (let i = 0; i < activeStations.length; i++) {
      const st = activeStations[i];
      if (st.emblemGroup) {
        st.emblemGroup.rotation.y = animTime * 1.15 + i;
        st.emblemGroup.position.y = 2.08 + Math.sin(animTime * 2.4 + i) * 0.11;
      }
      if (st.groundRing) {
        st.groundRing.scale.setScalar(1.0 + Math.sin(animTime * 3.1 + i) * 0.05);
      }
    }
  }

  function getInteractables(pos) {
    if (!group.visible || !pos) return [];
    const out = [];
    if (activePortalRef) {
      const dist = Math.hypot(pos.x - activePortalRef.x, pos.z - activePortalRef.z);
      const dy = Math.abs(pos.y - activePortalRef.y);
      if (dist <= 4.4 && dy < 4.0) {
        out.push({
          type: 'portal_river',
          dist,
          score: dist - 0.85,
          x: activePortalRef.x,
          y: activePortalRef.y,
          z: activePortalRef.z,
          label: '重返时间长河',
          sub: '乘太乙画舫溯流前往其余九朝展馆',
          payload: { hallId: currentHallId }
        });
      }
    }

    const trialRunning = !!(app.qinggongTrial && app.qinggongTrial.isRunning && app.qinggongTrial.isRunning());
    for (let i = 0; i < activeStations.length; i++) {
      const st = activeStations[i];
      if (st.kind === 'trial' && trialRunning) continue;
      const dist = Math.hypot(pos.x - st.x, pos.z - st.z);
      const dy = Math.abs(pos.y - st.y);
      if (dist <= 4.2 && dy < 4.0) {
        out.push({
          type: st.kind === 'trial' ? 'station_trial' : 'station_craft',
          dist,
          score: dist - 0.5,
          x: st.x,
          y: st.y,
          z: st.z,
          label: st.label,
          sub: st.sub,
          payload: st.payload
        });
      }
    }
    return out;
  }

  function triggerInteractable(target) {
    if (!target) return false;
    if (target.type === 'portal_river') {
      if (app.audio && app.audio.playPortalTransition) app.audio.playPortalTransition(false);
      else if (app.audio && app.audio.playChime) app.audio.playChime('dock');
      if (app.returnToExploreRiver) {
        app.returnToExploreRiver(currentHallId);
      } else if (app.returnToTimeRiver) {
        app.returnToTimeRiver(currentHallId);
      }
      return true;
    }
    if (target.type === 'station_trial') {
      if (app.qinggongTrial && app.qinggongTrial.startTrial) {
        app.qinggongTrial.startTrial(currentHallId);
      }
      return true;
    }
    if (target.type === 'station_craft') {
      const meta = CRAFT_STATION_META[target.payload && target.payload.craftKey];
      if (meta && meta.action) {
        meta.action(app);
        return true;
      }
    }
    return false;
  }

  function getMinimapMarkers() {
    if (!group.visible) return [];
    const list = [];
    if (activePortalRef) {
      list.push({ x: activePortalRef.x, z: activePortalRef.z, kind: 'portal' });
    }
    for (let i = 0; i < activeStations.length; i++) {
      list.push({ x: activeStations[i].x, z: activeStations[i].z, kind: activeStations[i].kind });
    }
    return list;
  }

  return {
    group,
    clear: clearCurrent,
    onHallLoaded,
    update,
    syncVisibility,
    getInteractables,
    triggerInteractable,
    getMinimapMarkers,
    getGtaoExcludes: () => gtaoExcludes,
    getPortalPosition: () => (activePortalRef ? { x: activePortalRef.x, y: activePortalRef.y, z: activePortalRef.z } : null)
  };
}
