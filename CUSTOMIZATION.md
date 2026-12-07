# Customization Guide

Everything on the page is controlled by **one file: `js/config.js`**.
Open it in any text editor, change values, save, refresh the browser.

- Colors accept any CSS color: `#a855f7`, `rgb(…)`, `hsl(…)`, `oklch(…)`.
- Image paths are relative to `index.html` (`assets/img/...`).
- Leave optional strings empty (`""`) to hide them.

## 1. Brand & logo

```js
brand: {
  name: "Voidframe",     // wordmark text
  suffix: " studio",     // dimmed text after the name ("" hides it)
  logoUrl: ""            // e.g. "assets/img/logo.svg" — replaces the text wordmark
}
```

The browser-tab icon lives in `favicon.svg` — edit or replace that file.
The giant footer wordmark uses `name + suffix` as text.

## 2. Colors

```js
colors: {
  background: "oklch(12% .008 285)",  // page background
  foreground: "oklch(96% .005 285)",  // main text
  accent1:    "oklch(70% .22 302)",   // primary purple: buttons, links, ring 1
  accent2:    "oklch(86% .14 200)",   // cyan: highlights, HUD, ring 2
  accent3:    "#ff2d4a"               // red: progress tip, ring 3
}
```

These flow into the UI **and** the 3D scene (rings, lights, reflections).
Simple starting points: `accent1: "#a855f7"`, `accent2: "#22d3ee"`,
`accent3: "#f43f5e"`.

## 3. Hero

`headingLines` — one string per line (uppercase reads best). Set
`gradientLine` to the line index (0, 1, …) that gets the animated gradient,
or `"-1"` for none. CTAs take any label + in-page anchor (`#contact`,
`#work`) or a full URL.

## 4. Ticker bands

`marquee.services` and `marquee.loop` are plain word lists (rendered
twice for the seamless loop). `durationSeconds` = time per loop; lower is
faster.

## 5. Services

Each item: `title`, `description`, `image`. The image shows in the sticky
panel when the row is hovered — reuse one image across rows or give each
row its own. Image size guide: **landscape 4:3, ≥1200px wide**, JPG.

## 6. About

`statement` is revealed word-by-word on scroll — keep it to one or two
sentences. `cards` accept any number; the layout staggers the middle and
last card on desktop.

## 7. Portfolio

```js
items: [{ title: "My project", category: "web", image: "assets/img/my.jpg" }]
```

- `category` is one lowercase word — filter chips are generated
  automatically, with counts.
- Images: **4:3, ≥1200px wide** JPG (the cards crop with `object-fit`).
- Cards are demo buttons; wire them to real case-study URLs by editing
  the card template in `js/site.js` (search `work-grid`).

## 8. Process

`stages` — any number; the timeline line, percent counter and markers
adjust automatically.

## 9. Contact & form

See [`docs/FORM-ENDPOINTS.md`](docs/FORM-ENDPOINTS.md). In short:

- `email` → shows a "Prefer email?" mailto line (optional).
- `endpoint: ""` → **demo mode**: submitting shows an honest notice, never
  a fake success.
- `endpoint: "https://formspree.io/f/yourid"` → live form with loading /
  success / error states.

## 10. Social links & footer

```js
social: [{ label: "Instagram", url: "https://instagram.com/you" }],
footer: { text: "Copyright 2026 Your Studio." }
```

## 11. Images checklist

| Where | Size | File |
|---|---|---|
| Portfolio cards | 4:3, ≥1200px | `assets/img/` |
| Services panel | 4:5, ≥1200px | `assets/img/` |
| Logo (optional) | ~2:1 SVG/PNG | `assets/img/` |

## 12. Beyond the config

- Fonts: swap the families in `index.html` (Google Fonts link) and the
  three `--font-*` tokens at the top of `css/styles.css`.
- 3D scene tuning (ring speeds, tilts, star count): `js/hero-scene.js`,
  clearly commented.
- Spacing/typography scale: tokens at the top of `css/styles.css`.
