#!/usr/bin/env node
/**
 * Regenerates sitemap.xml with accurate <lastmod> dates derived from git
 * history (falling back to today's date when a tracked file has local edits).
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const SITEMAP_PATH = path.join(ROOT, 'sitemap.xml');
const BASE_URL = 'https://rohanvarshney.github.io';

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function getLocalLastMod(relFile, fallbackDate) {
  try {
    const status = execFileSync('git', ['status', '--porcelain', '--', relFile], {
      cwd: ROOT,
      encoding: 'utf8',
    }).trim();
    if (status) {
      return fallbackDate;
    }
    const committed = execFileSync('git', ['log', '-1', '--format=%cs', '--', relFile], {
      cwd: ROOT,
      encoding: 'utf8',
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(committed) ? committed : fallbackDate;
  } catch (e) {
    return fallbackDate;
  }
}

function readExistingLastMods() {
  const map = new Map();
  if (!fs.existsSync(SITEMAP_PATH)) {
    return map;
  }
  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  for (const m of xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)) {
    map.set(m[1].trim(), m[2].trim());
  }
  return map;
}

const fallback = todayIsoDate();
const existing = readExistingLastMods();

const entries = [
  { loc: `${BASE_URL}/`, file: 'index.html' },
  { loc: `${BASE_URL}/dj/`, file: 'dj/index.html' },
  { loc: `${BASE_URL}/production/`, file: 'production/index.html' },
  { loc: `${BASE_URL}/raas/`, file: 'raas/index.html' },
  { loc: `${BASE_URL}/resume.pdf`, file: 'resume.pdf' },
  { loc: `${BASE_URL}/SpotKit/`, file: null },
  { loc: `${BASE_URL}/beli-ranking-normalization/`, file: null },
];

const urlBlocks = entries.map((entry) => {
  const lastmod = entry.file
    ? getLocalLastMod(entry.file, fallback)
    : (existing.get(entry.loc) || fallback);
  return [
    '  <url>',
    `    <loc>${entry.loc}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    '  </url>',
  ].join('\n');
});

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urlBlocks,
  '</urlset>',
  '',
].join('\n');

fs.writeFileSync(SITEMAP_PATH, xml, 'utf8');
console.log(`Updated ${SITEMAP_PATH} (${entries.length} URLs).`);
