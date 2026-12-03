# ahmadyaseen.com

Personal site of Ahmad Yaseen: cloud engineer, SaaS builder, and tech content creator (AYK On Tech).

**Live:** https://ahmadyaseen.com

## Structure

- `index.html`: home page. A halftone portrait hero (`js/portrait.js`: dots move out of the cursor's way, a click ripples, a double-click redraws it in characters), then a 3D story (a rock becomes a processor as you scroll, and the finished chip's blocks are my roles), the Patthar se Processor Tak episodes, projects, contact
- `js/site.js`: home page behaviour (story steps, chip blocks, episodes, live numbers, contact form, easter eggs)
- `js/chip3d.js`: the bundled 3D scene; source and build steps in `tools/3d/`
- `netlify/functions/stats.mjs`: live YouTube and Instagram numbers at `/api/stats` (needs `YOUTUBE_API_KEY` and `IG_ACCESS_TOKEN` set in Netlify)
- `journey.html` + `js/journey.js`: journey page (experience, education, skills, projects, certifications), rendered from `js/journey-data.js`
- `js/journey-data.js`: single source for journey content and the CV data used by "Export JSON"
- `journal.html` and `blog/`: build journal entries
- `styles/`: `main.css` (shared), plus one stylesheet per page
- `public/`: images, logos, cursors, certificates

Plain HTML, CSS and JavaScript. No build step for deploys (the 3D bundle is committed). The contact form uses Netlify Forms.

## Performance notes

- Fonts are self-hosted (latin subset only), images are WebP or small PNG icons, and below-the-fold images use `loading="lazy"`.
- The 3D scene loads as a module after the page content; a drawn rock shows until it is ready.
- Visitors who prefer reduced motion, or whose browser lacks WebGL, get a flat version with an interactive 2D chip.

## Run locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.
