# rohanvarshney.github.io

Personal website and ROVA music portfolio hosted on GitHub Pages at [rohanvarshney.github.io](https://rohanvarshney.github.io). Built with static HTML, CSS, and vanilla JavaScript—no build step or runtime dependencies.

## Pages

- `/` (`index.html`) — Home & links
- `/dj/` (`dj/index.html`) — DJ ROVA bookings & press kit
- `/production/` (`production/index.html`) — ROVA production portfolio & audio player
- `/raas/` (`raas/index.html`) — Raas All Stars XII–XV archive & resources

## Adding Audio Tracks

1. Drop `.mp3` files into `assets/audio/mashups/` (subfolders `western/`, `indo-western-fusion/`, `desi/` sync to `production`; `raas/` syncs to `raas`), `assets/audio/remixes/`, or `assets/audio/performances/`.
2. Run the sync script (uses macOS `afinfo` and `afconvert`, plus `scripts/tag-audio-metadata.js`) to losslessly strip DAW/Music metadata, write clean ID3v2.3 portfolio tags, extract durations, compute 80-bar waveform peaks, and generate `assets/audio/catalog.js` (under `/assets/audio/`, disallowed in `robots.txt`):

```bash
node scripts/sync-audio-releases.js
```

## Updating Social Preview (OG) Cards

The `1200×630` Open Graph / Twitter preview cards (`assets/img/og-*.jpg`) are rendered from HTML/CSS templates using headless Google Chrome and compressed to 85%-quality JPEGs with macOS `sips`:

```bash
node scripts/generate-og-cards.js          # regenerate all 4 cards
node scripts/generate-og-cards.js home dj  # regenerate specific card(s)
```

## Updating Sitemap

Regenerate `sitemap.xml` with accurate `<lastmod>` dates from git history:

```bash
node scripts/update-sitemap.js
```

## Tests

```bash
node --test tests/index.test.js
```
