# Fleury Niyokwizera — Portfolio

🔗 **Site :** [fleury-fcn.github.io](https://fleury-fcn.github.io) · English: [fleury-fcn.github.io/en/](https://fleury-fcn.github.io/en/)

Portfolio of **Fleury Niyokwizera**, Data Engineer and first-year Master's student in **Data Modeling** at **Université de Lille**.

🔎 **Available now for a work-study position or internship**: Data Engineer, AI Engineer, Data Analyst, Data Scientist or BI, in France or Belgium.

## ✨ Highlights

- 🤖 **Halal Assistant**: an AI agent (RAG on pgvector + Claude via OpenRouter) built into [HalalOpenFoodFacts.org](https://halalopenfoodfacts.org) and [HalalOpenBeautyFacts.org](https://halalopenbeautyfacts.org). Responses in under 3 s, 85% accuracy on 200 test questions.
- 🗄️ **Two open source data platforms** in production: 4.5M+ products, sync time cut from 9 h to 55 min, 25,000 Celery tasks a day, 99.5% availability.
- 📊 Big data (PySpark, 40M rides), automated price tracking (PriceWatch), machine learning on insurance data (fraud, health costs) and applied statistics projects.

## 🖥️ About this site

A static site served by GitHub Pages from `main`, with no framework and no animation library.

- **Two real pages**: `/` (French) and `/en/` (English), generated from one template. The language switch is instant with JavaScript and falls back to a normal link without it.
- **Design**: cobalt and peach (from the portrait), Bricolage Grotesque for headings, Geist for text, both self-hosted. Light by default, dark theme available.
- **First screen**: name, role, availability, CV and email, then the "9 h to 55 min" bar drawn to scale. The CV button stays in the header.
- **Projects**: real screenshots, a filter by field, and an interactive Halal Assistant demo built from real product records. A live product search is coded in `assets/js/assistant.js` behind `LIVE_SEARCH = false`: enable it once `/proxy/v2/search` and `/proxy/v2/product` allow requests from `https://fleury-fcn.github.io`.
- **Accessibility**: semantic HTML, visible focus, skip link, `prefers-reduced-motion` respected, content readable without JavaScript.

## 📁 Structure

```
.
├── src/
│   ├── template.html          # Page markup
│   ├── i18n/fr.json, en.json  # All page texts
│   └── cv/cv.json             # CV content (French and English)
├── scripts/
│   ├── build.mjs              # Generates index.html, en/index.html, sitemap.xml, fonts
│   ├── cv.mjs                 # Generates both CV PDFs
│   ├── images.mjs             # Optimised images
│   └── og.html, og.mjs        # Share images
├── index.html, en/index.html  # GENERATED
└── assets/                    # css, js, img, fonts, CV PDFs
```

## ✏️ Editing

```bash
npm install          # once
npm run build        # after any change in src/ — regenerates the pages
npm run serve        # preview on http://localhost:8765
```

- **Change a text**: edit the key in `src/i18n/fr.json` **and** `src/i18n/en.json`, then `npm run build`. Keys ending in `.html` may contain HTML; the others are escaped.
- **Change the layout**: edit `src/template.html`. Put `data-i18n="key"` on an empty element, or `data-i18n-attr="alt=key;href=key"` for attributes. The build stops if a key is missing in one language.
- **Do not edit** `index.html` or `en/index.html` directly: they are overwritten by the build.
- **Update the CVs**: edit `src/cv/cv.json`, then `npm run cv` (needs Google Chrome). It stops if a CV no longer fits on one page.
- **Images**: `npm run images`. **Share images**: `npm run serve`, then `npm run og` in another terminal.

## 🚀 Deployment

GitHub Pages serves the repository from `main`. The generated pages are committed, so every push deploys with no extra step.

## 📫 Contact

- Email: fleuryniyokwizera2021@gmail.com
- [LinkedIn](https://www.linkedin.com/in/fleuryniyokwizera) · [GitHub](https://github.com/fleury-fcn)
