# Changelog

## 1.0.0 — 2026-12-08

First commercial release of the Voidframe template.

### Added

- `js/config.js` — centralized site configuration (brand, colors, hero,
  ticker bands, services, about, portfolio, process, contact, social,
  footer, meta) applied by the new `js/site.js`.
- Config-driven theming: the 3D hero rings, lights and UI accents follow
  `config.colors`.
- Functional contact form states: loading, success, error, plus an honest
  "demo mode" notice when no endpoint is configured
  (`contact.endpoint` in `js/config.js`). See `docs/FORM-ENDPOINTS.md`.
- Optional brand logo image, social links row, and contact email line.
- Docs: `README.md`, `CUSTOMIZATION.md`, `docs/INSTALL.md`,
  `docs/DEPLOYMENT.md`, `docs/FORM-ENDPOINTS.md`; `screenshots/`.

### Fixed

- 3D hero rewritten as a classic script (no ES modules) so the site works
  when opened directly from disk (`file://`) as well as from any host.
- Three.js served locally from `vendor/three.min.js`; its console
  deprecation notice removed so the browser console stays clean.
- Corrected asset paths for sub-directory hosting (e.g. GitHub Pages
  project sites) — all references are relative.
- Portfolio filter chips and counts are generated automatically from the
  configured items.
- Services panel now swaps images when hovering rows (matches the
  reference choreography), with a springing row highlight.
- Cursor-follower (glow + ring) added, gated to fine pointers and
  disabled under `prefers-reduced-motion`.
- About-section background motion matched to the reference: rotating
  orbit ring (40 s), drifting blur orbs (18/22/26 s), streaming floor
  grid (3 s), corrected parallax ranges.

### Notes

- Demo texts and images are placeholders for buyers to replace.
- The old `_archive-previous-build/` folder, if present, is not part of
  the template and can be deleted before packaging.
