/**
 * session.js — the single source of truth for the whole app.
 *
 * Every screen reads from window.session instead of holding its own copy of
 * state. That's what lets a user bounce S5 -> S2 -> S5 (or any other detour)
 * without losing their selected frame, colour or size: nothing is ever
 * stored in a screen's local variables, only here.
 *
 * Mutations go through the helper functions below rather than being written
 * directly, so that a DOM CustomEvent always fires alongside the change.
 * Screens listen for these events instead of polling session on a timer.
 */

window.session = {
  startedAt: null,

  fitProfile: {
    source: null, // 'preset' | 'manual'
    pdMm: null    // pupillary distance in millimetres
  },

  faceShape: {
    label: null,       // e.g. 'oval', set by detection (Phase 4)
    confirmed: false,  // true only once the user has actively confirmed it
    route: null,       // 'geometric' | 'cnn'
    confidence: null,
    stability: null,
    attempts: 0
  },

  favourites: [],       // array of frame ids
  framesTried: new Set(),
  coloursTried: new Set(),

  currentFrame: null,
  currentColour: null,
  currentSize: 'M'
};

session.startedAt = new Date().toISOString();

/**
 * Fires a CustomEvent on `document` carrying a snapshot of the relevant
 * session slice. Screens attach listeners for these instead of re-reading
 * session on an interval.
 */
function fireSessionEvent(name, detail) {
  document.dispatchEvent(new CustomEvent(name, { detail }));
}

/**
 * Records how the user's fit was determined (preset gender average, or a
 * manually entered PD) and the resulting pupillary distance in mm.
 * This unlocks the S2 -> S3 router guard.
 */
session.setFitProfile = function (source, pdMm) {
  this.fitProfile.source = source;
  this.fitProfile.pdMm = pdMm;
  fireSessionEvent('session:fitProfile', { ...this.fitProfile });
};

/**
 * Records a freshly detected face shape (Phase 4). A new detection always
 * resets `confirmed` to false — a previous confirmation must not silently
 * carry over to a different detected shape, since the S4 -> S5 guard exists
 * specifically to make confirmation an active, per-detection choice.
 */
session.setFaceShape = function (label, opts = {}) {
  this.faceShape.label = label;
  this.faceShape.confirmed = false;
  this.faceShape.route = opts.route ?? this.faceShape.route;
  this.faceShape.confidence = opts.confidence ?? null;
  this.faceShape.stability = opts.stability ?? null;
  this.faceShape.attempts += 1;
  fireSessionEvent('session:faceShape', { ...this.faceShape });
};

/**
 * The one action that unlocks S4 -> S5. Refuses to confirm a shape that was
 * never detected in the first place (nothing to confirm).
 */
session.confirmFaceShape = function () {
  if (!this.faceShape.label) {
    console.warn('[session] confirmFaceShape() called with no detected label — ignoring');
    return;
  }
  this.faceShape.confirmed = true;
  fireSessionEvent('session:faceShapeConfirmed', { ...this.faceShape });
};

/**
 * Selects a catalogue frame (and optionally its colour) as the one
 * currently rendered. Also records the pick in framesTried/coloursTried
 * so Phase 6 can report genuine try-on breadth, not just the final
 * choice. ar-engine.js listens for this event to sync the actual
 * rendered frameRig entity — this function only touches session state.
 */
session.selectFrame = function (frameId, colourKey) {
  this.currentFrame = frameId;
  this.framesTried.add(frameId);
  if (colourKey) {
    this.currentColour = colourKey;
    this.coloursTried.add(colourKey);
  }
  fireSessionEvent('session:frameSelected', { frameId: this.currentFrame, colour: this.currentColour });
};

/** Colour-only change on the current frame — same event, no shape/geometry implied. */
session.setColour = function (colourKey) {
  this.currentColour = colourKey;
  this.coloursTried.add(colourKey);
  fireSessionEvent('session:frameSelected', { frameId: this.currentFrame, colour: this.currentColour });
};

/** S / M / L — a real optical size (spec lens width ± 2mm), not a free slider. */
session.setSize = function (size) {
  this.currentSize = size;
  fireSessionEvent('session:sizeChanged', { size: this.currentSize });
};

/**
 * Restarts the session for the next participant to sit down at the same
 * device. Mutates the existing session object in place (never replaces
 * window.session) so every other module's reference to it stays valid.
 * Re-selecting a default frame at the end (rather than leaving it null)
 * both gives the next participant something on their face immediately
 * and fires the event ar-engine.js needs to actually re-sync frameRig.
 */
session.reset = function () {
  this.startedAt = new Date().toISOString();
  this.fitProfile.source = null;
  this.fitProfile.pdMm = null;
  this.faceShape.label = null;
  this.faceShape.confirmed = false;
  this.faceShape.route = null;
  this.faceShape.confidence = null;
  this.faceShape.stability = null;
  this.faceShape.attempts = 0;
  this.favourites = [];
  this.framesTried = new Set();
  this.coloursTried = new Set();
  this.currentSize = 'M';
  // Set directly rather than via selectFrame(), which would add this
  // starting default into the freshly-cleared framesTried/coloursTried —
  // it's a fallback for the next participant, not something anyone has
  // actually tried yet.
  this.currentFrame = 'sq-01';
  this.currentColour = 'black';
  fireSessionEvent('session:reset', {});
  fireSessionEvent('session:frameSelected', { frameId: this.currentFrame, colour: this.currentColour });
};

/**
 * Adds or removes a frame id from favourites.
 */
session.toggleFavourite = function (frameId) {
  const index = this.favourites.indexOf(frameId);
  const isNowFavourite = index === -1;

  if (isNowFavourite) {
    this.favourites.push(frameId);
  } else {
    this.favourites.splice(index, 1);
  }

  fireSessionEvent('session:favourites', {
    favourites: [...this.favourites],
    frameId,
    isFavourite: isNowFavourite
  });
};
