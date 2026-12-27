import * as THREE from 'three';
import { buildRelicSculpture } from '../engine/relics3d.js';

/**
 * V30.0 「格物微距 · 360° 三维文物鉴宝转盘」
 * - Shares the single auxiliary WebGL renderer from miniStage3d
 * - 3 inspection modes: 博物原貌 (normal) | 金石线描 (wireframe topology) | 微距考工 (macro hotspots)
 */
const MACRO_NOTES = {
  vessel: [
    { key: 'shape', title: '形制玄机 · 扁腹双耳', theta: 0.45, phi: 1.28, desc: '器腹收束与双环耳构成绝佳提系重心，取意北方游牧皮囊造型并施宫廷失蜡鎏金工艺。' },
    { key: 'detail', title: '工艺微痕 · 圈足纹饰', theta: 2.35, phi: 1.05, desc: '圈足外撇以稳托酒液，转折处可见锤揲与錾刻鱼子地细工痕迹，光线下呈温润包浆。' }
  ],
  scroll: [
    { key: 'shape', title: '形制玄机 · 锦褾玉轴', theta: 0.35, phi: 1.20, desc: '卷首包裹宋锦天头，两端嵌朱漆与鎏金轴头，展卷舒畅且防虫防折损千年不朽。' },
    { key: 'detail', title: '工艺微痕 · 雕墨拓理', theta: 1.95, phi: 1.12, desc: '墨色沉入宣纸纤维三分，印泥朱砂光泽醇厚，见证唐宋书画装裱与雕版最高水准。' }
  ],
  seal: [
    { key: 'shape', title: '形制玄机 · 盘曲交龙钮', theta: 0.55, phi: 1.08, desc: '整块和田青玉圆雕双龙戏珠钮，穿系明黄丝绶，既是最高皇权信物亦为玉雕巅峰。' },
    { key: 'detail', title: '工艺微痕 · 玺面印文', theta: 2.65, phi: 1.48, desc: '玺面满刻满汉合璧篆文，刀法端严峭拔，配朱砂蓖麻油印泥钤盖数百年不褪色。' }
  ],
  default: [
    { key: 'shape', title: '形制玄机 · 器物比例', theta: 0.48, phi: 1.22, desc: '器物遵循古代礼制模数与黄金分割，正侧两面轮廓皆见张力与平衡感。' },
    { key: 'detail', title: '工艺微痕 · 金石材质', theta: 2.40, phi: 1.15, desc: '金属、玉石与木构交接处严丝合缝，近距旋转可细致端详表面反光与微凹凸肌理。' }
  ]
};

export function createRelicStudio(app, MAT, miniStage) {
  const host = document.getElementById('relic-studio-host');
  const modeWrap = document.getElementById('relic-studio-modes');
  const captionEl = document.getElementById('relic-studio-caption');
  const autoBtn = document.getElementById('btn-relic-spin');
  const macroBtns = Array.from(document.querySelectorAll('#relic-macro-hotspots .macro-dot'));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 340 / 310, 0.1, 40);

  // Museum dark-gold studio 3-point lighting rig
  scene.add(new THREE.AmbientLight(0x8c7b62, 0.85));
  const key = new THREE.DirectionalLight(0xffe9c2, 2.25);
  key.position.set(3.5, 4.8, 4.2);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7cb8ff, 1.35);
  rim.position.set(-4.2, 2.6, -3.5);
  scene.add(rim);
  const fill = new THREE.PointLight(0xffb45c, 1.65, 14, 1.4);
  fill.position.set(0, -1.8, 2.8);
  scene.add(fill);

  // Rotating golden astrolabe museum turntable pedestal
  const baseGrp = new THREE.Group();
  const disc1 = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 1.24, 0.14, 36),
    new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.42, metalness: 0.55 })
  );
  disc1.position.y = -0.82;
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.022, 8, 48).rotateX(Math.PI / 2), MAT.goldTrim);
  ring1.position.y = -0.75;
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.012, 8, 42).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.45 }));
  ring2.position.y = -0.73;
  baseGrp.add(disc1, ring1, ring2);
  scene.add(baseGrp);

  let artifactWrap = new THREE.Group();
  let wireWrap = new THREE.Group();
  scene.add(artifactWrap, wireWrap);

  let currentMode = 'normal';
  let currentShape = 'vessel';
  let currentRelic = null;
  let autoSpin = true;

  function clearGroup(grp) {
    grp.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
    grp.clear();
  }

  function buildWireframeClone(srcGroup) {
    clearGroup(wireWrap);
    const wireMat = new THREE.LineBasicMaterial({
      color: 0xffd87a, transparent: true, opacity: 0.88,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const ghostMat = new THREE.MeshStandardMaterial({
      color: 0x102826, emissive: 0x0b201c, roughness: 0.3, metalness: 0.65,
      transparent: true, opacity: 0.44
    });

    srcGroup.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(srcGroup.matrixWorld).invert();
    srcGroup.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      const ghost = new THREE.Mesh(o.geometry.clone(), ghostMat);
      ghost.applyMatrix4(m);
      wireWrap.add(ghost);
      const edges = new THREE.EdgesGeometry(o.geometry, 18);
      const line = new THREE.LineSegments(edges, wireMat);
      line.applyMatrix4(m);
      wireWrap.add(line);
    });
  }

  function setMode(mode) {
    currentMode = mode === 'wire' ? 'wire' : (mode === 'macro' ? 'macro' : 'normal');
    artifactWrap.visible = currentMode !== 'wire';
    wireWrap.visible = currentMode === 'wire';

    if (modeWrap) {
      modeWrap.querySelectorAll('.studio-mode-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.mode === currentMode);
      });
    }
    macroBtns.forEach((b) => b.classList.toggle('visible', currentMode === 'macro'));

    if (currentMode === 'wire') {
      if (captionEl) captionEl.textContent = '金石线描模式：半透明青铜内胎叠合鎏金拓扑棱线，清晰审视器物对称与弧度';
      miniStage.setOrbit({ radius: 2.85 });
    } else if (currentMode === 'macro') {
      const notes = MACRO_NOTES[currentShape] || MACRO_NOTES.default;
      miniStage.setOrbit({ radius: 2.15, theta: notes[0].theta, phi: notes[0].phi, autoSpin: false });
      autoSpin = false;
      if (autoBtn) autoBtn.classList.remove('active');
      if (captionEl) captionEl.textContent = `${notes[0].title} — ${notes[0].desc}`;
    } else {
      miniStage.setOrbit({ radius: 2.85, autoSpin });
      if (captionEl) captionEl.textContent = '拖拽 360° 自由端详器物 · 滚轮微距缩放';
    }
    if (miniStage.getHost() === host) miniStage.renderNow();
  }

  if (modeWrap) {
    modeWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.studio-mode-btn');
      if (!btn) return;
      setMode(btn.dataset.mode);
    });
  }
  if (autoBtn) {
    autoBtn.addEventListener('click', () => {
      autoSpin = !autoSpin;
      autoBtn.classList.toggle('active', autoSpin);
      if (miniStage.getHost() === host) miniStage.setOrbit({ autoSpin });
    });
  }
  macroBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const notes = MACRO_NOTES[currentShape] || MACRO_NOTES.default;
      const n = notes[idx] || notes[0];
      macroBtns.forEach((b, bi) => b.classList.toggle('active', bi === idx));
      if (captionEl) captionEl.textContent = `${n.title} — ${n.desc}`;
      if (miniStage.getHost() === host) {
        miniStage.setOrbit({ radius: 2.05, theta: n.theta, phi: n.phi, autoSpin: false });
      }
    });
  });

  function showRelic(relic) {
    if (!host || !relic) return;
    currentRelic = relic;
    currentShape = relic.shape || 'vessel';
    clearGroup(artifactWrap);
    const model = buildRelicSculpture(currentShape, MAT);
    // Normalize & scale generously for macro inspection
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(0.2, size.x, size.y, size.z);
    const scale = 1.48 / maxDim;
    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -center.y * scale + 0.08, -center.z * scale);
    artifactWrap.add(model);
    buildWireframeClone(artifactWrap);

    autoSpin = true;
    if (autoBtn) autoBtn.classList.add('active');
    miniStage.mount(host, scene, camera, {
      width: host.clientWidth || 340,
      height: host.clientHeight || 310,
      target: [0, 0.02, 0],
      radius: 2.85,
      theta: 0.45,
      phi: 1.24,
      minRadius: 1.45,
      maxRadius: 5.5,
      autoSpin: true,
      onUpdate: (dt, t) => {
        ring2.rotation.z = t * 0.4;
        artifactWrap.position.y = Math.sin(t * 1.4) * 0.035;
        wireWrap.position.y = artifactWrap.position.y;
      }
    });
    setMode(currentMode);
  }

  function hide() {
    miniStage.unmount(host);
  }

  return {
    showRelic,
    hide,
    setMode,
    getCurrentRelic: () => currentRelic,
    renderNow: () => miniStage.renderNow()
  };
}
