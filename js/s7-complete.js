/**
 * s7-complete.js — screen S7, the session summary.
 *
 * "Run it again" resets session (see session.reset()) and sends the next
 * participant straight to S2 — S1 is just a loading screen for assets
 * that are already loaded, so replaying it between participants would
 * only slow down a research session.
 */

(function () {
  'use strict';

  const els = {};

  function cacheEls() {
    els.faceShape = document.getElementById('s7FaceShape');
    els.confirmed = document.getElementById('s7Confirmed');
    els.framesTried = document.getElementById('s7FramesTried');
    els.favourites = document.getElementById('s7Favourites');
    els.responseCount = document.getElementById('s7ResponseCount');
    els.runAgain = document.getElementById('s7RunAgain');
    els.downloadCsv = document.getElementById('s7DownloadCsv');
  }

  function render() {
    els.faceShape.textContent = session.faceShape.label ? session.faceShape.label.toUpperCase() : '—';
    els.confirmed.textContent = session.faceShape.confirmed ? 'Yes' : 'No';
    els.framesTried.textContent = String(session.framesTried.size);
    els.favourites.textContent = String(session.favourites.length);
    els.responseCount.textContent = String(responseStorage.count());
  }

  cacheEls();

  els.runAgain.addEventListener('click', () => {
    session.reset();
    router.go('S2');
  });

  els.downloadCsv.addEventListener('click', () => {
    responseStorage.downloadCsv('vto-responses.csv');
  });

  document.addEventListener('router:change', (event) => {
    if (event.detail.to === 'S7') render();
  });
})();
