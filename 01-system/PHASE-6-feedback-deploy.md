# PHASE 6 — Feedback + Deploy

⏱️ ~2 மணி · 🎯 **Research data சேகரிப்பு + internet-ல live**

---

## எதுக்கு இது?

இது தான் உங்க **research-ஓட இதயம்**. System நல்லா இருக்கா-ன்னு அளக்குறது இல்ல — **students ஏத்துக்கிறாங்களா**ன்னு அளக்குறது. அது தான் உங்க research question.

இங்க வர்ற data → SPSS → Chapter 5 📊

---

## S6 — TAM instrument, 14 கேள்வி

5-point Likert (1 = கடுமையா மறுக்கிறேன் … 5 = கடுமையா ஒப்புக்கொள்கிறேன்)

| Construct | # | அளக்குறது |
|---|---|---|
| **PU** — Perceived Usefulness | 4 | பயனுள்ளதா? |
| **PEOU** — Perceived Ease of Use | 4 | எளிதா? |
| **ATT** — Attitude Toward Use | 3 | பிடிச்சிருக்கா? |
| **BI** — Behavioural Intention | 3 | திரும்ப use பண்ணுவீங்களா? |

TAM சொல்லுது: **PEOU → PU → ATT → BI**. எளிதா இருந்தா பயனுள்ளதா தோணும், அப்ப பிடிக்கும், அப்ப use பண்ணுவாங்க. இந்த சங்கிலி உங்க data-ல இருக்கான்னு SPSS-ல test பண்ணுவீங்க.

முழு 14 கேள்வியும் → `PROMPT-6.md`-ல இருக்கு.

---

## ⭐ இந்த system-ல மட்டும் கிடைக்கிற extra data

Likert answers மட்டும் இல்ல. இந்த design-னால கூடுதலா:

| Field | ஏன் மதிப்புள்ளது |
|---|---|
| `fitSource` | preset-ஆ manual-ஆ? எத்தனை பேருக்கு PD தெரியும்? |
| `pdMm` | உங்க cohort-ஓட PD பரவல் — **இதுவரை யாரும் report பண்ணாதது** |
| `shapeConfirmed` | ⭐ Detection சரியா? **True/False** |
| `shapeAttempts` | எத்தனை தடவை "Try again"? |
| `stability` | Detection எவ்ளோ நிலையா? |
| `classifierRoute` | geometric-ஆ cnn-ஆ (நேர்மை) |
| `framesTried`, `favourites` | ஈடுபாடு |
| `maxYawObserved` | **Tracking எவ்ளோ கோணம் வரை நின்னது** |
| `fps` | Performance evidence |

### `shapeConfirmed` — உங்க star metric ⭐

```
Confirmation rate = confirmed / total attempts
```

இது உங்க classifier-ஓட **நிஜ உலக accuracy**. Test set accuracy இல்ல — நிஜ மனுஷங்க "ஆமா சரி"ன்னு சொன்னது.

**Report-ல:** *"Of N participants, X% confirmed the classified face shape on first attempt, providing a real-world accuracy signal from the target population."*

இது Thapa et al.-ஓட 92% test-set accuracy-க்கு பக்கத்துல வச்சு compare பண்ணலாம். ரெண்டும் வேற விஷயம், அதை சொல்லுங்க — அது தான் நல்ல discussion 💪

---

## Storage

Browser-ஓட `localStorage`. Server இல்ல, database இல்ல, செலவு இல்ல ✅

⚠️ **கவனம்:**
- எல்லா participants-ஐயும் **ஒரே device-ல** run பண்ணுங்க
- முடிஞ்சதும் உடனே **CSV download**
- Browser data clear பண்ணா **எல்லாம் போயிடும்**
- Safari private mode-ல `localStorage` error கொடுக்கும் → try/catch கட்டாயம்

---

## Deploy — phone test-க்கு கட்டாயம்

`localhost` உங்க computer-ல மட்டும். Phone-ல HTTPS வேணும்.

**GitHub Pages** (இலவசம், HTTPS தானா):
```bash
git init
git add .
git commit -m "AR virtual eyewear try-on prototype"
git branch -M main
git remote add origin https://github.com/USERNAME/REPO.git
git push -u origin main
```
→ Settings → Pages → Source: `main` / root
→ `https://USERNAME.github.io/REPO/`

**Netlify** (git தெரியலைன்னா): app.netlify.com/drop-ல folder இழுத்து போடுங்க. 30 நொடில live 🚀

---

## ✅ Checklist

- [ ] "Finish & give feedback" → S6
- [ ] 14 கேள்வி, 4 குழுவா
- [ ] கேள்வி விட்டா submit ஆகல, விட்டது highlight
- [ ] Submit → S7 summary
- [ ] Summary-ல: shape, confirm பண்ணாரா, frames எத்தனை, favourites
- [ ] **Download CSV** வேலை செய்யுது
- [ ] Excel-ல திறந்தா columns சரி, Tamil எழுத்து சரி
- [ ] Feedback screen வந்ததும் **camera நிக்குது** (battery + privacy)
- [ ] Deploy ஆயிடுச்சு, HTTPS URL
- [ ] **Phone-ல** Android Chrome ✓ iPhone Safari ✓
- [ ] Mobile data-வுல test (WiFi மட்டும் இல்ல)

---

## ❌ சரியாகலைன்னா

| பிரச்சனை | தீர்வு |
|---|---|
| CSV காலி | இன்னும் response submit ஆகல |
| Excel-ல Tamil குப்பையா | CSV-ல BOM (`\uFEFF`) prefix வேணும் |
| GitHub Pages வெள்ளை screen | File path capital letters. GitHub case-sensitive, Windows இல்ல |
| iPhone camera வரல | HTTPS-ஆ? Button click-ல start ஆகுதா? |
| Safari private mode crash | `localStorage` try/catch-ல இல்ல |
| Feedback-க்கு போனாலும் camera ஓடுது | `mindar-face-system.stop()` call பண்ணல |

---

## 🎯 Demo நாள் — கடைசி checklist

- [ ] HTTPS URL phone-ல test ஆயிடுச்சு
- [ ] **முழு session screen recording** எடுத்து வச்சிருக்கீங்க 🎬
- [ ] Demo 3 தடவை practice
- [ ] `maxYawObserved` எண் தெரியும் (tracking limit)
- [ ] `fps` எண் தெரியும்
- [ ] "Geometric-ஆ VGG-16-ஆ?" — நேர்மையான பதில் ready
- [ ] Test responses எல்லாம் clear பண்ணி, சுத்தமான CSV-ல ஆரம்பிங்க

**Screen recording கண்டிப்பா எடுங்க.** Campus WiFi, camera permission, வெளிச்சம் — demo நேரத்துல fail ஆகுறது சகஜம். Recording இருந்தா அதை போட்டு விளக்கலாம். Professional-ஆ இருக்கும்.

---

## 📋 Demo script — 5 நிமிஷம்

| நேரம் | செய்யுறது | சொல்லுறது |
|---|---|---|
| 0:00 | Loading screen | "Browser-based, no installation — Phase 1-ல identify பண்ண accessibility barrier-க்கான பதில்" |
| 0:20 | Improve Fit | "PD-ஐ reference-ஆ வச்சு நிஜ mm அளவுல frame render பண்றோம். `#SizeGuide`, frequency 28" |
| 0:50 | Face shape வழிமுறை | "இந்த வழிமுறைகள் detection accuracy-ஐ நேரடியா பாதிக்குது" |
| 1:20 | Detection + Confirm | "30 frames, majority vote. User confirm பண்றது — அது எங்களுக்கு real-world accuracy signal" |
| 2:00 | Auto-suggest | "Confirm ஆனதும் தானா. Contrast principle. `#FaceShapeAnalysis`, frequency 16" |
| 2:45 | Frames + colours try | "Frames run time-ல parametric-ஆ உருவாகுது, download பண்ண asset இல்ல" |
| 3:20 | தலையை திருப்புங்க | "`#360View`, frequency 40. Tracking ±[உங்க எண்]° வரை நிக்குது" |
| 4:00 | Feedback | "TAM — PU, PEOU, ATT, BI. இது தான் SPSS-க்கு போகுது" |
| 4:30 | முடிவு | "Depth occlusion, lighting — limitations. Future work: depth-aware rendering" |
