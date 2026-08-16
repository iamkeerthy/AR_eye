# PHASE 1 — Shell + Loading Screen

⏱️ ~1.5 மணி · 🎯 **Loading screen + screen router**

---

## என்ன உருவாகும்

```
index.html          7 screens (S1–S7), ஒண்ணு மட்டும் தெரியும்
css/style.css       visual system
js/session.js       ⭐ session state — system-ஓட மூளை
js/router.js        screen மாத்துறது
js/app.js           ஆரம்பம்
```

Camera இந்த phase-ல **இல்ல**. அது Phase 3.

---

## S1 — Loading Screen

Screenshot-ல இருக்கிற மாதிரி, ஆனா **உங்க branding**:

```
        ┌───────────────────────────────┐
        │                               │
        │        Loading AR…            │
        │        ▬▬▬▬▬▬▬▬░░░░           │
        │                               │
        │          Powered by           │
        │                               │
        │     IIT 474-6 · Group 39      │
        │   UWU/IIT/21/005 · 21/039 ·   │
        │          21/042               │
        │                               │
        └───────────────────────────────┘
```

> ⚠️ Group number-ஐ உங்க proposal-ல இருக்கிற மாதிரி மாத்திக்கோங்க. மேல இருக்கிறது enrolment numbers.

**Progress bar நிஜமா இருக்கணும்** — போலியா 3 நொடி animate பண்ணக்கூடாது. Phase 3-ல A-Frame, MindAR script-ஐ load பண்ணும்போது, அந்த நிஜ progress-ஐ காட்டணும். இப்ப stub-ஆ வச்சு, Phase 3-ல connect பண்ணுவோம்.

---

## ⭐ `js/session.js` — இது தான் மூளை

எல்லா screen-உம் இதை பாக்குது. ஒரே இடத்துல data.

```js
{
  fitProfile: { source: null, pdMm: null },
  faceShape:  { label: null, confirmed: false, route: null, confidence: null },
  favourites: [],
  framesTried: Set,
  coloursTried: Set,
  startedAt: '2026-08-15T…'
}
```

**விதி:** `session.faceShape.confirmed === false` ஆ இருந்தா, S5-ல suggestion காட்டக்கூடாது. இது தான் core idea-வோட lock 🔒

---

## Screen router விதிகள்

| இருந்து | போக | நிபந்தனை |
|---|---|---|
| S1 | S2 | Assets load ஆனதும் தானா |
| S2 | S3 | `fitProfile.pdMm` set ஆனா மட்டும் |
| S3 | S4 | "Let's go" |
| S4 | S5 | `faceShape.confirmed === true` ஆனா மட்டும் |
| S5 | S3 | "Get Face Shape" — திரும்ப அளக்க |
| S5 | S2 | "Improve Fit" — அளவு மாத்த |
| S5 | S6 | "Finish & give feedback" |

**முக்கியம்:** S5-ல இருந்து S2/S3-க்கு திரும்பி வந்து, திரும்ப S5-க்கு போனா — **தேர்ந்தெடுத்த frame, colour போகக்கூடாது**. Session-ல இருக்கு, அதனால தக்கவைக்கணும்.

---

## ✅ Checklist

- [ ] Page திறந்ததும் S1 loading தெரியுது
- [ ] Progress bar நகருது
- [ ] "Powered by IIT 474-6" + group number தெரியுது
- [ ] Load ஆனதும் S2-க்கு தானா போகுது
- [ ] Console-ல `window.session` type பண்ணா object வருது
- [ ] `router.go('S5')` type பண்ணா S5 screen வருது
- [ ] Confirm பண்ணாம S4→S5 போக முடியல (block ஆகுது) ✓
- [ ] 380px அகலத்துல layout உடையல
- [ ] Console-ல சிவப்பு error இல்ல

---

## ❌ சரியாகலைன்னா

| பிரச்சனை | தீர்வு |
|---|---|
| எல்லா screen-உம் ஒரே நேரத்துல தெரியுது | CSS-ல `.screen { display: none }` இருக்கானு பாருங்க. Active-க்கு மட்டும் `display: block` |
| Router வேலை செய்யல | `js/session.js` `js/router.js`-க்கு **முன்னாடி** load ஆகணும். `index.html`-ல script வரிசை பாருங்க |
| S1 அங்கயே நின்னுடுது | Load event fire ஆகல. இப்ப stub-ஆ `setTimeout` use பண்ணலாம், Phase 3-ல நிஜமா connect பண்ணுவோம் |
| Phone-ல layout உடையுது | `<meta name="viewport">` tag இருக்கானு பாருங்க |

---

## 💡 Viva-க்கு

**"ஏன் single-page application?"**
> "Screen மாறும்போது page reload ஆனா, camera stream அறுந்துடும், MindAR tracking திரும்ப initialise ஆகணும் — 3-4 நொடி வீணா போகும். Single page-ல எல்லாம் session-ல இருக்கு, tracking தொடர்ந்து ஓடுது. `#TimeConsumption` code (frequency 30) — students நேரம் வீணாகுறதை பத்தி சொன்னாங்க — அதுக்கான design பதில் இது."
