/**
 * recommender.js — the suggestion matrix S5 auto-selects from.
 *
 * Rule-based, not learned: each face shape maps to the frame geometries
 * that *contrast* with it (a rule grounded in optical styling practice),
 * not the ones that repeat its own dominant lines. The geometry keys
 * here are checked against frames-data.js's own keys at load time below
 * — a silent spelling mismatch (e.g. 'cat-eye' vs 'cateye') would
 * otherwise just produce an empty recommendation list with no error.
 */

(function () {
  'use strict';

  const MATRIX = {
    oval:   { shapes: ['square', 'rectangle', 'wayfarer', 'aviator'], advice: 'Balanced proportions carry almost anything.' },
    round:  { shapes: ['square', 'rectangle', 'wayfarer'], advice: 'Straight lines add definition and make the face read longer.' },
    square: { shapes: ['round', 'oval', 'aviator'], advice: 'Curved frames soften a strong jawline.' },
    heart:  { shapes: ['round', 'cateye', 'wayfarer'], advice: 'Lighter lower rims balance a wider forehead against a narrower chin.' },
    long:   { shapes: ['oversized', 'square', 'wayfarer'], advice: 'Deeper lenses break up the vertical line.' }
  };

  const recommender = {};
  window.recommender = recommender;

  recommender.shapesFor = function (faceShapeLabel) {
    const entry = MATRIX[faceShapeLabel];
    return entry ? entry.shapes : [];
  };

  recommender.adviceFor = function (faceShapeLabel) {
    const entry = MATRIX[faceShapeLabel];
    return entry ? entry.advice : '';
  };

  /** Catalogue frames whose `shape` is recommended for this face shape. */
  recommender.recommendedFrames = function (faceShapeLabel) {
    const shapes = recommender.shapesFor(faceShapeLabel);
    if (shapes.length === 0) return [];
    return CATALOGUE.filter(function (frame) {
      return shapes.indexOf(frame.shape) !== -1;
    });
  };

  // Self-check: every geometry key named in the matrix must exist in
  // GEOMETRY/SPECS (frames-data.js) and be used by at least one
  // catalogue entry, or that branch of the matrix silently recommends
  // nothing. Runs once at load time so a spelling mismatch shows up in
  // the console immediately instead of as a mysteriously empty rail.
  Object.keys(MATRIX).forEach(function (faceShape) {
    MATRIX[faceShape].shapes.forEach(function (shapeKey) {
      if (!GEOMETRY[shapeKey] || !SPECS[shapeKey]) {
        console.error(`[recommender] "${shapeKey}" in the ${faceShape} rule does not match any GEOMETRY/SPECS key`);
      } else if (!CATALOGUE.some(function (f) { return f.shape === shapeKey; })) {
        console.warn(`[recommender] no catalogue frame uses shape "${shapeKey}" (recommended for ${faceShape})`);
      }
    });
  });
})();
