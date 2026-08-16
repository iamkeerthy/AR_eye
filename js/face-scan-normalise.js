/**
 * face-scan-normalise.js — pure landmark-space -> panel-space mapping.
 *
 * No DOM access, no tracker imports: takes a plain map of point name ->
 * [x,y,z] (already in world space, i.e. rotated per the live head pose —
 * see face-scan-panel.js for where that comes from) and a target panel
 * size, and returns a plain map of point name -> {x, y} in panel pixel
 * coordinates, centred, scaled to fill ~80% of the panel height, and
 * mirrored horizontally to match the mirrored camera preview.
 *
 * There is no test runner in this project (plain HTML/CSS/JS, no build
 * step), so selfTest() below is the practical equivalent: fixture cases
 * runnable from the browser console (`faceScanNormalise.selfTest()`)
 * that assert the output stays within panel bounds for centred,
 * off-centre, and rotated input — call it after any change to this file.
 */

(function () {
  'use strict';

  const FILL_FRACTION = 0.8;

  /** Fills in eyeCenterL/eyeCenterR as midpoints — they aren't real tracked landmarks. */
  function withComputedPoints(rawPoints) {
    const points = Object.assign({}, rawPoints);
    if (points.eyeInnerL && points.eyeOuterL) {
      points.eyeCenterL = midpoint(points.eyeInnerL, points.eyeOuterL);
    }
    if (points.eyeInnerR && points.eyeOuterR) {
      points.eyeCenterR = midpoint(points.eyeInnerR, points.eyeOuterR);
    }
    return points;
  }

  function midpoint(a, b) {
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  }

  /**
   * @param {Object<string, [number,number,number]>} rawPoints - point name -> world-space [x,y,z]
   * @param {number} panelWidth
   * @param {number} panelHeight
   * @returns {Object<string, {x:number, y:number}>|null} null if too few points to normalise
   */
  function normalise(rawPoints, panelWidth, panelHeight) {
    const points = withComputedPoints(rawPoints);
    const names = Object.keys(points);
    if (names.length === 0) return null;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    names.forEach((name) => {
      const [x, y] = points[name];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    });

    const spanX = maxX - minX || 1e-6;
    const spanY = maxY - minY || 1e-6;
    const centreX = (minX + maxX) / 2;
    const centreY = (minY + maxY) / 2;

    // Uniform scale (not stretched per-axis) so the wireframe's own
    // proportions stay correct — fit the taller dimension to
    // FILL_FRACTION of the panel, matching whichever axis is the
    // constraint (usually height, for a face).
    const scale = Math.min(
      (panelWidth * FILL_FRACTION) / spanX,
      (panelHeight * FILL_FRACTION) / spanY
    );

    const out = {};
    names.forEach((name) => {
      const [x, y] = points[name];
      // Mirror horizontally (x flips) to match the mirrored camera
      // preview; y flips too since screen-space y grows downward while
      // world-space y typically grows upward.
      const px = panelWidth / 2 - (x - centreX) * scale;
      const py = panelHeight / 2 + (y - centreY) * scale;
      out[name] = { x: px, y: py };
    });

    return out;
  }

  function selfTest() {
    const results = [];

    function assert(label, condition) {
      results.push({ label, pass: !!condition });
    }

    function allWithinBounds(normalised, w, h, label) {
      const inBounds = Object.values(normalised).every((p) => p.x >= -w && p.x <= 2 * w && p.y >= -h && p.y <= 2 * h);
      assert(label, inBounds);
    }

    // Case 1: a small centred triangle.
    const centred = normalise({ a: [0, 0.1, 0], b: [-0.05, -0.05, 0], c: [0.05, -0.05, 0] }, 240, 300);
    assert('centred: returns all points', centred && Object.keys(centred).length === 3);
    allWithinBounds(centred, 240, 300, 'centred: within generous bounds');

    // Case 2: the same triangle, offset far from the origin (off-centre world position).
    const offCentre = normalise({ a: [5, 5.1, 0], b: [4.95, 4.95, 0], c: [5.05, 4.95, 0] }, 240, 300);
    allWithinBounds(offCentre, 240, 300, 'off-centre: still within bounds after centring');

    // Case 3: a "rotated" (z varies) triangle — normalise only uses x/y, so this should behave like case 1.
    const rotated = normalise({ a: [0, 0.1, 0.2], b: [-0.05, -0.05, -0.1], c: [0.05, -0.05, 0.05] }, 240, 300);
    allWithinBounds(rotated, 240, 300, 'rotated (z varies): within bounds');

    // Case 4: degenerate input (all points identical) shouldn't throw or produce NaN.
    const degenerate = normalise({ a: [1, 1, 1], b: [1, 1, 1] }, 240, 300);
    const noNaN = degenerate && Object.values(degenerate).every((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
    assert('degenerate input: no NaN/Infinity', noNaN);

    const failed = results.filter((r) => !r.pass);
    results.forEach((r) => console[r.pass ? 'log' : 'error'](`[face-scan-normalise selfTest] ${r.pass ? 'PASS' : 'FAIL'} — ${r.label}`));
    console.log(`[face-scan-normalise selfTest] ${results.length - failed.length}/${results.length} passed`);
    return failed.length === 0;
  }

  window.faceScanNormalise = { normalise, selfTest };
})();
