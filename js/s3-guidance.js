/**
 * s3-guidance.js — screen S3, the face-shape instructions.
 *
 * The checklist items are functional, not decorative: hair over the
 * forehead corrupts foreheadRatio, and a tilted head corrupts
 * lengthRatio (see face-metrics.js) — detection accuracy depends
 * directly on the user actually following them.
 *
 * "Let's go" is the first point in the whole application that requests
 * the camera — nothing before this screen touches arEngine.start().
 */

(function () {
  'use strict';

  const letsGoBtn = document.getElementById('s3LetsGo');

  letsGoBtn.addEventListener('click', () => {
    arEngine.start();
    router.go('S4');
  });
})();
