# Voidframe — Premium Dark Portfolio Template

A single-page, dark futuristic studio template with a real-time 3D hero
(chrome sphere + three orbiting rings), scroll choreography, portfolio
filtering and a configurable contact form.

Built with plain HTML, CSS and JavaScript. **No build step, no frameworks,
no dependencies to install.**

## Highlights

- Real 3D hero (Three.js, locally included — works offline)
- Every color, text, image and link configurable from one file: `js/config.js`
- Scroll-scrubbed word reveal, animated marquees, 3D-tilt portfolio cards
- Filterable portfolio with automatic category chips and counts
- Contact form with loading / success / error states and a clearly labeled
  demo mode when no endpoint is configured
- Responsive (mobile, tablet, desktop), keyboard accessible,
  honors `prefers-reduced-motion`
- Works from a plain folder: double-click `index.html`, or host anywhere

## Quick start

1. Download / unzip the template.
2. Open `index.html` in your browser — that's it.
3. To customize, edit **`js/config.js`** and reload.
   Full walkthrough: [CUSTOMIZATION.md](CUSTOMIZATION.md) ·
   Install guide: [docs/INSTALL.md](docs/INSTALL.md) ·
   Deploy: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

## Project structure

```
index.html            the page
css/styles.css        all styling (design tokens at the top)
js/config.js          ★ YOUR SETTINGS — edit this file
js/site.js            applies the config to the page (no need to edit)
js/main.js            behavior: reveals, filters, tilt, form, menus
js/hero-scene.js      the 3D hero scene
vendor/three.min.js   Three.js r160 (MIT license, included locally)
assets/img/           demo images — replace with your own
docs/                 install, deployment and form-endpoint guides
screenshots/          preview images
serve.js              optional: tiny local preview server (node serve.js)
```

## Requirements

- Any modern browser (Chrome, Edge, Firefox, Safari)
- To edit: any text editor (VS Code recommended)
- Internet only for the Google Fonts load; everything else is local.
  Offline, the site falls back to system fonts.

## Browser support

Latest Chrome, Edge, Firefox and Safari. The 3D hero needs WebGL
(near-universal); without it the page shows a static fallback sphere.

## License & credits

See [LICENSE.md](LICENSE.md). In short: use the template in your own
projects (client or commercial); don't resell or redistribute the template
itself. Third-party assets: [Three.js](https://threejs.org) (MIT),
Google Fonts Unbounded / Instrument Sans / JetBrains Mono (SIL OFL).
Demo images and texts are for preview — replace them before publishing.
