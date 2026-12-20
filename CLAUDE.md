# CLAUDE.md

Guidance for Claude Code (and humans) working on this repository: Abozar Alizadeh's personal site,
served by GitHub Pages at https://abozaralizadeh.github.io/. [README.md](README.md) mirrors the
page's story as the GitHub profile text; keep the two in step when the story changes.

## What this is

One static page, no build step: `index.html` (the whole story, newest work first),
`assets/css/site.css`, `assets/js/site.js` (scroll scenes, typing, the contributions chart, lazy
video). GitHub Pages publishes every push to `master`. The project sites under the same domain
(`/Felinquent/`, `/ScrollTax/`, `/cronai/` …) come from their own repositories.

## Commands

```bash
python3 -m http.server 8765 --bind 127.0.0.1     # local preview (VS Code: "Preview site" launch profiles)
node scripts/update-contributions.mjs             # refresh data/contributions.json from the public profile
node scripts/update-sitemap.mjs                   # rebuild sitemap.xml + robots.txt from the links on the page
sudo bash setup_service.sh [port]                 # optional preview service on a Linux VM (journalctl -u abozar-site.service -f)
```

Behind an HTTPS proxy, Node's `fetch` needs `NODE_USE_ENV_PROXY=1` (plus the proxy's CA bundle in
`NODE_EXTRA_CA_CERTS`). GitHub Actions needs neither.

The daily workflow (`.github/workflows/update-contributions.yml`, 04:17 UTC) runs both scripts and
commits `data/contributions.json`, `sitemap.xml` and `robots.txt` when they change.

## SEO: what is in place and why

- **The root `robots.txt` is the only one search engines read for the whole domain.** A project
  site's own robots.txt is ignored, so its sitemap must be listed here. `update-sitemap.mjs` adds a
  `Sitemap:` line for every linked project that publishes one (today Felinquent).
- **The sitemap is generated, not hand-written.** Every `https://abozaralizadeh.github.io/<Repo>/`
  link in `index.html` that answers 200 goes in, dated by GitHub Pages' `Last-Modified`; the home
  page is dated by the last commit that changed `index.html`. A new project enters the sitemap by
  being linked from the page. A page the script can't reach keeps its old entry, so a network
  failure never empties the file.
- **Head tags:** title, description (keep it under ~160 characters), canonical, `robots`, Open Graph
  (`profile` type, site name, locale, image size/type/alt) and Twitter tags. The share image is
  `assets/img/og.jpg` (1200×630); change its alt text in both places if the picture changes.
- **Structured data** is one JSON-LD `@graph`: `ProfilePage` → `Person` (+ `WebSite`). Keep facts
  in it true to the page (job, employer, schools, `sameAs` profiles, `knowsAbout`).
- **Google Analytics loads after the page and only on the live host**, so it never delays the
  first paint and local previews don't count. Google Search Console can verify ownership through
  this tag: if Analytics is ever removed, verify Search Console another way first.
- **Fonts load without blocking rendering** (`preload` + `onload`, with a `<noscript>` fallback);
  `display=swap` shows the fallback font until they arrive.
- **Contrast:** `--ink-3` (`#8a857c`) is the lightest muted text that still passes 4.5:1 on every
  background token (`--bg` … `--bg-3`). Don't darken it again.
- **Cache busting:** bump the `?v=` on `site.css` / `site.js` in `index.html` whenever those files
  change; GitHub Pages lets browsers keep files for 10 minutes only, which Lighthouse flags and
  nothing here can change.

## Measuring

Lighthouse (mobile, simulated slow phone) is the yardstick. Run it on the local preview for
before/after comparisons, since the live host adds network noise:

```bash
CHROME_PATH=/path/to/chrome npx lighthouse http://127.0.0.1:8765/ --form-factor=mobile --output=json
```

December 2026, live site: performance 94–98, accessibility 100, best practices 96 (only because
the test machine couldn't reach Google Analytics), SEO 100; largest paint 2.2 s. The local preview
scores lower because `http.server` doesn't compress. What is left is structural: about 1,500 DOM
elements and the scroll scenes' style and layout work (`measure()` in site.js).

## Gotchas

- Images below the fold use `loading="lazy"`; the hero portrait is `fetchpriority="high"` and is
  the only eager image. Keep `width`/`height` on every `<img>` so nothing shifts while loading.
- Everything is plain HTML/CSS/JS on purpose: no bundler, no dependencies. Don't add one for a
  small win.
