import * as THREE from 'three';

/**
 * V29.0 「万象祈福 · 3D 孔明灯放飞与火树银花盛世烟花系统」
 * - Works live across all 11 scenes (Time River + 10 Dynasty Halls)
 * - Uses AdditiveBlending + MAT.glowTex sprites/points to stay luminous without Gongbi dark outlines
 * - Includes deterministic step(dt) / advance(sec) so both real-time play and paused capture render peak bursts
 */
function makeWishLanternTex(wishText) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');

  // Warm oiled Xuan paper gradient
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#ffcb6b');
  grad.addColorStop(0.55, '#ff8e34');
  grad.addColorStop(1, '#ffefb0');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);

  // Subtle vertical bamboo ribs & fine gold frame
  g.strokeStyle = 'rgba(130, 48, 12, 0.25)';
  g.lineWidth = 2;
  for (let x = 32; x < 256; x += 64) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 256);
    g.stroke();
  }
  g.strokeStyle = 'rgba(255, 244, 198, 0.65)';
  g.lineWidth = 3;
  g.strokeRect(10, 12, 236, 232);

  // Draw vertical calligraphy wish on front & back faces
  const text = (wishText || '海晏河清').trim().slice(0, 4);
  const chars = Array.from(text);
  g.fillStyle = '#5c1208';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const fontSize = chars.length <= 2 ? 48 : (chars.length === 3 ? 40 : 34);
  g.font = `700 ${fontSize}px "Songti SC","Noto Serif SC","STSong","SimSun",serif`;

  [64, 192].forEach((cx) => {
    // Decorative vermilion seal box
    const totalH = chars.length * (fontSize + 4);
    const startY = 128 - totalH * 0.5 + fontSize * 0.5;
    chars.forEach((ch, idx) => {
      g.fillText(ch, cx, startY + idx * (fontSize + 4));
    });
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createCelebrationSystem(ctx, scene) {
  const { MAT } = ctx;
  const group = new THREE.Group();
  group.name = 'v29-celebration-group';
  scene.add(group);

  // Dynamic sky flash light illuminated by firework bursts
  const burstLight = new THREE.PointLight(0xffcb72, 0, 160, 1.3);
  burstLight.position.set(0, 32, -8);
  group.add(burstLight);

  const lanterns = [];
  const fireworks = [];
  const sharedBodyGeo = new THREE.CylinderGeometry(0.62, 0.44, 1.48, 12, 1, false);
  const sharedRimGeo = new THREE.TorusGeometry(0.45, 0.032, 6, 16).rotateX(Math.PI / 2);
  const sharedFlameGeo = new THREE.SphereGeometry(0.22, 8, 8);
  const sharedRimMat = new THREE.MeshBasicMaterial({ color: 0xffe49c });
  const sharedFlameMat = new THREE.MeshBasicMaterial({
    color: 0xfff8dc, transparent: true, opacity: 0.96, depthWrite: false
  });
  let bannerTimer = null;

  const PALETTES = [
    // Imperial Gold Willow (鎏金垂柳)
    [new THREE.Color(0xfff2b8), new THREE.Color(0xffcb5c), new THREE.Color(0xff8e2c)],
    // Cinnabar Peony (朱砂牡丹)
    [new THREE.Color(0xffefc8), new THREE.Color(0xff6b4a), new THREE.Color(0xe62e2d)],
    // Celestial Jade Ring (翠玉星环)
    [new THREE.Color(0xe2fff5), new THREE.Color(0x70f0c8), new THREE.Color(0xffd272)]
  ];

  function showBanner(text) {
    const el = document.getElementById('celebration-banner');
    if (!el) return;
    el.textContent = text;
    el.classList.add('visible');
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => el.classList.remove('visible'), 3600);
  }

  function releaseSkyLanterns(wishText = '海晏河清', count = 6, originTarget = null) {
    const origin = originTarget ? originTarget.clone() : new THREE.Vector3(0, 3, -6);
    const tex = makeWishLanternTex(wishText);
    const bodyMat = new THREE.MeshBasicMaterial({
      map: tex, color: 0xffe8c0, transparent: true, opacity: 0.96, depthWrite: false
    });
    const glowMat = new THREE.SpriteMaterial({
      map: MAT.glowTex, color: 0xff9e38, transparent: true, opacity: 0.62,
      blending: THREE.AdditiveBlending, depthWrite: false
    });

    for (let i = 0; i < count; i++) {
      const lg = new THREE.Group();
      const body = new THREE.Mesh(sharedBodyGeo, bodyMat.clone());
      const rim = new THREE.Mesh(sharedRimGeo, sharedRimMat);
      rim.position.y = -0.74;
      const flame = new THREE.Mesh(sharedFlameGeo, sharedFlameMat);
      flame.position.y = -0.45;
      const glow = new THREE.Sprite(glowMat.clone());
      glow.scale.set(4.2, 4.2, 1);
      lg.add(body, rim, flame, glow);

      const angle = (i / Math.max(count, 1)) * Math.PI * 2 + Math.random() * 0.6;
      const spread = 4.5 + Math.random() * 14.0;
      const x = origin.x + Math.cos(angle) * spread;
      const z = origin.z - 6 + Math.sin(angle) * spread * 0.65;
      const y = Math.max(2.5, origin.y - 1.5) + Math.random() * 3.8;
      lg.position.set(x, y, z);
      const sc = 0.85 + Math.random() * 0.45;
      lg.scale.setScalar(sc);
      group.add(lg);

      lanterns.push({
        group: lg,
        bodyMat: body.material,
        glowMat: glow.material,
        baseX: x,
        baseZ: z,
        vy: 1.55 + Math.random() * 0.95,
        age: 0,
        maxAge: 34 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2,
        swayAmp: 0.65 + Math.random() * 1.15
      });
    }
    // Dispose template materials after cloning
    bodyMat.dispose();
    glowMat.dispose();
    tex.dispose();
  }

  function spawnBurst(center, paletteIdx, delay = 0) {
    const pal = PALETTES[paletteIdx % PALETTES.length];
    const count = 170;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);

    const launchStart = new THREE.Vector3(center.x, Math.max(1.5, center.y - 26), center.z);
    for (let i = 0; i < count; i++) {
      // Spherical chrysanthemum + subtle equatorial halo ring
      let dir;
      let speed;
      if (i >= 132) {
        const a = ((i - 132) / 38) * Math.PI * 2;
        dir = new THREE.Vector3(Math.cos(a), (Math.random() - 0.5) * 0.14, Math.sin(a)).normalize();
        speed = 11.5 + Math.random() * 2.2;
      } else {
        const u = Math.random() * 2 - 1;
        const theta = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.max(0, 1 - u * u));
        dir = new THREE.Vector3(r * Math.cos(theta), u, r * Math.sin(theta));
        speed = 5.5 + Math.pow(Math.random(), 0.45) * 14.5;
      }
      vel[i * 3] = dir.x * speed;
      vel[i * 3 + 1] = dir.y * speed;
      vel[i * 3 + 2] = dir.z * speed;

      pos[i * 3] = center.x;
      pos[i * 3 + 1] = center.y;
      pos[i * 3 + 2] = center.z;

      const c = i < 32 ? pal[0] : (i % 3 === 0 ? pal[2] : pal[1]);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 2.9,
      map: MAT.glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const points = new THREE.Points(geo, mat);
    group.add(points);

    // Rising golden comet head before burst
    const cometMat = new THREE.SpriteMaterial({
      map: MAT.glowTex, color: 0xffe6a0, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const comet = new THREE.Sprite(cometMat);
    comet.position.copy(launchStart);
    comet.scale.set(2.4, 3.6, 1);
    group.add(comet);

    // Soft halo flash right at burst core
    const flashMat = new THREE.SpriteMaterial({
      map: MAT.glowTex, color: pal[0], transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const flash = new THREE.Sprite(flashMat);
    flash.position.copy(center);
    flash.scale.set(18, 18, 1);
    group.add(flash);

    fireworks.push({
      points, geo, mat, vel, comet, cometMat, flash, flashMat,
      launchStart, center: center.clone(),
      delay,
      age: -delay,
      riseDur: 0.42,
      burstDur: 3.15,
      exploded: false
    });
  }

  function launchPalaceFireworks(burstCount = 5, originTarget = null) {
    const o = originTarget ? originTarget.clone() : new THREE.Vector3(0, 6, -12);
    for (let i = 0; i < burstCount; i++) {
      const spreadX = (i - (burstCount - 1) * 0.5) * 11.5 + (Math.random() - 0.5) * 4.5;
      const spreadZ = -14 - Math.random() * 14;
      const y = 18 + Math.random() * 11 + Math.max(0, o.y - 4) * 0.45;
      spawnBurst(new THREE.Vector3(o.x + spreadX, y, o.z + spreadZ), i, i * 0.24);
    }
    if (ctx.playFireworkSound) ctx.playFireworkSound();
  }

  function step(dt) {
    const clampedDt = Math.max(0, Math.min(dt, 0.08));
    let flashPower = 0;

    // Update sky lanterns
    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.age += clampedDt;
      if (l.age >= l.maxAge || l.group.position.y > 68) {
        group.remove(l.group);
        l.bodyMat.dispose();
        l.glowMat.dispose();
        lanterns.splice(i, 1);
        continue;
      }
      const p = l.age / l.maxAge;
      l.group.position.y += l.vy * clampedDt;
      l.group.position.x = l.baseX + Math.sin(l.age * 0.85 + l.phase) * l.swayAmp;
      l.group.position.z = l.baseZ + Math.cos(l.age * 0.65 + l.phase) * l.swayAmp * 0.6;
      l.group.rotation.y += clampedDt * 0.16;
      const fade = p < 0.08 ? p / 0.08 : (p > 0.78 ? (1 - p) / 0.22 : 1.0);
      l.bodyMat.opacity = Math.max(0, fade * 0.96);
      l.glowMat.opacity = Math.max(0, fade * 0.62);
    }

    // Update palace fireworks
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const fw = fireworks[i];
      fw.age += clampedDt;
      if (fw.age < 0) continue;

      if (fw.age < fw.riseDur) {
        const t = fw.age / fw.riseDur;
        const ease = 1 - Math.pow(1 - t, 2);
        fw.comet.position.lerpVectors(fw.launchStart, fw.center, ease);
        fw.cometMat.opacity = 0.92;
        continue;
      }

      if (!fw.exploded) {
        fw.exploded = true;
        fw.cometMat.opacity = 0.0;
        fw.mat.opacity = 1.0;
        burstLight.position.copy(fw.center);
      }

      const bt = fw.age - fw.riseDur;
      if (bt >= fw.burstDur) {
        group.remove(fw.points, fw.comet, fw.flash);
        fw.geo.dispose();
        fw.mat.dispose();
        fw.cometMat.dispose();
        fw.flashMat.dispose();
        fireworks.splice(i, 1);
        continue;
      }

      const drag = Math.pow(0.955, clampedDt * 60);
      const arr = fw.geo.attributes.position.array;
      for (let p = 0; p < fw.vel.length; p += 3) {
        fw.vel[p] *= drag;
        fw.vel[p + 1] = fw.vel[p + 1] * drag - 4.6 * clampedDt;
        fw.vel[p + 2] *= drag;
        arr[p] += fw.vel[p] * clampedDt;
        arr[p + 1] += fw.vel[p + 1] * clampedDt;
        arr[p + 2] += fw.vel[p + 2] * clampedDt;
      }
      fw.geo.attributes.position.needsUpdate = true;

      const life = bt / fw.burstDur;
      fw.mat.opacity = Math.max(0, Math.pow(1 - life, 1.35));
      fw.mat.size = 2.15 + life * 1.1;
      const coreGlow = Math.max(0, 1 - bt / 0.58);
      fw.flashMat.opacity = coreGlow * 0.72;
      fw.flash.scale.setScalar(14 + (1 - coreGlow) * 20);
      flashPower += coreGlow * 2.2;
    }

    burstLight.intensity = Math.min(4.2, flashPower);
  }

  function advance(totalSec = 1.2, steps = 28) {
    const dt = totalSec / Math.max(1, steps);
    for (let i = 0; i < steps; i++) step(dt);
  }

  function clear() {
    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      group.remove(l.group);
      l.bodyMat.dispose();
      l.glowMat.dispose();
    }
    lanterns.length = 0;
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const fw = fireworks[i];
      group.remove(fw.points, fw.comet, fw.flash);
      fw.geo.dispose(); fw.mat.dispose(); fw.cometMat.dispose(); fw.flashMat.dispose();
    }
    fireworks.length = 0;
    burstLight.intensity = 0;
  }

  return {
    group,
    releaseSkyLanterns,
    launchPalaceFireworks,
    triggerGrandCelebration(wishText = '海晏河清', originTarget = null) {
      releaseSkyLanterns(wishText, 7, originTarget);
      launchPalaceFireworks(6, originTarget);
      showBanner(`万象祈福 · ${wishText}`);
    },
    step,
    advance,
    clear,
    showBanner,
    getCounts: () => ({ lanterns: lanterns.length, fireworks: fireworks.length })
  };
}
