# PROMPT 1 — Shell + Loading Screen

📖 முதல்ல: `01-system/PHASE-1-shell-loading.md`

---

--- PROMPT START ---

I am building a browser-based augmented reality virtual eyewear try-on for my final-year research project at Uva Wellassa University (course unit IIT 474-6). I will build it across six phases. This is Phase 1.

**Phase 1 goal:** the application shell — a branded loading screen, a screen router, and the session state object that every later phase depends on.

No camera in this phase.

Create:
```
index.html
css/style.css
js/session.js
js/router.js
js/app.js
```

**index.html — seven screens, only one visible at a time**

| id | purpose |
|---|---|
| `S1` | Loading |
| `S2` | Improve Fit |
| `S3` | Face shape instructions |
| `S4` | Detection and confirmation |
| `S5` | Try-on studio |
| `S6` | Feedback questionnaire |
| `S7` | Session complete |

Build S1 fully. Leave S2 to S7 as empty placeholder sections with just a heading — later phases fill them in.

**S1 — Loading screen**
- Centred "Loading AR…" with a horizontal progress bar underneath
- Below that, smaller: "Powered by"
- Below that: "IIT 474-6 · Uva Wellassa University" and on the next line "UWU/IIT/21/005 · UWU/IIT/21/039 · UWU/IIT/21/042"
- Dark background, subtle texture, calm and technical rather than flashy

The progress bar must reflect real loading progress. In Phase 3 it will track the A-Frame and MindAR script loads. For now, drive it from `document.readyState` and any assets present, and structure the code so a real progress source can be plugged in later. Do not fake a fixed three-second animation — I will be asked about this.

**js/session.js — the state object every screen reads**

```js
window.session = {
  startedAt: null,
  fitProfile: { source: null, pdMm: null },
  faceShape:  { label: null, confirmed: false, route: null,
                confidence: null, stability: null, attempts: 0 },
  favourites: [],
  framesTried: new Set(),
  coloursTried: new Set(),
  currentFrame: null,
  currentColour: null,
  currentSize: 'M'
};
```

Add small helper functions to set the fit profile, set and confirm the face shape, and toggle a favourite. Every mutation should fire a DOM CustomEvent so screens can react without polling.

**js/router.js — screen navigation with guards**

`router.go(id)` hides all screens and shows the requested one, and must enforce:

| transition | guard |
|---|---|
| S2 → S3 | blocked unless `session.fitProfile.pdMm` is set |
| S4 → S5 | blocked unless `session.faceShape.confirmed === true` |

If a guarded transition is refused, log a clear reason to the console rather than failing silently. Fire an event on every screen change so screens can run enter and exit logic.

The `S4 → S5` guard is the central rule of this system: recommendations are only shown once the user has actively confirmed the detected face shape. Nothing may bypass it.

**Also important:** moving from S5 back to S2 or S3 and then returning to S5 must not lose the user's selected frame, colour or size. That state lives in `session`, so restore the interface from it on every screen entry rather than holding it in local variables.

**css/style.css**
- Dark, calm, instrument-like. One accent colour used sparingly.
- Works down to 380px width. Visible keyboard focus rings. Respects `prefers-reduced-motion`.
- Plain CSS only — no framework, no build step.

**Whole-project constraints, please follow in every phase:**
- Plain HTML, CSS and vanilla JavaScript. No React, no bundler, no npm.
- No `alert()` anywhere — show messages in the interface.
- Comment anything non-obvious, especially the router guards.

After creating the files, give me the exact terminal command to serve the folder, and remind me why opening `index.html` directly will break the camera in later phases.

--- PROMPT END ---

---

## அப்புறம்

Console-ல இதை test பண்ணுங்க:
```js
session                    // object வரணும்
router.go('S5')            // S5 screen வரணும்
session.faceShape.confirmed = false; router.go('S5')   // block ஆகணும் ✓
```
