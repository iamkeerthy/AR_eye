# PROMPT 6 — Feedback + Deploy

📖 முதல்ல: `01-system/PHASE-6-feedback-deploy.md`

கடைசி phase 🏁

---

--- PROMPT START ---

Phase 6, the final phase of the virtual eyewear try-on. Phase 5 works: confirming my face shape automatically surfaces the frames that suit it, and I can try them on and change colours.

**Phase 6 goal:** collect the acceptance data the research depends on, and make the system deployable.

**S6 — a Technology Acceptance Model instrument, fourteen statements on a five-point Likert scale**

Perceived Usefulness (PU1–PU4)
1. Using this AR try-on would help me choose eyewear more effectively.
2. This system would save me time compared with visiting a shop.
3. This system would reduce my uncertainty about how frames look on me.
4. Overall, I find this system useful for selecting eyewear.

Perceived Ease of Use (PEOU1–PEOU4)
5. Learning to operate this system was easy for me.
6. I found the interface clear and understandable.
7. It took little effort to try on different frames.
8. I would find this system easy to use regularly.

Attitude Toward Use (ATT1–ATT3)
9. Using this AR system is a good idea.
10. I like the experience of trying frames virtually.
11. Trying eyewear this way is pleasant.

Behavioural Intention (BI1–BI3)
12. I intend to use an AR try-on next time I buy eyewear.
13. I would recommend this system to other students.
14. I would prefer this over visiting a physical shop.

Group them under their construct names. Add an optional free-text field asking what would stop them using it.

**Validation:** if any statement is unanswered, do not submit. Mark every missing one visually, scroll to the first, and state how many remain. No `alert()`.

**Stop the camera when S6 is entered** — battery and privacy both.

**Each saved record carries, alongside the fourteen answers:**

| field | why |
|---|---|
| timestamp, sessionStart | ordering |
| fitSource, pdMm | how many students knew their own PD, and the PD distribution in my cohort |
| faceShape | which shapes occurred |
| **shapeConfirmed** | whether the user accepted the detection |
| shapeAttempts | how many times they pressed "Try again" |
| stability | how stable the detection was |
| classifierRoute | geometric or cnn |
| framesTried, coloursTried, favourites | engagement |
| fps | performance evidence |
| maxYawObserved | the largest head rotation tracking survived |

`shapeConfirmed` is the most valuable field in the whole dataset. Across participants it gives me a real-world accuracy rate for the classifier, measured on my actual target population rather than on a held-out test set. Please make sure it is recorded on every record, including the ones where the user pressed "Try again" several times first.

**Storage and export**
- Append records to an array in `localStorage`. No server and no database — this runs at a university with no hosting budget.
- A "Download all responses" button producing a CSV with a header row and one row per response, escaping commas and quotes correctly, and prefixed with a UTF-8 BOM so Excel opens it cleanly.
- Wrap all storage access in try/catch — Safari private browsing throws on `localStorage`.

**S7 — completion screen** summarising the session: face shape read, whether it was confirmed, frames tried, favourites saved, and how many responses are now stored on this device. Offer "Run it again" and the CSV download.

**Finally, write DEPLOY.md** covering:
- GitHub Pages with the exact git commands and the Pages settings
- The Netlify drag-and-drop alternative
- Why HTTPS is mandatory: `getUserMedia` is blocked on plain HTTP except on localhost, so phone testing is impossible without it
- A warning that responses live in one browser on one device, so all sessions should run on the same device and the CSV must be exported before clearing site data
- A note to clear test responses before collecting real data

--- PROMPT END ---

---

## அப்புறம்

`PHASE-6`-ல demo day checklist இருக்கு.

**Screen recording கண்டிப்பா எடுங்க** 🎬 முடிஞ்சது! 🎉
