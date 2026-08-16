/**
 * exposure-check.js — a lighting-quality gate for the current video frame.
 *
 * Standalone on purpose (no DOM writes, just takes a <video> and returns
 * plain data) so both S4's face-shape detection and the future skin-tone
 * sampler can reuse the same read instead of each rolling their own —
 * skin-tone sampling especially must not run on a blown-out frame, since
 * clipped highlights and heavy backlight both make the sampled colour
 * meaningless.
 */

(function () {
  'use strict';

  const SAMPLE_SIZE = 64; // downscaled well below video resolution — this only needs a coarse read
  const DARK_MEAN_LUMINANCE = 60;    // below this (0-255 scale) counts as too dark
  const BRIGHT_MEAN_LUMINANCE = 195; // above this counts as too bright
  const CLIPPED_HIGHLIGHT_LIMIT = 0.15; // >15% fully blown-out pixels reads as backlit/overexposed

  const canvas = document.createElement('canvas');
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  /**
   * Returns { meanLuminance, clippedHighlightPct, quality, message } or
   * null if the video isn't ready yet. quality is 'good' | 'too-dark' |
   * 'too-bright'; message is a ready-to-display string when not 'good'.
   */
  function assess(videoEl) {
    if (!videoEl || !videoEl.videoWidth) return null;

    ctx.drawImage(videoEl, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const { data } = ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);

    let luminanceSum = 0;
    let clippedCount = 0;
    const pixelCount = SAMPLE_SIZE * SAMPLE_SIZE;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      luminanceSum += 0.299 * r + 0.587 * g + 0.114 * b;
      if (r > 250 && g > 250 && b > 250) clippedCount++;
    }

    const meanLuminance = luminanceSum / pixelCount;
    const clippedHighlightPct = clippedCount / pixelCount;

    let quality = 'good';
    let message = null;

    if (clippedHighlightPct > CLIPPED_HIGHLIGHT_LIMIT || meanLuminance > BRIGHT_MEAN_LUMINANCE) {
      quality = 'too-bright';
      message = 'Too bright or backlit — move away from the window, or face a light source instead of having one behind you.';
    } else if (meanLuminance < DARK_MEAN_LUMINANCE) {
      quality = 'too-dark';
      message = 'Too dark — add some light facing you.';
    }

    return { meanLuminance, clippedHighlightPct, quality, message };
  }

  window.exposureCheck = { assess };
})();
