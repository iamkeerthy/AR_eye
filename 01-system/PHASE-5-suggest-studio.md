# PHASE 5 — Auto-Suggest + Try-On Studio

⏱️ ~2.5 மணி · 🎯 **Confirm ஆன shape-க்கு frames தானா வரணும்**

---

## S5 — Try-On Studio

```
┌────────────┬──────────────────────────┬──────────────┐
│  SIZE      │                          │ 👁 Improve   │
│  S [M] L   │                          │    Fit       │
│            │      உங்க முகம்            │              │
│  COLOUR    │           +               │ ◌ Get Face   │
│  ● Black   │       கண்ணாடி 👓          │    Shape     │
│  ● Dark    │                          │              │
│  ● Tortoise│                          │ ♡ Favourites │
│  ● Silver  │                          │    (2)       │
│            │                          │              │
│  52-18-140 │          📷              │              │
└────────────┴──────────────────────────┴──────────────┘
│  Recommended for your OVAL face                       │
│  [▭] [▭] [▭] [▭] [▭] →      [ All frames ]           │
└───────────────────────────────────────────────────────┘
```

---

## ⭐ Auto-suggest — core idea இது தான்

S5-ல நுழையும்போது **தானா** நடக்கணும்:

```
session.faceShape.confirmed === true ?
       ↓ ஆம்
1. Rail-ல "Recommended for your OVAL face" தலைப்பு
2. அந்த shape-க்கு பொருந்துற frames மட்டும்
3. முதல் frame **தானா** முகத்துல ஏறிடுது  ← user ஒண்ணும் அழுத்தல
4. "All frames" toggle-ல மீதி எல்லாம்
```

⚠️ User ஏதாவது அழுத்தினா தான் suggestion வரணும் — **அப்படி இல்ல**. Confirm பண்ணி S5-க்கு வந்ததும் **உடனே** தெரியணும். "நீங்க ஏற்கனவே confirm பண்ணிட்டீங்க, அதனால இது உங்களுக்கு"ன்னு system சொல்லுது 🎯

`confirmed === false` ஆ இருந்தா (ஒருவேளை) — rail-ல எல்லா frames-உம், "Get Face Shape to see what suits you" ன்னு prompt.

---

## Suggestion matrix

| முகம் | பொருந்தும் | ஒரு வரி விளக்கம் |
|---|---|---|
| **Oval** | square, rectangle, wayfarer, aviator | Balanced proportions carry almost anything |
| **Round** | square, rectangle, wayfarer | Straight lines add definition and length |
| **Square** | round, oval, aviator | Curves soften a strong jawline |
| **Heart** | round, cateye, wayfarer | Lighter lower rims balance a wider forehead |
| **Long** | oversized, square, wayfarer | Deeper lenses shorten the face visually |

⚠️ Matrix-ல இருக்கிற shape பேர், catalogue-ல இருக்கிற `shape` field-ஓட **சரியா** match ஆகணும். `cateye` ≠ `cat-eye`. Silent mismatch → காலி suggestion list.

---

## இடது panel

**Size S / M / L** — Phase 3-ல செஞ்சது. Lens width ±2mm.

**Colour** — தேர்ந்தெடுத்த frame-க்கு இருக்கிற colours மட்டும். வட்டமா, thumbnail-ஓட. Screenshot-ல Black / Dark Blue / Tortoise / Burgundy.

**Spec** — `52-18-140` சின்னதா, monospace-ல. Professional touch 👌

---

## வலது panel

| Button | வேலை |
|---|---|
| **Improve Fit** | S2-க்கு போகும். மாத்தினா உடனே அளவு மாறணும். Face shape போகக்கூடாது |
| **Get Face Shape** | S3-க்கு. திரும்ப அளக்க |
| **Upload Image** | ⚠️ கீழ பாருங்க |
| **Favourites** | Frame+colour சேமிக்கும். Session-ல, count காட்டணும் |

### Upload Image பத்தி

Screenshot-ல இருக்கு, ஆனா **இது ரொம்ப பெரிய வேலை** — static photo-ல face tracking வேற pipeline. Camera இல்லாதவங்களுக்கு மட்டும் தான் பயன்.

**பரிந்துரை: நாளைக்கு skip பண்ணுங்க.** Button-ஐ வையுங்க, ஆனா "Coming soon"ன்னு காட்டுங்க. Report-ல future work-ல எழுதுங்க. நேரம் இருந்தா அப்புறம் சேர்க்கலாம்.

---

## Capture 📷

நடுவுல கீழ, வட்ட button. Camera feed + rendered கண்ணாடி ரெண்டையும் ஒரே canvas-ல சேர்த்து PNG download.

Filename: `tryon-oval-sq01-black.png` — shape, frame, colour சேர்த்து.

---

## ✅ Checklist

- [ ] Confirm பண்ணி S5 வந்ததும் **உடனே** recommended frames தெரியுது
- [ ] தலைப்பு: "Recommended for your OVAL face"
- [ ] **முதல் frame தானா முகத்துல** — click பண்ணாம ✓
- [ ] "All frames" toggle-ல 12-ம் தெரியுது, பொருந்துறவங்களுக்கு badge
- [ ] Colour swatch அழுத்தினா உடனே நிறம் மாறுது
- [ ] Size S/M/L மாத்தினா அகலம் மாறுது
- [ ] Spec (`52-18-140`) தெரியுது
- [ ] Improve Fit → S2 → மாத்தி confirm → S5 திரும்பி வந்தா **frame + colour அப்படியே இருக்கு** ⭐
- [ ] Get Face Shape → S3 → வேற shape confirm → **suggestions மாறுது**
- [ ] Favourites சேர்க்குது, count கூடுது
- [ ] Capture PNG download ஆகுது
- [ ] Round முகம் → square frames வருது (round இல்ல) ✓

---

## ❌ சரியாகலைன்னா

| பிரச்சனை | தீர்வு |
|---|---|
| **Recommended காலியா** | Matrix shape பேர் ≠ catalogue `shape` field. Spelling பாருங்க |
| **முதல் frame தானா ஏறல** | S5 enter ஆகும்போது auto-select trigger ஆகல |
| **Improve Fit-ல இருந்து திரும்பி வந்தா frame போயிடுது** | Screen மாறும்போது session-ல இருந்து restore பண்ணல |
| **Face shape மாத்தினா suggestions மாறல** | Confirm ஆனதும் rail re-render ஆகணும் |
| **Colour மாத்தினா frame முழுசா rebuild ஆகுது** | Colour மட்டும் மாறினா material-ஐ update பண்ணா போதும், geometry rebuild வேணாம் |
| **Capture காலி image** | `preserveDrawingBuffer: true` வேணும், render பண்ணின உடனே capture பண்ணணும் |

---

## 💡 Viva-க்கு

**"Recommendation எப்படி முடிவு?"**
> "Rule-based expert system, optical styling-ல நிலைநிறுத்தப்பட்ட contrast principle vachu — frame முகத்தோட dominant geometry-ஐ counterbalance பண்ணணும், திரும்ப சொல்லக்கூடாது. இது `#FaceShapeAnalysis` code-க்கான (frequency 16) நேரடி பதில், மற்றும் எங்க Theme 3-ல identify பண்ண 'Virtual Stylist' requirement-ஐ நிறைவேத்துது."

**"ஏன் confirm ஆனா தான் suggest பண்றீங்க?"**
> "System-ஓட assumption மேல ஒரு பரிந்துரையை கட்டமைக்கிறோம். User அந்த assumption-ஐ ஒப்புக்கிட்டா தான் அது நியாயமானது. அதோட, confirmation rate எங்களுக்கு classifier-ஓட real-world accuracy-ஐ தருது — அது ஒரு research output."
