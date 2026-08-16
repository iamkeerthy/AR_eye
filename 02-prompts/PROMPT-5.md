# PROMPT 5 — Auto-Suggest + Try-On Studio

📖 முதல்ல: `01-system/PHASE-5-suggest-studio.md` + `APPENDIX-A-catalogue.md`

---

--- PROMPT START ---

Phase 5 of the virtual eyewear try-on. Phase 4 works: the system detects my face shape and I confirm it, which sets `session.faceShape.confirmed = true`.

**Phase 5 goal:** build S5, the try-on studio, where the confirmed face shape automatically drives what I am shown.

**Complete the catalogue in js/frames-data.js — twelve frames**

| id | name | shape | material | colours | Rs |
|---|---|---|---|---|---|
| sq-01 | Kandy Square | square | Plastic | black, darkblue, tortoise | 4500 |
| sq-02 | Studio Square | square | Mixed | black, silver | 5200 |
| sq-03 | Bold Square | square | Plastic | black, tortoise | 3900 |
| rc-01 | Lecture Hall | rectangle | Metal | silver, black, gold | 6100 |
| rc-02 | Slim Rectangle | rectangle | Mixed | black, transparent | 4700 |
| rn-01 | Reader Round | round | Metal | gold, silver, black | 5800 |
| rn-02 | Campus Round | round | Plastic | black, transparent | 4200 |
| ov-01 | Soft Oval | oval | Mixed | tortoise, black | 4900 |
| wf-01 | Wayfarer | wayfarer | Plastic | black, tortoise, darkblue | 5400 |
| ce-01 | Cat-eye | cateye | Plastic | black, tortoise | 5000 |
| av-01 | Aviator Sun | aviator | Metal | gold, silver | 7200 |
| os-01 | Oversized Sun | oversized | Plastic | black, tortoise | 6300 |

The last two are sunglasses — tint the lens material rather than building new geometry.

This composition is not arbitrary. It comes from my Phase 1 survey of 151 Sri Lankan undergraduates: square was the top shape preference at 37.1%, rectangle 25.2%, round 17.9%, and black was the dominant colour at 68.2%. Please keep the counts as listed, and make sure every frame includes black among its colours.

**js/recommender.js — the suggestion matrix**

| face shape | recommended geometries | one-line advice |
|---|---|---|
| oval | square, rectangle, wayfarer, aviator | Balanced proportions carry almost anything. |
| round | square, rectangle, wayfarer | Straight lines add definition and make the face read longer. |
| square | round, oval, aviator | Curved frames soften a strong jawline. |
| heart | round, cateye, wayfarer | Lighter lower rims balance a wider forehead against a narrower chin. |
| long | oversized, square, wayfarer | Deeper lenses break up the vertical line. |

The principle is contrast: a frame counterbalances the dominant geometry of the face rather than repeating it.

The geometry keys here must match the `shape` values in the catalogue exactly — `cateye`, not `cat-eye`. A silent mismatch produces an empty recommendation list, so please check both spellings against each other.

**S5 layout**

```
┌────────────┬──────────────────────────┬──────────────┐
│  SIZE      │                          │ Improve Fit  │
│  S [M] L   │      live camera         │ Get Face     │
│            │           +               │   Shape      │
│  COLOUR    │       the frame          │ Upload Image │
│  ● ● ● ●   │                          │ ♡ Favourites │
│  52-18-140 │           📷              │              │
└────────────┴──────────────────────────┴──────────────┘
│  Recommended for your OVAL face                       │
│  [▭][▭][▭][▭][▭] →              [ All frames ]        │
└───────────────────────────────────────────────────────┘
```

**The behaviour that matters most:** on entering S5, if `session.faceShape.confirmed` is true, then **without any user action**:
- the rail heading reads "Recommended for your OVAL face"
- only the matching frames are listed
- the first recommended frame is already on my face

The user should arrive and immediately see something chosen for them. They should not have to press anything to get the recommendation — that is the whole point of having confirmed their face shape a moment earlier.

If `confirmed` is somehow false, show the full catalogue with a prompt to run face shape detection instead.

**Left panel**
- Size S / M / L from Phase 3
- Colour swatches as circles, showing only the colours available for the selected frame. If the current colour is unavailable on a newly selected frame, fall back to that frame's first colour rather than failing.
- The optical spec displayed small in monospace, like `52-18-140`

**Right panel**
- **Improve Fit** → S2. Changing the PD and confirming must rescale the frame on my face immediately, and must not clear my confirmed face shape.
- **Get Face Shape** → S3, to measure again. A newly confirmed shape must update the recommendations.
- **Upload Image** → render the button but show a "coming soon" note when pressed. Static-image tracking is a separate pipeline and I do not have time for it now.
- **Favourites** → stores frame plus colour in `session.favourites`, showing a count.

**Capture button**, centred at the bottom. Composite the camera feed and the rendered frame into one canvas and download a PNG named like `tryon-oval-sq01-black.png`. This needs `preserveDrawingBuffer: true` and the capture must happen immediately after a render.

**State preservation.** Going S5 → S2 → S5, or S5 → S3 → S4 → S5, must not lose my selected frame, colour or size. All of it lives in `session`, so restore the interface from the session on every entry to S5 rather than keeping it in local variables that get reset.

Colour changes should update the material only — do not rebuild the geometry, or switching colours will stutter.

--- PROMPT END ---

---

## அப்புறம்

**முக்கியமான test:** Confirm பண்ணி S5 வந்ததும், **ஒண்ணும் அழுத்தாம** recommended frame ஏற்கனவே முகத்துல இருக்கணும் ✅ அது தான் உங்க core idea.
