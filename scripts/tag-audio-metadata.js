#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

function decodeSynchsafe(b, offset) {
  return (
    ((b[offset] & 0x7f) << 21) |
    ((b[offset + 1] & 0x7f) << 14) |
    ((b[offset + 2] & 0x7f) << 7) |
    (b[offset + 3] & 0x7f)
  );
}

function encodeSynchsafe(num) {
  const out = Buffer.alloc(4);
  out[0] = (num >> 21) & 0x7f;
  out[1] = (num >> 14) & 0x7f;
  out[2] = (num >> 7) & 0x7f;
  out[3] = num & 0x7f;
  return out;
}

function decodeTextPayload(payload, encodingByte) {
  if (encodingByte === 0) {
    return payload.toString('latin1');
  }
  if (encodingByte === 1) {
    let start = 0;
    let isBE = false;
    if (payload.length >= 2 && payload[0] === 0xfe && payload[1] === 0xff) {
      isBE = true;
      start = 2;
    } else if (payload.length >= 2 && payload[0] === 0xff && payload[1] === 0xfe) {
      start = 2;
    }
    const slice = payload.subarray(start);
    if (isBE) {
      const swapped = Buffer.from(slice);
      for (let i = 0; i + 1 < swapped.length; i += 2) {
        const tmp = swapped[i];
        swapped[i] = swapped[i + 1];
        swapped[i + 1] = tmp;
      }
      return swapped.toString('utf16le');
    }
    return slice.toString('utf16le');
  }
  if (encodingByte === 2) {
    const swapped = Buffer.from(payload);
    for (let i = 0; i + 1 < swapped.length; i += 2) {
      const tmp = swapped[i];
      swapped[i] = swapped[i + 1];
      swapped[i + 1] = tmp;
    }
    return swapped.toString('utf16le');
  }
  return payload.toString('utf8');
}

function splitNullTerminated(buf, encodingByte) {
  if (encodingByte === 1 || encodingByte === 2) {
    for (let i = 0; i + 1 < buf.length; i += 2) {
      if (buf[i] === 0 && buf[i + 1] === 0) {
        return [buf.subarray(0, i), buf.subarray(i + 2)];
      }
    }
    return [buf, Buffer.alloc(0)];
  }
  const idx = buf.indexOf(0);
  if (idx === -1) {
    return [buf, Buffer.alloc(0)];
  }
  return [buf.subarray(0, idx), buf.subarray(idx + 1)];
}

/**
 * Parse frames from an ID3v2 header block (supports v2.2, v2.3, and v2.4).
 */
function parseId3v2Frames(buf) {
  const frames = [];
  if (!Buffer.isBuffer(buf) || buf.length < 10 || buf.subarray(0, 3).toString('ascii') !== 'ID3') {
    return frames;
  }
  const ver = buf[3];
  const tagSize = decodeSynchsafe(buf, 6);
  const tagEnd = Math.min(buf.length, 10 + tagSize);
  let offset = 10;

  if (ver === 2) {
    while (offset + 6 <= tagEnd) {
      const id = buf.subarray(offset, offset + 3).toString('ascii');
      if (!/^[A-Z0-9]{3}$/.test(id)) {
        break;
      }
      const fsize = (buf[offset + 3] << 16) | (buf[offset + 4] << 8) | buf[offset + 5];
      if (fsize <= 0 || offset + 6 + fsize > tagEnd) {
        break;
      }
      frames.push({ id, version: 2, payload: buf.subarray(offset + 6, offset + 6 + fsize) });
      offset += 6 + fsize;
    }
  } else {
    while (offset + 10 <= tagEnd) {
      const id = buf.subarray(offset, offset + 4).toString('ascii');
      if (!/^[A-Z0-9]{4}$/.test(id)) {
        break;
      }
      const fsize = ver === 4 ? decodeSynchsafe(buf, offset + 4) : buf.readUInt32BE(offset + 4);
      if (fsize <= 0 || offset + 10 + fsize > tagEnd) {
        break;
      }
      frames.push({ id, version: ver, payload: buf.subarray(offset + 10, offset + 10 + fsize) });
      offset += 10 + fsize;
    }
  }
  return frames;
}

function extractItunSmpb(buf) {
  let offset = 0;
  while (offset + 10 <= buf.length && buf.subarray(offset, offset + 3).toString('ascii') === 'ID3') {
    const ver = buf[offset + 3];
    const flags = buf[offset + 5];
    const tagSize = decodeSynchsafe(buf, offset + 6);
    const totalLen = 10 + tagSize + (ver === 4 && (flags & 0x10) ? 10 : 0);
    const tagSlice = buf.subarray(offset, Math.min(buf.length, offset + totalLen));
    const frames = parseId3v2Frames(tagSlice);
    for (const frame of frames) {
      if ((frame.id === 'COM' || frame.id === 'COMM') && frame.payload.length >= 4) {
        const enc = frame.payload[0];
        const lang = frame.payload.subarray(1, 4).toString('ascii');
        const [descBuf, textBuf] = splitNullTerminated(frame.payload.subarray(4), enc);
        const desc = decodeTextPayload(descBuf, enc).replace(/\0+$/g, '');
        if (desc === 'iTunSMPB') {
          return {
            lang: /^[a-zA-Z]{3}$/.test(lang) ? lang : 'eng',
            value: decodeTextPayload(textBuf, enc).replace(/\0+$/g, ''),
          };
        }
      }
    }
    offset += totalLen;
  }
  return null;
}

/**
 * Strip all leading ID3v2 headers and trailing ID3v1 tag, returning raw MPEG audio bytes
 * plus any preserved iTunSMPB gapless metadata.
 */
function stripId3Tags(buf) {
  if (!Buffer.isBuffer(buf)) {
    throw new TypeError('Expected a Buffer');
  }
  const itunSmpb = extractItunSmpb(buf);
  let start = 0;
  while (start + 10 <= buf.length && buf.subarray(start, start + 3).toString('ascii') === 'ID3') {
    const ver = buf[start + 3];
    const flags = buf[start + 5];
    const tagSize = decodeSynchsafe(buf, start + 6);
    const blockLen = 10 + tagSize + (ver === 4 && (flags & 0x10) ? 10 : 0);
    start = Math.min(buf.length, start + blockLen);
  }

  let end = buf.length;
  if (end - start >= 128 && buf.subarray(end - 128, end - 125).toString('ascii') === 'TAG') {
    end -= 128;
  }

  const audioPayload = buf.subarray(start, end);
  if (audioPayload.length <= 4 || audioPayload[0] !== 0xff || (audioPayload[1] & 0xe0) !== 0xe0) {
    throw new Error('Stripped audio payload does not begin with a valid MPEG frame sync');
  }

  return { audioPayload, itunSmpb };
}

function encodeId3String(str) {
  const text = String(str || '');
  let allLatin1 = true;
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) > 0xff) {
      allLatin1 = false;
      break;
    }
  }
  if (allLatin1) {
    return {
      encodingByte: 0x00,
      bytes: Buffer.from(text, 'latin1'),
      nullTerm: Buffer.from([0x00]),
    };
  }
  return {
    encodingByte: 0x01,
    bytes: Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(text, 'utf16le')]),
    nullTerm: Buffer.from([0x00, 0x00]),
  };
}

function encodeTextFramePayload(text) {
  const enc = encodeId3String(text);
  return Buffer.concat([Buffer.from([enc.encodingByte]), enc.bytes]);
}

function encodeUrlFramePayload(url) {
  return Buffer.from(String(url || ''), 'latin1');
}

function encodeCommFramePayload(lang, description, text) {
  const descText = String(description || '');
  const bodyText = String(text || '');
  const combined = descText + bodyText;
  let allLatin1 = true;
  for (let i = 0; i < combined.length; i++) {
    if (combined.charCodeAt(i) > 0xff) {
      allLatin1 = false;
      break;
    }
  }
  const langBytes = Buffer.from(/^[a-zA-Z]{3}$/.test(lang || '') ? lang : 'eng', 'ascii');
  if (allLatin1) {
    return Buffer.concat([
      Buffer.from([0x00]),
      langBytes,
      Buffer.from(descText, 'latin1'),
      Buffer.from([0x00]),
      Buffer.from(bodyText, 'latin1'),
    ]);
  }
  return Buffer.concat([
    Buffer.from([0x01]),
    langBytes,
    Buffer.from([0xff, 0xfe]),
    Buffer.from(descText, 'utf16le'),
    Buffer.from([0x00, 0x00]),
    Buffer.from([0xff, 0xfe]),
    Buffer.from(bodyText, 'utf16le'),
  ]);
}

function encodeUserFramePayload(lang, text) {
  const bodyText = String(text || '');
  const enc = encodeId3String(bodyText);
  const langBytes = Buffer.from(/^[a-zA-Z]{3}$/.test(lang || '') ? lang : 'eng', 'ascii');
  return Buffer.concat([Buffer.from([enc.encodingByte]), langBytes, enc.bytes]);
}

function encodeWxxxFramePayload(description, url) {
  const descText = String(description || '');
  const urlText = String(url || '');
  const enc = encodeId3String(descText);
  return Buffer.concat([
    Buffer.from([enc.encodingByte]),
    enc.bytes,
    enc.nullTerm,
    Buffer.from(urlText, 'latin1'),
  ]);
}

function encodeTxxxFramePayload(description, value) {
  const descText = String(description || '');
  const valText = String(value || '');
  const combined = descText + valText;
  let allLatin1 = true;
  for (let i = 0; i < combined.length; i++) {
    if (combined.charCodeAt(i) > 0xff) {
      allLatin1 = false;
      break;
    }
  }
  if (allLatin1) {
    return Buffer.concat([
      Buffer.from([0x00]),
      Buffer.from(descText, 'latin1'),
      Buffer.from([0x00]),
      Buffer.from(valText, 'latin1'),
    ]);
  }
  return Buffer.concat([
    Buffer.from([0x01]),
    Buffer.from([0xff, 0xfe]),
    Buffer.from(descText, 'utf16le'),
    Buffer.from([0x00, 0x00]),
    Buffer.from([0xff, 0xfe]),
    Buffer.from(valText, 'utf16le'),
  ]);
}

/**
 * Build a complete ID3v2.3 tag Buffer from frame descriptors:
 * [{ id, type: 'text'|'url'|'comm'|'user'|'txxx'|'wxxx', text, url, lang, description, value }]
 */
function buildId3v23Tag(frames) {
  const encodedFrames = frames.map((frame) => {
    if (!/^[A-Z0-9]{4}$/.test(frame.id)) {
      throw new Error(`Invalid ID3v2.3 frame id: ${frame.id}`);
    }
    let payload;
    if (frame.type === 'url') {
      payload = encodeUrlFramePayload(frame.url);
    } else if (frame.type === 'comm') {
      payload = encodeCommFramePayload(frame.lang || 'eng', frame.description || '', frame.text || '');
    } else if (frame.type === 'user') {
      payload = encodeUserFramePayload(frame.lang || 'eng', frame.text || '');
    } else if (frame.type === 'wxxx') {
      payload = encodeWxxxFramePayload(frame.description || '', frame.url || '');
    } else if (frame.type === 'txxx') {
      payload = encodeTxxxFramePayload(frame.description || '', frame.value || '');
    } else {
      payload = encodeTextFramePayload(frame.text || '');
    }
    const header = Buffer.alloc(10);
    header.write(frame.id, 0, 4, 'ascii');
    header.writeUInt32BE(payload.length, 4);
    header[8] = 0x00;
    header[9] = 0x00;
    return Buffer.concat([header, payload]);
  });

  const body = Buffer.concat(encodedFrames);
  const topHeader = Buffer.alloc(10);
  topHeader.write('ID3', 0, 3, 'ascii');
  topHeader[3] = 0x03;
  topHeader[4] = 0x00;
  topHeader[5] = 0x00;
  encodeSynchsafe(body.length).copy(topHeader, 6);
  return Buffer.concat([topHeader, body]);
}

function parseOriginalSources(description) {
  const raw = String(description || '').trim();
  if (!raw) {
    return { originalArtists: '', originalTitles: '' };
  }
  const sourcePart = raw.split(' \u00b7 ')[0].trim();
  const pieces = sourcePart
    .split(/\s*\u00d7\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  const titles = [];
  const artists = [];
  for (const piece of pieces) {
    const match = piece.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
    if (match) {
      const title = match[1].trim();
      const artist = match[2].trim();
      if (title) {
        titles.push(title);
      }
      if (artist) {
        artists.push(artist);
      }
    } else {
      titles.push(piece);
    }
  }

  const uniqueArtists = [];
  const seenArtists = new Set();
  for (const artist of artists) {
    if (!seenArtists.has(artist)) {
      seenArtists.add(artist);
      uniqueArtists.push(artist);
    }
  }

  if (uniqueArtists.length === 0) {
    return { originalArtists: '', originalTitles: '' };
  }

  return {
    originalArtists: uniqueArtists.join(' / '),
    originalTitles: titles.join(' \u00d7 '),
  };
}

function resolveGenre(trackInfo) {
  const isRaas = Boolean(trackInfo && trackInfo.isRaas);
  const sectionKey = (trackInfo && trackInfo.sectionKey) || '';
  const subcategory = (trackInfo && trackInfo.subcategory) || '';

  if (isRaas || (sectionKey === 'mashups' && subcategory === 'raas')) {
    return 'Raas / Garba Mashup';
  }
  if (sectionKey === 'mashups' && subcategory === 'indo-western-fusion') {
    return 'Indo-Western Fusion';
  }
  if (sectionKey === 'mashups' && subcategory === 'desi') {
    return 'Desi Mashup';
  }
  if (sectionKey === 'mashups' && subcategory === 'western') {
    return 'EDM / Pop Mashup';
  }
  if (sectionKey === 'remixes') {
    return 'Bollywood Remix';
  }
  if (sectionKey === 'performances') {
    return 'Performance Mix';
  }
  return 'Mashup / Remix';
}

function resolveGrouping(trackInfo) {
  const isRaas = Boolean(trackInfo && trackInfo.isRaas);
  if (isRaas) {
    return 'ROVA \u00b7 Raas';
  }
  if (trackInfo && trackInfo.subLabel) {
    return `ROVA \u00b7 ${trackInfo.subLabel}`;
  }
  if (trackInfo && trackInfo.sectionLabel) {
    return `ROVA \u00b7 ${trackInfo.sectionLabel}`;
  }
  return 'ROVA \u00b7 Portfolio';
}

function resolveSubtitle(trackInfo) {
  const isRaas = Boolean(trackInfo && trackInfo.isRaas);
  const sectionKey = (trackInfo && trackInfo.sectionKey) || '';
  if (isRaas) {
    return 'ROVA Raas Mashup - Portfolio Preview';
  }
  if (sectionKey === 'mashups') {
    const sub = trackInfo && trackInfo.subLabel ? `${trackInfo.subLabel} ` : '';
    return `ROVA ${sub}Mashup - Portfolio Preview`;
  }
  if (sectionKey === 'remixes') {
    return 'ROVA Remix - Portfolio Preview';
  }
  if (sectionKey === 'performances') {
    return 'ROVA Performance Mix - Portfolio Preview';
  }
  return 'ROVA Portfolio Preview';
}

function buildCanonicalTrackUrl(trackInfo) {
  const isRaas = Boolean(trackInfo && trackInfo.isRaas);
  const baseUrl = isRaas
    ? 'https://rohanvarshney.github.io/raas/'
    : 'https://rohanvarshney.github.io/production/';
  if (trackInfo && trackInfo.id) {
    const anchor = isRaas ? '#mashups' : '#releases';
    return `${baseUrl}?track=${encodeURIComponent(trackInfo.id)}${anchor}`;
  }
  return baseUrl;
}

function decodeId3v2Frame(frame) {
  const id = frame.id;
  const payload = frame.payload;
  if (id === 'TXXX' && payload.length >= 1) {
    const enc = payload[0];
    const [descBuf, valBuf] = splitNullTerminated(payload.subarray(1), enc);
    return {
      id,
      type: 'txxx',
      description: decodeTextPayload(descBuf, enc).replace(/\0+$/g, ''),
      value: decodeTextPayload(valBuf, enc).replace(/\0+$/g, ''),
    };
  }
  if (id === 'WXXX' && payload.length >= 1) {
    const enc = payload[0];
    const [descBuf, urlBuf] = splitNullTerminated(payload.subarray(1), enc);
    return {
      id,
      type: 'wxxx',
      description: decodeTextPayload(descBuf, enc).replace(/\0+$/g, ''),
      url: urlBuf.toString('latin1').replace(/\0+$/g, ''),
    };
  }
  if ((id === 'COMM' || id === 'COM') && payload.length >= 4) {
    const enc = payload[0];
    const lang = payload.subarray(1, 4).toString('ascii');
    const [descBuf, textBuf] = splitNullTerminated(payload.subarray(4), enc);
    return {
      id,
      type: 'comm',
      lang,
      description: decodeTextPayload(descBuf, enc).replace(/\0+$/g, ''),
      text: decodeTextPayload(textBuf, enc).replace(/\0+$/g, ''),
    };
  }
  if (id === 'USER' && payload.length >= 4) {
    const enc = payload[0];
    const lang = payload.subarray(1, 4).toString('ascii');
    return {
      id,
      type: 'user',
      lang,
      text: decodeTextPayload(payload.subarray(4), enc).replace(/\0+$/g, ''),
    };
  }
  if (id.startsWith('T') && payload.length >= 1) {
    const enc = payload[0];
    return {
      id,
      type: 'text',
      text: decodeTextPayload(payload.subarray(1), enc).replace(/\0+$/g, ''),
    };
  }
  if (id.startsWith('W')) {
    return {
      id,
      type: 'url',
      url: payload.toString('latin1').replace(/\0+$/g, ''),
    };
  }
  return { id, type: 'raw', payload };
}

function buildTagsForTrack(trackInfo, itunSmpb) {
  const isRaas = Boolean(trackInfo && trackInfo.isRaas);
  const title = (trackInfo && trackInfo.title) || 'Untitled';
  const desc = (trackInfo && trackInfo.description) || '';
  const relPath = (trackInfo && trackInfo.relPath) || '';
  const sectionLabel = (trackInfo && trackInfo.sectionLabel) || (isRaas ? 'Mashup' : 'Audio');
  const subLabel = isRaas ? 'Raas' : (trackInfo && trackInfo.subLabel) || sectionLabel || 'Portfolio';
  const year = /^\d{4}$/.test(String((trackInfo && trackInfo.year) || ''))
    ? String(trackInfo.year)
    : '2026';

  const sectionUrl = isRaas
    ? 'https://rohanvarshney.github.io/raas/'
    : 'https://rohanvarshney.github.io/production/';
  const canonicalUrl = buildCanonicalTrackUrl(trackInfo);
  const repoUrl = 'https://github.com/rohanvarshney/rohanvarshney.github.io';
  const bookingUrl = 'https://rohanvarshney.github.io/dj/';
  const { originalArtists, originalTitles } = parseOriginalSources(desc);

  const commentText = desc
    ? `${desc}. Portfolio preview only - not for sale or redistribution. Rights holders: rohanvar@gmail.com`
    : 'Portfolio preview only - not for sale or redistribution. Rights holders: rohanvar@gmail.com';

  const frames = [
    // Section 1: Standard ID3v2.3 Text & Terms Frames
    { id: 'TIT2', type: 'text', text: title },
    { id: 'TPE1', type: 'text', text: 'ROVA (Rohan Varshney)' },
    { id: 'TPE2', type: 'text', text: 'Rohan Varshney (ROVA)' },
    { id: 'TPE4', type: 'text', text: 'ROVA (Rohan Varshney)' },
    { id: 'TALB', type: 'text', text: isRaas ? 'ROVA Raas Archive' : 'ROVA Portfolio Previews' },
    { id: 'TPUB', type: 'text', text: 'ROVA \u00b7 rohanvarshney.github.io' },
    { id: 'TIT1', type: 'text', text: resolveGrouping(trackInfo) },
    { id: 'TIT3', type: 'text', text: resolveSubtitle(trackInfo) },
    { id: 'TCON', type: 'text', text: resolveGenre(trackInfo) },
  ];

  if (originalArtists) {
    frames.push({ id: 'TOPE', type: 'text', text: originalArtists });
  }
  if (originalTitles) {
    frames.push({ id: 'TOAL', type: 'text', text: originalTitles });
  }

  frames.push(
    { id: 'TOWN', type: 'text', text: 'Rohan Varshney (ROVA)' },
    { id: 'TENC', type: 'text', text: 'ROVA (rohanvarshney.github.io)' },
    { id: 'TYER', type: 'text', text: year },
    { id: 'TCOP', type: 'text', text: 'Portfolio preview only - all original rights belong to their respective owners.' },
    { id: 'COMM', type: 'comm', lang: 'eng', description: '', text: commentText },
    {
      id: 'USER',
      type: 'user',
      lang: 'eng',
      text: 'Portfolio preview by Rohan Varshney (ROVA). Not for sale, commercial use, or uncredited redistribution. Rights holders: rohanvar@gmail.com',
    },

    // Section 2: Standard & Custom URL Frames
    { id: 'WOAR', type: 'url', url: sectionUrl },
    { id: 'WOAF', type: 'url', url: canonicalUrl },
    { id: 'WPUB', type: 'url', url: 'https://rohanvarshney.github.io/' },
    { id: 'WCOM', type: 'url', url: bookingUrl },
    { id: 'WCOP', type: 'url', url: sectionUrl },
    { id: 'WXXX', type: 'wxxx', description: 'GITHUB_REPO', url: repoUrl },
    { id: 'WXXX', type: 'wxxx', description: 'BOOKING', url: bookingUrl },

    // Section 3: Custom TXXX Provenance Frames
    { id: 'TXXX', type: 'txxx', description: 'SOURCE_SITE', value: 'rohanvarshney.github.io' },
    { id: 'TXXX', type: 'txxx', description: 'RIGHTS_CONTACT', value: 'rohanvar@gmail.com' },
    { id: 'TXXX', type: 'txxx', description: 'USAGE', value: 'Portfolio preview only - not for sale or distribution' },
    { id: 'TXXX', type: 'txxx', description: 'CREATOR', value: 'Rohan Varshney (ROVA)' },
    { id: 'TXXX', type: 'txxx', description: 'MIXED_BY', value: 'Rohan Varshney (ROVA)' },
    { id: 'TXXX', type: 'txxx', description: 'CANONICAL_URL', value: canonicalUrl },
    { id: 'TXXX', type: 'txxx', description: 'SOURCE_REPO', value: repoUrl }
  );

  if (relPath) {
    frames.push({ id: 'TXXX', type: 'txxx', description: 'SOURCE_PATH', value: `assets/audio/${relPath}` });
  }

  frames.push(
    { id: 'TXXX', type: 'txxx', description: 'CATEGORY', value: sectionLabel },
    { id: 'TXXX', type: 'txxx', description: 'SUBCATEGORY', value: subLabel }
  );

  if (desc) {
    frames.push({ id: 'TXXX', type: 'txxx', description: 'ORIGINAL_SOURCES', value: desc });
  }

  frames.push({ id: 'TXXX', type: 'txxx', description: 'BOOKING_URL', value: bookingUrl });

  if (itunSmpb && itunSmpb.value) {
    frames.push({
      id: 'COMM',
      type: 'comm',
      lang: itunSmpb.lang || 'eng',
      description: 'iTunSMPB',
      text: itunSmpb.value,
    });
  }

  return frames;
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

/**
 * Losslessly strip DAW/Music metadata from an MP3 file and write clean ID3v2.3 portfolio tags.
 * Verifies the MPEG audio payload SHA-256 is bit-for-bit identical before and after writing.
 */
function tagMp3File(filePath, trackInfo, options = {}) {
  const checkOnly = Boolean(options && options.checkOnly);
  const originalBuf = fs.readFileSync(filePath);
  const { audioPayload, itunSmpb } = stripId3Tags(originalBuf);
  const audioShaBefore = sha256(audioPayload);

  const frames = buildTagsForTrack(trackInfo, itunSmpb);
  const newTag = buildId3v23Tag(frames);
  const expectedBuf = Buffer.concat([newTag, audioPayload]);

  const upToDate = originalBuf.equals(expectedBuf);
  if (checkOnly) {
    return { changed: !upToDate, audioSha: audioShaBefore };
  }

  if (!upToDate) {
    fs.writeFileSync(filePath, expectedBuf);
    const verifyBuf = fs.readFileSync(filePath);
    const { audioPayload: verifiedPayload } = stripId3Tags(verifyBuf);
    const audioShaAfter = sha256(verifiedPayload);
    if (audioShaAfter !== audioShaBefore) {
      throw new Error(`Audio payload SHA-256 mismatch after tagging ${filePath}`);
    }
  }

  return { changed: !upToDate, audioSha: audioShaBefore };
}

function runCli() {
  const checkOnly = process.argv.includes('--check');
  const syncMod = require('./sync-audio-releases');
  const audioDir = path.resolve(__dirname, '..', 'assets', 'audio');
  const { allTracks } = syncMod.collectTrackDescriptors(audioDir);

  let changedCount = 0;
  for (const track of allTracks) {
    const result = tagMp3File(
      track.fullPath,
      { ...track, subLabel: track.rawSubLabel },
      { checkOnly }
    );
    if (result.changed) {
      changedCount++;
      if (checkOnly) {
        console.error(`Outdated ID3v2.3 tags: ${track.relPath}`);
      }
    }
  }

  if (checkOnly) {
    if (changedCount > 0) {
      console.error(`${changedCount} of ${allTracks.length} MP3 files need metadata re-tagging.`);
      process.exit(1);
    }
    console.log(`Verified ${allTracks.length} MP3 files: all ID3v2.3 tags clean and audio payloads valid.`);
  } else {
    console.log(
      `Tagged ${allTracks.length} MP3 files (${changedCount} updated, ${allTracks.length - changedCount} already clean).`
    );
  }
}

module.exports = {
  stripId3Tags,
  parseId3v2Frames,
  decodeId3v2Frame,
  parseOriginalSources,
  resolveGenre,
  resolveGrouping,
  resolveSubtitle,
  buildCanonicalTrackUrl,
  buildId3v23Tag,
  buildTagsForTrack,
  tagMp3File,
};

if (require.main === module) {
  runCli();
}
