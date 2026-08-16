# PROMPT 2 — Improve Fit

📖 முதல்ல: `01-system/PHASE-2-improve-fit.md`

---

--- PROMPT START ---

Phase 2 of the virtual eyewear try-on. Phase 1 works: seven screens, a router with guards, and a `session` state object.

**Phase 2 goal:** build screen S2, "Improve Fit", which captures the user's pupillary distance before any try-on happens.

**Layout of S2, centred on a dark background**

```
                IMPROVE FIT

   To guarantee a try-on with a perfect size,
                please choose:

          [ WOMAN ]        [ MAN ]

          ───────── OR ─────────

       Select your pupillary distance

                [ Choose ▾ ]

                [ Confirm ]
```

**Two routes to the same value**

| user action | stored |
|---|---|
| presses WOMAN | `pdMm: 62`, `source: 'preset'` |
| presses MAN | `pdMm: 64`, `source: 'preset'` |
| picks from the dropdown | that value in mm, `source: 'manual'` |

The dropdown runs from 5.4 cm to 7.4 cm in 0.1 cm steps, twenty-one options, each labelled like `6.4 cm (64 mm)`. Store millimetres in the session always; centimetres are for display only.

62mm and 64mm are population-average interpupillary distances for adult women and men. Add a small line under the presets saying so, and inviting anyone who knows their measured PD to choose it below instead. I would rather be honest that the presets are an approximation than imply a measurement I have not taken.

**Behaviour**
- Confirm stays disabled until one route or the other has been chosen.
- Choosing a preset clears any dropdown selection, and choosing from the dropdown clears the preset highlight. The two are mutually exclusive and the interface must make that obvious.
- Confirm writes to `session.fitProfile` and routes to S3.
- Fully operable by keyboard alone: Tab to reach every control, Enter or Space to activate.

**Returning to this screen**

In Phase 5 the user will be able to come back here from the try-on studio to adjust their fit. So:
- On entering S2, restore the interface from `session.fitProfile` — the previously chosen preset or dropdown value must already be selected.
- Changing the value and confirming must fire the session event so the try-on can rescale immediately.
- Changing the fit profile must **not** clear `session.faceShape`. They are independent, and losing a confirmed face shape because someone adjusted their PD would be a bug.

Explain briefly in a comment why the pupillary distance is being collected at all: it is the reference measurement that lets Phase 3 convert on-screen pixels into real-world millimetres, so frames can be rendered at their true optical dimensions rather than an arbitrary scale.

--- PROMPT END ---

---

## அப்புறம்

Console-ல: `session.fitProfile` → `{source:'manual', pdMm:68}` மாதிரி வரணும்.
