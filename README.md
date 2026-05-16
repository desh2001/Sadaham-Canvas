# ☸ දහම් සිතුවිල්ල — Buddha Post Generator

> A premium social media post generator for Dhammapada verses, built for **සිරි සදහම් විහාරය**.

---

## 📖 Overview

**දහම් සිතුවිල්ල** (Dhamma Sithuvillla) is a web-based tool that lets you create beautiful, high-quality social media posts featuring Dhammapada verses in both **Pāli** and **Sinhala**. Simply pick a background image, select a chapter and verse, and generate a ready-to-share 2160×2160 post image along with a pre-formatted social media caption.

---

## ✨ Features

- 🖼️ **Upload Custom Background** — Drag & drop or browse any JPG/PNG/WEBP image as the post background.
- 🌅 **Auto Background** — Choose from a curated gallery of pre-loaded backgrounds; the system intelligently crops each image to keep the main subject visible.
- 📜 **Full Dhammapada Library** — All **26 chapters** (වර්ග) with complete Pāli verses, Sinhala translations, and source references.
- 🔢 **Cascading Selection** — Chapter dropdown (sorted 1–26) → Verse dropdown, populated dynamically.
- 🎨 **High-Quality Export** — Posts are rendered at **2160×2160 px** (4K square), ideal for Instagram, Facebook, and WhatsApp.
- 📝 **Auto Caption Generator** — Generates a ready-to-paste social media caption with the full verse and hashtags.
- 📋 **One-Click Copy** — Copy the caption to clipboard instantly with visual confirmation.
- ⬇️ **Download** — Save the generated post as a PNG file.

---

## 🗂️ Project Structure

```
Buddha Post Generator/
│
├── index.html                      # Main application UI
├── style.css                       # Styling & design system
├── script.js                       # Core application logic & canvas renderer
├── data.js                         # Dhammapada verse data (all 26 chapters)
│
├── daham.png                       # "දහම් සිතුවිල්ල" title image (overlaid on posts)
├── Siri Sadaham Viharaya PNG.png   # Coloured temple logo (for light backgrounds)
└── Siri Sadaham Viharaya White.png # White temple logo (for dark backgrounds)
```

---

## 🚀 Getting Started

This is a pure **HTML + CSS + JavaScript** project — no build tools or server required.

### Run Locally

1. **Clone** or download this repository.
2. Open `index.html` in any modern browser (Chrome, Edge, Firefox).

```bash
# Using VS Code Live Server (recommended)
code .
# Then right-click index.html → "Open with Live Server"

# Or simply open directly:
start index.html   # Windows
open index.html    # macOS
```

> ⚠️ If using the **Auto Background** feature with online image URLs, a local HTTP server (like Live Server) is needed to avoid CORS issues. Direct file:// opening will still work for custom image uploads.

---

## 🎮 How to Use

### Step 1 — Choose a Background
| Option | How |
|--------|-----|
| 📤 **Upload** | Drag & drop an image onto the upload zone, or click to browse |
| 🌅 **Auto Background** | Click the **Auto Background** tab and select a preset from the grid |

### Step 2 — Select Chapter
- Choose a Dhammapada chapter (වර්ගය) from the dropdown (1–26).

### Step 3 — Select Verse
- Choose a specific verse (ගාථාව) from the populated sub-dropdown.

### Generate & Download
- Click **✨ Post හදන්න** to render the post on the canvas.
- Click **⬇️ Download කරන්න** to save it as a PNG.
- Copy the auto-generated **Social Media Caption** using the **📋 Copy Caption** button.

---

## 📜 Data Structure (`data.js`)

### `CHAPTER_NAMES`
A mapping of chapter codes to Sinhala chapter names:
```js
const CHAPTER_NAMES = {
  "01": "01. යමක වර්ගය",
  "02": "02. අප්පමාද වර්ගය",
  // ... up to "26"
};
```

### `VERSE_DATA`
A flat object keyed by `"chapter.verse"` (e.g., `"01.01"`):
```js
const VERSE_DATA = {
  "01.01": {
    number:  "01.01",
    pali:    "මනෝ පුබ්බංගමා ධම්මා ...",
    sinhala: "ජීවිතයේ හැම දේකටම සිතයි මුල්වෙන්නේ ...",
    source:  "(ජේතවනාරාමයේදී ... වදාළ ගාථාවකි ෴)"
  },
  // ...
};
```

---

## 🖼️ Adding More Auto Backgrounds

Open `script.js` and add entries to the `AUTO_BACKGROUNDS` array:

```js
{
  label:   'ධ්‍යාන බුදුරදුන්',               // Label shown in the grid
  url:     'https://example.com/image.jpg',   // Full image URL (must allow CORS)
  focalX:  0.75                               // Subject position 0.0 (left) → 1.0 (right)
}
```

> **`focalX` tip:** Set values between `0.6`–`0.85` so the main subject (e.g., Buddha statue) appears on the **right side** of the canvas — the uncovered area next to the verse card.

---

## ➕ Adding More Verses

Open `data.js` and add a new entry inside `VERSE_DATA` following the existing schema:

```js
"05.11": {
  number:  "05.11",
  pali:    "...",
  sinhala: "...",
  source:  "(... ෴)"
},
```

The chapter dropdown will automatically include it on the next page load.

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary Gold | `#c9963a` |
| Background | `#0f0d0a` |
| Card BG | `rgba(20,17,12,0.85)` |
| Post Resolution | `2160 × 2160 px` |
| Fonts | Noto Serif Sinhala, Noto Sans Sinhala, Inter |

---

## 📱 Social Media Caption Format

Each generated caption follows this template:

```
දහම් සිතුවිල්ල 🍃
.
.
.
.
"[Pāli verse]"

[Sinhala translation]

[Source reference]
.
.
.
.
.
#buddha #buddhaquotes #buddhalove ...
```

---

## 📦 Dependencies

No npm packages or external frameworks. All dependencies are loaded via CDN:

| Resource | Purpose |
|----------|---------|
| [Google Fonts — Noto Serif Sinhala](https://fonts.google.com/noto/specimen/Noto+Serif+Sinhala) | Sinhala serif text |
| [Google Fonts — Noto Sans Sinhala](https://fonts.google.com/noto/specimen/Noto+Sans+Sinhala) | Sinhala sans text |
| [Google Fonts — Inter](https://fonts.google.com/specimen/Inter) | UI text |

---

## 🙏 Credits

- Dhammapada verses sourced from [සිතුවිල්ල : ධම්ම පදය](https://darshanadharmasena.blogspot.com/p/blog-page_28.html)
- Built for **සිරි සදහම් විහාරය**

---

## 📄 License

This project is for religious and educational use by **සිරි සදහම් විහාරය**. All Dhamma content belongs to the public domain of the Buddhist tradition.
