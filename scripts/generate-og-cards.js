#!/usr/bin/env node
'use strict';

/**
 * Generates the 1200x630 Open Graph / Twitter social preview cards (assets/img/og-*.jpg).
 *
 * How it works:
 *   1. Builds standalone 1200x630 HTML/CSS templates referencing local site assets.
 *   2. Renders each template to a PNG screenshot using headless Google Chrome.
 *   3. Compresses each PNG to an 85%-quality JPEG via macOS `sips`.
 *
 * Usage:
 *   node scripts/generate-og-cards.js              # regenerate all 5 cards
 *   node scripts/generate-og-cards.js home culture # regenerate specific card(s)
 *
 * Optional env override:
 *   CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'assets', 'img');
const CHROME_PATH =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const BASE_CSS = `
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body {
  width: 1200px;
  height: 630px;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
.mono { font-family: 'Courier New', Monaco, monospace; }
.badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  font-family: 'Courier New', Monaco, monospace;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #dc143c;
}
`;

function assetUrl(relPath) {
  return pathToFileURL(path.join(ROOT_DIR, relPath)).href;
}

function buildTemplates() {
  const waveformBars = Array.from({ length: 42 }, (_, i) => {
    const cls = i % 3 === 0 ? 'bar teal' : 'bar';
    const height = 24 + ((i * 29) % 72);
    return `<span class="${cls}" style="height:${height}%"></span>`;
  }).join('');

  return {
    'og-home': `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
body {
  background: #f5f5f5;
  color: #111;
  display: flex;
  align-items: stretch;
  padding: 52px 64px;
  position: relative;
}
.accent-bar {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 8px;
  background: linear-gradient(90deg, #dc143c 0%, #dc143c 60%, #006778 60%, #006778 100%);
}
.left {
  width: 390px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.portrait {
  width: 360px;
  height: 460px;
  object-fit: cover;
  object-position: center 25%;
  border-radius: 20px;
  border: 2px solid #d4d4d4;
  box-shadow: 0 18px 40px rgba(0,0,0,0.12);
}
.divider {
  width: 1px;
  background: #222;
  margin: 24px 52px;
}
.right {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.title {
  font-size: 66px;
  font-weight: 800;
  color: #dc143c;
  letter-spacing: -0.025em;
  line-height: 1.05;
  margin-bottom: 14px;
}
.cursor {
  display: inline-block;
  width: 6px;
  height: 54px;
  background: #006778;
  margin-left: 8px;
  vertical-align: -4px;
}
.sig {
  height: 56px;
  width: auto;
  align-self: flex-start;
  mix-blend-mode: multiply;
  margin-bottom: 24px;
}
.role {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 24px;
  letter-spacing: 0.05em;
  color: #111;
  margin-bottom: 22px;
}
.lyft { color: #FF00BF; font-weight: 700; }
.pills {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 28px;
}
.pill {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 16px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid rgba(0,103,120,0.35);
  background: #eef7f8;
  color: #006778;
  font-weight: 700;
}
.url {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 18px;
  color: #555;
  letter-spacing: 0.04em;
}
</style></head><body>
  <div class="accent-bar"></div>
  <div class="left"><img class="portrait" src="${assetUrl('assets/img/faces/rohan.jpg')}"></div>
  <div class="divider"></div>
  <div class="right">
    <h1 class="title">Rohan Varshney<span class="cursor"></span></h1>
    <img class="sig" src="${assetUrl('assets/freehand-signature-3.png')}">
    <div class="role">SENIOR SOFTWARE ENGINEER @ <span class="lyft">LYFT</span> &middot; NYC</div>
    <div class="pills">
      <span class="pill">Data &amp; ML Infra</span>
      <span class="pill">DJ &amp; Producer (ROVA)</span>
      <span class="pill">Projects</span>
    </div>
    <div class="url">rohanvarshney.github.io</div>
  </div>
</body></html>`,

    'og-dj': `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
body {
  background: linear-gradient(135deg, #111317 0%, #191d24 65%, #0c262c 100%);
  color: #f5f5f5;
  display: flex;
  padding: 54px 64px;
  gap: 48px;
  position: relative;
}
.accent-bar {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 8px;
  background: linear-gradient(90deg, #dc143c 0%, #dc143c 65%, #006778 65%, #006778 100%);
}
.copy {
  flex: 1.15;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.badge {
  background: rgba(220,20,60,0.16);
  border: 1px solid rgba(220,20,60,0.5);
  color: #ff6b86;
  align-self: flex-start;
  margin-bottom: 22px;
}
.title {
  font-size: 72px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.02;
  margin-bottom: 14px;
}
.title span { color: #dc143c; }
.sub {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 22px;
  color: #d6dde3;
  line-height: 1.45;
  margin-bottom: 26px;
}
.genres {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 28px;
}
.chip {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 16px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid rgba(75,195,214,0.4);
  background: rgba(0,103,120,0.28);
  color: #9be6f2;
}
.url {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 18px;
  color: #9aa4af;
}
.photos {
  flex: 0.9;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  align-items: center;
}
.photo {
  width: 100%;
  height: 430px;
  object-fit: cover;
  border-radius: 18px;
  border: 2px solid rgba(255,255,255,0.14);
  box-shadow: 0 20px 44px rgba(0,0,0,0.45);
}
.photo-a { object-position: center 80%; transform: translateY(-14px); }
.photo-b { object-position: center 35%; transform: translateY(14px); }
</style></head><body>
  <div class="accent-bar"></div>
  <div class="copy">
    <div class="badge"><span class="dot"></span> Now Booking &middot; Brooklyn, NYC</div>
    <h1 class="title">DJ <span>ROVA</span></h1>
    <p class="sub">Open-format DJ for house parties, bars, lounges &amp; NYC nights. Serato DJ Pro &middot; Plug-and-play.</p>
    <div class="genres">
      <span class="chip">Bollywood</span>
      <span class="chip">House</span>
      <span class="chip">Hip-Hop</span>
      <span class="chip">Throwbacks</span>
    </div>
    <div class="url">rohanvarshney.github.io/dj/</div>
  </div>
  <div class="photos">
    <img class="photo photo-a" src="${assetUrl('assets/img/faces/dj1.JPG')}">
    <img class="photo photo-b" src="${assetUrl('assets/img/faces/dj2.JPG')}">
  </div>
</body></html>`,

    'og-production': `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
body {
  background: #f5f5f5;
  color: #111;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 58px 72px;
  position: relative;
}
.accent-bar {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 8px;
  background: linear-gradient(90deg, #dc143c 0%, #dc143c 65%, #006778 65%, #006778 100%);
}
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 26px;
}
.badge {
  background: #eef7f8;
  border: 1px solid rgba(0,103,120,0.4);
  color: #006778;
}
.logo { height: 52px; mix-blend-mode: multiply; }
.title {
  font-size: 68px;
  font-weight: 800;
  color: #111;
  letter-spacing: -0.03em;
  line-height: 1.04;
  margin-bottom: 14px;
}
.title span { color: #dc143c; }
.sub {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 23px;
  color: #333;
  margin-bottom: 34px;
}
.wave-card {
  background: #14171c;
  border-radius: 18px;
  padding: 24px 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 24px;
  border: 1px solid #2a303a;
}
.bars {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 76px;
  flex: 1;
}
.bar {
  flex: 1;
  border-radius: 4px;
  background: #dc143c;
}
.bar.teal { background: #2aa3b8; }
.meta {
  font-family: 'Courier New', Monaco, monospace;
  color: #e6ebef;
  font-size: 18px;
  text-align: right;
  white-space: nowrap;
}
.meta strong { color: #ff6b86; display: block; font-size: 20px; margin-bottom: 4px; }
.url {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 18px;
  color: #555;
}
</style></head><body>
  <div class="accent-bar"></div>
  <div class="top">
    <div class="badge"><span class="dot"></span> Open for Collabs &amp; Commissions</div>
    <img class="logo" src="${assetUrl('assets/logo-transparent.png')}">
  </div>
  <h1 class="title">ROVA <span>Production</span></h1>
  <p class="sub">Originals, remixes, mashups &amp; custom performance mixes &middot; Logic Pro X</p>
  <div class="wave-card">
    <div class="bars">${waveformBars}</div>
    <div class="meta"><strong>Spotify &amp; Studio Edits</strong>Audio Previews Live</div>
  </div>
  <div class="url">rohanvarshney.github.io/production/</div>
</body></html>`,

    'og-raas': `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
body {
  background: #f5f5f5;
  color: #111;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 58px 72px;
  position: relative;
}
.accent-bar {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 8px;
  background: linear-gradient(90deg, #dc143c 0%, #dc143c 65%, #006778 65%, #006778 100%);
}
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22px;
}
.badge {
  background: #fff5f7;
  border: 1px solid rgba(220,20,60,0.4);
  color: #dc143c;
}
.logo { height: 50px; mix-blend-mode: multiply; }
.title {
  font-size: 66px;
  font-weight: 800;
  color: #dc143c;
  letter-spacing: -0.025em;
  line-height: 1.05;
  margin-bottom: 12px;
}
.sub {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 22px;
  color: #333;
  margin-bottom: 34px;
}
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
  margin-bottom: 28px;
}
.stat {
  background: #fff;
  border: 1px solid #d4d4d4;
  border-radius: 16px;
  padding: 22px 16px;
  text-align: center;
}
.stat.feat {
  border-color: rgba(0,103,120,0.5);
  background: #eef7f8;
}
.val {
  font-size: 46px;
  font-weight: 800;
  color: #dc143c;
  line-height: 1.1;
  margin-bottom: 6px;
}
.stat.feat .val { color: #006778; }
.lbl {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #444;
}
.url {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 18px;
  color: #555;
}
</style></head><body>
  <div class="accent-bar"></div>
  <div class="top">
    <div class="badge"><span class="dot"></span> Rohan Varshney (ROVA) &middot; Archive</div>
    <img class="logo" src="${assetUrl('assets/logo-transparent.png')}">
  </div>
  <h1 class="title">Raas All Stars XII &ndash; XV</h1>
  <p class="sub">Collegiate Raas &amp; Garba team mixes, Hall of Fame, mashups &amp; project files</p>
  <div class="stats">
    <div class="stat"><div class="val">22</div><div class="lbl">Team Mixes</div></div>
    <div class="stat"><div class="val">14</div><div class="lbl">Colleges</div></div>
    <div class="stat"><div class="val">87</div><div class="lbl">Bid Points</div></div>
    <div class="stat feat"><div class="val">2&times;</div><div class="lbl">Nat&rsquo;l Champs</div></div>
  </div>
  <div class="url">rohanvarshney.github.io/raas/</div>
</body></html>`,

    'og-culture': `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
body {
  background: #f0f2f4;
  color: #111;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 46px 64px;
}
.card {
  width: 100%;
  height: 100%;
  background: #fafafa;
  border: 2px solid #d0d4d9;
  border-radius: 26px;
  padding: 42px 52px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: 0 22px 48px rgba(0,0,0,0.09);
  position: relative;
  overflow: hidden;
}
.stripe {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 10px;
  background: linear-gradient(90deg, #dc143c 0%, #dc143c 65%, #006778 65%, #006778 100%);
}
.top {
  display: flex;
  justify-content: space-between;
  font-family: 'Courier New', Monaco, monospace;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: #006778;
}
.mid h1 {
  font-size: 62px;
  font-weight: 800;
  color: #111;
  letter-spacing: -0.025em;
  margin-bottom: 8px;
}
.mid p {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 22px;
  color: #444;
  margin-bottom: 24px;
}
.cats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}
.cat {
  background: #fff;
  border: 1px solid #d8dde2;
  border-radius: 12px;
  padding: 14px 18px;
}
.cat-k {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #dc143c;
  font-weight: 700;
  margin-bottom: 4px;
}
.cat-v {
  font-size: 19px;
  font-weight: 700;
  color: #111;
}
.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.sig { height: 42px; mix-blend-mode: multiply; }
.url {
  font-family: 'Courier New', Monaco, monospace;
  font-size: 18px;
  color: #555;
}
</style></head><body>
  <div class="card">
    <div class="stripe"></div>
    <div class="top"><span>ROVA // CULTURE ID</span><span>BROOKLYN, NY</span></div>
    <div class="mid">
      <h1>Rohan Varshney</h1>
      <p>Culture Credential &middot; Top 3 favorites across 6 categories</p>
      <div class="cats">
        <div class="cat"><div class="cat-k">Albums</div><div class="cat-v">Actual Life 3 &middot; Blonde</div></div>
        <div class="cat"><div class="cat-k">Cuisines</div><div class="cat-v">Indian &middot; Japanese &middot; Med</div></div>
        <div class="cat"><div class="cat-k">Concerts</div><div class="cat-v">Elevate &middot; KSHMR &middot; Zedd</div></div>
        <div class="cat"><div class="cat-k">Movies</div><div class="cat-v">Doomsday &middot; Sunrise</div></div>
        <div class="cat"><div class="cat-k">TV Shows</div><div class="cat-v">Severance &middot; The Bear</div></div>
        <div class="cat"><div class="cat-k">Cities</div><div class="cat-v">NYC &middot; Tokyo &middot; Seoul</div></div>
      </div>
    </div>
    <div class="foot">
      <img class="sig" src="${assetUrl('assets/freehand-signature-3.png')}">
      <span class="url">rohanvarshney.github.io/culture/</span>
    </div>
  </div>
</body></html>`,
  };
}

function resolveTargets(args, templates) {
  if (!args.length) {
    return Object.keys(templates);
  }
  return args.map((arg) => {
    const key = arg.startsWith('og-') ? arg : `og-${arg}`;
    if (!Object.prototype.hasOwnProperty.call(templates, key)) {
      const valid = Object.keys(templates).join(', ');
      throw new Error(`Unknown card "${arg}". Valid cards: ${valid}`);
    }
    return key;
  });
}

function main() {
  if (!fs.existsSync(CHROME_PATH)) {
    throw new Error(`Google Chrome not found at ${CHROME_PATH}. Set CHROME_PATH to override.`);
  }

  const templates = buildTemplates();
  const targets = resolveTargets(process.argv.slice(2), templates);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rova-og-cards-'));

  try {
    for (const name of targets) {
      const htmlPath = path.join(tmpDir, `${name}.html`);
      const pngPath = path.join(tmpDir, `${name}.png`);
      const jpgPath = path.join(OUT_DIR, `${name}.jpg`);

      fs.writeFileSync(htmlPath, templates[name], 'utf8');

      execFileSync(
        CHROME_PATH,
        [
          '--headless=new',
          '--disable-gpu',
          `--screenshot=${pngPath}`,
          '--window-size=1200,630',
          '--hide-scrollbars',
          '--force-device-scale-factor=1',
          pathToFileURL(htmlPath).href,
        ],
        { stdio: 'ignore' }
      );

      execFileSync(
        'sips',
        ['-s', 'format', 'jpeg', '-s', 'formatOptions', '85', pngPath, '--out', jpgPath],
        { stdio: 'ignore' }
      );

      const kb = Math.round(fs.statSync(jpgPath).size / 1024);
      console.log(`${path.relative(ROOT_DIR, jpgPath)}: ${kb}KB`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
