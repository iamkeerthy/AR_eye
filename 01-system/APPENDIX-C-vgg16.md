# APPENDIX C — VGG-16 (Optional, நேரம் இருந்தா)

⚠️ **இது optional.** Geometric route (Appendix B) இல்லாமலே system முழுசா வேலை செய்யும். இது உங்க report-ல எழுதின claim-ஐ நிஜமாக்குறதுக்கு மட்டும்.

---

## Dataset — யார் தர்றது?

**நான் தர முடியாது.** எனக்கு internet access கிடையாது, நிஜ மனுஷங்க photos-ஐ உருவாக்கவும் முடியாது.

| Option | விவரம் |
|---|---|
| **Kaggle** — "Face Shape Dataset" | 5000 photos, சரியா இதே 5 வகை. இலவசம். Kaggle account வேணும் |
| **உங்க சொந்த photos** | Report-ல சொன்ன 400. Friends-கிட்ட கேளுங்க |
| **ரெண்டும்** ⭐ | Kaggle-ல pre-train → உங்க photos-ல fine-tune |

> ரெண்டும் சேர்த்தா, report-ல: *"Transfer learning on a public dataset with local fine-tuning on Sri Lankan facial data"* — இது 400 photos மட்டும் சொல்றதை விட **strong** methodology, மற்றும் உங்க §3.2-ல எழுதின "demographic diversity gap"-க்கு நேரடி பதில் 💪

---

## Folder layout

```
dataset/
├── train/{heart,long,oval,round,square}/   70%
├── val/{heart,long,oval,round,square}/     20%
└── test/{heart,long,oval,round,square}/    10%
```

---

## ⚠️ Crop margin — இது தான் முழு விளையாட்டு

MTCNN முகத்தை கண்டுபிடிக்கும்போது **இறுக்கமான box** கொடுக்கும். அது **தாடையையும் நெத்தியையும் வெட்டிடும்** — அதுதான் face shape-ஐ தீர்மானிக்கிற இரண்டு அம்சம்!

```python
MARGIN = 0.28   # ஒவ்வொரு பக்கமும் 28% கூடுதலா
```

Margin இல்லாம accuracy 40%-க்கு விழும். **இது தான் இந்த project-ல மிக பொதுவான தவறு.**

---

## Training parameters (உங்க report §4.3-ஓட match ஆகணும்)

| Parameter | Value |
|---|---|
| Architecture | VGG-16, ImageNet weights, base frozen |
| Input | 224 × 224 × 3 |
| Split | 70 / 20 / 10 |
| Optimiser | Adam |
| Learning rate | 0.001 (stage 1), 0.00001 (fine-tune) |
| Loss | categorical cross-entropy |
| Augmentation | rotation 15°, flip, shift 0.10, zoom 0.10, brightness 0.8–1.2 |
| Environment | Google Colab, T4 GPU |

**இரண்டு stage:**
1. Base freeze பண்ணி 25 epochs
2. `block5` மட்டும் unfreeze, LR 1e-5, 15 epochs

---

## Browser-க்கு convert

```bash
tensorflowjs_converter --input_format=keras --quantize_uint8 \
    faceshape_vgg16.keras ./faceshape_tfjs
```

`--quantize_uint8` — 55 MB → ~14 MB. Mobile data-ல test பண்ணுறவங்களுக்கு முக்கியம்.

Unzip → `models/faceshape_tfjs/` → page reload → app **தானா** switch ஆகும் ✨

---

## ⚠️ ஒரே ஒரு பெரிய ஆபத்து

Colab-ல generator print பண்ணும்:
```
class_indices: {'heart': 0, 'long': 1, 'oval': 2, 'round': 3, 'square': 4}
```

இந்த வரிசை `js/classifier.js`-ல இருக்கிற `CLASSES` array-க்கு **சரியா match ஆகணும்**.

தப்பா இருந்தா — model வேலை செய்யும், error வராது, ஆனா **எல்லா result-உம் தப்பான label**. கண்டுபிடிக்க ரொம்ப கஷ்டம். Print output-ஐ கண்டிப்பா check பண்ணுங்க.

---

## Preprocessing — browser-ல அதே மாதிரி

Keras `preprocess_input` VGG-16-க்கு:
1. RGB → **BGR** (channel reverse)
2. ImageNet mean கழி: `[103.939, 116.779, 123.68]`
3. **Normalise பண்ணக்கூடாது** (÷255 இல்ல)

Browser-ல இதே செய்யணும். இல்லைன்னா predictions குப்பையா வரும்.

---

## Report-க்கு தேவையான metrics

| Metric | எப்படி | Benchmark |
|---|---|---|
| Test accuracy | held-out 10% | Thapa et al. (2025): **92%** |
| Per-class P/R/F1 | `classification_report` | — |
| Confusion matrix | seaborn heatmap | — |
| Training curves | accuracy + loss | — |
| **Confirmation rate** | Phase 6 data | ⭐ உங்க சொந்த contribution |

கடைசி row முக்கியம். Test-set accuracy vs நிஜ user confirmation rate — ரெண்டையும் compare பண்ணி discuss பண்ணுங்க. அது தான் நல்ல Chapter 5 💪

---

## நேரம் இல்லைன்னா?

**Skip பண்ணுங்க.** Geometric route நல்லா வேலை செய்யுது, app-ஏ எந்த method-ன்னு honest-ஆ காட்டுது.

Viva-ல: *"The classification module is complete and model-ready. It currently runs the geometric landmark route; the trained network drops in without code changes. The interface always reports which route produced the result."*

இது நல்ல engineering answer — fallback design வச்சிருக்கீங்கன்னு காட்டுது 👍
