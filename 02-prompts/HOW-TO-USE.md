# 📋 Prompts எப்படி use பண்றது

---

## ஒவ்வொரு phase-க்கும் இதே 5 படி

1. `01-system/PHASE-N-*.md` முதல்ல படிங்க (3 நிமிஷம்)
2. இங்க `PROMPT-N.md` திறங்க
3. `--- PROMPT START ---` முதல் `--- PROMPT END ---` வரை **முழுசா** copy
4. VS Code-ல Claude chat-ல paste → Enter
5. Browser-ல test → PHASE file-ல ✅ checklist

---

## ⚠️ நாலு விதி

**1. ஒரே நேரத்துல ஒரு prompt.** ரெண்டை ஒண்ணா paste பண்ணாதீங்க.

**2. ஒரே chat-ல இருங்க.** புது chat திறந்தா முன்னாடி என்ன செஞ்சோம்னு Claude-க்கு தெரியாது.

**3. சரியான folder திறந்திருக்கணும்.** VS Code-ல project folder (parent இல்ல).

**4. Test ✅ ஆனா தான் அடுத்தது.** குறிப்பா Phase 3.

---

## தப்பா போச்சுன்னா

Claude-கிட்ட **நேரா, குறிப்பா** சொல்லுங்க:

✅ நல்ல எடுத்துக்காட்டு:
> கண்ணாடி தெரியுது ஆனா ரொம்ப பெருசு, முகத்தை மறைக்குது. Console-ல mm/unit = 890 காட்டுது.

> Console error: `Cannot read properties of undefined (reading 'pdMm')` — Phase 2-ல confirm பண்ணதுக்கு அப்புறம் வருது

❌ மோசமான எடுத்துக்காட்டு:
> வேலை செய்யல

**Error message-ஐ அப்படியே copy பண்ணி paste பண்ணுங்க.** 10 மடங்கு பயனுள்ளது.

---

## Prompt-ஐ மாத்தலாமா?

ஆம் — கடைசில உங்க requirement சேர்க்கலாம்:

> ...மேல சொன்ன மாதிரி. கூடுதலா, frame பேரை Tamil-லயும் காட்டுங்க.

ஆனா **இருக்கிற வரிகளை நீக்காதீங்க**, குறிப்பா:
- Anchor numbers (168, 33, 263) — உங்க report-ல எழுதியிருக்கு
- MindAR — Progress Report-ல stated engine
- Session state structure — எல்லா phase-உம் இதை நம்பியிருக்கு

---

## Claude வேற மாதிரி build பண்ணா?

Code அப்படியே ஒரே மாதிரி வராது — **அது சரி தான்**. முக்கியம் checklist pass ஆகுதா-ன்னு மட்டும்.

ஆனா மூணு விஷயம் மாறக்கூடாது:
1. **MindAR** தான் AR engine (Unity, AR.js, MediaPipe இல்ல)
2. **Anchor 168** தான் கண்ணாடி இடம்
3. **`confirmed === true`** ஆனா தான் suggestion — இது உங்க core idea

இது மூணும் உங்க Progress Report-ல எழுதியிருக்கு / core idea. வேற எதுவும் use பண்ணா viva-ல contradiction வரும்.

---

## 6 Prompts

| File | முடிஞ்சதும் |
|---|---|
| `PROMPT-1.md` | Loading screen + router + session |
| `PROMPT-2.md` | Improve Fit — Man/Woman, PD |
| `PROMPT-3.md` | ⭐ கண்ணாடி முகத்துல, PD அளவுல |
| `PROMPT-4.md` | Face shape → confirm |
| `PROMPT-5.md` | Auto-suggest + studio |
| `PROMPT-6.md` | Feedback + deploy |

`PROMPT-1.md` ஆரம்பிங்க 🚀
