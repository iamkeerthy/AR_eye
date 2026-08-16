/**
 * face-metrics.js — turns tracked face landmarks into a real-world scale
 * for the frame, the three face-shape ratios classifier.js classifies
 * from, and the debug numbers needed for the research report (FPS, yaw,
 * mm/unit, the ratios themselves).
 *
 * This is the piece that makes "moving closer to the camera doesn't
 * change how big the glasses look relative to your face" true: instead
 * of a fixed Three.js scale, every frame we re-derive "how many
 * millimetres is one Three.js world unit, for this face, right now" from
 * the live tracked distance between the outer eye corners (landmarks 33
 * and 263) and the user's declared pupillary distance. Both the face and
 * the frame live in the same world space and grow together on screen
 * under perspective as the user moves — only their ratio matters, and
 * that ratio is exactly what this file holds fixed.
 *
 * The face-shape ratios below are all divided by cheek width (landmarks
 * 234/454) for the same reason: dividing out a common length makes the
 * ratio scale-invariant, so it doesn't matter how far the user is from
 * the camera.
 */

(function () {
  'use strict';

  // Landmarks 33 and 263 are the OUTER corners of the eyes; pupillary
  // distance is measured between the PUPIL CENTRES, which sit further
  // inward. The outer-corner span is consistently wider than true PD by
  // about this ratio for adult faces. Tune between 1.05-1.20 if frames
  // come out too wide (raise it) or too narrow (lower it).
  const OUTER_CANTHAL_TO_PD = 1.12;

  // Low-pass filter on the measured span so the frame doesn't jitter
  // frame-to-frame with landmark noise.
  const SMOOTH_PREV_WEIGHT = 0.82;
  const SMOOTH_NEW_WEIGHT = 0.18;

  const HUD_THROTTLE_MS = 150;

  // The debug readout (TRACKING/PD/mm-unit/YAW/FPS/L-W/JAW/FHD) is a
  // research/debugging tool, not something a real participant should see
  // during data collection — it's off by default and only appears with
  // an explicit ?debug=1 in the URL.
  const DEBUG = new URLSearchParams(window.location.search).get('debug') === '1';

  // Exposed globally: Phase 6's report / CSV export reads these directly
  // rather than reaching into the component instance.
  const metrics = {
    arStarted: false,
    trackingLocked: false,
    pdMm: null,
    mmPerWorldUnit: null,
    yawDeg: 0,
    maxAbsYawDeg: 0,
    fps: 0,
    ratios: null // { lengthRatio, jawRatio, foreheadRatio } | null when not tracking
  };
  window.faceMetrics = metrics;

  AFRAME.registerComponent('face-metrics', {
    init: function () {
      this.ready = false;
      this.smoothedSpan = null;
      this.frameCount = 0;
      this.fpsWindowStart = performance.now();
      this.lastHudUpdate = 0;

      this.posA = new THREE.Vector3();
      this.posB = new THREE.Vector3();
      this.quat = new THREE.Quaternion();
      this.euler = new THREE.Euler();
      this.parentScale = new THREE.Vector3();

      // Sibling entities are declared later in the same <a-scene> markup;
      // waiting for the scene's own 'loaded' event (rather than looking
      // them up immediately) guarantees they exist as more than empty
      // placeholders. this.el here is <a-scene> itself.
      if (this.el.hasLoaded) {
        this.setup();
      } else {
        this.el.addEventListener('loaded', () => this.setup(), { once: true });
      }
    },

    setup: function () {
      this.anchor168 = document.getElementById('anchor168');
      this.anchor33 = document.getElementById('anchor33');
      this.anchor263 = document.getElementById('anchor263');
      this.anchor10 = document.getElementById('anchor10');
      this.anchor152 = document.getElementById('anchor152');
      this.anchor234 = document.getElementById('anchor234');
      this.anchor454 = document.getElementById('anchor454');
      this.anchor172 = document.getElementById('anchor172');
      this.anchor397 = document.getElementById('anchor397');
      this.anchor21 = document.getElementById('anchor21');
      this.anchor251 = document.getElementById('anchor251');
      this.frameRigEl = document.getElementById('frameRig');
      this.hudEl = document.getElementById('arDebugHud');
      if (this.hudEl) this.hudEl.hidden = !DEBUG;

      // Logged, not relied on: mindar-face's targetFound/targetLost timing
      // isn't something I've been able to verify without a live camera, so
      // trackingLocked below is driven by object3D.visible every tick
      // instead (MindAR sets that directly on the anchor each frame based
      // on whether it currently has a face estimate) — a single dropped or
      // never-fired event can't get trackingLocked stuck either way.
      this.anchor168.addEventListener('targetFound', () => { console.debug('[face-metrics] targetFound event fired'); });
      this.anchor168.addEventListener('targetLost', () => { console.debug('[face-metrics] targetLost event fired'); });

      // The render loop (and so this component's tick) runs continuously
      // from scene load, independent of whether the camera has actually
      // been started — without this, the HUD would read "searching"
      // before the user has even clicked Start.
      document.addEventListener('ar:started', () => { metrics.arStarted = true; });
      document.addEventListener('ar:stopped', () => {
        metrics.arStarted = false;
        metrics.trackingLocked = false;
      });

      // maxAbsYawDeg is meant to be a per-participant figure ("the
      // largest head rotation tracking survived", stored on their own
      // response record) — without this it would keep accumulating
      // across every participant who reuses this device/tab, so a later
      // participant's mild head turn could inherit an earlier
      // participant's extreme one.
      document.addEventListener('session:reset', () => { metrics.maxAbsYawDeg = 0; });

      this.ready = true;
    },

    tick: function (time, timeDelta) {
      if (!this.ready) return;
      metrics.trackingLocked = metrics.arStarted && !!this.anchor168.object3D.visible;
      this.updateFps(timeDelta);
      this.updateYaw();
      this.updateScale();
      this.updateRatios();
      this.updateHud(time);
    },

    distBetween: function (elA, elB) {
      elA.object3D.getWorldPosition(this.posA);
      elB.object3D.getWorldPosition(this.posB);
      return this.posA.distanceTo(this.posB);
    },

    updateFps: function (timeDelta) {
      // Averaged once per second rather than raw 1000/timeDelta, which
      // spikes wildly on any single slow frame.
      this.frameCount++;
      const now = performance.now();
      const elapsed = now - this.fpsWindowStart;
      if (elapsed >= 1000) {
        metrics.fps = Math.round((this.frameCount * 1000) / elapsed);
        this.frameCount = 0;
        this.fpsWindowStart = now;
      }
    },

    updateYaw: function () {
      if (!metrics.trackingLocked) return;
      this.anchor168.object3D.getWorldQuaternion(this.quat);
      this.euler.setFromQuaternion(this.quat, 'YXZ');
      const yawDeg = THREE.MathUtils.radToDeg(this.euler.y);
      metrics.yawDeg = yawDeg;
      metrics.maxAbsYawDeg = Math.max(metrics.maxAbsYawDeg, Math.abs(yawDeg));
    },

    updateScale: function () {
      if (!metrics.trackingLocked || !this.frameRigEl.object3D) return;

      this.anchor33.object3D.getWorldPosition(this.posA);
      this.anchor263.object3D.getWorldPosition(this.posB);
      const measuredSpan = this.posA.distanceTo(this.posB);

      this.smoothedSpan = this.smoothedSpan == null
        ? measuredSpan
        : this.smoothedSpan * SMOOTH_PREV_WEIGHT + measuredSpan * SMOOTH_NEW_WEIGHT;

      const pdMm = session.fitProfile.pdMm;
      if (!pdMm || this.smoothedSpan <= 0) return;

      // Steps 1-5: outer-canthal span -> pupillary span -> mm-per-world-unit
      // -> real target width in mm -> scale factor against the frame's
      // natural (unscaled) built width.
      const pdWorld = this.smoothedSpan / OUTER_CANTHAL_TO_PD;
      const mmPerWorldUnit = pdMm / pdWorld;

      // session.currentFrame is a catalogue id ('sq-01'), not a bare
      // GEOMETRY/SPECS key — resolve it to the shape those tables use.
      const frame = getFrame(session.currentFrame);
      const shape = frame ? frame.shape : 'square';
      const size = session.currentSize || 'M';

      const totalWidthMm = frameSpecWidthMm(shape, size);
      const desiredWidthWorldUnits = totalWidthMm / mmPerWorldUnit;
      const naturalWidth = frameNaturalWidth(shape);
      const desiredScale = desiredWidthWorldUnits / naturalWidth;

      // frameRig's *local* scale has to cancel out whatever world-scale
      // MindAR has already baked into anchor168 (its own estimate of face
      // size in its native, non-metric unit system) — otherwise this
      // scale compounds on top of that one instead of replacing it. Left
      // unguarded, this is exactly what produces a wildly oversized,
      // distorted-looking frame instead of one sized to the real PD.
      this.anchor168.object3D.getWorldScale(this.parentScale);
      const parentScaleFactor = this.parentScale.x || 1;
      const localScale = desiredScale / parentScaleFactor;

      this.frameRigEl.object3D.scale.set(localScale, localScale, localScale);

      metrics.pdMm = pdMm;
      metrics.mmPerWorldUnit = mmPerWorldUnit;
    },

    updateRatios: function () {
      // Anchors report stale (0,0,0)-ish positions until tracking is
      // actually locked, which would otherwise divide-by-near-zero into
      // NaN ratios — only measure once a face is genuinely tracked.
      if (!metrics.trackingLocked) {
        metrics.ratios = null;
        return;
      }

      const cheekWidth = this.distBetween(this.anchor234, this.anchor454);
      if (!cheekWidth) {
        metrics.ratios = null;
        return;
      }

      metrics.ratios = {
        lengthRatio: this.distBetween(this.anchor10, this.anchor152) / cheekWidth,
        jawRatio: this.distBetween(this.anchor172, this.anchor397) / cheekWidth,
        foreheadRatio: this.distBetween(this.anchor21, this.anchor251) / cheekWidth
      };
    },

    updateHud: function (time) {
      if (!DEBUG || !this.hudEl || time - this.lastHudUpdate < HUD_THROTTLE_MS) return;
      this.lastHudUpdate = time;

      const trackingLabel = !metrics.arStarted ? 'STOPPED' : (metrics.trackingLocked ? 'LOCKED' : 'SEARCHING');
      const pd = metrics.pdMm != null ? metrics.pdMm : '--';
      const mmUnit = metrics.mmPerWorldUnit != null ? metrics.mmPerWorldUnit.toFixed(1) : '--';
      const yawSign = metrics.yawDeg >= 0 ? '+' : '-';
      const yaw = `${yawSign}${Math.round(Math.abs(metrics.yawDeg))}°`;
      const r = metrics.ratios;
      const lengthR = r ? r.lengthRatio.toFixed(2) : '--';
      const jawR = r ? r.jawRatio.toFixed(2) : '--';
      const foreheadR = r ? r.foreheadRatio.toFixed(2) : '--';

      this.hudEl.textContent =
        `TRACKING  ${trackingLabel}\n` +
        `PD (mm)   ${pd}\n` +
        `mm/unit   ${mmUnit}\n` +
        `YAW       ${yaw}\n` +
        `FPS       ${metrics.fps}\n` +
        `L/W       ${lengthR}\n` +
        `JAW       ${jawR}\n` +
        `FHD       ${foreheadR}`;
    }
  });
})();
