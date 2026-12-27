import * as THREE from 'three';
import { HALL_RELICS } from '../data/gameplayData.js';
import { addGlowHalo } from '../assets/architecture.js';

/**
 * V28.0 Interactive 3D Relic Pedestal & Artifact Spawner
 * - Spawns 2 sculptural museum relics per Dynasty Hall with carved Zitan plinths,
 *   rotating dual aura rings (gold uncollected -> celadon-jade solved), and generous raycast hit cylinders.
 */

export function buildRelicSculpture(shape, MAT) {
  const g = new THREE.Group();
  const gold = MAT.goldTrim;
  const bronze = MAT.bronze;
  const jade = MAT.turquoiseTile || MAT.marble;
  const marble = MAT.marble;
  const crimson = MAT.crimson;
  const wood = MAT.darkWood;

  switch (shape) {
    case 'vessel': {
      const pts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.18, 0.0),
        new THREE.Vector2(0.16, 0.08),
        new THREE.Vector2(0.28, 0.24),
        new THREE.Vector2(0.27, 0.42),
        new THREE.Vector2(0.12, 0.54),
        new THREE.Vector2(0.10, 0.68),
        new THREE.Vector2(0.15, 0.76),
        new THREE.Vector2(0.0, 0.76)
      ];
      const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), gold);
      body.position.y = -0.34;
      g.add(body);
      [-1, 1].forEach((s) => {
        const ear = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 14), gold);
        ear.position.set(s * 0.28, 0.08, 0);
        g.add(ear);
      });
      break;
    }
    case 'scroll': {
      const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.68, 16), marble);
      paper.rotation.z = Math.PI / 2;
      g.add(paper);
      const wrap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.02, 0.34), jade);
      wrap.position.set(0, -0.05, 0.14);
      wrap.rotation.x = 0.28;
      g.add(wrap);
      [-0.36, 0.36].forEach((rx) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 12), crimson);
        rod.rotation.z = Math.PI / 2;
        rod.position.x = rx;
        g.add(rod);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), gold);
        cap.position.x = rx + Math.sign(rx) * 0.13;
        g.add(cap);
      });
      g.rotation.set(0.28, 0.4, 0.18);
      break;
    }
    case 'plate': {
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.06), bronze);
      g.add(plaque);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.46, 0.04), gold);
      g.add(rim);
      const face = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.32, 0.075), crimson);
      g.add(face);
      const emblem = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 8, 18), gold);
      emblem.position.z = 0.042;
      g.add(emblem);
      g.rotation.set(-0.18, 0.25, 0);
      break;
    }
    case 'pipa': {
      const pear = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), crimson);
      pear.scale.set(0.88, 1.32, 0.38);
      pear.position.y = -0.14;
      g.add(pear);
      const board = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), wood);
      board.scale.set(0.82, 1.24, 0.24);
      board.position.set(0, -0.14, 0.055);
      g.add(board);
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.46, 0.06), wood);
      neck.position.set(0, 0.26, 0.01);
      g.add(neck);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), gold);
      head.position.set(0, 0.50, -0.04);
      g.add(head);
      const rosette = new THREE.Mesh(new THREE.CircleGeometry(0.065, 14), gold);
      rosette.position.set(0, -0.15, 0.11);
      g.add(rosette);
      g.rotation.set(0.12, 0.3, -0.32);
      break;
    }
    case 'tiger_tally': {
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 8, 14), bronze);
      body.rotation.z = Math.PI / 2;
      g.add(body);
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.24, 0.018), gold);
      g.add(seam);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), gold);
      head.position.set(0.26, 0.08, 0);
      g.add(head);
      const tail = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 6, 12, Math.PI * 1.15), gold);
      tail.position.set(-0.28, 0.08, 0);
      g.add(tail);
      break;
    }
    case 'lamp': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.10, 16), gold);
      base.position.y = -0.34;
      g.add(base);
      const figure = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.16, 0.52, 12), gold);
      figure.position.set(-0.08, -0.04, 0);
      g.add(figure);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), gold);
      head.position.set(-0.08, 0.28, 0);
      g.add(head);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.36, 10), gold);
      arm.position.set(0.12, 0.22, 0);
      arm.rotation.z = 0.62;
      g.add(arm);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 14, 1, true, 0, Math.PI * 1.4), MAT.lantern);
      shade.position.set(0.14, 0.02, 0);
      g.add(shade);
      break;
    }
    case 'seal': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.42), jade);
      base.position.y = -0.14;
      g.add(base);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.045, 0.44), gold);
      trim.position.y = -0.24;
      g.add(trim);
      const dragon1 = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.042, 10, 18), gold);
      dragon1.position.y = 0.08;
      dragon1.rotation.y = Math.PI / 4;
      g.add(dragon1);
      const dragon2 = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.042, 10, 18), gold);
      dragon2.position.y = 0.08;
      dragon2.rotation.y = -Math.PI / 4;
      g.add(dragon2);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), crimson);
      pearl.position.y = 0.16;
      g.add(pearl);
      break;
    }
    case 'pagoda_silver': {
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.16, 4), marble);
      plinth.position.y = -0.32;
      plinth.rotation.y = Math.PI / 4;
      g.add(plinth);
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.32), marble);
      cube.position.y = -0.06;
      g.add(cube);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.26, 4), gold);
      roof.position.y = 0.24;
      roof.rotation.y = Math.PI / 4;
      g.add(roof);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.26, 8), gold);
      spire.position.y = 0.46;
      g.add(spire);
      break;
    }
    case 'astrolabe': {
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28 - i * 0.05, 0.022, 8, 28), gold);
        ring.rotation.set(i * 0.65, i * 1.1, i * 0.35);
        g.add(ring);
      }
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.20, 0.03), wood);
      g.add(board);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), MAT.lantern);
      g.add(star);
      break;
    }
    case 'bronze_head': {
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 0.30, 14), bronze);
      neck.position.y = -0.18;
      g.add(neck);
      const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.14, 0.36, 12), bronze);
      snout.position.set(0, 0.10, 0.16);
      snout.rotation.x = Math.PI * 0.38;
      g.add(snout);
      const mane = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.30, 0.18), gold);
      mane.position.set(0, 0.06, -0.10);
      g.add(mane);
      [-0.085, 0.085].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 8), gold);
        ear.position.set(ex, 0.29, -0.02);
        ear.rotation.z = -Math.sign(ex) * 0.22;
        g.add(ear);
      });
      break;
    }
    default: {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), gold);
      g.add(gem);
      break;
    }
  }
  return g;
}

export function spawnHallRelics(ctx, root, hallId, isSolvedFn = () => false) {
  const list = HALL_RELICS[hallId];
  if (!list || !list.length) return [];

  const { MAT, activeUpdaters } = ctx;
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const entries = [];

  list.forEach((relic, idx) => {
    const group = new THREE.Group();
    group.position.set(relic.pos[0], relic.pos[1], relic.pos[2]);

    // Carved Zitan Museum Pedestal
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.62, 0.18, 8), MAT.darkWood);
    foot.position.y = 0.09; foot.castShadow = true; foot.receiveShadow = true; group.add(foot);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.64, 8), MAT.darkWood);
    shaft.position.y = 0.50; shaft.castShadow = true; shaft.receiveShadow = true; group.add(shaft);
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 8), MAT.goldTrim);
    waist.position.y = 0.50; group.add(waist);
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.44, 0.12, 8), MAT.crimson);
    topCap.position.y = 0.88; topCap.castShadow = true; group.add(topCap);
    const goldRim = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.024, 8, 8), MAT.goldTrim);
    goldRim.rotation.x = Math.PI / 2; goldRim.position.y = 0.94; group.add(goldRim);

    // Floating 3D Relic Artifact
    const artWrap = new THREE.Group();
    artWrap.position.y = 1.48;
    const sculpture = buildRelicSculpture(relic.shape, MAT);
    artWrap.add(sculpture);
    group.add(artWrap);

    // Dual Rotating Aura Rings (Gold uncollected -> Celadon-Jade solved)
    const ringMatA = new THREE.MeshBasicMaterial({ color: 0xffc452, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
    const ringMatB = new THREE.MeshBasicMaterial({ color: 0xffe49a, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.018, 8, 40), ringMatA);
    ringA.position.y = 1.48; group.add(ringA);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.014, 8, 36), ringMatB);
    ringB.position.y = 1.48; group.add(ringB);

    // Soft additive halo beacon visible across the hall
    const halo = addGlowHalo(ctx, group, 0, 1.50, 0, 0xffc452, 2.55, 0.42);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffd27a, transparent: true, opacity: 0.12,
      side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.52, 4.4, 14, 1, true), beamMat);
    beam.position.y = 3.15;
    group.add(beam);

    // Generous Invisible Hit Cylinder for effortless raycast clicking
    const hitMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.8, 10), hitMat);
    hitMesh.position.y = 1.4;
    hitMesh.userData = { isRelicHit: true, relicId: relic.id };
    group.add(hitMesh);

    const setCollectedVisual = (solved) => {
      if (solved) {
        ringMatA.color.setHex(0x5fe8b2);
        ringMatB.color.setHex(0xa8f5d6);
        beamMat.color.setHex(0x5fe8b2);
        beamMat.opacity = 0.07;
        if (halo && halo.material) { halo.material.color.setHex(0x5fe8b2); halo.material.opacity = 0.28; }
      } else {
        ringMatA.color.setHex(0xffc452);
        ringMatB.color.setHex(0xffe49a);
        beamMat.color.setHex(0xffd27a);
        beamMat.opacity = 0.14;
        if (halo && halo.material) { halo.material.color.setHex(0xffc452); halo.material.opacity = 0.44; }
      }
    };
    setCollectedVisual(isSolvedFn(relic.id));

    group.userData.noCollide = true;
    root.add(group);

    activeUpdaters.push((elapsed) => {
      const ph = elapsed * 1.6 + idx * 1.9;
      artWrap.position.y = 1.48 + Math.sin(ph) * 0.085;
      artWrap.rotation.y = elapsed * 0.55 + idx * 1.2;
      ringA.rotation.x = elapsed * 0.55;
      ringA.rotation.y = elapsed * 0.38;
      ringB.rotation.x = -elapsed * 0.42 + 0.9;
      ringB.rotation.z = elapsed * 0.65;
    });

    entries.push({
      relic,
      group,
      hitMesh,
      worldPos: new THREE.Vector3(relic.pos[0], relic.pos[1], relic.pos[2]),
      worldAnchor: new THREE.Vector3(relic.pos[0], relic.pos[1] + 2.35, relic.pos[2]),
      setCollectedVisual
    });
  });

  return entries;
}
