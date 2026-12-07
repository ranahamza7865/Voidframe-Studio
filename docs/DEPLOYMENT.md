# Deployment

The template is a static folder — any static host works. All asset paths
are relative, so it deploys fine both at a domain root and in a
sub-folder (e.g. `username.github.io/my-site/`).

## GitHub Pages

1. Create a repository (e.g. `my-site`).
2. Upload **all** template files and folders to the repo root — including
   `assets/`, `vendor/`, `css/`, `js/` and the docs. Missing folders are
   the #1 cause of 404s. GitHub's file uploader is case-sensitive like
   the server: keep file names exactly as they are.
3. Repo **Settings → Pages → Build and deployment**: Source
   "Deploy from a branch", Branch `main`, folder `/ (root)`. Save.
4. Wait ~1 minute; your site appears at
   `https://username.github.io/my-site/`.

## Netlify

Drag the template folder onto app.netlify.com/drop — done.

## Vercel

`vercel` CLI in the folder, or import the repo in the dashboard
(framework preset: "Other").

## Cloudflare Pages

Create a Pages project → upload the folder or connect the repo →
no build command, output dir = `/` (root).

## Any web host (cPanel, FTP)

Upload the folder contents to `public_html/` (or your web root).

## Pre-flight checklist

- [ ] `index.html`, `css/`, `js/`, `vendor/`, `assets/img/` all uploaded
- [ ] `js/config.js` customized (brand, colors, content, endpoint)
- [ ] Demo images replaced with your own
- [ ] Contact form tested once with a real submit
- [ ] Browser console shows no red errors (a single Three.js-style
      deprecation *warning* is normal only in unpatched copies — this
      template ships with it removed)
