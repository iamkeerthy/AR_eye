/**
 * ar-engine.js — camera + scene lifecycle for the MindAR face scene.
 *
 * <a-scene mindar-face="autoStart: false; ...">, so nothing touches the
 * camera until start() is called from inside a user gesture. Two reasons
 * that matters: iOS Safari refuses getUserMedia() outside a direct user
 * gesture, and starting on page load would ask for camera permission
 * before the user has agreed to anything — bad UX regardless of platform.
 *
 * js/s3-guidance.js calls arEngine.start() from S3's "Let's go" — the
 * first point in the whole application that requests the camera. Phase 6
 * will call arEngine.stop() when the user reaches S6 (battery + privacy).
 */

window.arEngine = (function () {
  const sceneEl = document.getElementById('arScene');
  const layerEl = document.getElementById('arLayer');
  const frameRigEl = document.getElementById('frameRig');

  let started = false;

  // A safe fallback so the frameRig always renders something before S5's
  // auto-suggest picks a real recommendation. session.currentFrame holds
  // a CATALOGUE id ('sq-01'), not a bare shape key — syncFrameRig below
  // resolves id -> shape via getFrame() for the procedural-frame component.
  if (!session.currentFrame) session.currentFrame = 'sq-01';
  if (!session.currentColour) session.currentColour = 'black';

  // Keeps the rendered frameRig entity in lockstep with session, which is
  // the single source of truth — S5's picker (and anything else) only
  // ever needs to call session.selectFrame()/setColour(), never touch
  // frameRig directly.
  function syncFrameRig() {
    const frame = getFrame(session.currentFrame) || CATALOGUE[0];
    frameRigEl.setAttribute('procedural-frame', {
      shape: frame.shape,
      colour: session.currentColour,
      sunglasses: !!frame.sunglasses,
      tint: frame.tint || 'dark',
      image: frame.image || ''
    });
  }
  document.addEventListener('session:frameSelected', syncFrameRig);
  syncFrameRig();

  // The rendered frame is only relevant once the user is actually trying
  // frames on in S5 — showing it during S3/S4 would put glasses on their
  // face while the system is still supposed to be reading their bare
  // face shape, which is confusing and arguably biases what they think
  // "confirm" is confirming.
  frameRigEl.setAttribute('visible', false);
  document.addEventListener('router:change', (event) => {
    frameRigEl.setAttribute('visible', event.detail.to === 'S5');
  });

  function getSystem() {
    return sceneEl.systems && sceneEl.systems['mindar-face-system'];
  }

  function start() {
    if (started) return;
    const system = getSystem();
    if (!system) {
      console.error('[ar-engine] mindar-face-system is not ready yet — scene may still be loading');
      return;
    }
    system.start();
    started = true;
    layerEl.classList.add('is-active');
    document.dispatchEvent(new CustomEvent('ar:started'));
  }

  function stop() {
    if (!started) return;
    const system = getSystem();
    if (system) system.stop();
    started = false;
    layerEl.classList.remove('is-active');
    document.dispatchEvent(new CustomEvent('ar:stopped'));
  }

  return {
    start: start,
    stop: stop,
    get isStarted() { return started; }
  };
})();
