/**
 * face-scan-points.js — the 32-point semantic map + edge list for the
 * Face Scan panel (js/face-scan-panel.js).
 *
 * Indices are MediaPipe FaceMesh 468-point indices, which is the model
 * MindAR (js/ar-engine.js) bundles internally — confirmed by inspecting
 * the actual shipped mindar-face-aframe bundle, and cross-checked
 * against tensorflow/tfjs-models' official constants.ts (the canonical
 * FACEMESH_* connection arrays Google publishes). Several of these
 * indices are the exact same ones already used for anchors in
 * index.html (168, 152, 234/454, 172/397, 10, 21/251, 33/263) — this
 * file doesn't introduce a second source of truth for those, it just
 * reuses the same verified numbers.
 *
 * CONFIDENCE NOTES (read before trusting a point blindly):
 *   - chin, the jaw/cheekbone/temple/forehead pairs, both eye outer
 *     corners, both mouth corners, lipTop, lipBottom and nasion: all
 *     verified directly against Google's official FACEMESH_FACE_OVAL,
 *     FACEMESH_LIPS, FACEMESH_LEFT_EYE and FACEMESH_RIGHT_EYE connection
 *     arrays.
 *   - the six brow points: MediaPipe's eyebrow contour is two parallel
 *     rows with no single officially-labelled "peak" point — these are a
 *     reasonable single-point-per-position pick, not an official label.
 *   - alarL/alarR (nostril): moderate-confidence community value, not
 *     independently verified against an official source.
 *   - eyeCenterL/eyeCenterR: NOT a real landmark — computed as the
 *     midpoint of the matching inner/outer corner in
 *     face-scan-normalise.js, not sampled from the tracker.
 *   - noseTip=1: MediaPipe's own documentation disagrees with itself
 *     across versions (older docs say 1, newer 478-point docs say 4).
 *     Kept at 1 for consistency with this project's existing anchor1,
 *     not because 1 is more "correct" than 4.
 */

window.FACE_SCAN_POINTS = {
  // CONTOUR (9)
  chin: 152,
  jawAngleL: 172,
  jawAngleR: 397,
  jawMidL: 58,
  jawMidR: 365,
  cheekboneL: 234,
  cheekboneR: 454,
  templeL: 127,
  templeR: 356,

  // FOREHEAD (3)
  foreheadC: 10,
  foreheadL: 21,
  foreheadR: 251,

  // BROWS (6) — approximated, see file header
  browInnerL: 285,
  browPeakL: 334,
  browOuterL: 276,
  browInnerR: 55,
  browPeakR: 105,
  browOuterR: 46,

  // EYES (6) — eyeCenter* are computed midpoints, not real landmarks
  eyeInnerL: 362,
  eyeOuterL: 263,
  eyeCenterL: null,
  eyeInnerR: 133,
  eyeOuterR: 33,
  eyeCenterR: null,

  // NOSE (4)
  nasion: 168,
  noseTip: 1, // see confidence note above — disputed in MediaPipe's own docs
  alarL: 358, // approximated
  alarR: 129, // approximated

  // MOUTH (4)
  mouthCornerL: 291,
  mouthCornerR: 61,
  lipTop: 13,
  lipBottom: 14
};

/**
 * Edge list as [pointNameA, pointNameB] pairs, grouped to match the
 * animation phases in face-scan-panel.js (each group fades/draws in
 * together during the CONNECT phase).
 */
window.FACE_SCAN_EDGES = {
  jawline: [
    ['chin', 'jawAngleL'], ['jawAngleL', 'jawMidL'], ['jawMidL', 'cheekboneL'],
    ['chin', 'jawAngleR'], ['jawAngleR', 'jawMidR'], ['jawMidR', 'cheekboneR']
  ],
  forehead: [
    ['foreheadL', 'foreheadC'], ['foreheadC', 'foreheadR']
  ],
  sides: [
    ['templeL', 'cheekboneL'], ['templeL', 'foreheadL'],
    ['templeR', 'cheekboneR'], ['templeR', 'foreheadR']
  ],
  browL: [
    ['browInnerL', 'browPeakL'], ['browPeakL', 'browOuterL']
  ],
  browR: [
    ['browInnerR', 'browPeakR'], ['browPeakR', 'browOuterR']
  ],
  eyeL: [
    ['eyeInnerL', 'eyeCenterL'], ['eyeCenterL', 'eyeOuterL']
  ],
  eyeR: [
    ['eyeInnerR', 'eyeCenterR'], ['eyeCenterR', 'eyeOuterR']
  ],
  nose: [
    ['nasion', 'noseTip'], ['noseTip', 'alarL'], ['noseTip', 'alarR']
  ],
  mouth: [
    ['mouthCornerL', 'lipTop'], ['lipTop', 'mouthCornerR'],
    ['mouthCornerR', 'lipBottom'], ['lipBottom', 'mouthCornerL']
  ],
  // Cross-face structural edges so it reads as a mesh, not an outline.
  structural: [
    ['cheekboneL', 'cheekboneR'], ['jawAngleL', 'jawAngleR'],
    ['foreheadC', 'nasion'], ['noseTip', 'chin']
  ]
};

// The order groups pop in during DETECT/CONNECT — nose -> eyes -> brows
// -> forehead -> cheekbones -> jawline -> mouth, per spec.
window.FACE_SCAN_NODE_ORDER = [
  'noseTip', 'nasion', 'alarL', 'alarR',
  'eyeInnerL', 'eyeCenterL', 'eyeOuterL', 'eyeInnerR', 'eyeCenterR', 'eyeOuterR',
  'browInnerL', 'browPeakL', 'browOuterL', 'browInnerR', 'browPeakR', 'browOuterR',
  'foreheadL', 'foreheadC', 'foreheadR',
  'cheekboneL', 'cheekboneR',
  'jawAngleL', 'jawMidL', 'jawAngleR', 'jawMidR', 'templeL', 'templeR', 'chin',
  'mouthCornerL', 'mouthCornerR', 'lipTop', 'lipBottom'
];

window.FACE_SCAN_EDGE_GROUP_ORDER = ['nose', 'eyeL', 'eyeR', 'browL', 'browR', 'forehead', 'sides', 'structural', 'jawline', 'mouth'];

/**
 * Point name -> DOM id of the mindar-face-target anchor entity that
 * tracks it (see index.html). 12 of these reuse anchors that already
 * existed for Phase 3/4 (168, 33, 263, 10, 152, 234, 454, 172, 397, 21,
 * 251, 1); the other 18 are new, added purely for this panel. Reading
 * live positions this way (object3D.getWorldPosition, same as
 * face-metrics.js already does) reuses a pattern already proven to work
 * in this app, rather than calling MindAR's internal
 * controller.getLandmarkMatrix() directly — that method returns a raw
 * transform matrix whose exact layout I was not able to verify safely
 * from the minified bundle alone, so I chose the lower-risk path.
 * eyeCenterL/eyeCenterR have no anchor — they're computed in
 * face-scan-normalise.js.
 */
window.FACE_SCAN_ANCHOR_IDS = {
  chin: 'anchor152',
  jawAngleL: 'anchor172',
  jawAngleR: 'anchor397',
  jawMidL: 'anchorJawMidL',
  jawMidR: 'anchorJawMidR',
  cheekboneL: 'anchor234',
  cheekboneR: 'anchor454',
  templeL: 'anchorTempleL',
  templeR: 'anchorTempleR',

  foreheadC: 'anchor10',
  foreheadL: 'anchor21',
  foreheadR: 'anchor251',

  browInnerL: 'anchorBrowInnerL',
  browPeakL: 'anchorBrowPeakL',
  browOuterL: 'anchorBrowOuterL',
  browInnerR: 'anchorBrowInnerR',
  browPeakR: 'anchorBrowPeakR',
  browOuterR: 'anchorBrowOuterR',

  eyeInnerL: 'anchorEyeInnerL',
  eyeOuterL: 'anchor263',
  eyeInnerR: 'anchorEyeInnerR',
  eyeOuterR: 'anchor33',

  nasion: 'anchor168',
  noseTip: 'anchor1',
  alarL: 'anchorAlarL',
  alarR: 'anchorAlarR',

  mouthCornerL: 'anchorMouthCornerL',
  mouthCornerR: 'anchorMouthCornerR',
  lipTop: 'anchorLipTop',
  lipBottom: 'anchorLipBottom'
};
