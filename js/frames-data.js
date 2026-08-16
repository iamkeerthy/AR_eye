/**
 * frames-data.js — the three lookup tables every other AR file reads from.
 *
 * GEOMETRY holds what procedural-frame.js needs to actually draw a shape
 * in Three.js: each shape is authored at a "natural" scale where 1 unit
 * corresponds to roughly 1mm (e.g. square.w = 0.052 lines up with
 * SPECS.square.lens = 52), which is what makes the width formulas below
 * work out before any real-world PD calibration is applied.
 *
 * SPECS holds the real optical numbers (millimetres) printed inside the
 * temple of an actual pair of glasses, e.g. 52-18-140. face-metrics.js
 * scales the rendered frame against these, not against GEOMETRY directly,
 * so the frame ends up at its true physical size.
 *
 * CATALOGUE is the 12 named products S5's picker UI is built from, each
 * one pointing at one of the 8 GEOMETRY/SPECS shapes above.
 */

window.GEOMETRY = {
  square:    { w: 0.052, h: 0.046, r: { tl: 0.009, tr: 0.009, br: 0.009, bl: 0.009 }, bridge: 0.017, rim: 0.0042, tilt: 0 },
  rectangle: { w: 0.056, h: 0.037, r: { tl: 0.006, tr: 0.006, br: 0.006, bl: 0.006 }, bridge: 0.017, rim: 0.0038, tilt: 0 },
  round:     { w: 0.049, h: 0.047, r: { tl: 0.023, tr: 0.023, br: 0.023, bl: 0.023 }, bridge: 0.019, rim: 0.0032, tilt: 0 },
  oval:      { w: 0.055, h: 0.042, r: { tl: 0.021, tr: 0.021, br: 0.021, bl: 0.021 }, bridge: 0.018, rim: 0.0034, tilt: 0 },
  wayfarer:  { w: 0.055, h: 0.044, r: { tl: 0.013, tr: 0.017, br: 0.010, bl: 0.010 }, bridge: 0.016, rim: 0.0055, tilt: 0.05 },
  cateye:    { w: 0.053, h: 0.041, r: { tl: 0.009, tr: 0.024, br: 0.013, bl: 0.009 }, bridge: 0.017, rim: 0.0046, tilt: 0.075 },
  aviator:   { w: 0.052, h: 0.049, r: { tl: 0.017, tr: 0.017, br: 0.024, bl: 0.024 }, bridge: 0.020, rim: 0.0028, tilt: 0 },
  oversized: { w: 0.063, h: 0.054, r: { tl: 0.015, tr: 0.015, br: 0.015, bl: 0.015 }, bridge: 0.016, rim: 0.0058, tilt: 0 }
};

window.SPECS = {
  square:    { lens: 52, bridge: 18, temple: 140 },
  rectangle: { lens: 54, bridge: 17, temple: 142 },
  round:     { lens: 47, bridge: 21, temple: 145 },
  oval:      { lens: 53, bridge: 19, temple: 140 },
  wayfarer:  { lens: 52, bridge: 18, temple: 145 },
  cateye:    { lens: 51, bridge: 17, temple: 140 },
  aviator:   { lens: 55, bridge: 14, temple: 140 },
  oversized: { lens: 58, bridge: 16, temple: 145 }
};

window.COLOURS = {
  black:       { hex: 0x1A1D1F, metalness: 0.15, roughness: 0.42, opacity: 1.0 },
  darkblue:    { hex: 0x1E2E4A, metalness: 0.18, roughness: 0.38, opacity: 1.0 },
  tortoise:    { hex: 0x6B4321, metalness: 0.12, roughness: 0.45, opacity: 1.0 },
  transparent: { hex: 0xC9D3CE, metalness: 0.02, roughness: 0.10, opacity: 0.42 },
  silver:      { hex: 0xB6BDC2, metalness: 0.92, roughness: 0.24, opacity: 1.0 },
  gold:        { hex: 0xB08B3A, metalness: 0.90, roughness: 0.28, opacity: 1.0 }
};

// Sunglasses lenses get a tint instead of the default near-transparent
// clear glass — see procedural-frame.js. No new geometry, just a
// different lens material.
window.SUNGLASS_TINTS = {
  dark:  { hex: 0x2A2A2A, opacity: 0.55 },
  brown: { hex: 0x4A3520, opacity: 0.5 }
};

/**
 * The 12-frame catalogue. Composition (3 square, 2 rectangle, 2 round, 1
 * each of the rest) mirrors the Phase 1 survey's shape-preference ranking
 * (square 37.1%, rectangle 25.2%, round 17.9%), not an arbitrary spread.
 * `shape` must exactly match a GEOMETRY/SPECS key — 'cateye', not
 * 'cat-eye' — or the recommender silently produces an empty list for
 * that shape.
 *
 * `image`, where present, is a REAL product photo (background removed —
 * see assets/frames/) and is what actually renders on the face:
 * js/procedural-frame.js builds a textured plane from it instead of
 * procedural rim/lens/bridge/temple geometry, sized to the same real-mm
 * target frameSpecWidthMm() gives a procedural frame, so PD-based fit
 * accuracy is unchanged. By explicit choice, this trades away true 3D
 * depth: a flat photo can't foreshorten/occlude correctly at extreme
 * head angles the way the procedural geometry did, though it's still a
 * child of the tracked face anchor, so it still moves and rotates with
 * head position/orientation.
 *
 * `colours` on an image-mode entry is deliberately ONE colour — the
 * photo is one fixed pixel image of one specific colourway, so offering
 * a multi-colour swatch that doesn't actually change the on-face render
 * would be misleading. Some of these colours differ from what this
 * frame listed before photos existed, because the photo is the source
 * of truth now, not the placeholder list that predated it.
 *
 * Three entries have no `image` and stay procedural: wf-01 and os-01
 * (nothing available was shaped like a wayfarer or an oversized round
 * frame), and av-01 (its photo is yellow, which isn't in this app's
 * colour palette at all — mislabelling it 'gold' or 'silver' would
 * misrepresent the product, so it kept the honest procedural render).
 */
window.CATALOGUE = [
  { id: 'sq-01', name: 'MINI Edge',         shape: 'square',    material: 'Plastic', colours: ['black'],       priceLKR: 4500, image: 'assets/frames/sq-01.png' },
  { id: 'sq-02', name: 'Heritage Browline', shape: 'square',    material: 'Mixed',   colours: ['black'],       priceLKR: 5200, image: 'assets/frames/sq-02.png' },
  { id: 'sq-03', name: 'Zevra Bold',        shape: 'square',    material: 'Plastic', colours: ['darkblue'],    priceLKR: 3900, image: 'assets/frames/sq-03.png' },
  { id: 'rc-01', name: 'Voyager Rectangle', shape: 'rectangle', material: 'Metal',   colours: ['black'],       priceLKR: 6100, image: 'assets/frames/rc-01.png' },
  { id: 'rc-02', name: 'Sable Rectangle',   shape: 'rectangle', material: 'Mixed',   colours: ['transparent'], priceLKR: 4700, image: 'assets/frames/rc-02.png' },
  { id: 'rn-01', name: 'Rose Gold Round',   shape: 'round',     material: 'Metal',   colours: ['gold'],        priceLKR: 5800, image: 'assets/frames/rn-01.png' },
  { id: 'rn-02', name: 'Ovalite Clear',     shape: 'round',     material: 'Plastic', colours: ['transparent'], priceLKR: 4200, image: 'assets/frames/rn-02.png' },
  { id: 'ov-01', name: 'Marble Oval',       shape: 'oval',      material: 'Mixed',   colours: ['tortoise'],    priceLKR: 4900, image: 'assets/frames/ov-01.png' },
  { id: 'wf-01', name: 'Wayfarer',          shape: 'wayfarer',  material: 'Plastic', colours: ['black', 'tortoise', 'darkblue'], priceLKR: 5400 },
  { id: 'ce-01', name: 'Slate Cat-eye',     shape: 'cateye',    material: 'Plastic', colours: ['transparent'], priceLKR: 5000, image: 'assets/frames/ce-01.png' },
  // Sunglasses: tint the lens material, no separate geometry — both stay
  // procedural (see the file-header note on av-01/os-01 above).
  { id: 'av-01', name: 'Aviator Sun',       shape: 'aviator',   material: 'Metal',   colours: ['gold', 'silver'], priceLKR: 7200, sunglasses: true, tint: 'dark' },
  { id: 'os-01', name: 'Oversized Sun',     shape: 'oversized', material: 'Plastic', colours: ['black', 'tortoise'], priceLKR: 6300, sunglasses: true, tint: 'brown' }
];

window.getFrame = function (id) {
  for (let i = 0; i < CATALOGUE.length; i++) {
    if (CATALOGUE[i].id === id) return CATALOGUE[i];
  }
  return null;
};

/**
 * The frame's natural (unscaled) built width, in the same "metre" units
 * GEOMETRY is authored in. This is the denominator in the PD scaling
 * formula — it's what the frame's rim geometry actually measures before
 * any calibration scale is applied to it.
 */
window.frameNaturalWidth = function (shape) {
  const g = GEOMETRY[shape] || GEOMETRY.square;
  return g.w * 2 + g.bridge + g.rim * 2;
};

/**
 * The frame's real total width in millimetres for a given size, read from
 * SPECS (lens, bridge) plus GEOMETRY's rim (the only place rim thickness
 * is defined — GEOMETRY's natural scale already lines up with real mm,
 * see the file header, so `rim * 1000` is a legitimate mm value).
 * S = spec lens - 2mm, M = spec lens, L = spec lens + 2mm.
 */
window.frameSpecWidthMm = function (shape, size) {
  const spec = SPECS[shape] || SPECS.square;
  const g = GEOMETRY[shape] || GEOMETRY.square;
  const sizeOffsetMm = size === 'S' ? -2 : size === 'L' ? 2 : 0;
  const lensMm = spec.lens + sizeOffsetMm;
  const rimMm = g.rim * 1000;
  return lensMm * 2 + spec.bridge + rimMm * 2;
};

/** The printed-on-the-temple spec string, e.g. "52-18-140", size-adjusted. */
window.frameSpecString = function (shape, size) {
  const spec = SPECS[shape] || SPECS.square;
  const sizeOffsetMm = size === 'S' ? -2 : size === 'L' ? 2 : 0;
  return `${spec.lens + sizeOffsetMm}-${spec.bridge}-${spec.temple}`;
};
