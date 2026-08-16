/**
 * s4-detect-confirm.js — screen S4, detection + the confirmation step
 * that is the centre of this system's design.
 *
 * Runs a short "Hold still" collection window, takes a majority vote
 * across ~30 samples, and refuses to present a shaky result as if it
 * were certain — a low stability score is shown as "uncertain", not as
 * a confident label.
 *
 * Either way, nothing downstream unlocks on its own: S5's suggestions
 * stay behind session.faceShape.confirmed (see router.js's S4 -> S5
 * guard) until the user actively presses "Yes, that's right". That
 * confirmation step exists because it gives a real-world accuracy
 * signal from the target population that no held-out test set can
 * provide, and because it means the recommendation rests on something
 * the user agreed to, not an assertion the system made about them.
 */

(function () {
  'use strict';

  const SAMPLE_COUNT = 30;
  const HOLD_STILL_MS = 2000;
  const SAMPLE_INTERVAL_MS = 33; // ~30 samples/sec, so the vote takes ~1s
  const STABILITY_THRESHOLD = 0.60;
  const LOCK_WAIT_TIMEOUT_MS = 8000; // give up waiting for a tracking lock / good lighting
  const MAX_SAMPLE_ATTEMPTS = SAMPLE_COUNT * 5; // ceiling so a flaky tracker can't loop forever
  const EXPOSURE_CHECK_INTERVAL_MS = 500;

  const SHAPE_BLURBS = {
    oval: 'Balanced proportions — most frame styles will suit you',
    round: 'Soft, curved proportions — angular frames add definition',
    square: 'A strong jawline — rounded frames soften the angles',
    heart: 'Wider forehead, narrower chin — frames wider at the bottom balance it',
    long: 'A longer face — frames with more depth shorten the appearance'
  };

  // Plain-language descriptors for the raw ratios, using the same
  // thresholds classifier.js's classifyGeometric() decides shapes with —
  // so the explanation on screen always matches the logic that actually
  // produced the verdict, not a separately-tuned set of words.
  function describeLengthRatio(v) {
    if (v > 1.52) return 'longer than wide';
    if (v < 1.26) return 'nearly equal';
    return 'somewhat longer than wide';
  }
  function describeJawRatio(v) {
    if (v > 0.90) return 'strong, angular';
    if (v < 0.79) return 'soft, rounded';
    return 'moderate';
  }
  function describeForeheadRatio(v) {
    if (v > 0.96) return 'wide relative to jaw';
    return 'proportionate';
  }

  function clampPercent(v, min, max) {
    return Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100));
  }

  // { key, label, min, max (for the bar fill), describe }
  const RATIO_BAR_DEFS = [
    { key: 'lengthRatio', label: 'Length vs width', min: 1.0, max: 1.7, describe: describeLengthRatio },
    { key: 'jawRatio', label: 'Jaw width', min: 0.65, max: 1.0, describe: describeJawRatio },
    { key: 'foreheadRatio', label: 'Forehead width', min: 0.75, max: 1.05, describe: describeForeheadRatio }
  ];

  let collecting = false;
  const els = {};

  // Defence-in-depth guard: a generation counter so a result that
  // finishes computing under an old attempt can never write into a
  // newer one. Not currently reachable through the UI (the `collecting`
  // guard below already prevents two runDetection() calls overlapping,
  // and #s4Retry only becomes visible/clickable after the previous call
  // has already fully settled via showResult()/showFailed()) — this is
  // deliberately added anyway as a cheap safety net against any future
  // navigation path that might interrupt a scan mid-flight.
  let currentAttempt = 0;

  function cacheEls() {
    els.holdStill = document.getElementById('s4HoldStill');
    els.holdStillText = document.getElementById('s4HoldStillText');
    els.result = document.getElementById('s4Result');
    els.shapeLabel = document.getElementById('s4ShapeLabel');
    els.shapeBlurb = document.getElementById('s4ShapeBlurb');
    els.ratioBars = document.getElementById('s4RatioBars');
    els.methodLine = document.getElementById('s4MethodLine');
    els.confirmBtn = document.getElementById('s4Confirm');
    els.retryBtn = document.getElementById('s4Retry');
    els.disclosure = document.getElementById('s4Disclosure');
    els.disclosureText = document.getElementById('s4DisclosureText');
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function waitFor(conditionFn, timeoutMs, onTick) {
    return new Promise((resolve, reject) => {
      const start = performance.now();
      (function poll() {
        const elapsed = performance.now() - start;
        if (conditionFn()) return resolve(true);
        if (onTick) onTick(elapsed);
        if (elapsed > timeoutMs) return reject(new Error('timed out waiting for a tracking lock'));
        requestAnimationFrame(poll);
      })();
    });
  }

  function showHoldStill(text) {
    els.confirmBtn.disabled = false;
    els.result.hidden = true;
    els.holdStill.hidden = false;
    if (text) els.holdStillText.textContent = text;
  }

  function showFailed(reason) {
    els.holdStill.hidden = true;
    els.result.hidden = false;
    els.ratioBars.hidden = true;
    els.disclosure.hidden = true;

    els.shapeLabel.textContent = reason === 'exposure' ? 'LIGHTING ISSUE' : 'NO FACE FOUND';
    els.shapeBlurb.textContent = reason === 'exposure'
      ? 'The camera view is too bright or too dark to read reliably. Fix the lighting and try again.'
      : 'Face a light source (not a window behind you), keep hair off your forehead, and look straight at the camera, then try again.';
    els.methodLine.textContent = '';
    els.confirmBtn.disabled = true;
  }

  function renderRatioBars(avgRatios) {
    els.ratioBars.innerHTML = '';

    if (!avgRatios) {
      els.ratioBars.hidden = true;
      return;
    }

    RATIO_BAR_DEFS.forEach((def) => {
      const value = avgRatios[def.key];
      const pct = clampPercent(value, def.min, def.max);

      const row = document.createElement('div');
      row.className = 'detect-ratio-bar';

      const labelRow = document.createElement('div');
      labelRow.className = 'detect-ratio-bar-label';
      const nameSpan = document.createElement('span');
      nameSpan.textContent = def.label;
      const valueSpan = document.createElement('span');
      valueSpan.className = 'detect-ratio-bar-value';
      valueSpan.textContent = `${value.toFixed(2)} — ${def.describe(value)}`;
      labelRow.appendChild(nameSpan);
      labelRow.appendChild(valueSpan);

      const track = document.createElement('div');
      track.className = 'detect-ratio-bar-track';
      const fill = document.createElement('div');
      fill.className = 'detect-ratio-bar-fill';
      fill.style.width = `${pct}%`;
      track.appendChild(fill);

      row.appendChild(labelRow);
      row.appendChild(track);
      els.ratioBars.appendChild(row);
    });

    els.ratioBars.hidden = false;
  }

  function showResult(label, route, confidence, stability, avgRatios) {
    els.holdStill.hidden = true;
    els.result.hidden = false;
    els.confirmBtn.disabled = false;

    const uncertain = stability < STABILITY_THRESHOLD;

    els.shapeLabel.textContent = uncertain ? 'UNCERTAIN' : label.toUpperCase();
    els.shapeBlurb.textContent = uncertain
      ? `Detection leaned toward ${label} but wasn't stable — try again in more even, brighter light.`
      : SHAPE_BLURBS[label];

    // Ratios only meaningfully "explain" a geometric verdict — the
    // VGG-16 route doesn't derive its answer from them, so showing them
    // there would misattribute what actually drove the result.
    if (route === 'geometric' && avgRatios) {
      renderRatioBars(avgRatios);
      els.disclosure.hidden = false;
      els.disclosureText.textContent =
        `Raw values — lengthRatio (face length ÷ cheek width): ${avgRatios.lengthRatio.toFixed(3)}, ` +
        `jawRatio (jaw width ÷ cheek width): ${avgRatios.jawRatio.toFixed(3)}, ` +
        `foreheadRatio (forehead width ÷ cheek width): ${avgRatios.foreheadRatio.toFixed(3)}. ` +
        `Averaged across the sampled frames used for the majority vote.`;
    } else {
      els.ratioBars.hidden = true;
      els.disclosure.hidden = true;
    }

    // Non-negotiable: always name which route produced the result, so
    // the geometric heuristic can never be mistaken for the trained
    // network, on screen or in a screenshot for the report.
    const methodText = route === 'vgg16'
      ? `VGG-16 (TensorFlow.js) · ${Math.round(confidence * 100)}%`
      : 'Geometric landmark ratios';
    els.methodLine.textContent = `${methodText} · stability ${Math.round(stability * 100)}%`;
  }

  async function runDetection() {
    if (collecting) return;
    collecting = true;
    currentAttempt++;
    const myAttempt = currentAttempt;
    showHoldStill('Looking for your face…');

    let lastLogAt = 0;
    let lastExposureCheckAt = 0;
    let exposureBlocked = false;

    try {
      // Gate on both a tracking lock AND acceptable exposure before ever
      // starting the hold-still countdown — a face that "locks" in bad
      // light still isn't a frame worth measuring from.
      await waitFor(
        () => window.faceMetrics.trackingLocked && !exposureBlocked,
        LOCK_WAIT_TIMEOUT_MS,
        (elapsed) => {
          if (elapsed - lastLogAt > 2000) {
            lastLogAt = elapsed;
            console.debug(`[s4] still waiting (${Math.round(elapsed / 1000)}s) — arStarted=${window.faceMetrics.arStarted}, exposureBlocked=${exposureBlocked}`);
          }

          if (elapsed - lastExposureCheckAt > EXPOSURE_CHECK_INTERVAL_MS) {
            lastExposureCheckAt = elapsed;
            const videoEl = document.querySelector('#arScene video');
            const exposure = videoEl ? window.exposureCheck.assess(videoEl) : null;
            exposureBlocked = !!(exposure && exposure.quality !== 'good');

            if (exposureBlocked) {
              els.holdStillText.textContent = exposure.message;
            } else if (elapsed > 4000) {
              els.holdStillText.textContent = 'Still looking — face the camera directly in brighter, even light';
            }
          }
        }
      );
      showHoldStill('Hold still…');
      await sleep(HOLD_STILL_MS);

      const route = window.classifier.route;
      const votes = {};
      let confidenceSum = 0;
      let confidenceCount = 0;
      let samplesCollected = 0;
      let attempts = 0;
      const ratioSums = { lengthRatio: 0, jawRatio: 0, foreheadRatio: 0 };
      let ratioSampleCount = 0;

      while (samplesCollected < SAMPLE_COUNT && attempts < MAX_SAMPLE_ATTEMPTS) {
        attempts++;

        if (!window.faceMetrics.trackingLocked) {
          await sleep(SAMPLE_INTERVAL_MS);
          continue;
        }

        let label = null;

        if (route === 'vgg16') {
          const videoEl = document.querySelector('#arScene video');
          if (videoEl) {
            const prediction = await window.classifier.classifyVgg16(videoEl);
            label = prediction.label;
            confidenceSum += prediction.confidence;
            confidenceCount++;
          }
        } else {
          const ratios = window.faceMetrics.ratios;
          if (ratios) {
            label = window.classifier.classifyGeometric(ratios);
            ratioSums.lengthRatio += ratios.lengthRatio;
            ratioSums.jawRatio += ratios.jawRatio;
            ratioSums.foreheadRatio += ratios.foreheadRatio;
            ratioSampleCount++;
          }
        }

        if (label) {
          votes[label] = (votes[label] || 0) + 1;
          samplesCollected++;
        }

        await sleep(SAMPLE_INTERVAL_MS);
      }

      if (isStaleAttempt(myAttempt)) return;

      if (samplesCollected === 0) {
        showFailed('no-face');
        return;
      }

      let winner = null;
      let winnerCount = 0;
      Object.keys(votes).forEach((label) => {
        if (votes[label] > winnerCount) {
          winner = label;
          winnerCount = votes[label];
        }
      });

      const stability = winnerCount / samplesCollected;
      const confidence = confidenceCount > 0 ? confidenceSum / confidenceCount : null;
      const avgRatios = ratioSampleCount > 0 ? {
        lengthRatio: ratioSums.lengthRatio / ratioSampleCount,
        jawRatio: ratioSums.jawRatio / ratioSampleCount,
        foreheadRatio: ratioSums.foreheadRatio / ratioSampleCount
      } : null;

      session.setFaceShape(winner, { route, confidence, stability });
      showResult(winner, route, confidence, stability, avgRatios);
    } catch (err) {
      console.warn('[s4] detection did not complete:', err.message);
      if (!isStaleAttempt(myAttempt)) showFailed(exposureBlocked ? 'exposure' : 'no-face');
    } finally {
      collecting = false;
    }
  }

  /** True if `myAttempt` is no longer the current attempt — its result must be discarded, not written anywhere. */
  function isStaleAttempt(myAttempt) {
    const stale = myAttempt !== currentAttempt;
    if (stale) console.debug(`[s4] discarding a result computed under attempt ${myAttempt} — current attempt is ${currentAttempt}`);
    return stale;
  }

  /**
   * Console-runnable test for the stale-attempt guard (no test runner in
   * this project — see face-scan-normalise.js's selfTest() for the same
   * pattern). This only exercises isStaleAttempt() in isolation, not a
   * full "mount to LOCKED, navigate, assert reset" flow — there's no
   * component tree here to mount, and mocking the whole camera/tracking
   * pipeline just to drive that scenario wouldn't tell you anything
   * isStaleAttempt() alone doesn't already cover. Do not run this while
   * a real scan is in progress; it mutates the live attempt counter.
   */
  function selfTest() {
    const results = [];
    function assert(label, condition) { results.push({ label, pass: !!condition }); }

    currentAttempt = 1;
    const attempt1 = currentAttempt;
    assert('a freshly started attempt is not stale', !isStaleAttempt(attempt1));

    currentAttempt = 2; // simulates a second scan starting before the first's async work resolves
    assert('a result tagged with the superseded attempt id is now stale', isStaleAttempt(attempt1));
    assert('a result tagged with the current attempt id is still not stale', !isStaleAttempt(currentAttempt));

    const failed = results.filter((r) => !r.pass);
    results.forEach((r) => console[r.pass ? 'log' : 'error'](`[s4 selfTest] ${r.pass ? 'PASS' : 'FAIL'} — ${r.label}`));
    console.log(`[s4 selfTest] ${results.length - failed.length}/${results.length} passed`);
    return failed.length === 0;
  }
  window.__s4Test = { selfTest, getCurrentAttempt: () => currentAttempt, isStaleAttempt };

  cacheEls();

  els.confirmBtn.addEventListener('click', () => {
    session.confirmFaceShape();
    router.go('S5');
  });

  els.retryBtn.addEventListener('click', () => {
    router.go('S3');
  });

  document.addEventListener('router:change', (event) => {
    if (event.detail.to === 'S4') runDetection();
  });
})();
