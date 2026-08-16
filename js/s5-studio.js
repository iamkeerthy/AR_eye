/**
 * s5-studio.js — screen S5, the try-on studio.
 *
 * The behaviour that matters most: on entering S5 with a confirmed face
 * shape, the rail, its heading, and the frame actually on the user's
 * face all update with no click required. That auto-selection only
 * fires once per *fresh* confirmation (tracked via lastAutoSelectKey
 * below) — merely revisiting S5 (e.g. back from Improve Fit) must never
 * clobber a frame the user picked by hand, or the "state preservation"
 * requirement and the "auto-suggest on arrival" requirement would
 * directly contradict each other.
 *
 * Every read here goes through `session` (currentFrame/currentColour/
 * currentSize) rather than local variables, and every write goes through
 * session's own setters — ar-engine.js is what actually keeps the
 * rendered frameRig entity in sync with those, this file only manages
 * the DOM and calls into session.
 */

(function () {
  'use strict';

  let railMode = 'recommended'; // 'recommended' | 'all' — resets on every S5 entry
  let lastAutoSelectKey = null; // `${label}#${attempts}` of the confirmation we last auto-selected for

  const els = {};

  function cacheEls() {
    els.sizeBtns = Array.prototype.slice.call(document.querySelectorAll('.studio-size-btn'));
    els.colours = document.getElementById('studioColours');
    els.spec = document.getElementById('studioSpec');
    els.capture = document.getElementById('studioCapture');
    els.improveFit = document.getElementById('studioImproveFit');
    els.getFaceShape = document.getElementById('studioGetFaceShape');
    els.upload = document.getElementById('studioUpload');
    els.uploadNote = document.getElementById('studioUploadNote');
    els.favourite = document.getElementById('studioFavourite');
    els.finish = document.getElementById('studioFinish');
    els.favouriteIcon = document.getElementById('studioFavouriteIcon');
    els.favouriteCount = document.getElementById('studioFavouriteCount');
    els.railHeading = document.getElementById('studioRailHeading');
    els.railAdvice = document.getElementById('studioRailAdvice');
    els.detectionMethod = document.getElementById('studioDetectionMethod');
    els.railFrames = document.getElementById('studioRailFrames');
    els.toggleAll = document.getElementById('studioToggleAll');
  }

  function hexToCss(hex) {
    return '#' + hex.toString(16).padStart(6, '0');
  }

  /** If the desired colour isn't offered on this frame, fall back to its first colour rather than failing. */
  function resolveColourForFrame(frame, desiredColour) {
    if (desiredColour && frame.colours.indexOf(desiredColour) !== -1) return desiredColour;
    return frame.colours[0];
  }

  function favouriteKey() {
    return `${session.currentFrame}:${session.currentColour}`;
  }

  function isCurrentFavourited() {
    return session.favourites.indexOf(favouriteKey()) !== -1;
  }

  // ---- Rendering ----------------------------------------------------------

  function renderSizeButtons() {
    els.sizeBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.size === session.currentSize));
    });
  }

  function renderColourSwatches() {
    const frame = getFrame(session.currentFrame);
    els.colours.innerHTML = '';
    if (!frame) return;

    frame.colours.forEach((key) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'studio-colour-swatch';
      btn.style.background = hexToCss(COLOURS[key].hex);
      btn.setAttribute('aria-label', key);
      btn.setAttribute('aria-pressed', String(key === session.currentColour));
      btn.addEventListener('click', () => {
        session.setColour(key);
        renderColourSwatches();
        renderFavouriteButton();
      });
      els.colours.appendChild(btn);
    });
  }

  function renderSpec() {
    const frame = getFrame(session.currentFrame);
    els.spec.textContent = frame ? frameSpecString(frame.shape, session.currentSize) : '—';
  }

  function renderFavouriteButton() {
    els.favouriteIcon.textContent = isCurrentFavourited() ? '♥' : '♡';
    els.favouriteCount.textContent = String(session.favourites.length);
  }

  function renderRail() {
    const confirmed = session.faceShape.confirmed === true;
    const label = session.faceShape.label;

    let recommendedFrames = [];
    let recommendedIds = new Set();

    if (confirmed && label) {
      recommendedFrames = recommender.recommendedFrames(label);
      recommendedIds = new Set(recommendedFrames.map((f) => f.id));
      els.railHeading.textContent = `Recommended for your ${label.toUpperCase()} face`;
      els.railAdvice.textContent = recommender.adviceFor(label);
      els.railAdvice.hidden = false;

      // Carries the same honesty requirement from S4 forward: which
      // method produced this result stays visible here too, not just for
      // the few seconds S4 was on screen.
      const fs = session.faceShape;
      const methodText = fs.route === 'vgg16'
        ? `VGG-16 (TensorFlow.js) · ${Math.round((fs.confidence || 0) * 100)}%`
        : 'Geometric landmark ratios';
      els.detectionMethod.textContent = fs.stability != null
        ? `Detected via ${methodText} · stability ${Math.round(fs.stability * 100)}%`
        : `Detected via ${methodText}`;
      els.detectionMethod.hidden = false;
    } else {
      els.railHeading.textContent = 'Get Face Shape to see what suits you';
      els.railAdvice.hidden = true;
      els.detectionMethod.hidden = true;
    }

    els.toggleAll.hidden = !confirmed;
    els.toggleAll.setAttribute('aria-pressed', String(railMode === 'all'));
    els.toggleAll.textContent = railMode === 'all' ? 'Recommended only' : 'All frames';

    const framesToShow = (confirmed && railMode === 'recommended') ? recommendedFrames : CATALOGUE;

    els.railFrames.innerHTML = '';
    framesToShow.forEach((frame) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'studio-rail-item';
      item.setAttribute('aria-pressed', String(frame.id === session.currentFrame));

      // Real product photo where we have a shape-appropriate one
      // (frame.image), otherwise the plain colour-swatch — see the
      // comment on CATALOGUE in frames-data.js for which frames have
      // one and why some deliberately don't. Either way this is only
      // ever a thumbnail: what actually renders on the face is always
      // the procedural 3D geometry, never this image.
      if (frame.image) {
        const photo = document.createElement('img');
        photo.className = 'studio-rail-photo';
        photo.src = frame.image;
        photo.alt = '';
        photo.loading = 'lazy';
        item.appendChild(photo);
      } else {
        const swatch = document.createElement('span');
        swatch.className = 'studio-rail-swatch';
        swatch.style.background = hexToCss(COLOURS[frame.colours[0]].hex);
        item.appendChild(swatch);
      }

      const name = document.createElement('span');
      name.className = 'studio-rail-name';
      name.textContent = frame.name;
      item.appendChild(name);

      const price = document.createElement('span');
      price.className = 'studio-rail-price';
      price.textContent = `Rs ${frame.priceLKR.toLocaleString()}`;
      item.appendChild(price);

      if (railMode === 'all' && recommendedIds.has(frame.id)) {
        const badge = document.createElement('span');
        badge.className = 'studio-rail-badge';
        badge.setAttribute('aria-label', 'Recommended for you');
        item.appendChild(badge);
      }

      item.addEventListener('click', () => pickFrame(frame));
      els.railFrames.appendChild(item);
    });
  }

  function renderAll() {
    renderSizeButtons();
    renderColourSwatches();
    renderSpec();
    renderFavouriteButton();
    renderRail();
  }

  // ---- Actions --------------------------------------------------------------

  function pickFrame(frame) {
    const colour = resolveColourForFrame(frame, session.currentColour);
    session.selectFrame(frame.id, colour);
    renderAll();
  }

  function drawVideoCover(ctx, videoEl, targetW, targetH) {
    const vw = videoEl.videoWidth || targetW;
    const vh = videoEl.videoHeight || targetH;
    const scale = Math.max(targetW / vw, targetH / vh);
    const drawW = vw * scale;
    const drawH = vh * scale;
    ctx.drawImage(videoEl, (targetW - drawW) / 2, (targetH - drawH) / 2, drawW, drawH);
  }

  function capturePhoto() {
    const videoEl = document.querySelector('#arScene video');
    const canvasEl = document.querySelector('#arScene canvas');

    if (!videoEl || !canvasEl) {
      console.warn('[s5] capture: camera video or renderer canvas not found — is AR running?');
      return;
    }

    // One rAF tick so this reads a buffer that just finished a render
    // pass. preserveDrawingBuffer (see index.html's <a-scene>) is what
    // keeps that buffer readable at all from an async click handler.
    requestAnimationFrame(() => {
      const width = canvasEl.width;
      const height = canvasEl.height;

      const composite = document.createElement('canvas');
      composite.width = width;
      composite.height = height;
      const ctx = composite.getContext('2d');

      // Camera feed first (cover-scaled to the canvas's aspect ratio),
      // then the rendered frame on top — its transparent background
      // (renderer alpha:true) is what lets the video show through
      // everywhere except the glasses themselves.
      //
      // Unverified without a real camera: if the downloaded PNG comes
      // out mirrored relative to the live on-screen preview, add
      // ctx.translate(width, 0); ctx.scale(-1, 1); before these two
      // drawImage calls.
      drawVideoCover(ctx, videoEl, width, height);
      ctx.drawImage(canvasEl, 0, 0, width, height);

      const shapeLabel = session.faceShape.label || 'frame';
      const frameId = (session.currentFrame || 'frame').replace(/-/g, '');
      const colour = session.currentColour || 'colour';
      const filename = `tryon-${shapeLabel}-${frameId}-${colour}.png`;

      composite.toBlob((blob) => {
        if (!blob) {
          console.warn('[s5] capture: canvas produced no image data');
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, 'image/png');
    });
  }

  function onEnterS5() {
    railMode = 'recommended';

    const confirmed = session.faceShape.confirmed === true;
    // Identifies *this particular* confirmed detection, not just "is
    // something confirmed" — attempts increments on every fresh
    // detection (see session.setFaceShape), so re-confirming after
    // "Try again" produces a new key even if the label comes out the
    // same, and merely re-entering S5 without a new detection does not.
    const currentKey = confirmed ? `${session.faceShape.label}#${session.faceShape.attempts}` : null;

    if (confirmed && currentKey !== lastAutoSelectKey) {
      const recommended = recommender.recommendedFrames(session.faceShape.label);
      const first = recommended[0];
      if (first) {
        const colour = resolveColourForFrame(first, session.currentColour);
        session.selectFrame(first.id, colour);
      }
      lastAutoSelectKey = currentKey;
    }

    renderAll();
  }

  cacheEls();

  els.sizeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      session.setSize(btn.dataset.size);
      renderSizeButtons();
      renderSpec();
    });
  });

  els.improveFit.addEventListener('click', () => router.go('S2'));
  els.getFaceShape.addEventListener('click', () => router.go('S3'));
  els.finish.addEventListener('click', () => router.go('S6'));

  els.upload.addEventListener('click', () => {
    els.uploadNote.hidden = !els.uploadNote.hidden;
  });

  els.favourite.addEventListener('click', () => {
    session.toggleFavourite(favouriteKey());
    renderFavouriteButton();
  });

  els.toggleAll.addEventListener('click', () => {
    railMode = railMode === 'all' ? 'recommended' : 'all';
    renderRail();
  });

  els.capture.addEventListener('click', capturePhoto);

  document.addEventListener('router:change', (event) => {
    if (event.detail.to === 'S5') onEnterS5();
  });
})();
