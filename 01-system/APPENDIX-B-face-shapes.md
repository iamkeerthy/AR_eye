# APPENDIX B — Face Shape Detection

Phase 4-ல இதை reference-ஆ use பண்ணுங்க.

---

## Landmark indices (MediaPipe 468-point mesh, MindAR use பண்ணுறது)

| index | இடம் | எதுக்கு |
|---|---|---|
| **168** | மூக்கு பாலம், கண்ணுக்கு நடு | ⭐ கண்ணாடி anchor |
| 33 | வலது கண் வெளி ஓரம் | PD அளவு |
| 263 | இடது கண் வெளி ஓரம் | PD அளவு |
| 133 | வலது கண் உள் ஓரம் | fine alignment |
| 362 | இடது கண் உள் ஓரம் | fine alignment |
| 10 | நெத்தி மேல் (hairline) | முக நீளம் |
| 152 | முகவாய் கீழ் (chin) | முக நீளம் |
| 234 | வலது கன்னம் | முக அகலம் |
| 454 | இடது கன்னம் | முக அகலம் |
| 172 | வலது தாடை | தாடை அகலம் |
| 397 | இடது தாடை | தாடை அகலம் |
| 21 | வலது நெத்தி ஓரம் | நெத்தி அகலம் |
| 251 | இடது நெத்தி ஓரம் | நெத்தி அகலம் |
| 1 | மூக்கு நுனி | depth reference |

---

## மூணு ratio

எல்லாம் **÷ கன்ன அகலம்** — அதனால camera தூரம் பாதிக்காது (scale-invariant) ✅

```
lengthRatio   = dist(10, 152)  / dist(234, 454)
jawRatio      = dist(172, 397) / dist(234, 454)
foreheadRatio = dist(21, 251)  / dist(234, 454)
```

---

## Classification — **இந்த வரிசைல** evaluate பண்ணணும்

```
1.  lengthRatio > 1.52                        → long
2.  jawRatio > 0.90  AND  lengthRatio < 1.32  → square
3.  foreheadRatio > 0.96  AND  jawRatio < 0.79 → heart
4.  lengthRatio < 1.26  AND  jawRatio < 0.88  → round
5.  மத்தபடி                                    → oval
```

⚠️ **வரிசை முக்கியம்.** `long` முதல்ல இல்லைன்னா, நீளமான square முகம் `square`-ஆ வந்துடும்.

---

## Threshold reference table

| shape | lengthRatio | jawRatio | foreheadRatio |
|---|---|---|---|
| long | **> 1.52** | — | — |
| square | < 1.32 | **> 0.90** | — |
| heart | — | **< 0.79** | **> 0.96** |
| round | **< 1.26** | < 0.88 | — |
| oval | 1.26 – 1.52 | 0.79 – 0.90 | < 0.96 |

---

## Majority vote — 30 frames

```
1. 30 frames சேகரி (≈ 1 நொடி)
2. ஒவ்வொண்ணையும் classify
3. எது அதிகம் வந்ததோ அது எடு
4. stability = (அந்த shape வந்த எண்ணிக்கை) / 30
```

`stability` screen-ல காட்டுங்க. 0.60-க்கு கீழ இருந்தா "Detection was uncertain — try again in better light" ன்னு சொல்லுங்க. நேர்மையான UX 👍

---

## Tune பண்றது

தப்பான result வந்தா:

```js
console.log('L/W', lengthRatio.toFixed(3),
            'jaw', jawRatio.toFixed(3),
            'forehead', foreheadRatio.toFixed(3));
```

1. உங்க நிஜ முக வடிவம் தெரியும் தானே
2. அதுக்கு ஏத்த மாதிரி threshold-ஐ கொஞ்சம் நகர்த்துங்க
3. **3-4 நண்பர்கள்** முன்னாடி test பண்ணுங்க — ஒரே முகத்துக்கு tune பண்ணா overfit ஆகிடும்

Report-ல: *"Thresholds were calibrated against a small convenience sample and validated through user confirmation rates."*

---

## Detection accuracy-ஐ பாதிக்கிற விஷயங்கள்

| காரணம் | விளைவு | தீர்வு |
|---|---|---|
| முடி நெத்தியை மறைக்குது | foreheadRatio தப்பு → heart தவறவிடும் | S3-ல "முடியை கட்டுங்க" |
| தலை சாய்ஞ்சிருக்கு (roll) | lengthRatio தப்பு | roll > 10° ஆ இருந்தா warn பண்ணுங்க |
| முகம் திரும்பியிருக்கு (yaw) | அகல அளவு எல்லாம் தப்பு | yaw > 15° ஆ இருந்தா block பண்ணுங்க |
| தாடி | jaw landmarks நகரும் | limitation-ஆ report பண்ணுங்க |
| குறைவான வெளிச்சம் | tracking நடுங்கும் | S3-ல "நல்ல வெளிச்சம்" |

இந்த table-ஐ report-ல limitations-ஆ போடுங்க — நேர்மையான analysis 💪
