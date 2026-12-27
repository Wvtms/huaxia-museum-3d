/**
 * V33.0 Dual-Mode State Coordinator («双境归一：第三人称游览 vs 博物馆模式»)
 *
 * Centralizes transitions between:
 *  - 'explore' (第三人称游览模式): zero toolbar/hall-strip clutter; connected exclusively
 *    through the 3D River of Time boat hub <-> 10 Dynasty Halls (via in-hall Time-River
 *    Return Portals), plus a single minimalist corner 「行囊·菜单」 button.
 *  - 'museum'  (博物馆模式): streamlined 5-group curatorial toolbar, orbit cameras,
 *    hall selector, scholarly drawer, and instant access to all craft workshops.
 */

export function createModeManager(app) {
  let appMode = 'museum'; // 'explore' | 'museum'

  function syncBodyClasses() {
    const hall = app.getCurrentHall && app.getCurrentHall();
    const isRiver = !hall || hall.id === 'timeriver';
    const isExplore = appMode === 'explore';
    document.body.classList.toggle('mode-explore', isExplore);
    document.body.classList.toggle('mode-museum', !isExplore);
    document.body.classList.toggle('explore-river', isExplore && isRiver);
    document.body.classList.toggle('explore-hall', isExplore && !isRiver);
    if (app.worldPortals && app.worldPortals.syncVisibility) {
      app.worldPortals.syncVisibility();
    }
  }

  function closeExploreMenu() {
    const drawer = document.getElementById('explore-menu-drawer');
    if (drawer) drawer.classList.add('hidden');
  }

  function toggleExploreMenu(forceOpen) {
    const drawer = document.getElementById('explore-menu-drawer');
    if (!drawer) return;
    const willOpen = typeof forceOpen === 'boolean' ? forceOpen : drawer.classList.contains('hidden');
    if (willOpen && typeof app.closeFloatingPanels === 'function') {
      app.closeFloatingPanels('exploreMenu');
    }
    drawer.classList.toggle('hidden', !willOpen);
    if (willOpen && app.hud && app.hud.syncExploreMenuState) {
      app.hud.syncExploreMenuState();
    }
  }

  /**
   * Enter Third-Person Explore Mode (starts on the River of Time boat hub by default,
   * or directly inside a specific Dynasty Hall if hallId is provided).
   */
  function enterExploreMode(targetHallId = 'timeriver') {
    appMode = 'explore';
    closeExploreMenu();
    if (typeof app.closeFloatingPanels === 'function') app.closeFloatingPanels();
    if (app.nightWalk && app.nightWalk.isActive && app.nightWalk.isActive()) {
      app.nightWalk.setActive(false);
    }

    const cur = app.getCurrentHall && app.getCurrentHall();
    if (targetHallId === 'timeriver') {
      if (!cur || cur.id !== 'timeriver') {
        if (app.returnToTimeRiver) app.returnToTimeRiver(cur && cur.id !== 'timeriver' ? cur.id : null);
        else app.loadHall(0);
      }
      if (app.thirdPerson && app.thirdPerson.isActive && app.thirdPerson.isActive()) {
        app.thirdPerson.setActive(false);
      }
      if (app.riverSail && app.riverSail.setActive) {
        app.riverSail.setActive(true);
      }
    } else {
      if (!cur || cur.id !== targetHallId) {
        app.enterHallById(targetHallId);
      }
      if (app.riverSail && app.riverSail.setActive) {
        app.riverSail.setActive(false);
      }
      if (app.thirdPerson && app.thirdPerson.setActive) {
        app.thirdPerson.setActive(true);
      }
    }

    syncBodyClasses();
    if (app.mobileControls && app.mobileControls.syncUI) app.mobileControls.syncUI();
  }

  /**
   * Seamless dock-in from the Time River boat into a Dynasty Hall in Third-Person Mode.
   */
  function enterHallFromRiver(hallId) {
    if (!hallId || hallId === 'timeriver') return;
    appMode = 'explore';
    closeExploreMenu();
    if (app.riverSail && app.riverSail.setActive) app.riverSail.setActive(false);
    app.enterHallById(hallId);
    if (app.thirdPerson && app.thirdPerson.setActive) {
      app.thirdPerson.setActive(true);
    }
    syncBodyClasses();
    if (app.thirdPerson && app.thirdPerson.notifyStatus) {
      const h = app.getCurrentHall && app.getCurrentHall();
      app.thirdPerson.notifyStatus(`已登岸入画 · ${h ? h.shortName : hallId}（转身渡口门可重返长河）`, 3.2);
    }
    if (app.mobileControls && app.mobileControls.syncUI) app.mobileControls.syncUI();
  }

  /**
   * Seamless return from an in-hall Time-River Portal back onto the boat at that hall's pier.
   */
  function returnToExploreRiver(fromHallId) {
    appMode = 'explore';
    closeExploreMenu();
    if (app.qinggongTrial && app.qinggongTrial.isRunning && app.qinggongTrial.isRunning()) {
      app.qinggongTrial.stopTrial();
    }
    if (app.thirdPerson && app.thirdPerson.isActive && app.thirdPerson.isActive()) {
      app.thirdPerson.setActive(false);
    }
    if (app.nightWalk && app.nightWalk.isActive && app.nightWalk.isActive()) {
      app.nightWalk.setActive(false);
    }
    if (app.returnToTimeRiver) {
      app.returnToTimeRiver(fromHallId || null);
    } else {
      app.loadHall(0);
    }
    if (app.riverSail && app.riverSail.setActive) {
      app.riverSail.setActive(true);
    }
    syncBodyClasses();
    if (app.mobileControls && app.mobileControls.syncUI) app.mobileControls.syncUI();
  }

  /**
   * Enter Curatorial Museum Mode (streamlined 5-group top bar + orbit exploration).
   */
  function enterMuseumMode(targetHallId = null) {
    appMode = 'museum';
    closeExploreMenu();
    if (app.qinggongTrial && app.qinggongTrial.isRunning && app.qinggongTrial.isRunning()) {
      app.qinggongTrial.stopTrial();
    }
    if (app.riverSail && app.riverSail.setActive) {
      app.riverSail.setActive(false);
    }
    if (app.thirdPerson && app.thirdPerson.isActive && app.thirdPerson.isActive()) {
      app.thirdPerson.setActive(false);
    }
    if (app.nightWalk && app.nightWalk.isActive && app.nightWalk.isActive()) {
      app.nightWalk.setActive(false);
    }
    if (targetHallId && app.enterHallById) {
      app.enterHallById(targetHallId);
    }
    syncBodyClasses();
    if (app.mobileControls && app.mobileControls.syncUI) app.mobileControls.syncUI();
  }

  return {
    getMode: () => appMode,
    isExplore: () => appMode === 'explore',
    isMuseum: () => appMode === 'museum',
    syncBodyClasses,
    enterExploreMode,
    enterMuseumMode,
    enterHallFromRiver,
    returnToExploreRiver,
    toggleExploreMenu,
    closeExploreMenu
  };
}
