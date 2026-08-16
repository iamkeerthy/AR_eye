# PHASE 3 — AR Engine ⭐ (மிக முக்கியமான phase)

⏱️ ~3 மணி · 🎯 **கண்ணாடி முகத்துல, PD-க்கு ஏத்த நிஜ அளவுல**

---

## ⚠️ இதுல மட்டும் நேரம் செலவழிங்க

இது வேலை செய்யலைன்னா Phase 4-உம் 5-உம் வேலை செய்யாது — ரெண்டும் camera + tracking மேல தான் நிக்குது.

**இது ஆனா, ஏற்கனவே demo பண்ணக்கூடிய அளவுக்கு இருக்கும்.**

---

## என்ன உருவாகும்

```
js/ar-engine.js         MindAR scene, camera lifecycle
js/procedural-frame.js  Three.js-ல கண்ணாடி வரையுது
js/face-metrics.js      landmark அளவீடு + PD scaling
js/frames-data.js       catalogue (APPENDIX-A பாருங்க)
```

---

## Library வரிசை — இது தப்பா இருந்தா எதுவும் வேலை செய்யாது

```html
<script src="https://aframe.io/releases/1.4.2/aframe.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-face-aframe.prod.js"></script>
```

A-Frame **முதல்ல**. MindAR அதுக்கு அப்புறம். மாத்திப் போட்டா `THREE is not defined` வரும்.

---

## Camera lifecycle — ரொம்ப முக்கியம்

```
Page load    → camera ஆரம்பிக்கக் கூடாது ❌
S3 "Let's go"→ camera ஆரம்பிக்கும் ✅
S4 → S5      → camera தொடர்ந்து ஓடும் (நிறுத்தக் கூடாது)
S6 feedback  → camera நிறுத்தணும் (battery + privacy)
```

`<a-scene mindar-face="autoStart: false; …">` — `autoStart: false` கட்டாயம். இல்லைன்னா page திறந்ததுமே camera permission கேட்கும், அது மோசமான UX.

**iOS-ல:** camera **button click-ல இருந்து** தான் ஆரம்பிக்கணும். Page load-ல முயற்சி பண்ணா Safari மறுத்துடும்.

---

## ⭐ PD-ஐ வச்சு நிஜ அளவு scaling

இது தான் இந்த phase-ஓட மையம். வேற எந்த student project-லயும் இது இருக்காது.

```
படி 1:  landmark 33 ↔ 263 தூரம் அளக்கு   → worldSpan (world units)
படі 2:  outer-canthal ≈ PD × 1.12         → அதனால
        pdWorld = worldSpan ÷ 1.12
படி 3:  mmPerWorldUnit = session.fitProfile.pdMm ÷ pdWorld
படி 4:  frame-ஓட நிஜ அகலம் mm-ல தெரியும் (spec-ல இருந்து)
        totalWidthMm = 2×lens + bridge + 2×rim
படி 5:  scale = (totalWidthMm ÷ mmPerWorldUnit) ÷ naturalWidth
```

**எதுக்கு ÷ 1.12?** Landmark 33, 263 — கண்ணோட **வெளி ஓரங்கள்**. PD-ன்னா **கருவிழி மையங்கள்**. வெளி ஓரம் கொஞ்சம் அகலமா இருக்கும், சுமார் 1.12 மடங்கு. இது ஒரு anthropometric constant.

⚠️ இந்த constant-ஐ code-ல `OUTER_CANTHAL_TO_PD = 1.12` ன்னு தனியா comment-ஓட வையுங்க. Fit சரியில்லைன்னா இதை tune பண்ணலாம் (1.05 – 1.20).

**அளவீட்டை smooth பண்ணுங்க:** `smooth = smooth × 0.82 + measured × 0.18`. இல்லைன்னா கண்ணாடி நடுங்கும்.

---

## Frame specification — நிஜ optical எண்கள்

ஒவ்வொரு frame-க்கும் நிஜ கண்ணாடி மாதிரி 3 எண்:

```
52 – 18 – 140
│    │    └── temple length (கால் நீளம்) mm
│    └─────── bridge (மூக்கு இடைவெளி) mm
└──────────── lens width (ஒரு lens அகலம்) mm
```

இது optical shop-ல கண்ணாடி காலுக்குள்ள எழுதியிருக்கிற அதே எண்கள். Catalogue-ல இதை வச்சா:
- ✅ PD scaling நிஜமா வேலை செய்யும்
- ✅ Screen-ல `52-18-140` ன்னு காட்டலாம் (professional-ஆ இருக்கும்)
- ✅ Viva-ல strong point

முழு அளவுகள் → `APPENDIX-A-catalogue.md`

---

## Size S / M / L

Screenshot-ல `Size: M` இருக்கு. அது lens அகலத்தை மாத்துது:

| Size | Lens width |
|---|---|
| S | spec − 2 mm |
| **M** | spec (default) |
| L | spec + 2 mm |

இது **manual slider இல்ல** — நிஜ optical size மாதிரி.

---

## கண்ணாடி எப்படி வரையுறோம்?

Three.js, run time-ல. `.glb` download இல்ல.

1. வளைவான செவ்வக path — 4 ஓரத்துக்கும் தனித்தனி radius `{tl, tr, br, bl}`
2. வெளி path = `THREE.Shape`, உள் path = `THREE.Path` (rim thickness அளவு உள்ளடங்கி)
3. `shape.holes.push(innerPath)` → நடுவுல ஓட்டை
4. `ExtrudeGeometry(shape, {depth: 0.005, bevelEnabled: false})` → **rim**
5. உள் path-ஐ `ShapeGeometry` ஆக்கி வெளிப்படையான **lens**
6. Bridge, hinge, temple arms சேர்க்கணும்

Radius மாத்தினா shape மாறும் — ஒரே function, 8 வகை 🎯

**Sunglasses:** lens material-ல `opacity` குறைச்சு, tint colour கொடுத்தா போதும். புது geometry வேணாம்.

---

## ✅ Checklist

- [ ] "Let's go" அழுத்தினா தான் camera ஆரம்பிக்குது (page load-ல இல்ல)
- [ ] **கண்ணாடி முகத்துல தெரியுது** 👓
- [ ] கண்ணுக்கு மேல உட்காருது (மூக்குல இல்ல, நெத்தில இல்ல)
- [ ] தலையை இடது/வலது திருப்பினா கண்ணாடியும் திரும்புது
- [ ] மேல/கீழ ஆட்டினாலும் ஒட்டிக்கிட்டே இருக்கு
- [ ] **கிட்ட/தூர போனா அளவு மாறல** ← PD scaling சரியா இருந்தா இப்படி தான் ✅
- [ ] PD 54 → கண்ணாடி சின்னது, PD 74 → பெருசு
- [ ] Size S / M / L மாத்தினா அகலம் மாறுது
- [ ] Debug readout-ல fps, yaw, mm-per-unit தெரியுது
- [ ] fps 20-க்கு மேல

> 6-வது point கொஞ்சம் counter-intuitive. கிட்ட போனா கண்ணாடி **screen-ல** பெருசா தெரியும் (முகமும் பெருசா தெரியுதே), ஆனா **முகத்தோட விகிதத்துல** ஒரே அளவா இருக்கணும். அது தான் சரி.

---

## ❌ சரியாகலைன்னா — முக்கியமான section

| பிரச்சனை | தீர்வு |
|---|---|
| **கண்ணாடியே தெரியல** | F12 Console. `THREE is not defined` → A-Frame MindAR-க்கு முன்னாடி load ஆகணும் |
| **எல்லாருக்கும் ஒரே அளவு** | PD scaling வேலை செய்யல. `mmPerWorldUnit` calculate ஆகுதா, `session.fitProfile.pdMm` படிக்குதா — console-ல print பண்ணி பாருங்க |
| **கண்ணாடி பயங்கர பெருசு** | `OUTER_CANTHAL_TO_PD` தப்பு. 1.12 → 1.20 முயற்சி |
| **கண்ணாடி ரொம்ப சின்னது** | அதே constant 1.12 → 1.05 |
| **முகத்துக்குள்ள புதைஞ்சிருக்கு** | `offsetZ` கூட்டுங்க (0.012 → 0.020) |
| **நெத்தில உட்காருது** | `offsetY` குறைக்கவும் (0 → −0.008) |
| **கால்கள் முன்னாடி நீட்டுது** | temple arm-ஓட `position.z` sign மாத்துங்க |
| **நடுங்குது** | Smoothing இல்ல. 0.82/0.18 சேர்க்கணும் |
| **தலை திருப்பினா விழுந்துடுது** | வெளிச்சம் பத்தல. முகத்துக்கு **நேரா** வெளிச்சம் |
| **fps 15-க்கு கீழ** | வேற tabs close. Old geometry dispose ஆகுதா பாருங்க |
| **iPhone-ல camera வரல** | HTTPS-ஆ? Button click-ல இருந்து start ஆகுதா? |

---

## 🔧 Debug panel — கண்டிப்பா கேளுங்க

Prompt-ல ஒரு சின்ன readout கேட்டிருக்கேன்:

```
TRACKING  LOCKED
PD (mm)   64
mm/unit   1240.5
YAW       +12°
FPS       38
```

இது decoration இல்ல. **மூணு எண் உங்க report-க்கு தேவை:**
- **FPS** → performance evidence (Rak et al. 2024: 20-30 fps benchmark)
- **YAW** → தலையை திருப்பி tracking போற கோணம் = உங்க honest limitation
- **mm/unit** → PD scaling நிஜமா வேலை செய்யுதுன்னு proof

---

## 💡 Viva-க்கு

**"அளவு எப்படி சரி பண்றீங்க?"**
> "User declare பண்ண PD-ஐ reference-ஆ வச்சு, landmark 33 மற்றும் 263-க்கு இடையிலான measured span-ஐ millimetre-ஆ மாத்துறோம். அதனால ஒவ்வொரு frame-ஐயும் அதோட நிஜ optical specification-ல — lens width, bridge, temple — render பண்ண முடியுது. Fixed constant இல்ல. இது `#SizeGuide` (n=28) மற்றும் `#FitUncertainty` (n=15) codes-க்கான நேரடி technical பதில்."

**"3D models எங்க இருந்து?"**
> "எங்கயும் இருந்து இல்ல. Three.js-ல parametric-ஆ run time-ல உருவாக்குறோம். `ExtrudeGeometry` vachu, corner radius-ஐ மாத்தி 8 வகை. Asset licensing பிரச்சனை இல்ல, download size குறைவு, ஒவ்வொரு dimension-ஐயும் நாமளே control பண்ணலாம் — அது தான் PD scaling சாத்தியமாகுது."
