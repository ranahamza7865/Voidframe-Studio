# Installation

## 1. What you need

- Any modern browser (Chrome, Edge, Firefox, Safari)
- A text editor (VS Code recommended) to edit `js/config.js`
- Nothing else — no Node, no npm, no build step

## 2. Open the template

**Option A — just open it:** double-click `index.html`.
Everything works from disk, including the 3D hero.

**Option B — local server (nicer for editing):**

```bash
# from the template folder — pick whichever tool you have:
node serve.js          # then open http://localhost:8123
# or
python -m http.server 8000   # then open http://localhost:8000
# or use the "Live Server" extension in VS Code
```

## 3. Make it yours (15 minutes)

1. Open `js/config.js`.
2. Set `brand.name` / `brand.suffix` (and `brand.logoUrl` if you have a
   logo file).
3. Set `colors` (see CUSTOMIZATION.md §2 for easy hex starting points).
4. Replace the hero `headingLines` + `description`.
5. Replace `services.items`, `work.items`, `process.stages`,
   `about.cards` with your content.
6. Drop your images into `assets/img/` and point the config at them
   (4:3 for portfolio, 4:5 for services, ≥1200px wide).
7. Set `contact.email` and, when ready, `contact.endpoint`
   (see `FORM-ENDPOINTS.md`).
8. Add your `social` links and `footer.text`.
9. Replace `favicon.svg` if you have your own mark.

## 4. Folder contents you will ship

```
index.html  favicon.svg
css/        js/        vendor/    assets/img/
docs/       screenshots/          README / LICENSE / CHANGELOG / CUSTOMIZATION
```

Everything is loaded relatively, so the folder can be renamed, moved,
zipped or uploaded as-is.

## 5. Troubleshooting

| Symptom | Fix |
|---|---|
| Page loads but hero sphere is flat/static | WebGL blocked; try another browser, or check the console for a missing `vendor/three.min.js` |
| Fonts look different | No internet for Google Fonts — offline fallback fonts are shown |
| Changes in `config.js` don't appear | Hard-refresh (Ctrl+F5); check the browser console for a syntax error in your edit |
| 404s in the console | A file wasn't uploaded — compare your host's files against the structure above |
