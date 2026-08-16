/**
 * router.js — screen navigation with guards.
 *
 * Screens are plain <section id="S1">..<section id="S7"> elements toggled
 * via a CSS class (see .screen / .screen.is-active in style.css) rather
 * than inline styles, so the visibility rule lives in one place.
 *
 * Depends on window.session existing already — load session.js first.
 */

window.router = (function () {
  const SCREENS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7'];
  let current = null;

  /**
   * Guards keyed by "fromScreen->toScreen". A guard returning false blocks
   * the transition entirely — router.go() becomes a no-op and the screen
   * stays put. These two guards are the only two rules the system enforces
   * about *when* a screen may be entered; everything else about a screen's
   * content is that screen's own business.
   */
  const guards = {
    // Can't move on to face-shape instructions until we know how to scale
    // frames to the user's real face — that needs a pupillary distance.
    'S2->S3': {
      test: () => session.fitProfile.pdMm != null,
      reason: 'session.fitProfile.pdMm is not set — user must complete a fit profile first'
    },
    // The central rule of the whole system: recommendations (S5) may only
    // be shown once the user has actively confirmed the detected face
    // shape. A shape merely being *detected* is not enough — confirmed
    // must be true. Nothing should ever bypass this by calling go('S5')
    // directly; if it does, it gets blocked here.
    'S4->S5': {
      test: () => session.faceShape.confirmed === true,
      reason: 'session.faceShape.confirmed is not true — user must confirm the detected face shape first'
    }
  };

  /**
   * Hides every screen except `id`, updates `current`, and fires
   * 'router:change' so screens can run enter/exit logic. Blocked
   * transitions log a reason to the console and leave the screen unchanged.
   *
   * Returns true if the navigation happened, false if it was blocked or
   * `id` is not a known screen.
   */
  function go(id) {
    if (!SCREENS.includes(id)) {
      console.error(`[router] "${id}" is not a known screen id`);
      return false;
    }

    const guard = guards[`${current}->${id}`];
    if (guard && !guard.test()) {
      console.warn(`[router] blocked ${current} -> ${id}: ${guard.reason}`);
      return false;
    }

    const from = current;

    SCREENS.forEach((screenId) => {
      const el = document.getElementById(screenId);
      if (el) el.classList.toggle('is-active', screenId === id);
    });

    current = id;

    document.dispatchEvent(new CustomEvent('router:change', {
      detail: { from, to: id }
    }));

    return true;
  }

  return {
    go,
    get current() {
      return current;
    }
  };
})();
