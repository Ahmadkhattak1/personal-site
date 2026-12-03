# 3D chip (home page)

`chip3d.src.js` is the source of the home page's 3D story: a rock becomes a
silicon crystal, a wafer, a die and a processor as you scroll. The site loads
the bundled, minified file at `js/chip3d.js`.

To rebuild after editing the source:

```sh
cd tools/3d
npm install
npm run build
```

The die's top-face artwork is `public/3d/die-top.webp`. It is rendered from the
same drawing as the flat chip on the page, so the two always match.

This folder has its own `package.json` on purpose: Netlify only installs
dependencies from the repository root, so nothing here runs during deploys.
