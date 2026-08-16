# PROMPT 3 — AR Engine ⭐

📖 முதல்ல: `01-system/PHASE-3-ar-engine.md` + `APPENDIX-A-catalogue.md`

⚠️ **மிக முக்கியமான phase.** இதுல மட்டும் நேரம் செலவழிங்க.

---

--- PROMPT START ---

Phase 3 of the virtual eyewear try-on. Phase 2 works: the user has chosen a pupillary distance and it is stored in `session.fitProfile.pdMm`.

**Phase 3 goal:** render a 3D spectacle frame onto my live face at its true optical size, derived from my declared pupillary distance.

This is the core of the system. Everything after it depends on this working.

**Libraries — this exact order, A-Frame first, or nothing will work**
```html
<script src="https://aframe.io/releases/1.4.2/aframe.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-face-aframe.prod.js"></script>
```
Wire the real load progress of these two scripts into the Phase 1 loading bar.

**Scene**
- `<a-scene mindar-face="autoStart: false; uiLoading: no; uiError: no; uiScanning: no" embedded vr-mode-ui="enabled: false" device-orientation-permission-ui="enabled: false">`
- `autoStart: false` matters. The camera must not start on page load — only when a later phase calls `sceneEl.systems['mindar-face-system'].start()` from inside a click handler. iOS Safari refuses `getUserMedia` unless it follows a direct user gesture.
- `<a-camera active="false" position="0 0 0">`, ambient light plus two directional lights.
- Eyewear anchor: `<a-entity id="anchor168" mindar-face-target="anchorIndex: 168">` containing `<a-entity id="frameRig" procedural-frame>`. **Anchor 168 is the bridge of the nose between the eyes — real spectacles sit there and this must not change.**
- Hidden measurement anchors at indices 33, 263, 10, 152, 234, 454, 172, 397, 21, 251 and 1. Phase 3 uses 33 and 263; Phase 4 uses the rest.
- Expose `start()` and `stop()` on an `ar-engine` module so later phases control the camera lifecycle.

**js/frames-data.js — three tables**

`GEOMETRY`, eight shapes, Three.js units in metres, each with `w`, `h`, `r: {tl,tr,br,bl}`, `bridge`, `rim`, `tilt`:

| shape | w | h | radii | bridge | rim | tilt |
|---|---|---|---|---|---|---|
| square | 0.052 | 0.046 | all 0.009 | 0.017 | 0.0042 | 0 |
| rectangle | 0.056 | 0.037 | all 0.006 | 0.017 | 0.0038 | 0 |
| round | 0.049 | 0.047 | all 0.023 | 0.019 | 0.0032 | 0 |
| oval | 0.055 | 0.042 | all 0.021 | 0.018 | 0.0034 | 0 |
| wayfarer | 0.055 | 0.044 | .013/.017/.010/.010 | 0.016 | 0.0055 | 0.05 |
| cateye | 0.053 | 0.041 | .009/.024/.013/.009 | 0.017 | 0.0046 | 0.075 |
| aviator | 0.052 | 0.049 | .017/.017/.024/.024 | 0.020 | 0.0028 | 0 |
| oversized | 0.063 | 0.054 | all 0.015 | 0.016 | 0.0058 | 0 |

`SPECS`, the real optical dimensions in millimetres, used for the scaling:

| shape | lens | bridge | temple |
|---|---|---|---|
| square | 52 | 18 | 140 |
| rectangle | 54 | 17 | 142 |
| round | 47 | 21 | 145 |
| oval | 53 | 19 | 140 |
| wayfarer | 52 | 18 | 145 |
| cateye | 51 | 17 | 140 |
| aviator | 55 | 14 | 140 |
| oversized | 58 | 16 | 145 |

These are the numbers printed inside the temple of real spectacles, written as `52-18-140`.

`COLOURS`, six entries with hex, metalness, roughness, opacity: black `0x1A1D1F` / .15 / .42 / 1.0 · darkblue `0x1E2E4A` / .18 / .38 / 1.0 · tortoise `0x6B4321` / .12 / .45 / 1.0 · transparent `0xC9D3CE` / .02 / .10 / 0.42 · silver `0xB6BDC2` / .92 / .24 / 1.0 · gold `0xB08B3A` / .90 / .28 / 1.0. Materials with opacity below 1 need `transparent: true` set as well or they render solid.

Start with one square frame; Phase 5 adds the full catalogue.

**js/procedural-frame.js — build the geometry in Three.js at run time**

Do not load any `.glb` and do not fetch any external 3D asset.

- Write a helper returning a rounded-rectangle path with four independently controllable corner radii, built from `moveTo`, `lineTo` and `quadraticCurveTo`.
- Per lens: outer path as `THREE.Shape`, inner path inset by the rim thickness as `THREE.Path`, push the inner into `shape.holes`, then `ExtrudeGeometry` with `depth: 0.005` and `bevelEnabled: false`. That ring is the rim.
- Add a near-transparent `ShapeGeometry` of the inner path as the lens.
- Add a bridge, a hinge block each side, and a temple arm each side running backward toward the ears.
- Apply `tilt` as a Z rotation per lens, mirrored so the pair stays symmetrical.
- Dispose old geometries and materials before rebuilding, or frame switching in Phase 5 will leak memory and drop the frame rate.
- Rebuild only when shape or colour changes. Scale, position and offsets update without a rebuild.

**js/face-metrics.js — the scaling, and this is the part that matters most**

Every frame:
1. Read the world positions of anchors 33 and 263 and measure the distance between them. This is the outer-canthal span.
2. Convert to a pupillary span: `pdWorld = span / OUTER_CANTHAL_TO_PD`, where `OUTER_CANTHAL_TO_PD = 1.12`. Landmarks 33 and 263 are the outer corners of the eyes, while pupillary distance is measured between pupil centres, so the outer span is about 12% wider. Define this as a named constant with that explanation in a comment — I will need to tune it if the fit is off.
3. `mmPerWorldUnit = session.fitProfile.pdMm / pdWorld`
4. From `SPECS`, compute the frame's real total width in millimetres: `(lens × 2) + bridge + (rim × 2)`.
5. Scale the frame so its rendered width equals that real width.

Smooth the measured span across frames, something like `smooth = smooth * 0.82 + measured * 0.18`, or the frame will jitter visibly.

The consequence, and the way to check it works: moving closer to or further from the camera must **not** change how large the frame appears relative to my face. Only changing the declared PD should.

Also track: whether tracking is currently locked, the rendered frame rate, and the head yaw read from the world quaternion of `#anchor168`, keeping the largest absolute yaw seen during the session.

**Size S / M / L**

Not a free slider — real optical sizing. S is the spec lens width minus 2mm, M is the spec, L is the spec plus 2mm. Default M, stored in `session.currentSize`.

**A small debug readout in a corner**, monospace, semi-transparent:
```
TRACKING  LOCKED
PD (mm)   64
mm/unit   1240.5
YAW       +12°
FPS       38
```
This is not decoration. I have to report frame rate and the yaw angle at which tracking fails in my research report, and `mm/unit` is how I verify the scaling is actually working rather than guessing.

For now, trigger `start()` from a temporary button so I can test. Phase 4 moves it behind the "Let's go" control.

After building, tell me which constant to adjust first if the frame comes out too wide, too narrow, sunken into my face, or sitting too high.

--- PROMPT END ---

---

## அப்புறம்

**முக்கியமான test:** camera-க்கு கிட்ட போங்க, தூர போங்க. கண்ணாடி முகத்தோட **விகிதத்துல ஒரே அளவா** இருக்கணும். அப்படி இருந்தா PD scaling சரி ✅

PD 54 vs 74 — வித்தியாசம் தெரியணும்.
