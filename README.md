# Automating the Gaze

A self-hosted, mobile-friendly version of the *Automating the Gaze — AI × Visual Culture* magazine.
Originally built on Readymag; this is a static site you can host on GitHub Pages.

**Original:** https://readymag.website/u3528502321/6188073/

## What's here

```
index.html         Single-page site, scrolls through 5 sections
styles.css         Styles — desktop hero + mobile vertical stack
app.js             Smooth scroll (Lenis), keyboard nav, on-enter reveals
pages/             High-resolution page captures (1024px wide)
  1-introduction.jpg
  2-gaze-op-images.jpg
  3-harm-consent.jpg
  4-failure-responsibility.jpg
  5-resources.jpg
.nojekyll          Tells GitHub Pages to serve files as-is (no Jekyll)
tools/             Build pipeline used to capture pages (not deployed)
```

## Deploy to GitHub Pages

1. Create a new repository on GitHub (public, e.g. `automating-the-gaze`).
2. Push this folder to it (already set up locally — push with `git push -u origin main`).
3. On GitHub: **Settings → Pages**.
4. Under **Build and deployment**, set:
   - **Source:** *Deploy from a branch*
   - **Branch:** `main` / `(root)`
5. Save. After ~1 minute the site will be live at:
   `https://<your-username>.github.io/<repo-name>/`
6. Generate a QR code pointing to that URL for the board presentation.

## Local preview

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Features

- Vertical scroll through 5 sections with on-enter fade-in
- Smooth momentum scrolling (Lenis)
- Mobile-first vertical stack (auto-scales 1024px pages to viewport width)
- Side-nav dots jump to any section; keyboard arrows / J / K / Home / End also navigate
- Reduced-motion support — disables animations when system pref is set
- No backend, no build step, no JS dependencies beyond a single CDN-hosted scroll library

## Rebuilding the page captures (optional)

The page images were captured from the live Readymag site using a headless
Chromium scroll-and-stitch pipeline. To regenerate:

```sh
# 1. Capture viewport-sized chunks
node tools/capture.js

# 2. Stitch chunks into full page images
python3 tools/stitch.py
```

This produces refreshed `pages/*.jpg` if the source Readymag site changes.
