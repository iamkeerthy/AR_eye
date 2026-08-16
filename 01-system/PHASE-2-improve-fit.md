# PHASE 2 — Improve Fit (அளவு அமைப்பு)

⏱️ ~1.5 மணி · 🎯 **Man/Woman அல்லது PD தேர்வு → session-ல சேமிக்கணும்**

---

## S2 — Improve Fit

```
              IMPROVE FIT

  To guarantee a try-on with a perfect size,
              please choose:

        [ WOMAN ]      [ MAN ]

        ───────── OR ─────────

      Select your pupillary distance

              [ Choose ▾ ]

              [ Confirm ]
```

---

## ரெண்டு வழி, ஒரே முடிவு

| வழி | User செய்யுறது | சேமிக்குறது |
|---|---|---|
| **Preset** | WOMAN அழுத்துறாங்க | `pdMm: 62`, `source: 'preset'` |
| **Preset** | MAN அழுத்துறாங்க | `pdMm: 64`, `source: 'preset'` |
| **Manual** | Dropdown-ல 6.8 cm | `pdMm: 68`, `source: 'manual'` |

Dropdown: **5.4 cm முதல் 7.4 cm வரை, 0.1 படி** (21 options).
ஒவ்வொண்ணும் இப்படி காட்டணும்: `6.4 cm (64 mm)`

---

## ஏன் இந்த சராசரி எண்கள்?

Optical industry-ல பொதுவா ஏத்துக்கிட்ட மதிப்புகள்:

| | சராசரி PD |
|---|---|
| வயது வந்த பெண் | ~62 mm |
| வயது வந்த ஆண் | ~64 mm |

**Report-ல இப்படி எழுதுங்க:** *"Gender presets use population-average interpupillary distances as a first approximation, with manual selection available for users who know their measured PD."*

⚠️ இது ஒரு **approximation** தான், அளவீடு இல்ல. Screen-லயே சின்னதா ஒரு வரி போடுங்க: *"Presets use population averages. If you know your measured PD, choose it below for a closer fit."* — இது honest, viva-ல நல்லா இருக்கும்.

---

## Validation

- ரெண்டுல ஒண்ணு தேர்ந்தெடுக்காம **Confirm அழுத்த முடியாது**
- Preset அழுத்தினா dropdown clear ஆகணும் (ரெண்டும் ஒரே நேரத்துல select ஆகக்கூடாது)
- Dropdown தேர்ந்தெடுத்தா preset button-ஓட highlight போகணும்
- Confirm ஆனதும் `session.fitProfile` set ஆகி S3-க்கு போகணும்

---

## S5-ல இருந்து திரும்ப வந்தா?

User "Improve Fit" அழுத்தி திரும்ப வர்றாங்க. அப்ப:
- ஏற்கனவே தேர்ந்தெடுத்தது **highlight ஆகி இருக்கணும்**
- மாத்தி Confirm பண்ணா → **உடனே** முகத்துல இருக்கிற கண்ணாடி அளவு மாறணும்
- Face shape confirm ஆனது **போகக்கூடாது** — அது வேற விஷயம்

---

## ✅ Checklist

- [ ] WOMAN / MAN buttons தெரியுது
- [ ] PD dropdown-ல 5.4 – 7.4 cm, 0.1 படி
- [ ] ஒண்ணும் தேர்ந்தெடுக்காம Confirm disabled
- [ ] MAN அழுத்தினா highlight ஆகுது
- [ ] அப்புறம் dropdown தேர்ந்தெடுத்தா MAN highlight **போகுது**
- [ ] Confirm → S3-க்கு போகுது
- [ ] Console-ல `session.fitProfile` → `{source:'manual', pdMm:68}` மாதிரி
- [ ] "population averages" குறிப்பு தெரியுது
- [ ] Keyboard-ல மட்டும் (Tab + Enter) முழுசா செய்ய முடியுது

---

## ❌ சரியாகலைன்னா

| பிரச்சனை | தீர்வு |
|---|---|
| Confirm எப்பவும் disabled | Preset button-ஓட click handler-ல session set ஆகுதா, அப்புறம் button state refresh ஆகுதா பாருங்க |
| ரெண்டும் ஒரே நேரத்துல select ஆகுது | ஒண்ணு தேர்ந்தெடுக்கும்போது இன்னொண்ணை clear பண்ண forget ஆகிருக்கு |
| PD cm-ஆ mm-ஆ குழப்பம் | Session-ல **எப்பவும் mm**. cm screen-ல காட்டுறதுக்கு மட்டும். `6.4 cm → 64 mm` |
| திரும்ப வந்தா highlight இல்ல | Screen enter ஆகும்போது session-ல இருந்து UI-ஐ restore பண்ணணும் |

---

## 💡 Viva-க்கு

**"PD எதுக்கு கேட்குறீங்க?"**
> "Camera-ல முகம் எவ்ளோ பெருசா தெரியுதுன்னு பாத்தா, அது நிஜ முக அளவா இல்ல camera தூரமான்னு தெரியாது. PD ஒரு reference measurement — அது தெரிஞ்சா, screen pixels-ஐ நிஜ millimetre-ஆ மாத்தலாம். அப்ப frame-ஐ அதோட நிஜ specification-ல (உதாரணம் 52-18-140) render பண்ணலாம். இது `#SizeGuide` code-க்கான (frequency 28) நேரடி பதில்."

**"சராசரி எண் தப்பா இருந்தா?"**
> "அதனால தான் manual option இருக்கு. Preset ஒரு தொடக்க புள்ளி மட்டும், screen-லயே அதை சொல்லியிருக்கோம். PD தெரிஞ்சவங்க அதை நேரா தேர்ந்தெடுக்கலாம். இது accuracy vs friction trade-off — commercial systems-உம் இதே அணுகுமுறை தான்."
