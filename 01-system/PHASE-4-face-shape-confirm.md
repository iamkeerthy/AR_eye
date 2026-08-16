# PHASE 4 — Face Shape + Confirm ⭐ (உங்க core idea)

⏱️ ~2.5 மணி · 🎯 **System சொல்லுது → user confirm பண்றாங்க**

---

## எதுக்கு "Confirm" step?

பெரும்பாலான VTO systems shape சொல்லிட்டு உடனே suggest பண்ணிடும். **உங்க idea வேற** — user ஒப்புக்கணும்.

இது ஏன் நல்லது:

| | |
|---|---|
| 🎯 **Research-க்கு** | Detection சரியா இருந்ததா-ன்னு நேரடி data. "எத்தனை % confirm பண்ணாங்க" = classifier-ஓட நிஜ accuracy |
| 🤝 **User-க்கு** | System திணிக்கல, கேட்குது. `#FitUncertainty` (n=15) — நம்பிக்கை பிரச்சனை — அதுக்கான பதில் |
| 🔒 **System-க்கு** | Confirm ஆனது தான் session முழுக்க நிலைக்குது |

**Report-ல:** *"User confirmation of the classified face shape provides a direct accuracy signal from the target population, independent of the held-out test set."* — இது ஒரு நல்ல contribution 💪

---

## S3 — வழிமுறை screen

```
           GET MY FACE SHAPE

   ✓  முடி இருந்தா கட்டிக்கோங்க
   ✓  கண்ணாடி இருந்தா கழட்டுங்க
   ✓  Screen-க்கு நேரா நில்லுங்க
   ✓  நல்ல வெளிச்சத்துல இருங்க

        ✗ [சாய்வா]      ✓ [நேரா]

              [ Let's go ]
        Allow access to your webcam
```

பின்னணில camera preview மங்கலா (dim) தெரியலாம். இரண்டு சின்ன side-profile drawing — ஒண்ணு ✗ சாய்வு, ஒண்ணு ✓ நேர். **Inline SVG-ஆ வரையுங்க**, படம் download பண்ணாதீங்க.

**இந்த வழிமுறை அலங்காரம் இல்ல.** முடி நெத்தியை மறைச்சா forehead ratio தப்பா வரும், சாய்ஞ்சு நின்னா length ratio தப்பா வரும். Detection-ஓட accuracy நேரடியா இதை சார்ந்திருக்கு.

---

## S4 — Detection + Confirm

```
படி 1  "Hold still…"  (2 நொடி)
         ↓
படி 2  30 frames அளக்குது, ஒவ்வொண்ணையும் classify
         ↓
படி 3  அதுல எது அதிகம் வந்ததோ அது (majority vote)
         ↓
படி 4  ┌──────────────────────────────┐
       │   YOU HAVE AN                │
       │        OVAL                  │
       │        FACE                  │
       │                              │
       │  Balanced proportions — most │
       │  frame styles will suit you  │
       │                              │
       │  [ Yes, that's right ]       │
       │  [ Try again ]               │
       └──────────────────────────────┘
```

**ஏன் 30 frames + majority vote?** ஒரே frame-ல முடிவு பண்ணா, அந்த நொடில கண் சிமிட்டினா, தலை கொஞ்சம் சாய்ஞ்சா — தப்பான result. 30 frames-ல எது அதிகம் வந்ததோ அதை எடுத்தா நிலையா இருக்கும். **Stability score-ஐயும் காட்டுங்க** (உதா: 30-ல 24 = 80%).

---

## ⭐ ரெண்டு classifier வழி

| | **A — Geometric** | **B — VGG-16** |
|---|---|---|
| Photos தேவையா | **இல்ல** ❌ | 400 photos |
| Training | **இல்ல** ❌ | Colab, ~45 நிமிஷம் |
| இப்ப வேலை செய்யுமா | **ஆம்** ✅ | இல்ல |
| Report-ல சொல்லியிருக்கா | இல்ல | ஆம் |

**இன்னைக்கு A build பண்ணுங்க.** B அப்புறம் சேர்த்தா app **தானா** switch ஆகும் — code மாத்த வேணாம். விவரம் → `APPENDIX-C-vgg16.md`

---

## ⚠️ நேர்மை — negotiable இல்ல

Result screen-ல **எப்பவும்** எந்த method-ன்னு சின்னதா காட்டணும்:

- Model இல்லைன்னா → `Geometric landmark ratios`
- Model இருந்தா → `VGG-16 (TensorFlow.js) · 87%`

Geometric-ஐ "VGG-16"ன்னு சொல்லிட்டு, viva-ல யாராவது console திறந்தா உடனே தெரிஞ்சிடும். App-ஏ உண்மையை காட்டுற மாதிரி build பண்ணா, தப்பா சொல்ற வாய்ப்பே இல்ல ✅

---

## Confirm ஆனா என்ன நடக்குது?

```js
session.faceShape = {
  label: 'oval',
  confirmed: true,        // ⭐ இது தான் lock
  route: 'geometric',
  confidence: null,
  stability: 0.80,
  attempts: 1             // எத்தனை தடவை "Try again"
}
```

**"Try again" அழுத்தினா** → S3 வழிமுறைக்கு திரும்ப, `attempts` கூடுது.
`attempts` record பண்ணுங்க — 3 தடவை try பண்ணினாங்கன்னா detection சரியில்ல. அது ஒரு honest finding.

---

## ✅ Checklist

- [ ] S3-ல 4 வழிமுறை + ரெண்டு SVG drawing (✗ சாய்வு, ✓ நேர்)
- [ ] "Let's go" அழுத்தினா தான் camera ஆரம்பிக்குது
- [ ] "Hold still…" 2 நொடி வருது
- [ ] 5-ல ஒரு shape வருது
- [ ] Stability % தெரியுது
- [ ] கீழ **"Geometric landmark ratios"** தெரியுது
- [ ] Shape-க்கு ஏத்த ஒரு வரி விளக்கம்
- [ ] "Yes, that's right" → S5-க்கு போகுது
- [ ] "Try again" → S3-க்கு திரும்புது, `attempts` கூடுது
- [ ] வேற ஒருத்தர் நின்னா **வேற result** வருது
- [ ] Confirm பண்ணாம S5-க்கு போக முடியல ✓
- [ ] Console-ல model இல்லைன்னு info வருது — **error இல்ல, இது சரி** ✅

---

## ❌ சரியாகலைன்னா

| பிரச்சனை | தீர்வு |
|---|---|
| **எப்பவும் "oval"** | Oval தான் fallback. Thresholds ரொம்ப கடினமா இருக்கு. Console-ல மூணு ratio print பண்ணி, உங்க முகத்துக்கு என்ன வருதுன்னு பாத்து threshold tune பண்ணுங்க |
| **ஒவ்வொரு தடவையும் வேற result** | Majority vote இல்ல, ஒரே frame-ல முடிவு பண்ணுது. 30 frames சேகரிக்கணும் |
| **Ratios NaN** | Anchor entities இன்னும் visible ஆகல. `object3D.visible` check பண்ணி, ஆனா தான் அளக்கணும் |
| **தலை சாய்ஞ்சா length ratio தப்பு** | S3 வழிமுறை-ல "நேரா நில்லுங்க"ன்னு இருக்கு. கூடுதலா: roll angle 10°-க்கு மேல இருந்தா "Straighten your head" காட்டுங்க |
| **Detection ரொம்ப மெதுவா** | 30 frames ≈ 1 நொடி. அதுக்கு மேல ஆனா tracking அடிக்கடி விழுது — வெளிச்சம் பாருங்க |

---

## 🔬 Threshold tune பண்றது

உங்க முகத்துக்கு தப்பான result வந்தா:

1. Console-ல மூணு ratio-வையும் print பண்ணுங்க
2. உங்க நிஜ முக வடிவம் என்னன்னு தெரியும் தானே
3. அதுக்கு ஏத்த மாதிரி threshold-ஐ கொஞ்சம் நகர்த்துங்க
4. **3-4 நண்பர்கள் முன்னாடி test பண்ணுங்க** — ஒரே முகத்துக்கு tune பண்ணா overfit ஆகிடும்

இதை report-ல எழுதுங்க: *"Thresholds were calibrated against a small convenience sample and validated by user confirmation rates."* — நேர்மையான methodology 👍

---

## 💡 Viva-க்கு

**"Confirm step ஏன்?"**
> "Classifier சொல்றது சரியா இருக்கான்னு target population-ல இருந்து நேரடி signal கிடைக்குது. Confirmation rate = real-world accuracy, held-out test set-ஐ சாராதது. அதோட, users-க்கு agency கொடுக்குது — system திணிக்கல. `#FitUncertainty` code (n=15) நம்பிக்கை பிரச்சனையை காட்டுச்சு, இது அதுக்கான design பதில்."

**"VGG-16 train பண்ணீங்களா?"**
> நேர்மையா சொல்லுங்க. இல்லைன்னா: *"The classification module is complete and model-ready. It currently runs the geometric landmark route; the trained network drops in without code changes. The interface always reports which route produced the result."* — இது நல்ல engineering answer, fallback design வச்சிருக்கீங்கன்னு காட்டுது.
