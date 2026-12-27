import * as THREE from 'three';

/**
 * V30.0 Single Shared Auxiliary WebGL Stage
 * - Reuses ONE lightweight WebGLRenderer across Relic 360 Studio & Dougong Joinery Lab
 * - Guarantees at most 2 WebGL contexts in the entire app (no leaks, smooth SwiftShader rendering)
 */
export function createMiniStage3D() {
  let renderer = null;
  let hostEl = null;
  let activeScene = null;
  let activeCamera = null;
  let onUpdateCb = null;
  let rafId = 0;
  let lastMs = 0;
  let dragging = false;
  let lx = 0;
  let ly = 0;
  let currentCfg = null;

  const orbit = {
    target: new THREE.Vector3(0, 0, 0),
    radius: 3.4,
    theta: 0.45,
    phi: 1.24,
    minRadius: 1.3,
    maxRadius: 9.0,
    autoSpin: true
  };

  function ensureRenderer() {
    if (renderer) return true;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance'
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const dom = renderer.domElement;
      dom.style.display = 'block';
      dom.style.width = '100%';
      dom.style.height = '100%';
      dom.style.cursor = 'grab';
      dom.addEventListener('pointerdown', (e) => {
        dragging = true;
        lx = e.clientX;
        ly = e.clientY;
        dom.style.cursor = 'grabbing';
        if (dom.setPointerCapture) {
          try { dom.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        }
      });
      dom.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - lx;
        const dy = e.clientY - ly;
        lx = e.clientX;
        ly = e.clientY;
        orbit.theta -= dx * 0.011;
        orbit.phi = THREE.MathUtils.clamp(orbit.phi - dy * 0.009, 0.25, 2.05);
        renderNow();
      });
      const stopDrag = () => {
        dragging = false;
        dom.style.cursor = 'grab';
      };
      dom.addEventListener('pointerup', stopDrag);
      dom.addEventListener('pointercancel', stopDrag);
      dom.addEventListener('wheel', (e) => {
        e.preventDefault();
        e.stopPropagation();
        orbit.radius = THREE.MathUtils.clamp(orbit.radius + e.deltaY * 0.0042, orbit.minRadius, orbit.maxRadius);
        renderNow();
      }, { passive: false });
      return true;
    } catch (e) {
      return false;
    }
  }

  function applyCamera() {
    if (!activeCamera) return;
    const sp = Math.sin(orbit.phi);
    activeCamera.position.set(
      orbit.target.x + orbit.radius * sp * Math.sin(orbit.theta),
      orbit.target.y + orbit.radius * Math.cos(orbit.phi),
      orbit.target.z + orbit.radius * sp * Math.cos(orbit.theta)
    );
    activeCamera.lookAt(orbit.target);
  }

  function renderNow() {
    if (!renderer || !activeScene || !activeCamera || !hostEl) return;
    applyCamera();
    renderer.render(activeScene, activeCamera);
  }

  function tick(ms) {
    if (!hostEl) return;
    rafId = requestAnimationFrame(tick);
    const dt = lastMs ? Math.min(0.05, (ms - lastMs) / 1000) : 0.016;
    lastMs = ms;
    if (orbit.autoSpin && !dragging) {
      orbit.theta += dt * 0.36;
    }
    if (onUpdateCb) onUpdateCb(dt, ms / 1000);
    renderNow();
  }

  function mount(targetEl, scene, camera, cfg = {}) {
    if (!targetEl || !ensureRenderer()) return false;
    unmount(null);
    hostEl = targetEl;
    activeScene = scene;
    activeCamera = camera;
    currentCfg = cfg;
    onUpdateCb = cfg.onUpdate || null;

    const w = cfg.width || targetEl.clientWidth || 340;
    const h = cfg.height || targetEl.clientHeight || 310;
    renderer.setSize(w, h, false);
    activeCamera.aspect = w / Math.max(1, h);
    activeCamera.updateProjectionMatrix();

    orbit.target.set(...(cfg.target || [0, 0, 0]));
    orbit.radius = cfg.radius ?? 3.2;
    orbit.theta = cfg.theta ?? 0.48;
    orbit.phi = cfg.phi ?? 1.24;
    orbit.minRadius = cfg.minRadius ?? 1.2;
    orbit.maxRadius = cfg.maxRadius ?? 8.5;
    orbit.autoSpin = cfg.autoSpin !== false;

    hostEl.innerHTML = '';
    hostEl.appendChild(renderer.domElement);
    lastMs = 0;
    renderNow();
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
    return true;
  }

  function unmount(onlyIfHost) {
    if (onlyIfHost && hostEl !== onlyIfHost) return;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (renderer && renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
    hostEl = null;
    activeScene = null;
    activeCamera = null;
    onUpdateCb = null;
    currentCfg = null;
  }

  return {
    mount,
    unmount,
    renderNow,
    orbit,
    setOrbit(patch = {}) {
      if (patch.target) orbit.target.set(...patch.target);
      if (typeof patch.radius === 'number') orbit.radius = THREE.MathUtils.clamp(patch.radius, orbit.minRadius, orbit.maxRadius);
      if (typeof patch.theta === 'number') orbit.theta = patch.theta;
      if (typeof patch.phi === 'number') orbit.phi = THREE.MathUtils.clamp(patch.phi, 0.25, 2.05);
      if (typeof patch.autoSpin === 'boolean') orbit.autoSpin = patch.autoSpin;
      renderNow();
    },
    getHost: () => hostEl,
    isAvailable: () => ensureRenderer(),
    getCfg: () => currentCfg
  };
}
