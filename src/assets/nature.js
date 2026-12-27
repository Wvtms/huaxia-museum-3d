import * as THREE from 'three';
import { createRealisticFigure } from './humanoid.js';

// V22.2 Four-Tier Song Shan-Shui Ridged Mountains with Procedural Ink-Wash Brush Strata & Valley Cloud-Mist Ribbons (《千里江山图》四重青绿叠嶂与山腰流岚)
let _shanShuiMtnTex = null;
function getShanShuiMountainTex() {
  if (_shanShuiMtnTex) return _shanShuiMtnTex;
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 256;
  const c = cv.getContext('2d');
  // Base vertical mineral-pigment gradient (misty warm ivory foot -> ochre/jade mid-slope -> deep azurite-ink crest -> subtle sunlit rim)
  const gr = c.createLinearGradient(0, 256, 0, 0);
  gr.addColorStop(0.00, '#efe6d8');
  gr.addColorStop(0.24, '#c7b8a2');
  gr.addColorStop(0.54, '#7d8a84');
  gr.addColorStop(0.84, '#4c6266');
  gr.addColorStop(0.96, '#5c6e6a');
  gr.addColorStop(1.00, '#a89272');
  c.fillStyle = gr;
  c.fillRect(0, 0, 1024, 256);

  // Song-style "披麻皴 / 斧劈皴" vertical ink-wash rock contour strokes
  for (let i = 0; i < 420; i++) {
    const x = (i * 37.3) % 1024;
    const y0 = 10 + ((i * 19.7) % 130);
    const len = 36 + ((i * 13.1) % 75);
    const tilt = ((i % 7) - 3) * 4.5;
    c.strokeStyle = i % 3 === 0 ? 'rgba(26, 36, 40, 0.22)' : 'rgba(225, 206, 174, 0.14)';
    c.lineWidth = 1.2 + (i % 3) * 0.9;
    c.beginPath();
    c.moveTo(x, y0);
    c.quadraticCurveTo(x + tilt * 0.6, y0 + len * 0.5, x + tilt, y0 + len);
    c.stroke();
  }

  // Luminous drifting valley mist veil across lower 35% of the mountain slope (山腰流岚)
  for (let m = 0; m < 28; m++) {
    const mx = (m / 28) * 1024;
    const my = 165 + Math.sin(m * 1.9) * 26;
    const mr = 64 + (m % 4) * 24;
    const mg = c.createRadialGradient(mx, my, 4, mx, my, mr);
    mg.addColorStop(0.0, 'rgba(248, 240, 224, 0.34)');
    mg.addColorStop(1.0, 'rgba(248, 240, 224, 0.0)');
    c.fillStyle = mg;
    c.fillRect(mx - mr, my - mr * 0.45, mr * 2, mr * 0.9);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(6, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  _shanShuiMtnTex = tex;
  return tex;
}

export function addLayeredMountains(parent, innerR, outerR, colorHex, maxH) {
  const mtnTex = getShanShuiMountainTex();
  const buildRing = (rIn, rOut, hMax, phase, baseC, midC, peakC, opacity = 1.0) => {
    const segs = 260;
    const geo = new THREE.BufferGeometry();
    const verts = [], cols = [], uvs = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const a = u * Math.PI * 2;
      // Ridged multifractal silhouette for authentic sharp Chinese Shan-Shui crags & saddles
      const r1 = 1.0 - Math.abs(Math.sin(a * 3.0 + phase));
      const r2 = 1.0 - Math.abs(Math.sin(a * 7.0 - phase * 1.4));
      const r3 = 0.5 + 0.5 * Math.cos(a * 15.0 + phase * 2.1);
      const r4 = 0.5 + 0.5 * Math.sin(a * 29.0 - phase * 0.8);
      const ridge = 0.24 + r1 * 0.34 + r2 * 0.22 + r3 * 0.11 + r4 * 0.055;
      const h = Math.max(5.0, hMax * ridge);
      const ca = Math.cos(a), sa = Math.sin(a);
      const rMid1 = rIn + (rOut - rIn) * 0.34;
      const rMid2 = rIn + (rOut - rIn) * 0.70;

      // 4-row vertical strip (mist foot -> lower slope -> upper crag -> sunlit crest)
      verts.push(ca * rIn, -2.5, sa * rIn);
      cols.push(baseC.r, baseC.g, baseC.b);
      uvs.push(u, 0.0);

      verts.push(ca * rMid1, h * 0.36, sa * rMid1);
      cols.push((baseC.r + midC.r) * 0.5, (baseC.g + midC.g) * 0.5, (baseC.b + midC.b) * 0.5);
      uvs.push(u, 0.36);

      verts.push(ca * rMid2, h * 0.74, sa * rMid2);
      cols.push(midC.r, midC.g, midC.b);
      uvs.push(u, 0.74);

      verts.push(ca * rOut, h, sa * rOut);
      cols.push(peakC.r, peakC.g, peakC.b);
      uvs.push(u, 1.0);
    }
    for (let i = 0; i < segs; i++) {
      const b = i * 4;
      const n = (i + 1) * 4;
      for (let row = 0; row < 3; row++) {
        idx.push(b + row, b + row + 1, n + row, b + row + 1, n + row + 1, n + row);
      }
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      map: mtnTex, vertexColors: true, roughness: 0.94, metalness: 0.02,
      side: THREE.DoubleSide, transparent: opacity < 1.0, opacity
    });
    parent.add(new THREE.Mesh(geo, mat));
  };

  const baseCol = new THREE.Color(colorHex);
  // 4 painterly atmospheric ranges: ink-jade foreground -> celadon mid -> misty indigo -> sunlit far peaks
  const mistFoot = baseCol.clone().lerp(new THREE.Color(0xe6d4be), 0.52);
  const nearMid = baseCol.clone().lerp(new THREE.Color(0x3a5b58), 0.32);
  const nearPeak = baseCol.clone().lerp(new THREE.Color(0x284346), 0.35);

  const midFoot = baseCol.clone().lerp(new THREE.Color(0xeadac4), 0.62);
  const midMid = baseCol.clone().lerp(new THREE.Color(0x527278), 0.36);
  const midPeak = baseCol.clone().lerp(new THREE.Color(0x9a8268), 0.24);

  const farFoot = baseCol.clone().lerp(new THREE.Color(0xf0e0c8), 0.72);
  const farMid = baseCol.clone().lerp(new THREE.Color(0x7c8e98), 0.40);
  const farPeak = baseCol.clone().lerp(new THREE.Color(0xdcb084), 0.34);

  const skyFoot = baseCol.clone().lerp(new THREE.Color(0xf4e4ce), 0.80);
  const skyMid = baseCol.clone().lerp(new THREE.Color(0xa6a4a8), 0.44);
  const skyPeak = baseCol.clone().lerp(new THREE.Color(0xecc294), 0.42);

  buildRing(innerR * 0.82, outerR * 0.86, maxH * 0.52, 2.35, mistFoot, nearMid, nearPeak, 1.0);
  buildRing(innerR * 0.90, outerR * 0.95, maxH * 0.78, 1.15, midFoot, midMid, midPeak, 0.97);
  buildRing(innerR * 0.99, outerR * 1.05, maxH * 1.04, 0.38, farFoot, farMid, farPeak, 0.90);
  buildRing(innerR * 1.08, outerR * 1.16, maxH * 1.26, 3.82, skyFoot, skyMid, skyPeak, 0.76);
}

// V10.7 High-Poly Painterly Chinese Heritage Tree: Gnarled Curved Trunk, Exposed Roots & Species-Specific 3D Foliage (虬曲古树高模)
// V15.8 Organic perturbed Icosahedron foliage geometry helper (柔和写意多面有机树冠，告别生硬低面多面球)
// V17.1 Smooth Multi-Harmonic Painterly Foliage Crown Geometry (高细分写意云团树冠)
export function makeOrganicFoliageGeo(radius, seed) {
  const geo = new THREE.IcosahedronGeometry(radius, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = 1.0
      + 0.15 * Math.sin(x * 3.6 + seed) * Math.cos(z * 3.2 - seed)
      + 0.09 * Math.cos(y * 4.4 + seed * 1.7)
      + 0.05 * Math.sin((x + z) * 5.8 - seed * 0.9);
    pos.setXYZ(i, x * n, y * n, z * n);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createOrganicTree(ctx, type = 'willow', scale = 1.0) {
  const g = new THREE.Group();
  const woodMat = ctx.MAT.darkWood;

  const leanX = (Math.random() - 0.5) * 0.42;
  const leanZ = (Math.random() - 0.5) * 0.36;

  // Exposed gripping surface roots (虬结盘根)
  for (let r = 0; r < 3; r++) {
    const ra = (r / 3) * Math.PI * 2 + leanX;
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.55 * scale, 0),
      new THREE.Vector3(Math.cos(ra) * 0.48 * scale, 0.22 * scale, Math.sin(ra) * 0.48 * scale),
      new THREE.Vector3(Math.cos(ra) * 0.92 * scale, 0.02 * scale, Math.sin(ra) * 0.92 * scale)
    ]);
    const rootMesh = new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 6, 0.11 * scale, 6, false), woodMat);
    g.add(rootMesh);
  }

  // S-curved gnarled main trunk via TubeGeometry (自然弯曲古木主干)
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(leanX * 0.45 * scale, 1.15 * scale, leanZ * 0.45 * scale),
    new THREE.Vector3(leanX * 0.95 * scale, 2.25 * scale, leanZ * 0.85 * scale),
    new THREE.Vector3(leanX * 1.15 * scale, 3.25 * scale, leanZ * 1.05 * scale)
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 10, 0.22 * scale, 8, false), woodMat);
  trunk.castShadow = true;
  g.add(trunk);
  // V17.1 Tapered root-flare collar & mossy base rocks grounding the tree (树基盘根护石)
  const rootCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.36 * scale, 0.42 * scale, 8), woodMat);
  rootCollar.position.y = 0.20 * scale; g.add(rootCollar);
  const mossRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 * scale, 0), ctx.MAT.stone);
  mossRock.scale.set(1.4, 0.55, 1.2);
  mossRock.position.set(0.32 * scale, 0.10 * scale, -0.22 * scale); g.add(mossRock);

  const crown = new THREE.Group();
  crown.position.set(leanX * 1.15 * scale, 3.15 * scale, leanZ * 1.05 * scale);

  // V15.8 Multi-tone painterly 3D foliage materials
  const willowMats = [
    new THREE.MeshStandardMaterial({ color: 0x3f6b2e, roughness: 0.86 }),
    new THREE.MeshStandardMaterial({ color: 0x588a3e, roughness: 0.82 }),
    new THREE.MeshStandardMaterial({ color: 0x74ab4f, roughness: 0.78 })
  ];
  const willowFrondMat = new THREE.MeshStandardMaterial({ color: 0x7db354, roughness: 0.76, side: THREE.DoubleSide });
  const willowFrondDark = new THREE.MeshStandardMaterial({ color: 0x4b7b35, roughness: 0.84, side: THREE.DoubleSide });
  const mapleMats = [0xb42418, 0xd84220, 0xeb6e2a, 0xf28c38, 0x8f1a12].map((c) => new THREE.MeshStandardMaterial({
    color: c, emissive: 0x3d0d06, emissiveIntensity: 0.22, roughness: 0.76
  }));
  const pineMats = [0x1c452e, 0x285a3b, 0x163825].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.86 }));

  const branchCount = 5;
  for (let b = 0; b < branchCount; b++) {
    const ba = (b / branchCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
    const spread = (type === 'pine' ? 2.15 : (type === 'willow' ? 2.08 : 1.96)) * scale;
    const rise = (type === 'pine' ? 1.15 : (type === 'willow' ? 1.48 : 1.52)) * scale;
    const midX = Math.cos(ba) * spread * 0.52;
    const midZ = Math.sin(ba) * spread * 0.52;
    const tipX = Math.cos(ba) * spread;
    const tipZ = Math.sin(ba) * spread;
    const tipY = rise + (b % 2) * 0.35 * scale;

    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.15 * scale, 0),
      new THREE.Vector3(midX, rise * 0.72, midZ),
      new THREE.Vector3(tipX, tipY, tipZ)
    ]);
    const limb = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 7, 0.085 * scale, 6, false), woodMat);
    limb.castShadow = true;
    crown.add(limb);

    // Secondary twig forking upward from each primary limb (二级生发枝桠)
    const twigAng = ba + (b % 2 === 0 ? 0.45 : -0.45);
    const twigCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(midX, rise * 0.72, midZ),
      new THREE.Vector3(midX + Math.cos(twigAng) * 0.68 * scale, rise * 1.05, midZ + Math.sin(twigAng) * 0.68 * scale)
    ]);
    const twig = new THREE.Mesh(new THREE.TubeGeometry(twigCurve, 4, 0.042 * scale, 5, false), woodMat);
    crown.add(twig);

    if (type === 'willow') {
      // 3 sculpted organic foliage sub-clusters per limb + 8 sinuous dual-tone hanging willow curtains
      for (let k = 0; k < 3; k++) {
        const ka = ba + (k - 1) * 0.48;
        const r = (0.50 + (k === 1 ? 0.16 : 0)) * scale;
        const cl = new THREE.Mesh(makeOrganicFoliageGeo(r, b * 3.1 + k * 1.7), willowMats[(b + k) % willowMats.length]);
        cl.scale.set(1.28, 0.54, 1.18);
        cl.position.set(
          tipX * (0.78 + k * 0.12) + Math.cos(ka) * 0.32 * scale,
          tipY + (k - 1) * 0.18 * scale + 0.14 * scale,
          tipZ * (0.78 + k * 0.12) + Math.sin(ka) * 0.32 * scale
        );
        cl.rotation.set(k * 0.4, ba, k * 0.3);
        cl.castShadow = true;
        crown.add(cl);
      }
      for (let f = 0; f < 8; f++) {
        const fa = ba + (f - 3.5) * 0.26;
        const distF = (0.44 + (f % 3) * 0.25) * scale;
        const fx = tipX * 0.86 + Math.cos(fa) * distF;
        const fz = tipZ * 0.86 + Math.sin(fa) * distF;
        const fLen = (2.05 + (f % 3) * 0.55) * scale;
        const frondCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(fx, tipY + 0.10 * scale, fz),
          new THREE.Vector3(fx + Math.cos(fa) * 0.36 * scale, tipY - fLen * 0.45, fz + Math.sin(fa) * 0.36 * scale),
          new THREE.Vector3(fx + Math.cos(fa) * 0.16 * scale, tipY - fLen, fz + Math.sin(fa) * 0.16 * scale)
        ]);
        const frond = new THREE.Mesh(
          new THREE.TubeGeometry(frondCurve, 7, 0.042 * scale, 5, false),
          f % 2 === 0 ? willowFrondMat : willowFrondDark
        );
        crown.add(frond);
        // V17.1 Delicate weeping willow leaf-spray clusters along alternate curtains (垂柳嫩叶垂穗)
        if (f % 2 === 0) {
          const leafSpray = new THREE.Mesh(new THREE.SphereGeometry(0.13 * scale, 6, 5), willowMats[2]);
          leafSpray.scale.set(0.65, 2.2, 0.65);
          leafSpray.position.set(fx + Math.cos(fa) * 0.28 * scale, tipY - fLen * 0.62, fz + Math.sin(fa) * 0.28 * scale);
          crown.add(leafSpray);
        }
      }
    } else if (type === 'maple') {
      // 4 layered painterly Jiangnan autumn maple sprays per limb (层林尽染错落红枫云片)
      for (let k = 0; k < 4; k++) {
        const ka = ba + (k - 1.5) * 0.46;
        const r = (0.48 + (k === 1 ? 0.16 : (k === 2 ? 0.10 : 0.02))) * scale;
        const cl = new THREE.Mesh(makeOrganicFoliageGeo(r, b * 2.7 + k * 1.9), mapleMats[(b + k) % mapleMats.length]);
        cl.scale.set(1.48, 0.38, 1.32);
        cl.position.set(
          tipX * (0.85 + k * 0.08) + Math.cos(ka) * 0.46 * scale,
          tipY + (k - 1.1) * 0.24 * scale,
          tipZ * (0.85 + k * 0.08) + Math.sin(ka) * 0.46 * scale
        );
        cl.rotation.set(k * 0.22, ka, 0.14);
        cl.castShadow = true;
        crown.add(cl);
      }
      // V17.1 Sunlit amber-gold upper maple crown accent spray (红枫向阳金红叶簇)
      const goldSpray = new THREE.Mesh(makeOrganicFoliageGeo(0.34 * scale, b * 4.3), mapleMats[3]);
      goldSpray.scale.set(1.35, 0.32, 1.18);
      goldSpray.position.set(tipX * 0.92, tipY + 0.34 * scale, tipZ * 0.92);
      crown.add(goldSpray);
    } else {
      // Classical Chinese tiered cloud-pad pine needles with dual-level organic tufts (国画双层苍松云片)
      for (let k = 0; k < 2; k++) {
        const pad = new THREE.Mesh(makeOrganicFoliageGeo((0.84 - k * 0.18) * scale, b * 1.9 + k * 2.3), pineMats[(b + k) % pineMats.length]);
        pad.scale.set(1.56, 0.32, 1.42);
        pad.position.set(tipX * (1.0 - k * 0.18), tipY + (0.14 + k * 0.32) * scale, tipZ * (1.0 - k * 0.18));
        pad.rotation.y = ba + k * 0.7;
        pad.castShadow = true;
        crown.add(pad);
      }
    }
  }

  // Organic multi-tuft central bridging crown
  const centerMats = type === 'maple' ? mapleMats : (type === 'pine' ? pineMats : willowMats);
  for (let c = 0; c < 3; c++) {
    const ca = (c / 3) * Math.PI * 2 + 0.4;
    const tuft = new THREE.Mesh(makeOrganicFoliageGeo((0.72 - c * 0.06) * scale, 11.3 + c * 2.1), centerMats[c % centerMats.length]);
    tuft.scale.set(1.38, type === 'pine' ? 0.36 : (type === 'maple' ? 0.44 : 0.52), 1.26);
    tuft.position.set(Math.cos(ca) * 0.48 * scale, (type === 'pine' ? 1.88 : 1.82 + c * 0.16) * scale, Math.sin(ca) * 0.48 * scale);
    tuft.rotation.set(0.16 * c, ca, 0.12);
    tuft.castShadow = true;
    crown.add(tuft);
  }

  g.add(crown);
  return { mesh: g, crown };
}

export function createFigure(robeHex, hasHat = false, hasUmbrella = false) {
  return createRealisticFigure({
    robeHex,
    hasHat,
    hasUmbrella,
    style: 'hanfu',
    pose: hasUmbrella ? 'umbrella' : 'walking'
  });
}

export function addMistCloud(ctx, parent, count, spreadX, spreadZ, baseY) {
  for (let i = 0; i < count; i++) {
    const sm = new THREE.SpriteMaterial({ map: ctx.MAT.mistTex, transparent: true, opacity: 0.28, depthWrite: false });
    const sp = new THREE.Sprite(sm);
    const sc = 22 + Math.random() * 28;
    sp.scale.set(sc, sc * 0.55, 1);
    sp.position.set((Math.random() - 0.5) * spreadX, baseY + Math.random() * 4.5, (Math.random() - 0.5) * spreadZ);
    parent.add(sp);
    ctx.activeMistSprites.push({ sprite: sp, speed: 0.4 + Math.random() * 0.7, baseX: sp.position.x });
  }
}
