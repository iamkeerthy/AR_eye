/**
 * classifier.js — face shape classification, two routes.
 *
 * Route A (always available): geometric landmark ratios — three
 * scale-invariant ratios computed from tracked face landmarks (see
 * face-metrics.js), run through an ordered threshold rule set. No
 * training, no photos required.
 *
 * Route B (model-ready, not yet trained): a VGG-16 classifier converted
 * to TensorFlow.js. On startup this file attempts to load it; a missing
 * model is an expected, logged-at-info state, not an error — the app
 * silently falls back to Route A. If a trained model is later dropped
 * into models/faceshape_tfjs/, the app switches to it automatically on
 * the next page load, with no code changes.
 *
 * Whichever route actually produced a result, S4 must display which one
 * it was — this is a non-negotiable honesty requirement, not a UI
 * nicety. Presenting the geometric heuristic as if it were the trained
 * network would be indistinguishable from research misconduct the moment
 * anyone opened the console during a viva.
 */

(function () {
  'use strict';

  // Alphabetical — matches Keras flow_from_directory's class_indices
  // output (heart, long, oval, round, square). If a retrained model's
  // printed class_indices don't match this exact order, every prediction
  // is silently mislabelled: no error is thrown, the numbers just come
  // out wrong. Always check the training log before swapping models.
  const CLASSES = ['heart', 'long', 'oval', 'round', 'square'];
  const MODEL_URL = 'models/faceshape_tfjs/model.json';
  const IMAGENET_BGR_MEANS = [103.939, 116.779, 123.68];
  const INPUT_SIZE = 224;
  const CROP_FRACTION = 0.86;

  const classifier = {
    route: 'geometric',
    modelLoadAttempted: false,
    model: null
  };
  window.classifier = classifier;

  /**
   * Ordered ratio rules — order matters. 'long' is checked first because
   * a long face with a strong jawline would otherwise be caught by the
   * 'square' rule below it.
   */
  classifier.classifyGeometric = function (ratios) {
    const lengthRatio = ratios.lengthRatio;
    const jawRatio = ratios.jawRatio;
    const foreheadRatio = ratios.foreheadRatio;

    if (lengthRatio > 1.52) return 'long';
    if (jawRatio > 0.90 && lengthRatio < 1.32) return 'square';
    if (foreheadRatio > 0.96 && jawRatio < 0.79) return 'heart';
    if (lengthRatio < 1.26 && jawRatio < 0.88) return 'round';
    return 'oval';
  };

  async function loadModel() {
    classifier.modelLoadAttempted = true;
    try {
      const model = await tf.loadLayersModel(MODEL_URL);

      // Warm-up: a freshly loaded model pays a one-off shader-compile /
      // JIT cost on its first real prediction. Pay that now instead of
      // during the user's 30-frame vote on S4.
      const warmup = tf.zeros([1, INPUT_SIZE, INPUT_SIZE, 3]);
      const warmupOutput = model.predict(warmup);
      await warmupOutput.data();
      warmup.dispose();
      warmupOutput.dispose();

      classifier.model = model;
      classifier.route = 'vgg16';
      console.info('[classifier] VGG-16 model loaded from', MODEL_URL, '— switching to the trained route');
    } catch (err) {
      // A 404 here is the expected state until a model is trained (see
      // APPENDIX-C-vgg16.md) — not a failure, so it's logged at info
      // level and the app carries on with the geometric route.
      console.info('[classifier] no trained model at', MODEL_URL, '— using the geometric landmark route');
    }
  }

  /**
   * Centre-crops the current video frame at ~86% of the shorter side,
   * mirrors it horizontally (the preview the user sees is mirrored, so
   * the model should see the same orientation it would if trained on
   * front-facing selfies), resizes to 224x224, then applies VGG-16
   * preprocessing: RGB -> BGR channel reversal and ImageNet mean
   * subtraction, with no /255 normalisation — this must match Keras's
   * preprocess_input exactly or predictions come out meaningless.
   */
  function preprocessVideoFrame(videoEl) {
    const shortSide = Math.min(videoEl.videoWidth, videoEl.videoHeight);
    const cropSize = shortSide * CROP_FRACTION;
    const sx = (videoEl.videoWidth - cropSize) / 2;
    const sy = (videoEl.videoHeight - cropSize) / 2;

    const canvas = document.createElement('canvas');
    canvas.width = INPUT_SIZE;
    canvas.height = INPUT_SIZE;
    const ctx = canvas.getContext('2d');
    ctx.translate(INPUT_SIZE, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(videoEl, sx, sy, cropSize, cropSize, 0, 0, INPUT_SIZE, INPUT_SIZE);

    return tf.tidy(() => {
      const rgb = tf.browser.fromPixels(canvas).toFloat();
      const channels = tf.split(rgb, 3, 2);
      const bgr = tf.concat([channels[2], channels[1], channels[0]], 2);
      const means = tf.tensor1d(IMAGENET_BGR_MEANS);
      return bgr.sub(means).expandDims(0);
    });
  }

  /**
   * Predicts a face shape from a <video> element using the loaded
   * VGG-16 model. Only meaningful once classifier.route === 'vgg16'.
   */
  classifier.classifyVgg16 = async function (videoEl) {
    const input = preprocessVideoFrame(videoEl);
    const output = classifier.model.predict(input);
    const probs = await output.data();
    input.dispose();
    output.dispose();

    let bestIndex = 0;
    for (let i = 1; i < probs.length; i++) {
      if (probs[i] > probs[bestIndex]) bestIndex = i;
    }
    return { label: CLASSES[bestIndex], confidence: probs[bestIndex] };
  };

  loadModel();
})();
