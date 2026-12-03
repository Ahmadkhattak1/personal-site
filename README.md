# ahmadyaseen.com

Personal site of Ahmad Yaseen: cloud engineer, SaaS builder, and tech content creator (AYK On Tech).

**Live:** https://ahmadyaseen.com

## Structure

- `index.html`: home page (hero, projects, AYK On Tech socials, build journal, capabilities, contact)
- `journey.html` + `js/journey.js`: journey page (experience, education, skills, projects, certifications), rendered from `js/journey-data.js`
- `js/journey-data.js`: single source for journey content and the CV data used by "Export JSON"
- `journal.html` and `blog/`: build journal entries
- `styles/`: `main.css` (shared), plus one stylesheet per page
- `public/`: images, logos, cursors, certificates

Plain HTML, CSS and JavaScript. No build step. The contact form uses Netlify Forms.

## Performance notes

- Images are WebP, sized to roughly 2x their display size. Below-the-fold images use `loading="lazy"`.
- Three.js (contact background) loads only when the contact section approaches the viewport.
- The greeting splash plays once per browser session.

## Run locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.
