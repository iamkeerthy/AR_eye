# PROMPT 4 — Face Shape + Confirm ⭐

📖 முதல்ல: `01-system/PHASE-4-face-shape-confirm.md` + `APPENDIX-B-face-shapes.md`

---

--- PROMPT START ---

Phase 4 of the virtual eyewear try-on. Phase 3 works: a frame renders on my live face at its true optical size, scaled from my declared pupillary distance.

**Phase 4 goal:** build screens S3 and S4 — face shape guidance, detection, and the confirmation step that is the centre of this system's design.

**S3 — Guidance, shown before the camera starts**

```
              GET MY FACE SHAPE

    ✓  Tie your hair back if needed
    ✓  If you're wearing glasses, take them off
    ✓  Position yourself square to the screen
    ✓  Stand in a bright environment

         ✗ [tilted head]    ✓ [square head]

                 [ Let's go ]
          Allow access to your webcam
```

Draw the two small side-profile head diagrams as **inline SVG** — one marked with a cross showing a tilted head, one marked with a tick showing a head square to the screen. Do not fetch any image.

These instructions are functional, not decorative. Hair over the forehead corrupts the forehead ratio, and a tilted head corrupts the length ratio, so detection accuracy depends directly on them.

"Let's go" starts the camera by calling `arEngine.start()`. This must be the first point in the whole application where the camera is requested.

**S4 — Detection and confirmation**

Add nine measurement anchors alongside 33 and 263: indices 10 (hairline), 152 (chin), 234 and 454 (cheek extremities), 172 and 397 (jaw sides), 21 and 251 (temple sides), 1 (nose tip).

Compute three scale-invariant ratios from their world positions:
```
lengthRatio   = distance(10, 152)  / distance(234, 454)
jawRatio      = distance(172, 397) / distance(234, 454)
foreheadRatio = distance(21, 251)  / distance(234, 454)
```
Dividing by cheek width is what makes these independent of how far I am from the camera.

Classify **in this order** — the ordering matters, because a long square face would otherwise be caught by the square rule first:
```
1.  lengthRatio > 1.52                          -> long
2.  jawRatio > 0.90  AND  lengthRatio < 1.32    -> square
3.  foreheadRatio > 0.96  AND  jawRatio < 0.79  -> heart
4.  lengthRatio < 1.26  AND  jawRatio < 0.88    -> round
5.  otherwise                                    -> oval
```

**Do not decide from a single frame.** Show "Hold still…" for about two seconds, classify roughly 30 consecutive frames, take the majority result, and compute a stability score as the winning count over the total. If stability falls below 0.60, say the detection was uncertain and suggest better light rather than presenting a shaky result confidently.

**Then the result:**

```
              YOU HAVE AN
                  OVAL
                  FACE

     Balanced proportions — most frame
          styles will suit you

       [ Yes, that's right ]
       [ Try again ]

    Geometric landmark ratios · stability 80%
```

- "Yes, that's right" sets `session.faceShape.confirmed = true` and routes to S5.
- "Try again" returns to S3, increments `session.faceShape.attempts`, and leaves `confirmed` false.
- Store the label, route, stability and attempt count in the session.

**Honesty requirement, and this one is not negotiable**

The result must always display which method produced it — "Geometric landmark ratios" when no trained model is present, or "VGG-16 (TensorFlow.js) · 87%" when one is. I will be examined on this system and it must be impossible for me to accidentally present the geometric heuristic as if it were the trained network.

**Model-ready wiring, for a model I have not trained yet**

Add `<script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.17.0/dist/tf.min.js"></script>` and create `js/classifier.js`:
- On startup, attempt `tf.loadLayersModel('models/faceshape_tfjs/model.json')`. A 404 is an **expected state**, not a failure — log it at info level and fall back to the geometric route silently.
- If the model does load, run a warm-up prediction on a zero tensor.
- To predict: capture the current video frame, take a centred square crop at about 86% of the shorter side, mirror it horizontally to match what I see, draw to a 224×224 canvas, then apply VGG-16 preprocessing — reverse RGB to BGR and subtract the ImageNet means `[103.939, 116.779, 123.68]`, with no division by 255.
- Class order must be `['heart','long','oval','round','square']`, alphabetical to match what Keras `flow_from_directory` produces. Comment that this must match the `class_indices` printed during training, because a mismatch silently mislabels every prediction.

**Why confirmation exists** — put this in a comment, because I will be asked. The confirmation rate gives me a real-world accuracy signal from my target population, independent of any held-out test set, and it means recommendations rest on something the user has actively agreed with rather than on an assertion the system made about them.

Add the three ratios to the debug readout alongside yaw and fps.

--- PROMPT END ---

---

## அப்புறம்

எப்பவும் "oval" வந்தா — console-ல மூணு ratio print பண்ணி, உங்க முகத்துக்கு என்ன வருதுன்னு பாத்து threshold tune பண்ணுங்க. `APPENDIX-B` பாருங்க.
