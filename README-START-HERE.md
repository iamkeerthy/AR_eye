# 🚀 START HERE — Virtual Eyewear Try-On (v2)

IIT 474-6 · Uva Wellassa University
Analyzing the acceptance of An Augmented Reality Based Solution for Virtual Eyewear Selection

---

## இதுல என்ன இருக்கு

```
vto-kit/
├── README-START-HERE.md        ← இது
├── 01-system/                  ← PHASES — என்ன செய்யணும்னு விளக்கம்
│   ├── PHASE-0-core-idea.md    ⭐ முதல்ல இது
│   ├── PHASE-1 ... PHASE-6
│   └── APPENDIX-*.md           (3 files — reference)
└── 02-prompts/                 ← PROMPTS — VS Code-ல paste பண்ணுறது
    ├── HOW-TO-USE.md
    └── PROMPT-1 ... PROMPT-6
```

---

## Loop

```
01-system/PHASE-N படி  →  02-prompts/PROMPT-N copy
        →  VS Code Claude-ல paste  →  browser-ல test
        →  PHASE-ல ✅ checklist  →  அடுத்த phase
```

ஒரே நேரத்துல **ஒரு** prompt மட்டும். Test ✅ ஆனா தான் அடுத்தது.

---

## 6 Phases

| Phase | முடிஞ்சதும் என்ன தெரியும் | நேரம் |
|---|---|---|
| **1** | Loading screen + screen router | 1.5 மணி |
| **2** | Improve Fit — Man/Woman, PD தேர்வு | 1.5 மணி |
| **3** | ⭐ கண்ணாடி முகத்துல, PD-க்கு ஏத்த அளவுல | 3 மணி |
| **4** | Face shape சொல்லுது → நான் confirm பண்றேன் | 2.5 மணி |
| **5** | Confirm பண்ண shape-க்கு auto-suggest + try-on studio | 2.5 மணி |
| **6** | Feedback form + deploy | 2 மணி |

**Phase 3 தான் முதுகெலும்பு.** அது ஆனா, மீதி எல்லாம் எளிது.

---

## ⚠️ ரெண்டு விதி

**1. `index.html`-ஐ double-click பண்ணாதீங்க.**
`file://` URL-ல camera **ஒரு நாளும்** வேலை செய்யாது. எப்பவும்:
```bash
python3 -m http.server 8000
```
→ `http://localhost:8000`

**2. Phase வரிசையை மாத்தாதீங்க.**
Phase 3 இல்லாம Phase 4, 5 வேலை செய்யாது — ரெண்டும் camera + tracking மேல தான் நிக்குது.

---

## Dataset பத்தி — clear-ஆ

| | என்ன | தேவையா |
|---|---|---|
| Survey / interview data (151 students) | Friends சேகரிச்சது | ❌ System-க்கு தேவையில்ல, report-க்கு மட்டும் |
| 400 face photos | VGG-16 train பண்ண | ⚠️ Phase 4-ல **optional** |

Phase 4-ல photos **இல்லாமலேயே** face shape கண்டுபிடிக்கிற வழி இருக்கு (முகத்தோட அளவு விகிதங்கள் vachu). VGG-16 அப்புறம் நேரம் இருந்தா சேர்க்கலாம் — `APPENDIX-C` பாருங்க.

---

## ⚖️ ஒரு முக்கியமான குறிப்பு

நீங்க காட்டின screenshots ஒரு commercial product (DeepAR/Fittingbox base). அதோட **flow** — loading → fit → face shape → suggest → try-on — இது industry-ல பொதுவான UX pattern. அதை follow பண்றது சரி தான் ✅

ஆனா:
- ❌ அவங்க **logo, brand name, "Powered by DeepAR"** — copy பண்ணாதீங்க
- ❌ அவங்க **screenshots, product photos, icons** — use பண்ணாதீங்க
- ✅ உங்க **சொந்த branding**, சொந்த frames, சொந்த code

Report-ல எழுதும்போது: *"The interaction flow follows established virtual try-on conventions"* — இப்படி சொல்லலாம், honest-ஆ இருக்கும்.

---

இப்ப `01-system/PHASE-0-core-idea.md` படிங்க 🙂
