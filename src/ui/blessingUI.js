/**
 * V29.0 「万象祈福 · 孔明灯放飞与盛世烟花」UI Controller
 */
const PRESET_WISHES = ['海晏河清', '风调雨顺', '万里同风', '金榜题名', '福寿康宁'];

export function createBlessingUI(app) {
  const panel = document.getElementById('blessing-panel');
  const toggleBtn = document.getElementById('btn-blessing');
  const closeBtn = document.getElementById('btn-close-blessing');
  const wishInput = document.getElementById('blessing-input');
  const presetWrap = document.getElementById('blessing-presets');
  const btnLantern = document.getElementById('btn-release-lantern');
  const btnFirework = document.getElementById('btn-launch-firework');
  const btnGrand = document.getElementById('btn-grand-celebration');
  const statusEl = document.getElementById('blessing-status');

  let activeWish = '海晏河清';

  if (presetWrap) {
    presetWrap.innerHTML = PRESET_WISHES.map((w, i) =>
      `<button type="button" class="wish-chip${i === 0 ? ' active' : ''}" data-wish="${w}">${w}</button>`
    ).join('');
    presetWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.wish-chip');
      if (!btn) return;
      activeWish = btn.dataset.wish;
      if (wishInput) wishInput.value = activeWish;
      presetWrap.querySelectorAll('.wish-chip').forEach((c) => c.classList.toggle('active', c === btn));
    });
  }

  function getWish() {
    const val = wishInput ? wishInput.value.trim() : '';
    return (val || activeWish || '海晏河清').slice(0, 8);
  }

  function open(show) {
    if (!panel) return;
    const willOpen = typeof show === 'boolean' ? show : panel.classList.contains('hidden');
    if (willOpen && typeof app.closeFloatingPanels === 'function') {
      app.closeFloatingPanels('blessing');
    }
    panel.classList.toggle('hidden', !willOpen);
    if (toggleBtn) toggleBtn.classList.toggle('active', willOpen);
  }

  if (toggleBtn) toggleBtn.addEventListener('click', () => open());
  if (closeBtn) closeBtn.addEventListener('click', () => open(false));

  if (btnLantern) {
    btnLantern.addEventListener('click', () => {
      const wish = getWish();
      app.celebration.releaseSkyLanterns(wish, 6, app.orbit.target);
      app.celebration.showBanner(`燃灯祈福 · ${wish}`);
      if (app.audio && app.audio.playChime) app.audio.playChime('discover');
      if (statusEl) statusEl.textContent = `已放飞 6 盏题有「${wish}」的孔明灯，缓缓升入云霄`;
    });
  }

  if (btnFirework) {
    btnFirework.addEventListener('click', () => {
      app.celebration.launchPalaceFireworks(6, app.orbit.target);
      if (app.audio && app.audio.playFireworkSound) app.audio.playFireworkSound();
      if (statusEl) statusEl.textContent = '火树银花已燃放！推荐切换「暮色华灯」或「灯火夜宴」赏景';
    });
  }

  if (btnGrand) {
    btnGrand.addEventListener('click', () => {
      const wish = getWish();
      app.applyAtmosphere('night');
      app.celebration.triggerGrandCelebration(wish, app.orbit.target);
      if (app.audio && app.audio.playFireworkSound) app.audio.playFireworkSound();
      if (statusEl) statusEl.textContent = `盛典齐放：已切入夜宴光影，天灯与礼花共映「${wish}」`;
    });
  }

  return {
    open,
    close: () => open(false),
    isOpen: () => panel ? !panel.classList.contains('hidden') : false,
    setWish(w) {
      activeWish = (w || '海晏河清').slice(0, 8);
      if (wishInput) wishInput.value = activeWish;
    }
  };
}
