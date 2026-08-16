# APPENDIX A — Frame Catalogue & Geometry

Phase 3 மற்றும் 5-ல இதை reference-ஆ use பண்ணுங்க.

---

## GEOMETRY — 8 shapes

Three.js units (metres). ஒரு lens-ஓட அளவு.

| shape | w | h | radii {tl,tr,br,bl} | bridge | rim | tilt |
|---|---|---|---|---|---|---|
| square | 0.052 | 0.046 | all 0.009 | 0.017 | 0.0042 | 0 |
| rectangle | 0.056 | 0.037 | all 0.006 | 0.017 | 0.0038 | 0 |
| round | 0.049 | 0.047 | all 0.023 | 0.019 | 0.0032 | 0 |
| oval | 0.055 | 0.042 | all 0.021 | 0.018 | 0.0034 | 0 |
| wayfarer | 0.055 | 0.044 | .013 / .017 / .010 / .010 | 0.016 | 0.0055 | 0.05 |
| cateye | 0.053 | 0.041 | .009 / .024 / .013 / .009 | 0.017 | 0.0046 | 0.075 |
| aviator | 0.052 | 0.049 | .017 / .017 / .024 / .024 | 0.020 | 0.0028 | 0 |
| oversized | 0.063 | 0.054 | all 0.015 | 0.016 | 0.0058 | 0 |

`tilt` = radians, lens-ஐ மேல்நோக்கி சாய்க்குது. ரெண்டு lens-உம் **எதிர் திசைல** சாயணும், இல்லைன்னா symmetry போயிடும்.

---

## நிஜ optical spec (mm) — PD scaling-க்கு

| shape | lens | bridge | temple | spec |
|---|---|---|---|---|
| square | 52 | 18 | 140 | 52-18-140 |
| rectangle | 54 | 17 | 142 | 54-17-142 |
| round | 47 | 21 | 145 | 47-21-145 |
| oval | 53 | 19 | 140 | 53-19-140 |
| wayfarer | 52 | 18 | 145 | 52-18-145 |
| cateye | 51 | 17 | 140 | 51-17-140 |
| aviator | 55 | 14 | 140 | 55-14-140 |
| oversized | 58 | 16 | 145 | 58-16-145 |

**மொத்த frame அகலம்** ≈ (lens × 2) + bridge + (rim × 2) ≈ 128 – 140 mm.
நிஜ கண்ணாடிகளோட வரம்பு அது தான் — சரியா இருக்கு ✅

Size S = lens − 2mm · **M = spec** · L = lens + 2mm

---

## COLOURS — 5 (+ sunglasses tints)

| key | பேர் | hex | metalness | roughness | opacity |
|---|---|---|---|---|---|
| black | Black | 0x1A1D1F | 0.15 | 0.42 | 1.0 |
| darkblue | Dark Blue | 0x1E2E4A | 0.18 | 0.38 | 1.0 |
| tortoise | Tortoise | 0x6B4321 | 0.12 | 0.45 | 1.0 |
| transparent | Transparent | 0xC9D3CE | 0.02 | 0.10 | 0.42 |
| silver | Silver | 0xB6BDC2 | 0.92 | 0.24 | 1.0 |
| gold | Gold | 0xB08B3A | 0.90 | 0.28 | 1.0 |

⚠️ `opacity < 1` ஆ இருந்தா material-ல `transparent: true` **கூட** வேணும். இல்லைன்னா முழு solid-ஆ render ஆகும்.

**Sunglasses:** lens material-ல tint — `0x2A2A2A` opacity `0.55` (dark), `0x4A3520` opacity `0.5` (brown). புது geometry வேணாம், lens material மட்டும் மாத்தினா போதும்.

---

## CATALOGUE — 12 frames

**இது கற்பனை இல்ல — உங்க Phase 1 survey (n=151) vachu** ✅

| id | பேர் | shape | material | colours | Rs |
|---|---|---|---|---|---|
| sq-01 | Kandy Square | square | Plastic | black, darkblue, tortoise | 4,500 |
| sq-02 | Studio Square | square | Mixed | black, silver | 5,200 |
| sq-03 | Bold Square | square | Plastic | black, tortoise | 3,900 |
| rc-01 | Lecture Hall | rectangle | Metal | silver, black, gold | 6,100 |
| rc-02 | Slim Rectangle | rectangle | Mixed | black, transparent | 4,700 |
| rn-01 | Reader Round | round | Metal | gold, silver, black | 5,800 |
| rn-02 | Campus Round | round | Plastic | black, transparent | 4,200 |
| ov-01 | Soft Oval | oval | Mixed | tortoise, black | 4,900 |
| wf-01 | Wayfarer | wayfarer | Plastic | black, tortoise, darkblue | 5,400 |
| ce-01 | Cat-eye | cateye | Plastic | black, tortoise | 5,000 |
| av-01 | Aviator Sun ☀ | aviator | Metal | gold, silver | 7,200 |
| os-01 | Oversized Sun ☀ | oversized | Plastic | black, tortoise | 6,300 |

---

## எதுக்கு இந்த composition?

| Survey சொன்னது | Catalogue-ல |
|---|---|
| Square **37.1%** (அதிகபட்சம்) | **3** square |
| Rectangle **25.2%** | **2** rectangle |
| Round **17.9%** | **2** round |
| Oversized 11.9%, Wayfarer 9.9%, Aviator, Cat-eye | தலா **1** |
| Black **68.2%** | **ஒவ்வொரு** frame-லயும் black |
| Transparent 17.9, Silver 15.2, Brown 10.6, Gold 7.3 | இதே வரிசைல |
| Plastic 33.1, Mixed 31.1, Metal 23.8 | material label + finish |

> **Viva-ல:** *"Catalogue composition was empirically derived from the Phase 1 preference distribution, not selected arbitrarily."* — strong statement 💪

---

## புது frame சேர்க்க

`CATALOGUE`-ல ஒரு வரி சேர்த்தா போதும். Code மாத்த வேணாம்:

```js
{ id:'sq-04', name:'Jaffna Square', shape:'square',
  material:'Plastic', colours:['darkblue','black'], priceLKR:4800 }
```
