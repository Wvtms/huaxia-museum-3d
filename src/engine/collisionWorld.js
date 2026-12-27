import * as THREE from 'three';

/**
 * V31.0 Static triangle collision world for third-person exploration.
 * - Bakes the current hall's opaque geometry (inside the walk zone) into a world-space
 *   uniform XZ grid of triangles (detailed small props collapse into box proxies).
 * - groundAt(): highest walkable surface under a point (stairs / bridges / terraces / water).
 * - raycast(): Amanatides–Woo grid DDA + Möller–Trumbore for walls & camera occlusion.
 */
export function createCollisionWorld() {
  const CELL = 1.0;
  let tris = new Float32Array(0);
  let flags = new Uint8Array(0); // bit0 water, bit1 walkable (|ny| >= 0.55)
  let stamp = new Uint32Array(0);
  let stampId = 1;
  let cells = [];
  let minX = 0, minZ = 0, nx = 0, nz = 0;
  let ready = false;
  let triCount = 0;

  const _m = new THREE.Matrix4();
  const _mi = new THREE.Matrix4();
  const _box = new THREE.Box3();
  const _v = new THREE.Vector3();
  const _a = new THREE.Vector3();
  const _b = new THREE.Vector3();
  const _c = new THREE.Vector3();

  function cellIndex(x, z) {
    const ix = Math.floor((x - minX) / CELL);
    const iz = Math.floor((z - minZ) / CELL);
    if (ix < 0 || iz < 0 || ix >= nx || iz >= nz) return -1;
    return iz * nx + ix;
  }

  function build(worldGroup, bounds, baseY, waterMats) {
    const t0 = performance.now();
    const margin = 3;
    minX = bounds[0] - margin; minZ = bounds[2] - margin;
    const maxX = bounds[1] + margin, maxZ = bounds[3] + margin;
    nx = Math.ceil((maxX - minX) / CELL); nz = Math.ceil((maxZ - minZ) / CELL);
    const yMin = baseY - 10, yMax = baseY + 16;
    const buf = [];
    const fl = [];

    const pushTri = (ax, ay, az, bx, by, bz, cx, cy, cz, water) => {
      const tminX = Math.min(ax, bx, cx), tmaxX = Math.max(ax, bx, cx);
      const tminZ = Math.min(az, bz, cz), tmaxZ = Math.max(az, bz, cz);
      const tminY = Math.min(ay, by, cy), tmaxY = Math.max(ay, by, cy);
      if (tmaxX < minX || tminX > maxX || tmaxZ < minZ || tminZ > maxZ) return;
      if (tminY > yMax || tmaxY < yMin) return;
      const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
      const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
      const nX = e1y * e2z - e1z * e2y, nY = e1z * e2x - e1x * e2z, nZ = e1x * e2y - e1y * e2x;
      const len = Math.hypot(nX, nY, nZ);
      if (len < 1e-7) return;
      buf.push(ax, ay, az, bx, by, bz, cx, cy, cz);
      fl.push((water ? 1 : 0) | (Math.abs(nY / len) >= 0.55 ? 2 : 0));
    };

    const addBox = (bx) => {
      const x0 = bx.min.x, y0 = bx.min.y, z0 = bx.min.z, x1 = bx.max.x, y1 = bx.max.y, z1 = bx.max.z;
      // top / bottom
      pushTri(x0, y1, z0, x1, y1, z0, x1, y1, z1, false); pushTri(x0, y1, z0, x1, y1, z1, x0, y1, z1, false);
      pushTri(x0, y0, z0, x1, y0, z1, x1, y0, z0, false); pushTri(x0, y0, z0, x0, y0, z1, x1, y0, z1, false);
      // sides
      pushTri(x0, y0, z0, x1, y0, z0, x1, y1, z0, false); pushTri(x0, y0, z0, x1, y1, z0, x0, y1, z0, false);
      pushTri(x0, y0, z1, x1, y1, z1, x1, y0, z1, false); pushTri(x0, y0, z1, x0, y1, z1, x1, y1, z1, false);
      pushTri(x0, y0, z0, x0, y1, z1, x0, y0, z1, false); pushTri(x0, y0, z0, x0, y1, z0, x0, y1, z1, false);
      pushTri(x1, y0, z0, x1, y0, z1, x1, y1, z1, false); pushTri(x1, y0, z0, x1, y1, z1, x1, y1, z0, false);
    };

    const addMesh = (o) => {
      const mat = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!mat || mat.visible === false) return;
      if (mat.blending === THREE.AdditiveBlending) return;
      if (mat.transparent && (mat.depthWrite === false || mat.opacity < 0.5)) return;
      const geo = o.geometry;
      if (!geo || !geo.attributes || !geo.attributes.position || geo.attributes.position.itemSize !== 3) return;
      if (geo.drawRange && geo.drawRange.count === 0) return;
      if (!geo.boundingBox) geo.computeBoundingBox();
      const isWater = waterMats.has(mat);
      const pos = geo.attributes.position;
      const idx = geo.index;
      const nTri = Math.floor((idx ? idx.count : pos.count) / 3);
      const instCount = o.isInstancedMesh ? o.count : 1;
      for (let k = 0; k < instCount; k++) {
        if (o.isInstancedMesh) { o.getMatrixAt(k, _mi); _m.multiplyMatrices(o.matrixWorld, _mi); }
        else _m.copy(o.matrixWorld);
        _box.copy(geo.boundingBox).applyMatrix4(_m);
        if (_box.max.x < minX || _box.min.x > maxX || _box.max.z < minZ || _box.min.z > maxZ) continue;
        if (_box.min.y > yMax || _box.max.y < yMin) continue;
        _box.getSize(_v);
        const diag = _v.length();
        if (!isWater && nTri > 32 && diag < 2.6) { addBox(_box); continue; }
        for (let t = 0; t < nTri; t++) {
          const i0 = idx ? idx.getX(t * 3) : t * 3;
          const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
          const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
          _a.fromBufferAttribute(pos, i0).applyMatrix4(_m);
          _b.fromBufferAttribute(pos, i1).applyMatrix4(_m);
          _c.fromBufferAttribute(pos, i2).applyMatrix4(_m);
          pushTri(_a.x, _a.y, _a.z, _b.x, _b.y, _b.z, _c.x, _c.y, _c.z, isWater);
        }
      }
    };

    const visit = (o) => {
      if (!o.visible) return;
      const ud = o.userData || {};
      if (ud.isHD2DCard || ud.isSculpture3D || ud.isRelicHit || ud.isSageHit || ud.noCollide) return;
      if (o.isSprite || o.isPoints || o.isLine) return;
      if (o.isMesh && !o.isSkinnedMesh) addMesh(o);
      const ch = o.children;
      for (let i = 0; i < ch.length; i++) visit(ch[i]);
    };
    worldGroup.updateMatrixWorld(true);
    visit(worldGroup);

    tris = new Float32Array(buf);
    flags = new Uint8Array(fl);
    triCount = flags.length;
    stamp = new Uint32Array(triCount);
    stampId = 1;
    cells = new Array(nx * nz);
    for (let i = 0; i < cells.length; i++) cells[i] = null;
    for (let t = 0; t < triCount; t++) {
      const o = t * 9;
      const tminX = Math.min(tris[o], tris[o + 3], tris[o + 6]);
      const tmaxX = Math.max(tris[o], tris[o + 3], tris[o + 6]);
      const tminZ = Math.min(tris[o + 2], tris[o + 5], tris[o + 8]);
      const tmaxZ = Math.max(tris[o + 2], tris[o + 5], tris[o + 8]);
      const ix0 = Math.max(0, Math.floor((tminX - minX) / CELL));
      const ix1 = Math.min(nx - 1, Math.floor((tmaxX - minX) / CELL));
      const iz0 = Math.max(0, Math.floor((tminZ - minZ) / CELL));
      const iz1 = Math.min(nz - 1, Math.floor((tmaxZ - minZ) / CELL));
      for (let iz = iz0; iz <= iz1; iz++) {
        for (let ix = ix0; ix <= ix1; ix++) {
          const ci = iz * nx + ix;
          (cells[ci] || (cells[ci] = [])).push(t);
        }
      }
    }
    ready = true;
    return { triCount, ms: Math.round(performance.now() - t0), nx, nz };
  }

  /** Highest walkable surface at (x,z) not above maxY. Returns y or -Infinity. out.water flag. */
  function groundAt(x, z, maxY, out) {
    if (out) out.water = false;
    if (!ready) return -Infinity;
    const ci = cellIndex(x, z);
    if (ci < 0 || !cells[ci]) return -Infinity;
    const list = cells[ci];
    let best = -Infinity, water = false;
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      if (!(flags[t] & 2)) continue;
      const o = t * 9;
      const ax = tris[o], ay = tris[o + 1], az = tris[o + 2];
      const v1x = tris[o + 3] - ax, v1z = tris[o + 5] - az;
      const v0x = tris[o + 6] - ax, v0z = tris[o + 8] - az;
      const den = v0x * v1z - v0z * v1x;
      if (den > -1e-9 && den < 1e-9) continue;
      const v2x = x - ax, v2z = z - az;
      const u = (v2x * v1z - v2z * v1x) / den;
      if (u < -1e-4 || u > 1.0001) continue;
      const v = (v0x * v2z - v0z * v2x) / den;
      if (v < -1e-4 || u + v > 1.0001) continue;
      const y = ay + u * (tris[o + 7] - ay) + v * (tris[o + 4] - ay);
      if (y <= maxY && y > best) { best = y; water = (flags[t] & 1) === 1; }
    }
    if (out) out.water = water;
    return best;
  }

  function testCell(ci, ox, oy, oz, dx, dy, dz, best, hit) {
    const list = cells[ci];
    if (!list) return best;
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      if (stamp[t] === stampId) continue;
      stamp[t] = stampId;
      const o = t * 9;
      const ax = tris[o], ay = tris[o + 1], az = tris[o + 2];
      const e1x = tris[o + 3] - ax, e1y = tris[o + 4] - ay, e1z = tris[o + 5] - az;
      const e2x = tris[o + 6] - ax, e2y = tris[o + 7] - ay, e2z = tris[o + 8] - az;
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
      const det = e1x * px + e1y * py + e1z * pz;
      if (det > -1e-9 && det < 1e-9) continue;
      const inv = 1 / det;
      const sx = ox - ax, sy = oy - ay, sz = oz - az;
      const u = (sx * px + sy * py + sz * pz) * inv;
      if (u < 0 || u > 1) continue;
      const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
      const v = (dx * qx + dy * qy + dz * qz) * inv;
      if (v < 0 || u + v > 1) continue;
      const tt = (e2x * qx + e2y * qy + e2z * qz) * inv;
      if (tt > 1e-4 && tt < best) {
        best = tt;
        if (hit) {
          let nX = e1y * e2z - e1z * e2y, nY = e1z * e2x - e1x * e2z, nZ = e1x * e2y - e1y * e2x;
          const l = Math.hypot(nX, nY, nZ) || 1;
          nX /= l; nY /= l; nZ /= l;
          if (nX * dx + nY * dy + nZ * dz > 0) { nX = -nX; nY = -nY; nZ = -nZ; }
          hit.nx = nX; hit.ny = nY; hit.nz = nZ; hit.water = (flags[t] & 1) === 1;
        }
      }
    }
    return best;
  }

  /** Ray (unit dir) vs baked triangles. Returns distance or Infinity; fills hit normal. */
  function raycast(ox, oy, oz, dx, dy, dz, maxT, hit) {
    if (!ready) return Infinity;
    stampId++;
    if (stampId > 0xfffffff0) { stamp.fill(0); stampId = 1; }
    let best = maxT;
    let ix = Math.floor((ox - minX) / CELL);
    let iz = Math.floor((oz - minZ) / CELL);
    const stepX = dx > 0 ? 1 : -1, stepZ = dz > 0 ? 1 : -1;
    const hl = Math.hypot(dx, dz);
    const tDeltaX = Math.abs(dx) > 1e-9 ? CELL / Math.abs(dx) : Infinity;
    const tDeltaZ = Math.abs(dz) > 1e-9 ? CELL / Math.abs(dz) : Infinity;
    let tMaxX = Math.abs(dx) > 1e-9 ? (((dx > 0 ? ix + 1 : ix) * CELL + minX) - ox) / dx : Infinity;
    let tMaxZ = Math.abs(dz) > 1e-9 ? (((dz > 0 ? iz + 1 : iz) * CELL + minZ) - oz) / dz : Infinity;
    let t = 0;
    let guard = 0;
    while (t <= best && guard++ < 512) {
      if (ix >= 0 && iz >= 0 && ix < nx && iz < nz) {
        best = testCell(iz * nx + ix, ox, oy, oz, dx, dy, dz, best, hit);
      }
      if (hl < 1e-6) break; // vertical ray: single cell
      if (tMaxX < tMaxZ) { t = tMaxX; tMaxX += tDeltaX; ix += stepX; }
      else { t = tMaxZ; tMaxZ += tDeltaZ; iz += stepZ; }
    }
    return best < maxT ? best : Infinity;
  }

  /** Cell-level debug info for the minimap painter. */
  function getGridInfo() { return { minX, minZ, nx, nz, cell: CELL }; }

  return {
    build,
    groundAt,
    raycast,
    getGridInfo,
    isReady: () => ready,
    getTriCount: () => triCount,
    clear() { ready = false; cells = []; tris = new Float32Array(0); flags = new Uint8Array(0); triCount = 0; }
  };
}
