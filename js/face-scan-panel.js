/**
 * face-scan-panel.js — the "FACE SCAN" visualiser panel's state machine
 * and rAF loop. This is the only file here that touches the DOM or the
 * tracker; face-scan-normalise.js and face-scan-render.js stay pure.
 *
 * Consumes landmarks the existing MindAR anchors already track every
 * frame (see face-scan-points.js's FACE_SCAN_ANCHOR_IDS) — no second
 * detection pass. Reuses window.faceMetrics.trackingLocked (the same
 * signal face-metrics.js and s4-detect-confirm.js already use) as the
 * "has a face" gate, and window.faceMetrics.ratios for the MEASURE
 * phase's live values, rather than recomputing anything.
 */

(function () {
  'use strict';

  const DETECT_MS = 500;
  const CONNECT_MS = 900;
  const MEASURE_MS = 1200;
  const LOST_DEBOUNCE_MS = 400;
  const DRAW_INTERVAL_MS = 1000 / 30; // panel throttled to 30Hz independent of the tracker's own FPS
  const MAX_DPR = 2;

  const PHASE = { SEARCHING: 'searching', DETECT: 'detect', CONNECT: 'connect', MEASURE: 'measure', LOCKED: 'locked' };
  const CAPTION_BY_PHASE = {
    searching: 'SEARCHING',
    detect: 'DETECTED',
    connect: 'ANALYSING',
    measure: 'ANALYSING',
    locked: 'LOCKED'
  };

  const MEASURE_LINES = [
    { pointA: 'foreheadC', pointB: 'chin', label: 'LENGTH', ratioKey: 'lengthRatio' },
    { pointA: 'cheekboneL', pointB: 'cheekboneR', label: 'CHEEKS', ratioKey: null },
    { pointA: 'jawAngleL', pointB: 'jawAngleR', label: 'JAW', ratioKey: 'jawRatio' },
    { pointA: 'foreheadL', pointB: 'foreheadR', label: 'FOREHEAD', ratioKey: 'foreheadRatio' }
  ];

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let canvas = null;
  let ctx = null;
  let captionStatusEl = null;
  let panelWidthCss = 240;
  let panelHeightCss = 300;

  let phase = PHASE.SEARCHING;
  let phaseStartedAt = 0;
  let lostSince = null;
  let searchingPulseStart = performance.now();
  let lastDrawAt = 0;
  let lastCaptionPhase = null;

  const anchorEls = {};
  const posScratch = new THREE.Vector3();

  function cacheAnchorEls() {
    Object.keys(window.FACE_SCAN_ANCHOR_IDS).forEach((name) => {
      anchorEls[name] = document.getElementById(window.FACE_SCAN_ANCHOR_IDS[name]);
    });
  }

  function readRawPoints() {
    const points = {};
    Object.keys(anchorEls).forEach((name) => {
      const el = anchorEls[name];
      if (!el || !el.object3D) return;
      el.object3D.getWorldPosition(posScratch);
      points[name] = [posScratch.x, posScratch.y, posScratch.z];
    });
    return points;
  }

  function resizeCanvas() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    panelWidthCss = rect.width || panelWidthCss;
    panelHeightCss = rect.height || panelHeightCss;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(panelWidthCss * dpr);
    canvas.height = Math.round(panelHeightCss * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updatePhase(now, hasFace) {
    if (!hasFace) {
      if (lostSince == null) lostSince = now;
      // Debounced: a single dropped tracking frame shouldn't restart the whole sequence.
      if (now - lostSince > LOST_DEBOUNCE_MS && phase !== PHASE.SEARCHING) {
        phase = PHASE.SEARCHING;
        phaseStartedAt = now;
      }
      return;
    }
    lostSince = null;

    if (phase === PHASE.SEARCHING) {
      phase = reducedMotion ? PHASE.LOCKED : PHASE.DETECT;
      phaseStartedAt = now;
      return;
    }

    const elapsed = now - phaseStartedAt;
    if (phase === PHASE.DETECT && elapsed > DETECT_MS) {
      phase = PHASE.CONNECT;
      phaseStartedAt = now;
    } else if (phase === PHASE.CONNECT && elapsed > CONNECT_MS) {
      phase = PHASE.MEASURE;
      phaseStartedAt = now;
    } else if (phase === PHASE.MEASURE && elapsed > MEASURE_MS) {
      phase = PHASE.LOCKED;
      phaseStartedAt = now;
    }
  }

  function buildSpec(now, points) {
    const width = panelWidthCss;
    const height = panelHeightCss;

    if (phase === PHASE.SEARCHING || !points) {
      const cyclePos = ((now - searchingPulseStart) % 1600) / 1600;
      return { width, height, points: null, phase: PHASE.SEARCHING, searchingPulse: cyclePos };
    }

    const elapsed = now - phaseStartedAt;
    const nodeOrder = window.FACE_SCAN_NODE_ORDER;
    const groupOrder = window.FACE_SCAN_EDGE_GROUP_ORDER;

    if (phase === PHASE.DETECT) {
      const t = Math.min(1, elapsed / DETECT_MS);
      const revealedCount = Math.max(1, Math.ceil(t * nodeOrder.length));
      const revealedNodes = nodeOrder.slice(0, revealedCount);
      const nodeScale = {};
      revealedNodes.forEach((name, i) => {
        // A light pop/overshoot on whichever node most recently appeared.
        const nodeT = Math.min(1, Math.max(0, t * nodeOrder.length - i));
        nodeScale[name] = nodeT >= 1 ? 1 : Math.min(1.25, nodeT * 1.25);
      });
      return { width, height, points, phase, revealedNodes, nodeScale, nodeOpacity: 0.9, edgeOpacity: 0, edgeProgress: {} };
    }

    if (phase === PHASE.CONNECT) {
      const t = Math.min(1, elapsed / CONNECT_MS);
      const perGroup = 1 / groupOrder.length;
      const edgeProgress = {};
      groupOrder.forEach((group, i) => {
        const groupStart = i * perGroup;
        edgeProgress[group] = Math.max(0, Math.min(1, (t - groupStart) / perGroup));
      });
      return { width, height, points, phase, revealedNodes: nodeOrder, nodeScale: null, nodeOpacity: 0.9, edgeOpacity: 0.35, edgeProgress };
    }

    if (phase === PHASE.MEASURE) {
      const perLine = MEASURE_MS / MEASURE_LINES.length;
      const lineIndex = Math.min(MEASURE_LINES.length - 1, Math.floor(elapsed / perLine));
      const line = MEASURE_LINES[lineIndex];
      const lineElapsed = elapsed - lineIndex * perLine;
      const lineProgress = Math.min(1, lineElapsed / (perLine * 0.6)); // draws in over the first 60% of its slot, holds for the rest

      let value = null;
      if (line.ratioKey && window.faceMetrics.ratios) {
        const target = window.faceMetrics.ratios[line.ratioKey];
        const countProgress = Math.min(1, lineProgress * 1.3);
        value = (target * countProgress).toFixed(2);
      }

      return {
        width, height, points, phase,
        nodeOpacity: 0.9 * 0.35, edgeOpacity: 0.35 * 0.35, edgeProgress: null,
        measureHighlight: { pointA: line.pointA, pointB: line.pointB, label: line.label, value, progress: lineProgress }
      };
    }

    // LOCKED — calm idle, still live-tracking, with a slow breathing glow.
    const breathe = (Math.sin(now / 1400) + 1) / 2;
    return { width, height, points, phase, nodeOpacity: 0.5 + breathe * 0.08, edgeOpacity: 0.15 + breathe * 0.04, edgeProgress: null };
  }

  function tick(now) {
    requestAnimationFrame(tick);

    const hasFace = !!(window.faceMetrics && window.faceMetrics.trackingLocked);
    updatePhase(now, hasFace);

    if (phase !== lastCaptionPhase) {
      lastCaptionPhase = phase;
      if (captionStatusEl) captionStatusEl.textContent = CAPTION_BY_PHASE[phase];
    }

    // Time/phase bookkeeping above runs every rAF tick (cheap); the
    // actual canvas draw is throttled separately so the panel's own
    // cost stays bounded regardless of display refresh rate.
    if (now - lastDrawAt < DRAW_INTERVAL_MS) return;
    lastDrawAt = now;
    if (!ctx) return;

    let normalisedPoints = null;
    if (hasFace) {
      const raw = readRawPoints();
      normalisedPoints = window.faceScanNormalise.normalise(raw, panelWidthCss, panelHeightCss);
    }

    window.faceScanRender.render(ctx, buildSpec(now, normalisedPoints));
  }

  function init() {
    canvas = document.getElementById('faceScanCanvas');
    if (!canvas) return; // panel isn't on this page
    ctx = canvas.getContext('2d');
    captionStatusEl = document.getElementById('faceScanStatus');

    cacheAnchorEls();
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
