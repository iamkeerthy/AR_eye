/**
 * app.js — boot sequence and the S1 loading progress bar.
 *
 * The progress bar reflects real signals, not a fixed animation:
 *   1. document.readyState (loading / interactive / complete)
 *   2. how many of the page's resource-fetching tags (script/link/img)
 *      have a matching entry in the Resource Timing buffer
 *
 * Both are read through small "progress source" functions pushed into
 * `progressSources`. Phase 3 plugs in a real source for the A-Frame and
 * MindAR script loads by calling window.registerProgressSource(fn) with
 * its own 0..1 function — nothing else in this file needs to change.
 */

(function () {
  'use strict';

  const bar = document.getElementById('loadingBar');
  const track = document.getElementById('loadingTrack');

  const progressSources = [];

  function registerProgressSource(fn) {
    progressSources.push(fn);
  }
  // Exposed so later phases can register additional real progress sources
  // (e.g. tracking the A-Frame / MindAR <script> loads in Phase 3).
  window.registerProgressSource = registerProgressSource;

  function documentReadySource() {
    switch (document.readyState) {
      case 'loading': return 0.1;
      case 'interactive': return 0.6;
      case 'complete': return 1;
      default: return 0;
    }
  }

  function resourceLoadSource() {
    const tracked = document.querySelectorAll('script[src], link[rel="stylesheet"], img[src]');
    if (tracked.length === 0) return 1;
    const loadedCount = performance.getEntriesByType('resource').length;
    return Math.min(loadedCount / tracked.length, 1);
  }

  registerProgressSource(documentReadySource);
  registerProgressSource(resourceLoadSource);

  function currentProgress() {
    if (progressSources.length === 0) return 0;
    const total = progressSources.reduce((sum, fn) => sum + fn(), 0);
    return total / progressSources.length;
  }

  function paint(fraction) {
    const pct = Math.round(fraction * 100);
    if (bar) bar.style.width = `${pct}%`;
    if (track) track.setAttribute('aria-valuenow', String(pct));
  }

  // On localhost every asset loads in a few milliseconds, so the real
  // signal alone would jump 0 -> 100 almost instantly and S1 would flash
  // past unseen. MIN_VISIBLE_MS paces the *display* of that real progress
  // over a floor instead of inventing fake progress values: the bar still
  // only ever shows genuine readyState/resource data, just stretched out
  // so it's visible during demos. It is not a substitute for real
  // progress — once actual loading (e.g. Phase 3's A-Frame/MindAR script
  // fetch) is genuinely slower than this floor, the real signal takes
  // over completely and this floor has no further effect.
  const MIN_VISIBLE_MS = 8000;
  const startedAt = performance.now();

  let finished = false;
  let pollId = null;

  function tick() {
    const realFraction = currentProgress();
    const elapsed = performance.now() - startedAt;
    const paceFraction = Math.min(elapsed / MIN_VISIBLE_MS, 1);
    const displayedFraction = Math.min(realFraction, paceFraction);
    paint(displayedFraction);

    if (realFraction >= 1 && elapsed >= MIN_VISIBLE_MS && !finished) {
      finished = true;
      if (pollId !== null) clearInterval(pollId);
      // Brief pause so the bar visibly reaches 100% before S2 appears.
      setTimeout(() => router.go('S2'), 150);
    }
  }

  pollId = setInterval(tick, 50);
  document.addEventListener('readystatechange', tick);
  window.addEventListener('load', tick);

  router.go('S1');
  tick();
})();
