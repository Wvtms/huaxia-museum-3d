import * as THREE from 'three';
import { makePlaqueTex, makeBannerTex } from '../engine/textures.js';

export function addGlowHalo(ctx, parent, x, y, z, colorHex = 0xff9a3c, scale = 3.2, opacity = 0.7) {
  const mat = new THREE.SpriteMaterial({
    map: ctx.MAT.glowTex,
    color: colorHex,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.position.set(x, y, z);
  sp.scale.set(scale, scale, 1);
  parent.add(sp);
  ctx.activeGlowSprites.push({ sprite: sp, baseOpacity: opacity });
  return sp;
}

export function createPlaque(ctx, text, opts = {}) {
  const w = opts.w || 3.8, h = opts.h || 1.2;
  const tex = makePlaqueTex(text, opts.bg || '#1a120e', opts.fg || '#ffe49e', opts.border || '#eab958');
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color(opts.emissive || 0xffaa44),
    emissiveMap: tex,
    emissiveIntensity: opts.glow !== undefined ? opts.glow : 0.85,
    roughness: 0.35,
    metalness: 0.2
  });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, h + 0.22, 0.18), ctx.MAT.darkWood);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  face.position.z = 0.095; frame.add(face);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  back.position.z = -0.095; back.rotation.y = Math.PI; frame.add(back);
  // V17.0 Sculpted Imperial Plaque Gilded Molding, Corner Cloud Brackets, Crest Finial & Hanging Rods (御匾鎏金边框、四角包角与宝顶悬杆)
  [-1, 1].forEach((sy) => {
    const hTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.30, 0.085, 0.22), ctx.MAT.goldTrim);
    hTrim.position.set(0, sy * (h * 0.5 + 0.11), 0); frame.add(hTrim);
  });
  [-1, 1].forEach((sx) => {
    const vTrim = new THREE.Mesh(new THREE.BoxGeometry(0.085, h + 0.30, 0.22), ctx.MAT.goldTrim);
    vTrim.position.set(sx * (w * 0.5 + 0.11), 0, 0); frame.add(vTrim);
    const hangRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 6), ctx.MAT.goldTrim);
    hangRod.position.set(sx * (w * 0.34), h * 0.5 + 0.32, 0); frame.add(hangRod);
  });
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sy]) => {
    const corner = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.25), ctx.MAT.goldTrim);
    corner.position.set(sx * (w * 0.5 + 0.08), sy * (h * 0.5 + 0.08), 0); frame.add(corner);
  });
  const crestBase = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w * 0.32, 1.1), 0.13, 0.22), ctx.MAT.crimson);
  crestBase.position.set(0, h * 0.5 + 0.20, 0); frame.add(crestBase);
  const crestPearl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), ctx.MAT.goldTrim);
  crestPearl.position.set(0, h * 0.5 + 0.30, 0); frame.add(crestPearl);
  return frame;
}

export function createWineFlag(ctx, text, bg = '#8a2319', fg = '#ffe8ae') {
  const g = new THREE.Group();
  const baseStone = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 0.28, 8), ctx.MAT.stone);
  baseStone.position.y = 0.14; g.add(baseStone);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.054, 4.65, 8), ctx.MAT.darkWood);
  pole.position.y = 2.32; g.add(pole);
  const poleFinial = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), ctx.MAT.goldTrim);
  poleFinial.position.y = 4.68; g.add(poleFinial);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.48, 6).rotateZ(Math.PI / 2), ctx.MAT.darkWood);
  arm.position.set(0.72, 4.38, 0); g.add(arm);
  const armTip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), ctx.MAT.goldTrim);
  armTip.position.set(1.46, 4.38, 0); g.add(armTip);
  const armTassel = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 6), ctx.MAT.crimson);
  armTassel.position.set(1.46, 4.20, 0); g.add(armTassel);
  const tex = makeBannerTex(text, bg, fg);
  const mat = new THREE.MeshStandardMaterial({
    map: tex, emissive: new THREE.Color(0x5a280a), emissiveMap: tex, emissiveIntensity: 0.55,
    side: THREE.DoubleSide, roughness: 0.72
  });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.5), mat);
  cloth.position.set(0.85, 3.05, 0); g.add(cloth);
  // V17.0 Scroll dowels with gilded end caps & hanging rings (酒旗上下鎏金轴杆与悬环)
  [4.30, 1.80].forEach((dy) => {
    const dowel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.06, 6).rotateZ(Math.PI / 2), ctx.MAT.darkWood);
    dowel.position.set(0.85, dy, 0); g.add(dowel);
    [-0.54, 0.54].forEach((dx) => {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), ctx.MAT.goldTrim);
      cap.position.set(0.85 + dx, dy, 0); g.add(cap);
    });
  });
  [0.52, 0.85, 1.18].forEach((rx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.01, 5, 8), ctx.MAT.goldTrim);
    ring.position.set(rx, 4.34, 0); g.add(ring);
  });
  return { group: g, cloth };
}

// Parametric Catenary-Curved Chinese Sweeping Roof (反宇举折 + 飞檐起翘 + 垂脊仙人走兽 + 雕塑鸱吻)
export function createCurvedChineseRoof(ctx, width, depth, height, mat, ridgeMat) {
  const g = new THREE.Group();
  const segX = 32, segZ = 20;
  const hw = width * 0.5, hd = depth * 0.5;
  const ridgeLen = Math.max(width * 0.52, width - depth * 0.62);
  const hr = ridgeLen * 0.5;

  const evalRoofY = (x, z) => {
    const xNorm = x / Math.max(0.001, hw);
    const zNorm = z / Math.max(0.001, hd);
    const dx = Math.max(0, Math.abs(x) - hr) / Math.max(0.001, hw - hr);
    const dz = Math.abs(z) / Math.max(0.001, hd);
    const t = Math.min(1, Math.max(dx, dz));
    const corner = Math.pow(Math.abs(xNorm) * Math.abs(zNorm), 2.4);
    return height * Math.pow(1 - t, 1.52) + corner * height * 0.32;
  };

  const geo = new THREE.BufferGeometry();
  const positions = [], uvs = [], indices = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const vz = iz / segZ;
    const zNorm = (vz - 0.5) * 2;
    for (let ix = 0; ix <= segX; ix++) {
      const vx = ix / segX;
      const xNorm = (vx - 0.5) * 2;
      const x = xNorm * hw;
      const z = zNorm * hd;
      const y = evalRoofY(x, z);
      positions.push(x, y, z);
      uvs.push(vx * 4, vz * 3);
    }
  }
  const stride = segX + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * stride + ix, b = a + 1, c = a + stride, d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const roofMesh = new THREE.Mesh(geo, mat);
  roofMesh.castShadow = true; roofMesh.receiveShadow = true;
  g.add(roofMesh);

  // Dark eave underside soffit (檐下椽飞)
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(width * 0.92, 0.16, depth * 0.92), ctx.MAT.darkWood);
  soffit.position.y = 0.08; g.add(soffit);

  // Layered Main Ridge Beam (正脊叠瓦)
  const rMat = ridgeMat || ctx.MAT.goldTrim;
  const ridgeBase = new THREE.Mesh(new THREE.BoxGeometry(ridgeLen + 0.45, 0.22, 0.42), rMat);
  ridgeBase.position.y = height + 0.08; g.add(ridgeBase);
  const ridgeCrest = new THREE.Mesh(new THREE.BoxGeometry(ridgeLen + 0.25, 0.24, 0.22), rMat);
  ridgeCrest.position.y = height + 0.28; g.add(ridgeCrest);

  // V7.1 Central Ridge Gilded Lotus Pearl Finial (正脊中央鎏金莲座宝珠) for major halls
  if (width >= 8.0 && height >= 1.5) {
    const lotusBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.22, 8), ctx.MAT.goldTrim);
    lotusBase.position.y = height + 0.48; g.add(lotusBase);
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), ctx.MAT.goldTrim);
    pearl.position.y = height + 0.78; g.add(pearl);
    const flameTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 6), ctx.MAT.goldTrim);
    flameTip.position.y = height + 1.12; g.add(flameTip);
  }

  // V7.1 Front & Back Eave-Edge Gilded Wadang Drip-Tile Trim (檐口鎏金瓦当滴水饰条)
  [-1, 1].forEach((sz) => {
    const eaveStrip = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.08, 0.11), rMat);
    eaveStrip.position.set(0, 0.06, sz * (hd - 0.04));
    g.add(eaveStrip);
  });

  // V15.7 Exposed Upturned Flying Rafters with Gilded Tips & Corner Wing-Beams (檐下排椽飞椽、鎏金椽头与翼角仔角梁)
  if (width >= 9.0 && height >= 1.3) {
    const rafterCount = Math.min(20, Math.max(8, Math.round(width / 1.15)));
    for (let ri = 0; ri <= rafterCount; ri++) {
      const rx = -hw * 0.90 + (ri / rafterCount) * (width * 0.90);
      [-1, 1].forEach((sz) => {
        const ey = evalRoofY(rx, sz * (hd - 0.12));
        const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.56), ctx.MAT.darkWood);
        rafter.position.set(rx, ey - 0.06, sz * (hd - 0.24));
        rafter.rotation.x = sz * -0.18;
        g.add(rafter);
        const rTip = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.092, 0.06), ctx.MAT.goldTrim);
        rTip.position.set(rx, ey - 0.01, sz * (hd - 0.01));
        g.add(rTip);
      });
    }
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => {
      const cY = evalRoofY(sx * hw, sz * hd);
      const wingBeam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 1.05), ctx.MAT.crimson);
      wingBeam.position.set(sx * (hw - 0.24), cY - 0.08, sz * (hd - 0.24));
      wingBeam.rotation.y = Math.atan2(sx, sz);
      wingBeam.rotation.x = -0.22;
      g.add(wingBeam);
    });
  }

  // V22.5 Sculpted Beveled S-Curve Imperial Dragon-Head Chiwen Finials (雕镂卷尾龙头正吻 + 火焰背鳍 + 吞脊剑把)
  if (!ctx._chiwenGeos) {
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-0.34, 0.0);
    bodyShape.lineTo(0.28, 0.0);
    bodyShape.quadraticCurveTo(0.42, 0.20, 0.40, 0.54);
    bodyShape.bezierCurveTo(0.38, 0.90, 0.26, 1.24, 0.02, 1.32);
    bodyShape.bezierCurveTo(-0.22, 1.38, -0.36, 1.18, -0.30, 0.96);
    bodyShape.quadraticCurveTo(-0.24, 0.82, -0.10, 0.88);
    bodyShape.quadraticCurveTo(-0.02, 0.94, -0.08, 1.04);
    bodyShape.quadraticCurveTo(0.06, 1.06, 0.10, 0.86);
    bodyShape.bezierCurveTo(0.12, 0.64, 0.02, 0.48, -0.10, 0.44);
    bodyShape.lineTo(-0.34, 0.44);
    bodyShape.quadraticCurveTo(-0.44, 0.38, -0.38, 0.28);
    bodyShape.lineTo(-0.16, 0.24);
    bodyShape.lineTo(-0.36, 0.15);
    bodyShape.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.22, bevelEnabled: true, bevelThickness: 0.042, bevelSize: 0.032, bevelSegments: 2, curveSegments: 10
    });
    bodyGeo.translate(0, 0, -0.11);
    bodyGeo.userData = { shared: true };

    // Serrated outer flame dorsal fin along the arched dragon spine
    const finShape = new THREE.Shape();
    finShape.moveTo(0.28, 0.16);
    finShape.lineTo(0.52, 0.26); finShape.lineTo(0.38, 0.40);
    finShape.lineTo(0.58, 0.56); finShape.lineTo(0.40, 0.68);
    finShape.lineTo(0.54, 0.88); finShape.lineTo(0.32, 0.98);
    finShape.lineTo(0.40, 1.16); finShape.lineTo(0.16, 1.18);
    finShape.lineTo(0.28, 0.68);
    finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, {
      depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 1
    });
    finGeo.translate(0, 0, -0.03);
    finGeo.userData = { shared: true };

    const eyeGeo = new THREE.SphereGeometry(0.052, 8, 6);
    eyeGeo.userData = { shared: true };
    const hiltBlade = new THREE.CylinderGeometry(0.026, 0.032, 0.50, 6);
    hiltBlade.userData = { shared: true };
    const hiltGuard = new THREE.BoxGeometry(0.16, 0.045, 0.075);
    hiltGuard.userData = { shared: true };
    const hiltPommel = new THREE.OctahedronGeometry(0.055, 0);
    hiltPommel.userData = { shared: true };

    ctx._chiwenGeos = { bodyGeo, finGeo, eyeGeo, hiltBlade, hiltGuard, hiltPommel };
  }
  const cwGeos = ctx._chiwenGeos;
  const chiwenScale = Math.min(1.72, Math.max(0.82, height * 0.40));
  [-1, 1].forEach((s) => {
    const cw = new THREE.Group();
    const mainBody = new THREE.Mesh(cwGeos.bodyGeo, rMat);
    mainBody.castShadow = true;
    cw.add(mainBody);
    const fin = new THREE.Mesh(cwGeos.finGeo, ctx.MAT.goldTrim);
    cw.add(fin);
    // Embossed twin dragon eyes on both faces
    [-1, 1].forEach((ez) => {
      const eye = new THREE.Mesh(cwGeos.eyeGeo, ctx.MAT.goldTrim);
      eye.position.set(-0.12, 0.34, ez * 0.145);
      cw.add(eye);
    });
    // Traditional 吞脊剑把 (ceremonial sword hilt rising from dragon spine)
    const hiltGrp = new THREE.Group();
    const blade = new THREE.Mesh(cwGeos.hiltBlade, ctx.MAT.goldTrim);
    blade.position.y = 0.25; hiltGrp.add(blade);
    const guard = new THREE.Mesh(cwGeos.hiltGuard, ctx.MAT.goldTrim);
    guard.position.y = 0.32; hiltGrp.add(guard);
    const pommel = new THREE.Mesh(cwGeos.hiltPommel, ctx.MAT.goldTrim);
    pommel.position.y = 0.52; hiltGrp.add(pommel);
    hiltGrp.position.set(0.24, 0.72, 0);
    hiltGrp.rotation.z = -0.34;
    cw.add(hiltGrp);

    if (s === -1) cw.rotation.y = Math.PI;
    cw.scale.setScalar(chiwenScale);
    cw.position.set(s * (hr + 0.06), height + 0.18, 0);
    g.add(cw);
  });

  // V20.0 High-Density Instanced 3D Cylindrical Barrel-Tile Ribs & Wadang Eave Medallions (实体筒瓦垅与莲花瓦当实例化高模)
  if (width >= 9.0 && height >= 1.2) {
    const ribCols = Math.min(44, Math.max(12, Math.round(width / 0.62)));
    const segsPerRib = 4;
    const totalSegs = (ribCols + 1) * 2 * segsPerRib;
    const tileRibGeo = new THREE.CylinderGeometry(0.048, 0.052, 1.0, 6);
    const tileInst = new THREE.InstancedMesh(tileRibGeo, mat, totalSegs);
    tileInst.castShadow = true;
    tileInst.receiveShadow = true;

    const wadangCount = (ribCols + 1) * 2;
    const wadangGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.06, 8);
    wadangGeo.rotateX(Math.PI / 2);
    const wadangInst = new THREE.InstancedMesh(wadangGeo, rMat, wadangCount);

    const dummy = new THREE.Object3D();
    const up = new THREE.Vector3(0, 1, 0);
    const pA = new THREE.Vector3(), pB = new THREE.Vector3(), dir = new THREE.Vector3();
    let idx = 0, wIdx = 0;

    for (let r = 0; r <= ribCols; r++) {
      const rx = -hw * 0.94 + (r / ribCols) * (width * 0.94);
      const zStartNorm = Math.max(0.04, (Math.abs(rx) - hr) / Math.max(0.001, hw - hr));
      const zMin = Math.min(hd * 0.85, zStartNorm * hd);
      [-1, 1].forEach((sz) => {
        for (let k = 0; k < segsPerRib; k++) {
          const z0 = sz * (zMin + (k / segsPerRib) * (hd * 0.99 - zMin));
          const z1 = sz * (zMin + ((k + 1) / segsPerRib) * (hd * 0.99 - zMin));
          pA.set(rx, evalRoofY(rx, z0) + 0.036, z0);
          pB.set(rx, evalRoofY(rx, z1) + 0.036, z1);
          dir.subVectors(pB, pA);
          const len = dir.length();
          dummy.position.addVectors(pA, pB).multiplyScalar(0.5);
          dummy.quaternion.setFromUnitVectors(up, dir.normalize());
          dummy.scale.set(1, len + 0.04, 1);
          dummy.updateMatrix();
          tileInst.setMatrixAt(idx++, dummy.matrix);
        }
        // Eave-end scalloped Wadang medallion
        const ez = sz * (hd * 0.995);
        dummy.position.set(rx, evalRoofY(rx, ez) + 0.04, ez);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        wadangInst.setMatrixAt(wIdx++, dummy.matrix);
      });
    }
    tileInst.instanceMatrix.needsUpdate = true;
    wadangInst.instanceMatrix.needsUpdate = true;
    g.add(tileInst);
    g.add(wadangInst);
  }

  // Four Curved Diagonal Hip Ridges (四条垂脊) + V22.5 Sculpted Phoenix-Riding Immortal & Crouching Mythical Beasts (骑凤仙人与蹲脊走兽高模)
  if (!ctx._ridgeBeastGeos) {
    const plinth = new THREE.BoxGeometry(0.15, 0.075, 0.20);
    const torso = new THREE.CylinderGeometry(0.055, 0.072, 0.19, 6);
    torso.rotateX(Math.PI * 0.34);
    const neck = new THREE.CylinderGeometry(0.036, 0.052, 0.13, 6);
    neck.rotateX(-0.26);
    const head = new THREE.BoxGeometry(0.078, 0.072, 0.105);
    const ear = new THREE.ConeGeometry(0.022, 0.068, 4);
    const tail = new THREE.ConeGeometry(0.032, 0.16, 5);
    tail.rotateX(-0.55);
    const wing = new THREE.BoxGeometry(0.18, 0.022, 0.11);
    const rider = new THREE.CylinderGeometry(0.034, 0.052, 0.18, 6);
    const hat = new THREE.CylinderGeometry(0.042, 0.032, 0.055, 6);
    [plinth, torso, neck, head, ear, tail, wing, rider, hat].forEach((geo) => { geo.userData = { shared: true }; });
    ctx._ridgeBeastGeos = { plinth, torso, neck, head, ear, tail, wing, rider, hat };
  }
  const rbG = ctx._ridgeBeastGeos;
  const beastCount = width >= 20 ? 9 : width >= 14 ? 7 : width >= 10 ? 5 : 3;
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => {
    const p0 = new THREE.Vector3(sx * hr, height + 0.12, 0);
    const p1 = new THREE.Vector3(
      sx * (hr + (hw - hr) * 0.52),
      evalRoofY(sx * (hr + (hw - hr) * 0.52), sz * hd * 0.52) + 0.1,
      sz * hd * 0.52
    );
    const p2 = new THREE.Vector3(sx * hw, evalRoofY(sx * hw, sz * hd) + 0.12, sz * hd);
    const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
    const hipTube = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.11, 6, false), rMat);
    g.add(hipTube);

    // Sculpted Marching Gilded Ridge Beasts oriented along hip-ridge tangent (骑凤仙人领衔蹲脊走兽)
    for (let bi = 0; bi < beastCount; bi++) {
      const u = 0.48 + (bi / Math.max(1, beastCount - 1)) * 0.47;
      const bp = curve.getPoint(u);
      const tan = curve.getTangent(u);
      const isImmortal = bi === beastCount - 1;
      const bScale = isImmortal ? 1.42 : 1.06 - bi * 0.032;

      const bg = new THREE.Group();
      const pl = new THREE.Mesh(rbG.plinth, rMat);
      pl.position.y = 0.045; bg.add(pl);

      const torso = new THREE.Mesh(rbG.torso, ctx.MAT.goldTrim);
      torso.position.set(0, 0.15, -0.01); bg.add(torso);
      const neck = new THREE.Mesh(rbG.neck, ctx.MAT.goldTrim);
      neck.position.set(0, 0.23, 0.065); bg.add(neck);
      const hdM = new THREE.Mesh(rbG.head, ctx.MAT.goldTrim);
      hdM.position.set(0, 0.295, 0.095); bg.add(hdM);
      const tail = new THREE.Mesh(rbG.tail, ctx.MAT.goldTrim);
      tail.position.set(0, 0.22, -0.105); bg.add(tail);

      if (isImmortal) {
        // Swept gilded phoenix wings + seated immortal rider with official crown (骑凤仙人)
        const wingL = new THREE.Mesh(rbG.wing, ctx.MAT.goldTrim);
        wingL.position.set(-0.09, 0.19, -0.01); wingL.rotation.set(0.18, 0.28, 0.45); bg.add(wingL);
        const wingR = new THREE.Mesh(rbG.wing, ctx.MAT.goldTrim);
        wingR.position.set(0.09, 0.19, -0.01); wingR.rotation.set(0.18, -0.28, -0.45); bg.add(wingR);
        const rider = new THREE.Mesh(rbG.rider, ctx.MAT.goldTrim);
        rider.position.set(0, 0.29, -0.015); bg.add(rider);
        const hat = new THREE.Mesh(rbG.hat, ctx.MAT.goldTrim);
        hat.position.set(0, 0.405, -0.015); bg.add(hat);
      } else {
        // Twin beast ears/horns
        const earL = new THREE.Mesh(rbG.ear, ctx.MAT.goldTrim);
        earL.position.set(-0.028, 0.35, 0.08); bg.add(earL);
        const earR = new THREE.Mesh(rbG.ear, ctx.MAT.goldTrim);
        earR.position.set(0.028, 0.35, 0.08); bg.add(earR);
      }

      bg.position.copy(bp);
      bg.rotation.y = Math.atan2(tan.x, tan.z);
      bg.scale.setScalar(bScale);
      g.add(bg);
    }

    // Hanging Gilded Corner Eave Wind-Bell with crimson clapper tag (檐角鎏金风铃与红漆铎舌)
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.20, 6), ctx.MAT.goldTrim);
    bell.position.set(p2.x, p2.y - 0.24, p2.z); g.add(bell);
    const tag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.02), ctx.MAT.crimson);
    tag.position.set(p2.x, p2.y - 0.40, p2.z); g.add(tag);
  });

  // V17.0 Gilded Gable Xuan-Yu Hanging Pendants at both roof gable apexes (山面博风鎏金悬鱼惹草)
  if (width >= 7.5 && height >= 1.4) {
    [-1, 1].forEach((sx) => {
      const gx = sx * (hr + (hw - hr) * 0.22);
      const gy = evalRoofY(gx, 0) - 0.28;
      const xyBody = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 4), ctx.MAT.goldTrim);
      xyBody.rotation.x = Math.PI;
      xyBody.position.set(gx, gy, 0); g.add(xyBody);
      const xyJewel = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), ctx.MAT.crimson);
      xyJewel.position.set(gx, gy - 0.26, 0); g.add(xyJewel);
    });
  }

  return g;
}

// V13.0 High-Poly Imperial Marble Balustrade with Carved Xunzhang Panels, Lotus Wangzhu & Chishou Dragon Waterspouts (汉白玉须弥座望柱栏板与千龙吐水螭首)
export function addTerraceRailing(ctx, parent, w, d, y, mat, opts = {}) {
  const rMat = mat || ctx.MAT.marble;
  const accentMat = ctx.MAT.goldTrim;
  const frontGap = opts.frontGap || 0;
  const postStep = 2.6;
  const addRailLine = (x0, z0, x1, z1, outX, outZ) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.4) return;
    const midX = (x0 + x1) * 0.5, midZ = (z0 + z1) * 0.5;
    const ang = Math.atan2(x1 - x0, z1 - z0);
    // Stepped Di-fu base sill (地栿石) + upper Xunzhang handrail + lower waist bar
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, len + 0.16), rMat);
    sill.position.set(midX, y + 0.07, midZ); sill.rotation.y = ang; parent.add(sill);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.15, len), rMat);
    bar.position.set(midX, y + 0.96, midZ); bar.rotation.y = ang; parent.add(bar);
    const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, len), rMat);
    midBar.position.set(midX, y + 0.72, midZ); midBar.rotation.y = ang; parent.add(midBar);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, len), rMat);
    panel.position.set(midX, y + 0.42, midZ); panel.rotation.y = ang; parent.add(panel);
    const count = Math.max(2, Math.round(len / postStep));
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
      // Sculpted Wangzhu post with carved collar & lotus-bud capital (莲瓣望柱头)
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.20, 0.22), rMat);
      post.position.set(px, y + 0.60, pz); parent.add(post);
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.09, 0.27), rMat);
      collar.position.set(px, y + 1.18, pz); parent.add(collar);
      const knob = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.24, 8), rMat);
      knob.position.set(px, y + 1.34, pz); parent.add(knob);
      // Iconic outward-projecting Chishou dragon-head waterspout (螭首排水口)
      if (i > 0 && i < count && (outX !== 0 || outZ !== 0)) {
        const spoutLen = 0.56;
        const spout = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, spoutLen), rMat);
        spout.position.set(px + outX * 0.34, y + 0.08, pz + outZ * 0.34);
        spout.rotation.y = Math.atan2(outX, outZ);
        parent.add(spout);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 6, 6), rMat);
        head.scale.set(1.0, 0.9, 1.25);
        head.position.set(px + outX * 0.62, y + 0.10, pz + outZ * 0.62);
        parent.add(head);
      }
      // Subtle raised relief boss in center of each balustrade bay (栏板浮雕海棠池)
      if (i < count) {
        const tNext = (i + 1) / count;
        const bx = x0 + (x1 - x0) * ((t + tNext) * 0.5);
        const bz = z0 + (z1 - z0) * ((t + tNext) * 0.5);
        const bayLen = (len / count) * 0.56;
        const relief = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.30, bayLen), rMat);
        relief.position.set(bx, y + 0.43, bz); relief.rotation.y = ang; parent.add(relief);
        if (rMat === ctx.MAT.marble && bayLen > 0.7) {
          const boss = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.10, bayLen * 0.42), accentMat);
          boss.position.set(bx, y + 0.43, bz); boss.rotation.y = ang; parent.add(boss);
        }
      }
    }
  };
  const hw = w * 0.5 - 0.35, hd = d * 0.5 - 0.35;
  if (frontGap > 0) {
    addRailLine(-hw, hd, -frontGap * 0.5, hd, 0, 1);
    addRailLine(frontGap * 0.5, hd, hw, hd, 0, 1);
  } else {
    addRailLine(-hw, hd, hw, hd, 0, 1);
  }
  addRailLine(-hw, -hd, hw, -hd, 0, -1);
  addRailLine(-hw, -hd, -hw, hd, -1, 0);
  addRailLine(hw, -hd, hw, hd, 1, 0);
}

export function createChineseHall(ctx, opts = {}) {
  const { MAT } = ctx;
  const {
    w = 10, d = 7, floors = 1, floorH = 3.4,
    wallMat = MAT.plaster, colMat = MAT.crimson, roofMat = MAT.greyTile, ridgeMat = MAT.goldTrim,
    doubleEave = false, plinthH = 0.7, plinthMat = MAT.stone, eaveLanterns = true,
    plaque = '', plaqueBg = '#1b110c', plaqueFg = '#ffe49e'
  } = opts;
  const g = new THREE.Group();
  g.userData.isExplodableArch = true;
  g.userData.archDims = {
    w, d, plinthH, floorH, floors,
    totalH: plinthH + floors * floorH
  };

  // V29.0 5-Tier «营造法式» Explodable Structural Groups (at factor=0 all Y offsets are 0)
  const tier0Plinth = new THREE.Group();
  tier0Plinth.userData = { archTier: 0, baseY: 0 };
  const tier1Columns = new THREE.Group();
  tier1Columns.userData = { archTier: 1.0, baseY: 0 };
  const tier2Dougong = new THREE.Group();
  tier2Dougong.userData = { archTier: 2.35, baseY: 0 };
  const tier25Truss = new THREE.Group();
  tier25Truss.userData = { archTier: 3.85, baseY: 0 };
  const tier3Roof = new THREE.Group();
  tier3Roof.userData = { archTier: 5.45, baseY: 0 };
  g.add(tier0Plinth, tier1Columns, tier2Dougong, tier25Truss, tier3Roof);

  if (plinthH > 0) {
    // V13.0 Stepped Sumeru-style waisted hall plinth (须弥座束腰台基)
    const pFoot = new THREE.Mesh(new THREE.BoxGeometry(w + 1.92, Math.min(0.22, plinthH * 0.32), d + 1.92), plinthMat);
    pFoot.position.y = Math.min(0.11, plinthH * 0.16); pFoot.receiveShadow = true; tier0Plinth.add(pFoot);
    const p = new THREE.Mesh(new THREE.BoxGeometry(w + 1.56, plinthH, d + 1.56), plinthMat);
    p.position.y = plinthH / 2; p.castShadow = true; p.receiveShadow = true; tier0Plinth.add(p);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(w + 1.90, 0.16, d + 1.90), plinthMat);
    lip.position.y = plinthH - 0.08; tier0Plinth.add(lip);
    // V17.0 Sumeru plinth gilded waist band (须弥座束腰鎏金饰带)
    if (plinthH >= 0.65) {
      const waistGold = new THREE.Mesh(new THREE.BoxGeometry(w + 1.62, 0.065, d + 1.62), MAT.goldTrim);
      waistGold.position.y = plinthH * 0.52; tier0Plinth.add(waistGold);
    }
  }

  let curY = plinthH;
  for (let f = 0; f < floors; f++) {
    const fw = w * (1 - f * 0.08), fd = d * (1 - f * 0.08), fh = floorH * (f === 0 ? 1 : 0.88);
    const body = new THREE.Mesh(new THREE.BoxGeometry(fw - 0.4, fh, fd - 0.4), wallMat);
    body.position.y = curY + fh / 2; body.castShadow = true; body.receiveShadow = true; tier1Columns.add(body);

    // 3D Framed Illuminated 隔扇窗格 Windows (立体槛窗格心与木框)
    const winCount = Math.max(2, Math.floor(fw / 2.2));
    const winW = 1.42, winH = fh * 0.62;
    const addFramedWindow = (wx, wy, wz, rotY, ww, wh) => {
      const wg = new THREE.Group();
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), MAT.windowGlow);
      wg.add(pane);
      // Outer protruding wooden frame (窗框四边)
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.14, 0.08, 0.09), MAT.darkWood);
      topBar.position.set(0, wh * 0.5, 0.03); wg.add(topBar);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.18, 0.11, 0.12), MAT.darkWood);
      botBar.position.set(0, -wh * 0.5, 0.04); wg.add(botBar);
      [-1, 1].forEach((sx) => {
        const stile = new THREE.Mesh(new THREE.BoxGeometry(0.08, wh, 0.08), MAT.darkWood);
        stile.position.set(sx * (ww * 0.5), 0, 0.03); wg.add(stile);
      });
      // V10.2 Authentic Chinese Gesha Lattice Mullions & Lower Wainscot Panel (隔扇双中梃、横披与裙板)
      const vMid = new THREE.Mesh(new THREE.BoxGeometry(0.052, wh, 0.06), MAT.darkWood);
      vMid.position.set(0, 0, 0.025); wg.add(vMid);
      [-ww * 0.25, ww * 0.25].forEach((vx) => {
        const subV = new THREE.Mesh(new THREE.BoxGeometry(0.032, wh * 0.82, 0.045), MAT.darkWood);
        subV.position.set(vx, wh * 0.08, 0.022); wg.add(subV);
      });
      [wh * 0.26, -wh * 0.04, -wh * 0.30].forEach((hy, hi) => {
        const hBar = new THREE.Mesh(new THREE.BoxGeometry(ww, hi === 2 ? 0.065 : 0.04, 0.055), MAT.darkWood);
        hBar.position.set(0, hy, 0.025); wg.add(hBar);
      });
      // V15.7 Upper transom diamond lattice mullions (横披菱花棂格) & gilded wainscot relief border (裙板海棠金框)
      [-ww * 0.25, ww * 0.25].forEach((dx) => {
        const dia = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.036), MAT.goldTrim);
        dia.rotation.z = Math.PI / 4;
        dia.position.set(dx, wh * 0.37, 0.024);
        wg.add(dia);
      });
      const wainscot = new THREE.Mesh(new THREE.BoxGeometry(ww - 0.04, wh * 0.20, 0.045), colMat);
      wainscot.position.set(0, -wh * 0.40, 0.018); wg.add(wainscot);
      const wFrame = new THREE.Mesh(new THREE.BoxGeometry(ww * 0.72, wh * 0.11, 0.052), MAT.goldTrim);
      wFrame.position.set(0, -wh * 0.40, 0.022); wg.add(wFrame);
      wg.position.set(wx, wy, wz);
      wg.rotation.y = rotY;
      tier1Columns.add(wg);
    };

    for (let wi = 0; wi < winCount; wi++) {
      const wx = -fw * 0.36 + (winCount > 1 ? (wi / (winCount - 1)) * fw * 0.72 : 0);
      addFramedWindow(wx, curY + fh * 0.52, fd / 2 - 0.17, 0, winW, winH);
      addFramedWindow(wx, curY + fh * 0.52, -fd / 2 + 0.17, Math.PI, 1.36, fh * 0.58);
    }
    const sideWins = Math.max(1, Math.floor(fd / 3.2));
    for (let si = 0; si < sideWins; si++) {
      const sz = -fd * 0.28 + (sideWins > 1 ? (si / (sideWins - 1)) * fd * 0.56 : 0);
      [-1, 1].forEach((sx) => {
        addFramedWindow(sx * (fw / 2 - 0.17), curY + fh * 0.52, sz, sx > 0 ? Math.PI / 2 : -Math.PI / 2, 1.3, fh * 0.56);
      });
    }

    // Colonnade pillars with carved stone pillar bases (柱础) & 3-tier Stepped Dougong (三跳斗拱组)
    const cols = Math.max(4, Math.round(fw / 2.6) + 1);
    for (let c = 0; c < cols; c++) {
      const cx = -fw / 2 + 0.35 + (c / (cols - 1)) * (fw - 0.7);
      [-1, 1].forEach((sz) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.175, fh, 16), colMat);
        col.position.set(cx, curY + fh / 2, sz * (fd / 2 - 0.18)); col.castShadow = true; col.receiveShadow = true; tier1Columns.add(col);
        const baseTarget = f === 0 ? tier0Plinth : tier1Columns;
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.22, 16), MAT.marble);
        base.position.set(cx, curY + 0.11, sz * (fd / 2 - 0.18)); base.castShadow = true; base.receiveShadow = true; baseTarget.add(base);
        const drum = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 8, 16).rotateX(Math.PI / 2), MAT.stone);
        drum.position.set(cx, curY + 0.20, sz * (fd / 2 - 0.18)); baseTarget.add(drum);
        // V17.0 Gilded lotus pillar-base collar & upper capital neck ring on front colonnade (前檐柱础覆盆金圈与柱头金箍)
        if (sz > 0 && fw >= 8) {
          const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.22, 0.065, 8), MAT.goldTrim);
          baseRing.position.set(cx, curY + 0.24, fd / 2 - 0.18); baseTarget.add(baseRing);
          const capRing = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.065, 8), MAT.goldTrim);
          capRing.position.set(cx, curY + fh - 0.48, fd / 2 - 0.18); tier1Columns.add(capRing);
        }
        // 3-Tier Cantilevered Dougong Bracket Set (坐斗 + 华拱 + 昂翘挑檐)
        const dgBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.44), MAT.dougong);
        dgBase.position.set(cx, curY + fh - 0.32, sz * (fd / 2 - 0.04)); tier2Dougong.add(dgBase);
        const dgMid = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.68), MAT.dougong);
        dgMid.position.set(cx, curY + fh - 0.18, sz * (fd / 2 + 0.1)); tier2Dougong.add(dgMid);
        const dgTop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.16, 0.88), MAT.dougong);
        dgTop.position.set(cx, curY + fh - 0.04, sz * (fd / 2 + 0.22)); tier2Dougong.add(dgTop);
        const dgTip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.14), MAT.goldTrim);
        dgTip.position.set(cx, curY + fh - 0.04, sz * (fd / 2 + 0.68)); tier2Dougong.add(dgTip);
        // V20.0 Sculpted Cantilevered Ang Bracket Beak (斜昂嘴与华拱出挑)
        const dgAng = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.72), MAT.crimson);
        dgAng.position.set(cx, curY + fh - 0.12, sz * (fd / 2 + 0.38));
        dgAng.rotation.x = sz * 0.24;
        dgAng.castShadow = true;
        tier2Dougong.add(dgAng);
        // V7.1 Carved Gilded Queti Brackets flanking column-beam joint (梁柱鎏金雀替托木)
        if (sz > 0 && c > 0 && c < cols - 1) {
          const queti = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 0.12), MAT.goldTrim);
          queti.position.set(cx, curY + fh - 0.56, sz * (fd / 2 - 0.16));
          tier2Dougong.add(queti);
        }
        // V15.7 Intercolumnar Ping-Shen-Ke Dougong bracket set (柱间平身科斗拱)
        if (sz > 0 && c < cols - 1 && fw >= 10) {
          const nextCx = -fw / 2 + 0.35 + ((c + 1) / (cols - 1)) * (fw - 0.7);
          const midX = (cx + nextCx) * 0.5;
          const psBase = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.15, 0.36), MAT.dougong);
          psBase.position.set(midX, curY + fh - 0.24, fd / 2 + 0.04); tier2Dougong.add(psBase);
          const psTop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.62), MAT.dougong);
          psTop.position.set(midX, curY + fh - 0.09, fd / 2 + 0.16); tier2Dougong.add(psTop);
          const psTip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), MAT.goldTrim);
          psTip.position.set(midX, curY + fh - 0.09, fd / 2 + 0.48); tier2Dougong.add(psTip);
        }
      });
    }
    // V11.6 Continuous Painted Architrave Lintel & Gilded Trim Band across front/back facades (彩绘檐额枋与金线箍头枋)
    [-1, 1].forEach((sz) => {
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(fw - 0.3, 0.24, 0.18), MAT.dougong);
      lintel.position.set(0, curY + fh - 0.42, sz * (fd / 2 - 0.16)); tier2Dougong.add(lintel);
      const goldBand = new THREE.Mesh(new THREE.BoxGeometry(fw - 0.28, 0.065, 0.20), MAT.goldTrim);
      goldBand.position.set(0, curY + fh - 0.55, sz * (fd / 2 - 0.16)); tier2Dougong.add(goldBand);
    });

    // Eave architrave beam (额枋) + Painted Dougong Frieze (斗拱彩画额枋)
    const architrave = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.22, 0.24, fd + 0.22), colMat);
    architrave.position.y = curY + fh - 0.44; tier2Dougong.add(architrave);
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.42, 0.42, fd + 0.42), MAT.dougong);
    frieze.position.y = curY + fh - 0.14; tier2Dougong.add(frieze);

    if (f > 0) {
      // V13.0 Full perimeter upper-floor carved gallery balustrade (重楼平座四面朱漆寻杖栏杆)
      const balc = new THREE.Mesh(new THREE.BoxGeometry(fw + 1.04, 0.18, fd + 1.04), MAT.darkWood);
      balc.position.y = curY; tier1Columns.add(balc);
      const rx = fw * 0.5 + 0.44, rz = fd * 0.5 + 0.44;
      [-1, 1].forEach((sz) => {
        const topF = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.92, 0.09, 0.09), MAT.crimson);
        topF.position.set(0, curY + 0.80, sz * rz); tier1Columns.add(topF);
        const lowF = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.90, 0.07, 0.07), MAT.darkWood);
        lowF.position.set(0, curY + 0.28, sz * rz); tier1Columns.add(lowF);
      });
      [-1, 1].forEach((sx) => {
        const topS = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, fd + 0.92), MAT.crimson);
        topS.position.set(sx * rx, curY + 0.80, 0); tier1Columns.add(topS);
        const lowS = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, fd + 0.90), MAT.darkWood);
        lowS.position.set(sx * rx, curY + 0.28, 0); tier1Columns.add(lowS);
      });
      const bCount = Math.max(4, Math.round(fw / 1.8));
      for (let bi = 0; bi <= bCount; bi++) {
        const bx = -rx + (bi / bCount) * (rx * 2);
        const postF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), MAT.crimson);
        postF.position.set(bx, curY + 0.44, rz); tier1Columns.add(postF);
        if (bi === 0 || bi === bCount) {
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), MAT.goldTrim);
          cap.position.set(bx, curY + 0.90, rz); tier1Columns.add(cap);
        }
      }
    }

    if (f < floors - 1 || doubleEave) {
      const skirt = createCurvedChineseRoof(ctx, fw + 2.5, fd + 2.5, 1.45, roofMat, ridgeMat);
      skirt.position.y = curY + fh - 0.18; tier2Dougong.add(skirt);
    }
    if (eaveLanterns && f === 0) {
      const lxOff = fw * 0.36;
      [-lxOff, lxOff].forEach((lx) => {
        const lz = fd / 2 + 0.52;
        const ly = curY + fh - 0.64;
        // V10.2 Carved Gilded-Cap Octagonal Palace Eave Lantern (鎏金八角宫灯)
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 6), MAT.goldTrim);
        cord.position.set(lx, ly + 0.38, lz); tier2Dougong.add(cord);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.14, 8), MAT.goldTrim);
        cap.position.set(lx, ly + 0.24, lz); tier2Dougong.add(cap);
        const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.40, 8), MAT.lantern);
        lan.position.set(lx, ly - 0.02, lz); tier2Dougong.add(lan);
        const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.12, 0.08, 8), MAT.goldTrim);
        baseRing.position.set(lx, ly - 0.26, lz); tier2Dougong.add(baseRing);
        const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 6), MAT.crimson);
        tassel.position.set(lx, ly - 0.40, lz); tier2Dougong.add(tassel);
        addGlowHalo(ctx, tier2Dougong, lx, ly - 0.02, lz + 0.08, 0xff8d2e, 2.8, 0.68);
      });
    }
    curY += fh;
  }

  const topW = w * (1 - (floors - 1) * 0.08), topD = d * (1 - (floors - 1) * 0.08);
  const topRoofH = Math.min(4.8, 2.3 + topW * 0.09);

  // V29.0 Hidden «营造法式» Post-and-Beam Timber Truss Frame (抬梁式大木作梁架 — 合拢隐入屋盖腔体，拆解时悬空显露)
  const ts = Math.max(1.0, Math.min(1.85, topW / 18));
  const trussBaseY = plinthH + floors * floorH - 0.05;
  const trussH = Math.max(1.45, topRoofH * 0.62);
  const beamBays = Math.max(3, Math.min(7, Math.round(topW / 5.5) + 1));
  const fourBeamLen = topD * 0.86;
  const flatBeamLen = topD * 0.48;
  const lowerPurlinZ = topD * 0.38;
  const upperPurlinZ = topD * 0.20;
  for (let b = 0; b < beamBays; b++) {
    const bx = beamBays === 1 ? 0 : -topW * 0.42 + (b / (beamBays - 1)) * (topW * 0.84);
    // 四椽栿大梁
    const mainBeam = new THREE.Mesh(new THREE.BoxGeometry(0.26 * ts, 0.32 * ts, fourBeamLen), MAT.crimson);
    mainBeam.position.set(bx, trussBaseY + 0.16 * ts, 0);
    tier25Truss.add(mainBeam);
    // 两端金槫垫木
    [-1, 1].forEach((sz) => {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.32 * ts, 0.22 * ts, 0.38 * ts), MAT.goldTrim);
      pad.position.set(bx, trussBaseY + 0.34 * ts, sz * lowerPurlinZ);
      tier25Truss.add(pad);
    });
    // 蜀柱 / 瓜柱
    const guazhuH = trussH * 0.48;
    [-1, 1].forEach((sz) => {
      const guazhu = new THREE.Mesh(new THREE.CylinderGeometry(0.105 * ts, 0.12 * ts, guazhuH, 8), MAT.darkWood);
      guazhu.position.set(bx, trussBaseY + 0.28 * ts + guazhuH * 0.5, sz * upperPurlinZ);
      tier25Truss.add(guazhu);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.26 * ts, 0.13 * ts, 0.28 * ts), MAT.goldTrim);
      cap.position.set(bx, trussBaseY + 0.28 * ts + guazhuH, sz * upperPurlinZ);
      tier25Truss.add(cap);
    });
    // 平梁
    const flatY = trussBaseY + 0.28 * ts + guazhuH + 0.13 * ts;
    const flatBeam = new THREE.Mesh(new THREE.BoxGeometry(0.22 * ts, 0.26 * ts, flatBeamLen), MAT.dougong);
    flatBeam.position.set(bx, flatY, 0);
    tier25Truss.add(flatBeam);
    // 正中脊瓜柱与鎏金驼峰
    const ridgePostH = trussH * 0.44;
    const camel = new THREE.Mesh(new THREE.BoxGeometry(0.28 * ts, 0.16 * ts, 0.50 * ts), MAT.goldTrim);
    camel.position.set(bx, flatY + 0.17 * ts, 0);
    tier25Truss.add(camel);
    const ridgePost = new THREE.Mesh(new THREE.CylinderGeometry(0.095 * ts, 0.11 * ts, ridgePostH, 8), MAT.crimson);
    ridgePost.position.set(bx, flatY + 0.24 * ts + ridgePostH * 0.5, 0);
    tier25Truss.add(ridgePost);
    // 左右斜撑叉手
    [-1, 1].forEach((sz) => {
      const chashou = new THREE.Mesh(new THREE.BoxGeometry(0.13 * ts, 0.15 * ts, ridgePostH * 1.18), MAT.darkWood);
      chashou.position.set(bx, flatY + 0.24 * ts + ridgePostH * 0.42, sz * (flatBeamLen * 0.22));
      chashou.rotation.x = sz * 0.52;
      tier25Truss.add(chashou);
    });
  }
  // 5 道纵向槫檩：正脊槫（鎏金）+ 前后各两道上平槫/下平槫
  const ridgePurlinY = trussBaseY + 0.28 * ts + trussH * 0.48 + 0.37 * ts + trussH * 0.44;
  const ridgePurlin = new THREE.Mesh(new THREE.CylinderGeometry(0.125 * ts, 0.125 * ts, topW + 0.6, 8).rotateZ(Math.PI / 2), MAT.goldTrim);
  ridgePurlin.position.set(0, ridgePurlinY, 0);
  tier25Truss.add(ridgePurlin);
  [-1, 1].forEach((sz) => {
    const upPurlin = new THREE.Mesh(new THREE.CylinderGeometry(0.10 * ts, 0.10 * ts, topW + 0.4, 8).rotateZ(Math.PI / 2), MAT.darkWood);
    upPurlin.position.set(0, trussBaseY + 0.28 * ts + trussH * 0.48 + 0.13 * ts, sz * upperPurlinZ);
    tier25Truss.add(upPurlin);
    const lowPurlin = new THREE.Mesh(new THREE.CylinderGeometry(0.10 * ts, 0.10 * ts, topW + 0.4, 8).rotateZ(Math.PI / 2), MAT.darkWood);
    lowPurlin.position.set(0, trussBaseY + 0.48 * ts, sz * lowerPurlinZ);
    tier25Truss.add(lowPurlin);
  });

  const topRoof = createCurvedChineseRoof(ctx, topW + 3.0, topD + 3.0, topRoofH, roofMat, ridgeMat);
  topRoof.position.y = curY - 0.12; tier3Roof.add(topRoof);

  if (plaque) {
    const pq = createPlaque(ctx, plaque, { w: Math.min(w * 0.42, 5.2), h: Math.min(1.45, 0.95 + w * 0.018), bg: plaqueBg, fg: plaqueFg });
    pq.position.set(0, plinthH + floorH * 0.78, d / 2 + 0.68);
    tier2Dougong.add(pq);
  }
  return g;
}

// V15.8 High-Poly Classical Chinese Stone Arch Bridge with Carved Steps, Gilded Lotus Newels, Cutwater Piers & Soffit Ribs (江南古石拱桥高模精雕)
export function createStoneArchBridge(ctx, span, width, archH, stoneMat, railMat) {
  const g = new THREE.Group();
  const sMat = stoneMat || ctx.MAT.stone;
  const rMat = railMat || ctx.MAT.marble;
  const trimMat = ctx.MAT.goldTrim;
  const segs = 28;
  const bY = (x) => 1.6 + archH * Math.max(0, 1 - Math.pow(x / (span * 0.5), 2));

  for (let i = 0; i < segs; i++) {
    const x0 = -span * 0.5 + (i / segs) * span;
    const x1 = -span * 0.5 + ((i + 1) / segs) * span;
    const xm = (x0 + x1) * 0.5, ym = (bY(x0) + bY(x1)) * 0.5;
    const segL = Math.hypot(x1 - x0, bY(x1) - bY(x0));
    const ang = Math.atan2(bY(x1) - bY(x0), x1 - x0);

    // Carved stone arch deck slab (石拱主券板)
    const slab = new THREE.Mesh(new THREE.BoxGeometry(segL + 0.14, 0.68, width), sMat);
    slab.position.set(xm, ym, 0); slab.rotation.z = ang; slab.castShadow = true; slab.receiveShadow = true; g.add(slab);

    // V15.8 Carved granite stone step treads along the arch deck (桥面青石踏步石阶)
    for (let st = 0; st < 2; st++) {
      const tOff = (st - 0.5) * segL * 0.48;
      const sx = xm + Math.cos(ang) * tOff;
      const sy = ym + Math.sin(ang) * tOff + 0.36;
      const tread = new THREE.Mesh(new THREE.BoxGeometry(segL * 0.44, 0.085, width * 0.86), st % 2 === 0 ? rMat : sMat);
      tread.position.set(sx, sy, 0); tread.rotation.z = ang * 0.65; tread.receiveShadow = true; g.add(tread);
    }

    // V15.8 Transverse stone arch-soffit ribs under the vault (券腹横石肋)
    if (i % 4 === 2) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, width + 0.08), rMat);
      rib.position.set(xm, ym - 0.38, 0); rib.rotation.z = ang; g.add(rib);
    }

    // Side carved voussoir arch trim band, openwork balustrade & lotus-bud crowned posts
    [-1, 1].forEach((side) => {
      const zFace = side * (width * 0.5 + 0.04);
      const zR = side * (width * 0.5 - 0.18);
      // Protruding carved voussoir stone arch ring along both flanks (双侧石券拱圈)
      const voussoir = new THREE.Mesh(new THREE.BoxGeometry(segL + 0.08, 0.34, 0.16), rMat);
      voussoir.position.set(xm, ym - 0.24, zFace); voussoir.rotation.z = ang; g.add(voussoir);

      // Upper handrail (寻杖), waist rail (腰枋), lower curb (地栿) & carved recessed balustrade panel
      const rail = new THREE.Mesh(new THREE.BoxGeometry(segL + 0.08, 0.14, 0.18), rMat);
      rail.position.set(xm, ym + 1.08, zR); rail.rotation.z = ang; g.add(rail);
      const waist = new THREE.Mesh(new THREE.BoxGeometry(segL + 0.06, 0.07, 0.14), sMat);
      waist.position.set(xm, ym + 0.84, zR); waist.rotation.z = ang; g.add(waist);
      const curb = new THREE.Mesh(new THREE.BoxGeometry(segL + 0.08, 0.16, 0.2), sMat);
      curb.position.set(xm, ym + 0.36, zR); curb.rotation.z = ang; g.add(curb);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(segL * 0.82, 0.42, 0.09), rMat);
      panel.position.set(xm, ym + 0.62, zR); panel.rotation.z = ang; g.add(panel);

      // Carved gilded medallion accent on alternating balustrade panels (望板海棠雕饰)
      if (i % 2 === 1) {
        const med = new THREE.Mesh(new THREE.BoxGeometry(segL * 0.34, 0.18, 0.12), trimMat);
        med.position.set(xm, ym + 0.62, zR); med.rotation.z = ang; g.add(med);
      }

      // Carved stone newel posts crowned with gilded lotus-collar & lotus-bud finials (鎏金莲座望柱头)
      if (i % 3 === 0 || i === segs - 1) {
        const px = i === segs - 1 ? x1 : x0;
        const py = bY(px);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.28, 0.24), rMat);
        post.position.set(px, py + 0.68, zR); post.castShadow = true; g.add(post);
        const pCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.32), sMat);
        pCap.position.set(px, py + 1.34, zR); g.add(pCap);
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.026, 6, 10), trimMat);
        collar.rotation.x = Math.PI / 2; collar.position.set(px, py + 1.40, zR); g.add(collar);
        const lotus = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), rMat);
        lotus.scale.set(0.95, 1.28, 0.95); lotus.position.set(px, py + 1.50, zR); g.add(lotus);
      }
    });
  }

  // Subtle carved voussoir keystone blocks + gilded center seal tucked into the lower arch ring (桥腹雕花拱心石)
  [-1, 1].forEach((side) => {
    const zFace = side * (width * 0.5 + 0.04);
    const keyStone = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.16), rMat);
    keyStone.position.set(0, bY(0) - 0.32, zFace); g.add(keyStone);
    const keyTrim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.20, 0.18), trimMat);
    keyTrim.position.set(0, bY(0) - 0.32, zFace); g.add(keyTrim);
  });

  // V15.8 Sculpted Bridgehead Abutment Piers, Cutwaters & Approach Drum-Stones (桥台金刚墙、分水尖与抱鼓石)
  [-1, 1].forEach((end) => {
    const ex = end * (span * 0.51);
    const ey = bY(end * span * 0.5);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.35, width + 0.48), sMat);
    pier.position.set(ex, ey - 1.15, 0); pier.castShadow = true; pier.receiveShadow = true; g.add(pier);
    const pierCap = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.16, width + 0.62), rMat);
    pierCap.position.set(ex, ey + 0.04, 0); g.add(pierCap);
    [-1, 1].forEach((side) => {
      // Triangular stone cutwater prow (分水尖)
      const cutwater = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 2.1, 3), sMat);
      cutwater.position.set(ex, ey - 1.2, side * (width * 0.5 + 0.32));
      cutwater.rotation.y = side > 0 ? 0 : Math.PI;
      g.add(cutwater);
      // Carved stone drum-stone at bridge entrance (桥头抱鼓石)
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 12), rMat);
      drum.rotation.x = Math.PI / 2;
      drum.position.set(ex + end * 0.34, ey + 0.58, side * (width * 0.5 - 0.18));
      g.add(drum);
      const drumRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 6, 12), trimMat);
      drumRing.position.set(ex + end * 0.34, ey + 0.58, side * (width * 0.5 - 0.05));
      g.add(drumRing);
    });
  });

  return g;
}

// V15.8 High-Poly Classical Octagonal Pagoda with Openwork Balustrades, Curved Corner Hip Ridges & Nine-Ring Stupa Spire (八角楼阁式古塔高模精雕)
export function createPagoda(ctx, tiers, baseRadius, tierH, wallMat, roofMat) {
  const g = new THREE.Group();
  g.userData.isExplodableArch = true;
  g.userData.isPagoda = true;
  g.userData.archDims = {
    w: baseRadius * 2.4, d: baseRadius * 2.4,
    plinthH: 0.4, floorH: tierH, floors: tiers,
    totalH: tiers * tierH + 4.8
  };
  let y = 0;
  for (let i = 0; i < tiers; i++) {
    const storyGrp = new THREE.Group();
    storyGrp.userData = { archTier: i * 0.72, baseY: 0 };
    g.add(storyGrp);
    const r = baseRadius * (1 - i * 0.095);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r, tierH, 8), wallMat);
    body.position.y = y + tierH * 0.5; body.castShadow = true; storyGrp.add(body);

    // Sculpted octagonal wooden balcony platform (平座木台)
    const balc = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.18, r * 1.12, 0.20, 8), ctx.MAT.darkWood);
    balc.position.y = y + 0.10; storyGrp.add(balc);

    // V15.8 Openwork sculpted octagonal crimson balustrade with upper handrail, curb, gilded corner newels & balusters (平座勾栏望柱)
    const lowerRail = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.15, r * 1.15, 0.12, 8, 1, true), ctx.MAT.crimson);
    lowerRail.position.y = y + 0.26; storyGrp.add(lowerRail);
    const upperRail = new THREE.Mesh(new THREE.TorusGeometry(r * 1.10, 0.055, 6, 8), ctx.MAT.crimson);
    upperRail.rotation.x = Math.PI / 2; upperRail.rotation.z = Math.PI / 8;
    upperRail.position.y = y + 0.68; storyGrp.add(upperRail);
    const goldRailTrim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.10, 0.025, 5, 8), ctx.MAT.goldTrim);
    goldRailTrim.rotation.x = Math.PI / 2; goldRailTrim.rotation.z = Math.PI / 8;
    goldRailTrim.position.y = y + 0.72; storyGrp.add(goldRailTrim);

    // Octagonal Dougong Bracket Cornice Ring (八角平座斗拱环)
    const cornice = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.08, r * 0.98, 0.26, 8), ctx.MAT.dougong);
    cornice.position.y = y + tierH - 0.18; storyGrp.add(cornice);

    // 8-sided framed multi-mullion Buddhist sanctuary lattice windows, corner columns & balcony balusters
    for (let k = 0; k < 8; k++) {
      const colAng = (k / 8) * Math.PI * 2;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.098, tierH * 0.94, 8), ctx.MAT.crimson);
      col.position.set(Math.sin(colAng) * (r * 0.96), y + tierH * 0.48, Math.cos(colAng) * (r * 0.96));
      storyGrp.add(col);

      // Balcony corner newel post with gilded finial + intermediate baluster (平座角望柱与栏杆立柱)
      const nX = Math.sin(colAng) * (r * 1.14), nZ = Math.cos(colAng) * (r * 1.14);
      const newel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.56, 0.11), ctx.MAT.crimson);
      newel.position.set(nX, y + 0.46, nZ); storyGrp.add(newel);
      const newelCap = new THREE.Mesh(new THREE.SphereGeometry(0.072, 6, 6), ctx.MAT.goldTrim);
      newelCap.position.set(nX, y + 0.77, nZ); storyGrp.add(newelCap);

      const midAng = colAng + Math.PI / 8;
      const bX = Math.sin(midAng) * (r * 1.055), bZ = Math.cos(midAng) * (r * 1.055);
      const baluster = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.44, 0.075), ctx.MAT.darkWood);
      baluster.position.set(bX, y + 0.44, bZ); storyGrp.add(baluster);

      // Projecting corner Dougong bracket block under eave corner (转角斗拱)
      const brk = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.34), ctx.MAT.dougong);
      brk.position.set(Math.sin(colAng) * (r * 1.09), y + tierH - 0.18, Math.cos(colAng) * (r * 1.09));
      brk.rotation.y = colAng; storyGrp.add(brk);

      // 8-sided illuminated lattice sanctuary window (八面透光格扇佛龛窗)
      const wg = new THREE.Group();
      const ww = r * 0.44, wh = tierH * 0.50;
      const niche = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), ctx.MAT.windowGlow);
      wg.add(niche);
      const topB = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.08, 0.06, 0.07), ctx.MAT.darkWood);
      topB.position.set(0, wh * 0.5, 0.02); wg.add(topB);
      const botB = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.08, 0.07, 0.08), ctx.MAT.darkWood);
      botB.position.set(0, -wh * 0.5, 0.02); wg.add(botB);
      [-ww * 0.5, 0, ww * 0.5].forEach((vx, vi) => {
        const vb = new THREE.Mesh(new THREE.BoxGeometry(vi === 1 ? 0.04 : 0.06, wh, 0.055), ctx.MAT.darkWood);
        vb.position.set(vx, 0, 0.02); wg.add(vb);
      });
      [wh * 0.18, -wh * 0.18].forEach((hy) => {
        const hb = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.04, 0.05), ctx.MAT.darkWood);
        hb.position.set(0, hy, 0.02); wg.add(hb);
      });
      wg.position.set(Math.sin(midAng) * (r * 0.91), y + tierH * 0.54, Math.cos(midAng) * (r * 0.91));
      wg.rotation.y = midAng; storyGrp.add(wg);
    }

    // Concave Sweeping Octagonal Pagoda Eaves (反宇起翘八角飞檐) via LatheGeometry
    const eavePts = [
      new THREE.Vector2(r * 0.85, tierH * 0.42),
      new THREE.Vector2(r * 1.18, tierH * 0.18),
      new THREE.Vector2(r * 1.52, tierH * 0.04),
      new THREE.Vector2(r * 1.72, tierH * 0.16)
    ];
    const eave = new THREE.Mesh(new THREE.LatheGeometry(eavePts, 8), roofMat);
    eave.position.y = y + tierH - 0.12; eave.castShadow = true; storyGrp.add(eave);

    // V15.8 Curved 3D Octagonal Corner Hip Ridges, Gilded Finials & Hanging Wind-Bells (八角起翘垂脊、鎏金宝珠与风铎)
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const sa = Math.sin(a), ca = Math.cos(a);
      const ridgeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sa * r * 0.86, y + tierH + tierH * 0.31, ca * r * 0.86),
        new THREE.Vector3(sa * r * 1.24, y + tierH + tierH * 0.06, ca * r * 1.24),
        new THREE.Vector3(sa * r * 1.54, y + tierH - 0.06, ca * r * 1.54),
        new THREE.Vector3(sa * r * 1.73, y + tierH + 0.09, ca * r * 1.73)
      ]);
      const ridge = new THREE.Mesh(new THREE.TubeGeometry(ridgeCurve, 7, 0.055, 5, false), ctx.MAT.goldTrim);
      storyGrp.add(ridge);

      const ex = sa * (r * 1.70), ez = ca * (r * 1.70);
      const finialTip = new THREE.Mesh(new THREE.SphereGeometry(0.115, 7, 7), ctx.MAT.goldTrim);
      finialTip.position.set(ex, y + tierH + 0.11, ez); storyGrp.add(finialTip);
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.24, 6), ctx.MAT.goldTrim);
      bell.position.set(ex, y + tierH - 0.16, ez); storyGrp.add(bell);
      const clapper = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.18, 0.022), ctx.MAT.crimson);
      clapper.position.set(ex, y + tierH - 0.34, ez); storyGrp.add(clapper);
    }
    y += tierH;
  }

  // V15.8 Sculpted Sumeru Lotus Base, Nine-Ring Golden Stupa Spire & Four Golden Stay-Chains (须弥仰莲座、九重相轮鎏金刹顶与浪风金索)
  const spireGrp = new THREE.Group();
  spireGrp.userData = { archTier: tiers * 0.72 + 1.05, baseY: 0 };
  g.add(spireGrp);

  const topR = baseRadius * (1 - (tiers - 1) * 0.095);
  const sumeru = new THREE.Mesh(new THREE.CylinderGeometry(topR * 0.42, topR * 0.56, 0.42, 8), ctx.MAT.goldTrim);
  sumeru.position.y = y + 0.28; spireGrp.add(sumeru);

  const spirePts = [
    new THREE.Vector2(0.01, 0), new THREE.Vector2(baseRadius * 0.24, 0.28),
    new THREE.Vector2(baseRadius * 0.13, 0.95), new THREE.Vector2(baseRadius * 0.17, 1.45),
    new THREE.Vector2(baseRadius * 0.09, 2.45), new THREE.Vector2(baseRadius * 0.13, 3.05),
    new THREE.Vector2(0.05, 4.25), new THREE.Vector2(0.01, 4.55)
  ];
  const spire = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 14), ctx.MAT.goldTrim);
  spire.position.y = y + 0.36; spireGrp.add(spire);

  // 7 distinct tapering horizontal gilded sacred rings (相轮圆环)
  for (let sr = 0; sr < 7; sr++) {
    const ringR = baseRadius * (0.20 - sr * 0.017);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.036, 6, 12), ctx.MAT.goldTrim);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y + 0.92 + sr * 0.28;
    spireGrp.add(ring);
  }
  const flameJewel = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), ctx.MAT.goldTrim);
  flameJewel.scale.set(0.85, 1.45, 0.85);
  flameJewel.position.y = y + 4.82; spireGrp.add(flameJewel);

  // 4 slender golden stay-chains descending from upper spire to top-tier eave corners (四方鎏金浪风索)
  for (let c = 0; c < 4; c++) {
    const ca = (c / 4) * Math.PI * 2;
    const sa = Math.sin(ca), co = Math.cos(ca);
    const chainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sa * 0.18, y + 3.45, co * 0.18),
      new THREE.Vector3(sa * topR * 0.92, y + 1.42, co * topR * 0.92),
      new THREE.Vector3(sa * topR * 1.66, y + 0.08, co * topR * 1.66)
    ]);
    const chain = new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 8, 0.022, 4, false), ctx.MAT.goldTrim);
    spireGrp.add(chain);
  }
  return g;
}
