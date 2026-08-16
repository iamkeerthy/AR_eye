# PHASE 0 — Core Idea (படிக்க மட்டும், code இல்ல)

---

## ஒரு வரியில

> Student website திறக்கிறாங்க → அளவு சொல்றாங்க → system முக வடிவம் சொல்லுது → அவங்க **confirm** பண்றாங்க → அதுக்கு ஏத்த கண்ணாடிகள் **தானா** வருது → click பண்ணி முகத்துல போட்டு பாக்குறாங்க.

---

## முழு flow — 7 screens

```
┌─────────────────────────────────────────────────────────┐
│ S1  LOADING                                             │
│     "Loading AR…" + progress bar                        │
│     உங்க project பேர்                                    │
│     Powered by  IIT 474-6 · Group 21/005·21/039·21/042  │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ S2  IMPROVE FIT                                         │
│     "To guarantee a try-on with a perfect size"         │
│     [ WOMAN ]  [ MAN ]                                  │
│              OR                                          │
│     Select your pupillary distance ▾  (5.4 – 7.4 cm)    │
│                 [ Confirm ]                             │
│     → fitProfile சேமிக்குது                              │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ S3  GET MY FACE SHAPE — வழிமுறை                          │
│     ✓ முடியை கட்டுங்க                                     │
│     ✓ கண்ணாடி இருந்தா கழட்டுங்க                            │
│     ✓ Screen-க்கு நேரா நில்லுங்க  (✗ சாய்வு  ✓ நேர்)        │
│     ✓ நல்ல வெளிச்சத்துல இருங்க                             │
│                 [ Let's go ]                            │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ S4  DETECTION + CONFIRM          ⭐ முக்கியம்             │
│     Camera ON → முகம் அளக்குது                            │
│     "YOU HAVE AN  OVAL  FACE"                           │
│     [ Yes, that's right ]   [ Try again ]               │
│     → confirm ஆனா faceShape.confirmed = true            │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ S5  TRY-ON STUDIO                                       │
│     ┌────────┬──────────────────────┬────────────────┐  │
│     │ Size M │                      │ Improve Fit    │  │
│     │        │   உங்க முகம் +         │ Get Face Shape │  │
│     │ Colour │   கண்ணாடி 👓          │ Upload Image   │  │
│     │ ●●●●   │                      │ ♡ Favourites   │  │
│     └────────┴──────────────────────┴────────────────┘  │
│              Recommended for OVAL ▸ ▸ ▸                 │
│                      📷 (capture)                        │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ S6  FEEDBACK  — 14 TAM கேள்விகள்                          │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ S7  DONE  — summary + CSV download                      │
└─────────────────────────────────────────────────────────┘
```

---

## Session முழுக்க நிலைச்சு நிக்கிற data

இது தான் system-ஓட **மூளை**. ஒரு object, எல்லா screen-உம் இதை பாக்குது:

```js
session = {
  fitProfile: {
    source: 'preset' | 'manual',   // Man/Woman அழுத்தினாரா, PD தேர்ந்தெடுத்தாரா
    pdMm:   64                      // pupillary distance, millimetres
  },
  faceShape: {
    label:     'oval',              // detection சொன்னது
    confirmed: true,                // ⭐ user ஒப்புக்கிட்டாரா
    route:     'geometric',         // geometric-ஆ CNN-ஆ
    confidence: null
  },
  favourites: ['sq-01', 'rn-02'],
  framesTried: Set,
  coloursTried: Set
}
```

**`confirmed: true` ஆனா தான்** S5-ல auto-suggestion வேலை செய்யும். இது தான் உங்க core idea 🎯

---

## PD (Pupillary Distance) என்னன்னா?

ரெண்டு கண்ணோட **கருவிழிக்கு நடுவிலான தூரம்**, millimetre-ல.

| | சராசரி PD |
|---|---|
| பெண் | ~62 mm (6.2 cm) |
| ஆண் | ~64 mm (6.4 cm) |
| வரம்பு | 54 – 74 mm |

**எதுக்கு இது தேவை?** Camera-ல முகம் எவ்ளோ பெருசா தெரியுதுன்னு பாத்தா, அது நிஜ அளவா இல்ல camera-க்கு எவ்ளோ கிட்ட நிக்கிறாங்கன்னு தெரியாது. PD தெரிஞ்சா:

```
Screen-ல கண் இடைவெளி  =  ? pixels
நிஜ PD                =  64 mm
       ↓
1 mm = எத்தனை pixel  →  கண்ணாடியை நிஜ mm அளவுல வரையலாம் ✅
```

இதனால ஒவ்வொரு frame-க்கும் **நிஜ specification** (52-18-140 மாதிரி) கொடுத்து, சரியான அளவுல காட்டலாம். Optical shop-ல இருக்கிற அதே எண்கள் 👓

> **Viva-க்கு:** *"Frame scaling is anchored to the user's declared pupillary distance, so the rendered frame corresponds to real-world millimetre dimensions rather than an arbitrary constant. This is the direct technical answer to the `#SizeGuide` code, which appeared 28 times in our qualitative analysis."*

---

## Face shape எப்படி கண்டுபிடிக்கிறோம்?

MindAR முகத்துல **468 புள்ளி** போடுது. நமக்கு தேவையானது:

| புள்ளி | இடம் | எதுக்கு |
|---|---|---|
| **168** | மூக்கு பாலம், கண்ணுக்கு நடு | ⭐ கண்ணாடி இங்க ஒட்டும் |
| 33, 263 | கண்ணோட வெளி ஓரங்கள் | PD அளவு |
| 10, 152 | நெத்தி மேல, முகவாய் | முக **நீளம்** |
| 234, 454 | ரெண்டு கன்னம் | முக **அகலம்** |
| 172, 397 | தாடை ரெண்டு பக்கம் | தாடை அகலம் |
| 21, 251 | நெத்தி ரெண்டு பக்கம் | நெத்தி அகலம் |

விகிதம் கணக்கு (எல்லாம் ÷ கன்ன அகலம், அதனால camera தூரம் பாதிக்காது):

| நிபந்தனை | வடிவம் |
|---|---|
| நீளம்/அகலம் > 1.52 | **Long** |
| தாடை/அகலம் > 0.90 **&** நீளம்/அகலம் < 1.32 | **Square** |
| நெத்தி/அகலம் > 0.96 **&** தாடை/அகலம் < 0.79 | **Heart** |
| நீளம்/அகலம் < 1.26 **&** தாடை/அகலம் < 0.88 | **Round** |
| மத்தபடி | **Oval** |

முழு விவரம் → `APPENDIX-B-face-shapes.md`

---

## கண்ணாடி 3D model எங்க இருந்து?

**எங்கயும் இருந்து இல்ல — code-லயே உருவாக்குறோம** ✅

- Sketchfab download ❌
- Licence attribution எழுதுறது ❌
- File size பிரச்சனை ❌

Three.js-ல ஒரு வளைவான செவ்வகம் வரைஞ்சு, நடுவுல ஓட்டை போட்டு (lens அந்த ஓட்டை), `ExtrudeGeometry` பண்ணா frame rim வரும். ஓரங்கள்ல radius மாத்தினா:

| radius | வர்ற shape |
|---|---|
| 0.006 (சின்னது) | Rectangle |
| 0.009 | Square |
| 0.023 (பெருசு) | Round |
| மேல-வெளி ஓரம் மட்டும் பெருசு | Cat-eye |

**ஒரே function, 8 வகை frames.** முழு அளவுகள் → `APPENDIX-A-catalogue.md`

---

## Suggestion விதி: **மாறுபாடு (contrast)**

முக வடிவத்தை **திரும்ப சொல்லாம, சமன் பண்ணுற** frame தான் நல்லது.

| முகம் | பொருந்தும் | ஏன் |
|---|---|---|
| Round | Square, Rectangle, Wayfarer | கூர்மையான கோடு வடிவம் தரும் |
| Square | Round, Oval, Aviator | வளைவு தாடையை மென்மையாக்கும் |
| Oval | கிட்டத்தட்ட எல்லாம் | சமச்சீரான முகம் |
| Heart | Round, Cat-eye | அகல நெத்தி vs சிறிய முகவாய் சமன் |
| Long | Oversized, ஆழமான Square | ஆழமான lens முகத்தை குட்டையா காட்டும் |

இது optical shop staff சொல்லுற அதே logic. உங்க Phase 2 data-ல `#FaceShapeAnalysis` **16 தடவை** வந்திருக்கு — students-க்கு இது தான் வேணும்னு கேட்டிருக்காங்க 🎯

---

## எந்த phase-ல எந்த screen?

| Phase | Screens | முடிஞ்சதும் |
|---|---|---|
| 1 | S1 + router | Loading → காலி screens மாறுது |
| 2 | S2 | PD/gender சேமிக்குது |
| 3 | (engine) | ⭐ கண்ணாடி முகத்துல, PD அளவுல |
| 4 | S3, S4 | Shape சொல்லுது → confirm |
| 5 | S5 | Auto-suggest + முழு studio |
| 6 | S6, S7 | Feedback + CSV + deploy |

---

## ✅ Phase 0 முடிஞ்சது

Code இல்ல. இப்ப `02-prompts/HOW-TO-USE.md` படிச்சிட்டு `PHASE-1` ஆரம்பிக்கலாம் 🚀
