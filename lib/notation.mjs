import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const abcnodePath = path.join(projectRoot, 'node_modules/abc2svg/abcnode');
const musicFontPath = path.join(projectRoot, 'node_modules/abc2svg/abc2svg.ttf');

let musicFont;
function getMusicFont() {
  if (!musicFont) {
    const buffer = fs.readFileSync(musicFontPath);
    musicFont = opentype.parse(
      buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
    );
  }
  return musicFont;
}

function parseAttrs(tag) {
  const attrs = {};
  const re = /([\w:-]+)\s*=\s*"([^"]*)"/g;
  let match;
  while ((match = re.exec(tag))) attrs[match[1]] = match[2];
  return attrs;
}

function decodeEntities(text) {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&nbsp;/g, '\u00a0')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function getFontInfo(style, className) {
  if (!className) return null;
  const escaped = className.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rule = style.match(new RegExp(`\\.${escaped}\\s*\\{([^}]*)\\}`));
  if (!rule) return null;

  const font = rule[1].match(/font:\s*(?:[a-z]+\s+)?([\d.]+)px\s+([^;}]+)/);
  if (!font) return null;

  return {
    size: Number(font[1]),
    music: /music/.test(font[2]),
  };
}

function firstKnownClass(style, classAttr) {
  if (!classAttr) return null;
  for (const token of classAttr.split(/\s+/)) {
    if (getFontInfo(style, token)) return token;
  }
  return null;
}

function convertMusicText(attrs, inner, parent, font, style) {
  const ownClass = attrs.class ? firstKnownClass(style, attrs.class) : null;
  const fontInfo = getFontInfo(style, ownClass || parent.cls);
  if (!fontInfo?.music) return null;

  const text = decodeEntities(inner.replace(/<[^>]+>/g, ''));
  const xs = (attrs.x ?? '0').trim().split(/[\s,]+/).map(Number);
  const ys = (attrs.y ?? '0').trim().split(/[\s,]+/).map(Number);
  const anchor = attrs['text-anchor'] || parent.anchor;

  let d = '';
  let index = 0;
  for (const char of text) {
    if (char.trim()) {
      const glyph = font.charToGlyph(char);
      if (glyph.index === 0) {
        throw new Error(`music glyph U+${char.codePointAt(0).toString(16)} not found`);
      }

      const advance = (glyph.advanceWidth / font.unitsPerEm) * fontInfo.size;
      let x = xs[index % xs.length];
      const y = ys[index % ys.length];

      if (anchor === 'middle') x -= advance / 2;
      else if (anchor === 'end') x -= advance;

      d += glyph.getPath(x, y, fontInfo.size).toPathData(2);
    }
    index += 1;
  }

  if (!d) return '';

  const pathMarkup = `<path d="${d}"/>`;
  return attrs.transform
    ? `<g transform="${attrs.transform}">${pathMarkup}</g>`
    : pathMarkup;
}

const STAFF_DEFS_RE =
  /<defs>\s*<path id="stdef" class="([^"]*)" d="([^"]*)"\s*\/>\s*<\/defs>/s;

function convertSvg(rawSvg, style, outputStyle, staffDef) {
  let svg = rawSvg;
  const font = getMusicFont();

  // abc2svg may define the staff lines once in the first SVG and <use> them later.
  // Expand them so every system is a self-contained SVG.
  if (staffDef) {
    svg = svg.replace(STAFF_DEFS_RE, '');
    svg = svg.replace(/<use\b[^>]*xlink:href="#stdef"[^>]*\/>/g, (useTag) => {
      const attrs = parseAttrs(useTag);
      return `<path class="${staffDef.cls}" d="${staffDef.d}" transform="translate(${attrs.x || 0},${attrs.y || 0})"/>`;
    });
  }

  // Remove the per-file style; we re-inject a cleaned copy into each SVG.
  svg = svg.replace(/<style>[\s\S]*?<\/style>/, '');

  const openingTag = svg.match(/^<svg[\s\S]*?>/)[0];
  const rootAttrs = parseAttrs(openingTag);
  const rootClass = firstKnownClass(style, rootAttrs.class);
  const stack = [{ cls: rootClass, anchor: rootAttrs['text-anchor'] || 'start' }];

  const output = [];
  const tagRe = /<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|[^>"])*?)(\/?)>/g;
  let lastIndex = 0;
  let match;

  while ((match = tagRe.exec(svg))) {
    output.push(svg.slice(lastIndex, match.index));
    lastIndex = tagRe.lastIndex;

    const [fullTag, closing, tagName, attrsText, selfClosing] = match;
    const attrs = parseAttrs(attrsText);

    if (tagName === 'g' && !selfClosing) {
      if (!closing) {
        const parent = stack[stack.length - 1];
        const groupClass = attrs.class ? firstKnownClass(style, attrs.class) : null;
        stack.push({
          cls: groupClass || parent.cls,
          anchor: attrs['text-anchor'] || parent.anchor,
        });
      } else {
        stack.pop();
      }
      output.push(fullTag);
      continue;
    }

    if (tagName === 'text' && !closing) {
      const endIndex = svg.indexOf('</text>', tagRe.lastIndex);
      if (endIndex === -1) throw new Error('unterminated <text> element in abc2svg output');
      const inner = svg.slice(tagRe.lastIndex, endIndex);
      lastIndex = endIndex + '</text>'.length;
      tagRe.lastIndex = lastIndex;

      const converted = convertMusicText(
        attrs,
        inner,
        stack[stack.length - 1],
        font,
        style,
      );
      if (converted !== null) {
        output.push(converted);
      } else {
        output.push(`${fullTag}${inner}</text>`);
      }
      continue;
    }

    output.push(fullTag);
  }

  output.push(svg.slice(lastIndex));
  svg = output.join('');

  // Make the SVG responsive and self-contained.
  let newOpening = openingTag
    .replace(/\s(?:width|height)="[^"]*"/g, '')
    .replace(/^<svg/, '<svg');
  if (/class="/.test(newOpening)) {
    newOpening = newOpening.replace(/class="([^"]*)"/, 'class="$1 music-svg"');
  } else {
    newOpening = newOpening.replace(/^<svg/, '<svg class="music-svg"');
  }
  newOpening = newOpening.replace(
    />$/,
    ' width="100%" preserveAspectRatio="xMidYMid meet">',
  );

  return newOpening + `<style>${outputStyle}</style>` + svg.slice(openingTag.length);
}

function consumeLength(line, index) {
  while (index < line.length) {
    const char = line[index];
    if (char === '/') {
      index += 1;
      while (index < line.length && /\d/.test(line[index])) index += 1;
      continue;
    }
    if (/\d/.test(char)) {
      index += 1;
      continue;
    }
    break;
  }
  return index;
}

// Find the source span of every note event (not rests, chords or decorations).
function parseMusicEvents(line) {
  const events = [];
  const isNoteLetter = (char) => /[A-Ga-g]/.test(char);
  let index = 0;

  while (index < line.length) {
    const char = line[index];

    if (char === '%') break;

    if (char === '"') {
      index += 1;
      while (index < line.length && line[index] !== '"') index += 1;
      index += 1;
      continue;
    }

    if (char === '!') {
      index += 1;
      while (index < line.length && line[index] !== '!') index += 1;
      index += 1;
      continue;
    }

    if (char === '{') {
      index += 1;
      while (index < line.length && line[index] !== '}') index += 1;
      index += 1;
      continue;
    }

    if (char === '[') {
      const end = line.indexOf(']', index + 1);
      if (end === -1) {
        index += 1;
        continue;
      }
      const inner = line.slice(index + 1, end);
      if (/^[A-Za-z]:/.test(inner)) {
        index = end + 1;
        continue;
      }
      if (/[A-Ga-g]/.test(inner)) {
        const after = consumeLength(line, end + 1);
        events.push({ start: index, end: after });
        index = after;
        continue;
      }
      index = end + 1;
      continue;
    }

    if (char === '^' || char === '_' || char === '=') {
      let noteIndex = index + 1;
      while (
        noteIndex < line.length &&
        (line[noteIndex] === '^' || line[noteIndex] === '_' || line[noteIndex] === '=')
      ) {
        noteIndex += 1;
      }
      if (noteIndex < line.length && isNoteLetter(line[noteIndex])) {
        const start = index;
        index = noteIndex + 1;
        while (index < line.length && (line[index] === "'" || line[index] === ',')) index += 1;
        index = consumeLength(line, index);
        events.push({ start, end: index });
        continue;
      }
      index += 1;
      continue;
    }

    if (isNoteLetter(char)) {
      const start = index;
      index += 1;
      while (index < line.length && (line[index] === "'" || line[index] === ',')) index += 1;
      index = consumeLength(line, index);
      events.push({ start, end: index });
      continue;
    }

    index += 1;
  }

  return events;
}

// Tokenize a w: line the same way abc2svg aligns lyrics to notes.
function parseLyricTokens(text) {
  const tokens = [];
  let index = 0;

  while (index < text.length) {
    while (index < text.length && (text[index] === ' ' || text[index] === '\t')) index += 1;
    if (index >= text.length) break;

    const char = text[index];

    if (char === '|') {
      index += 1;
      continue;
    }

    if (char === '-' || char === '_' || char === '*') {
      tokens.push({ type: 'continuation' });
      index += 1;
      continue;
    }

    let word = '';
    while (index < text.length) {
      const current = text[index];
      if (current === ' ' || current === '\t') break;
      if (current === '-') {
        index += 1;
        break;
      }
      if (current === '_' || current === '*' || current === '|') break;
      if (current === '\\') {
        index += 1;
        if (index < text.length) {
          word += text[index];
          index += 1;
        }
        continue;
      }
      word += current;
      index += 1;
    }

    if (word) tokens.push({ type: 'syllable' });
  }

  return tokens;
}

// Slur notes that belong to the same syllable. In Polish songbook notation
// extra notes after a hyphen are skipped with `*` (e.g. Je-zu-*niu); the
// syllable is still one sung unit, so connect its notes with a slur.
function addMelismaSlursToLine(musicLine, lyricLine) {
  const events = parseMusicEvents(musicLine);
  const tokens = parseLyricTokens(lyricLine);
  if (events.length === 0 || tokens.length === 0) return musicLine;

  const groups = [];
  let currentGroup = null;
  let eventIndex = 0;

  for (const token of tokens) {
    if (eventIndex >= events.length) break;

    if (token.type === 'syllable') {
      currentGroup = { first: eventIndex, last: eventIndex };
      groups.push(currentGroup);
      eventIndex += 1;
    } else {
      if (currentGroup) {
        currentGroup.last = eventIndex;
      }
      eventIndex += 1;
    }
  }

  const edits = [];
  for (const group of groups) {
    if (group.last <= group.first) continue;
    const firstEvent = events[group.first];
    const lastEvent = events[group.last];
    edits.push({ pos: firstEvent.start, text: '(' });
    edits.push({ pos: lastEvent.end, text: ')' });
  }
  if (edits.length === 0) return musicLine;

  edits.sort((a, b) => b.pos - a.pos);
  let result = musicLine;
  for (const edit of edits) {
    result = result.slice(0, edit.pos) + edit.text + result.slice(edit.pos);
  }
  return result;
}

function addMelismaSlurs(lines) {
  const out = lines.slice();
  let lastMusicIndex = -1;

  for (let index = 0; index < out.length; index += 1) {
    const line = out[index];

    if (/^w:/.test(line)) {
      if (lastMusicIndex !== -1) {
        out[lastMusicIndex] = addMelismaSlursToLine(out[lastMusicIndex], line.slice(2).trim());
        lastMusicIndex = -1;
      }
      continue;
    }

    if (
      /^[A-Za-z]:/.test(line) ||
      /^%%/.test(line) ||
      /^%/.test(line) ||
      line.trim() === ''
    ) {
      continue;
    }

    if (parseMusicEvents(line).length > 0) {
      lastMusicIndex = index;
    }
  }

  return out;
}

function prepareAbc(abc, label) {
  const lines = abc.replace(/\r\n?/g, '\n').split('\n');
  const kept = [];

  for (const line of lines) {
    // Title/composer/origin/tempo belong to the Markdown metadata or are omitted;
    // keep the ABC source focused on notation, chords and the first lyric line.
    if (/^[XTCOQ]:/.test(line)) continue;
    kept.push(line);
  }

  if (!kept.some((line) => /^K:/.test(line))) {
    throw new Error(`${label}: ABC block is missing a K: (key) header`);
  }

  const withSlurs = addMelismaSlurs(kept);

  const header = [
    'X:1',
    '%%pagewidth 18cm',
    '%%leftmargin 0.5cm',
    '%%rightmargin 0.5cm',
  ];

  return [...header, ...withSlurs].join('\n').trimEnd() + '\n';
}

export function renderAbcToSvgs(abc, label = 'song') {
  if (!fs.existsSync(abcnodePath)) {
    throw new Error(
      'abc2svg is not installed. Run "npm install" before building the songbook.',
    );
  }

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'songbook-abc-'));
  const abcFile = path.join(tempDir, 'tune.abc');

  try {
    fs.writeFileSync(abcFile, prepareAbc(abc, label), 'utf8');

    let html;
    try {
      html = execFileSync('/bin/sh', [abcnodePath, abcFile], {
        cwd: tempDir,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (error) {
      const stderr = error.stderr ? String(error.stderr).trim() : '';
      throw new Error(
        `${label}: abc2svg failed${stderr ? `:\n${stderr}` : `: ${error.message}`}`,
      );
    }

    const rawSvgs = [...html.matchAll(/<svg[\s\S]*?<\/svg>/g)].map((m) => m[0]);
    if (rawSvgs.length === 0) {
      throw new Error(`${label}: abc2svg produced no SVG output`);
    }

    const styleMatch = rawSvgs[0].match(/<style>([\s\S]*?)<\/style>/);
    if (!styleMatch) {
      throw new Error(`${label}: abc2svg output has no <style> block`);
    }

    // Keep the music-font rules in the detection style so abc2svg's music
    // glyph text is converted to paths, then strip them from the emitted CSS.
    const style = styleMatch[1]
      .replace(/@font-face\s*\{[^}]*\}/g, '')
      .trim();
    const outputStyle = style
      .replace(/\.[\w-]+\s*\{[^}]*font:[^}]*\bmusic\b[^}]*\}\s*/g, '')
      .replace(/\btext\s*,\s*(?:sans-)?serif\b/g, 'serif')
      .replace(/\bsans-serif\b/g, 'serif')
      .trim();

    let staffDef = null;
    for (const rawSvg of rawSvgs) {
      const match = rawSvg.match(STAFF_DEFS_RE);
      if (match) {
        staffDef = { cls: match[1], d: match[2] };
        break;
      }
    }

    return rawSvgs.map((svg) => convertSvg(svg, style, outputStyle, staffDef));
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

function parseViewBox(attrs) {
  const parts = (attrs.viewBox ?? '').trim().split(/[\s,]+/).map(Number);
  if (parts.length !== 4 || parts.some((value) => !Number.isFinite(value))) {
    throw new Error(`SVG is missing a valid viewBox (got "${attrs.viewBox ?? ''}")`);
  }
  return { minX: parts[0], minY: parts[1], width: parts[2], height: parts[3] };
}

function formatNumber(value) {
  const rounded = Math.round(value * 1000) / 1000;
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

// --- Tight SVG bounding boxes ------------------------------------------------
// abc2svg lays out notation on a virtual page with margins and top spacing.  We
// merge the systems into one image anyway, so instead of keeping that page
// padding in the viewBox we measure the actual drawing and crop tightly to it.

function identityMatrix() {
  return [1, 0, 0, 1, 0, 0];
}

function multiplyMatrices(m1, m2) {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}

function parseTransform(value) {
  if (!value) return identityMatrix();
  let matrix = identityMatrix();
  const re = /([a-zA-Z]+)\s*\(([^)]*)\)/g;
  let match;
  while ((match = re.exec(value))) {
    const name = match[1];
    const args = match[2]
      .trim()
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number);
    let next = identityMatrix();
    if (name === 'translate') {
      next = [1, 0, 0, 1, args[0] || 0, args[1] || 0];
    } else if (name === 'scale') {
      const sx = args[0] ?? 1;
      const sy = args[1] ?? sx;
      next = [sx, 0, 0, sy, 0, 0];
    } else if (name === 'matrix' && args.length === 6) {
      next = args;
    } else if (name === 'rotate') {
      const angle = ((args[0] || 0) * Math.PI) / 180;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const cx = args[1] || 0;
      const cy = args[2] || 0;
      const rotate = [cos, sin, -sin, cos, 0, 0];
      const toOrigin = [1, 0, 0, 1, -cx, -cy];
      const back = [1, 0, 0, 1, cx, cy];
      next = multiplyMatrices(multiplyMatrices(back, rotate), toOrigin);
    }
    matrix = multiplyMatrices(matrix, next);
  }
  return matrix;
}

function makeBox() {
  return { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
}

function addPoint(box, x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  if (x < box.minX) box.minX = x;
  if (x > box.maxX) box.maxX = x;
  if (y < box.minY) box.minY = y;
  if (y > box.maxY) box.maxY = y;
}

function addQuadraticExtrema(box, p0, p1, p2) {
  addPoint(box, p0.x, p0.y);
  addPoint(box, p2.x, p2.y);
  for (const axis of ['x', 'y']) {
    const a = p0[axis];
    const b = p1[axis];
    const c = p2[axis];
    const den = a - 2 * b + c;
    if (Math.abs(den) < 1e-9) continue;
    const t = (a - b) / den;
    if (t > 0 && t < 1) {
      const mt = 1 - t;
      addPoint(
        box,
        mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
        mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
      );
    }
  }
}

function addCubicExtrema(box, p0, p1, p2, p3) {
  addPoint(box, p0.x, p0.y);
  addPoint(box, p3.x, p3.y);
  for (const axis of ['x', 'y']) {
    const v0 = p0[axis];
    const v1 = p1[axis];
    const v2 = p2[axis];
    const v3 = p3[axis];
    const a = -v0 + 3 * v1 - 3 * v2 + v3;
    const b = 2 * (v0 - 2 * v1 + v2);
    const c = v1 - v0;
    const ts = [];
    if (Math.abs(a) < 1e-9) {
      if (Math.abs(b) > 1e-9) ts.push(-c / b);
    } else {
      const disc = b * b - 4 * a * c;
      if (disc >= 0) {
        const root = Math.sqrt(disc);
        ts.push((-b + root) / (2 * a), (-b - root) / (2 * a));
      }
    }
    for (const t of ts) {
      if (t <= 0 || t >= 1) continue;
      const mt = 1 - t;
      addPoint(
        box,
        mt * mt * mt * p0.x + 3 * mt * mt * t * p1.x + 3 * mt * t * t * p2.x + t * t * t * p3.x,
        mt * mt * mt * p0.y + 3 * mt * mt * t * p1.y + 3 * mt * t * t * p2.y + t * t * t * p3.y,
      );
    }
  }
}

function parsePathBox(d) {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return null;

  const box = makeBox();
  let i = 0;
  let cmd = null;
  let prevCmd = null;
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  let lastCubicControl = null;
  let lastQuadControl = null;
  const isCommand = (token) => /^[a-zA-Z]$/.test(token);
  const read = () => Number(tokens[i++]);

  while (i < tokens.length) {
    if (isCommand(tokens[i])) {
      cmd = tokens[i];
      i += 1;
      const upper = cmd.toUpperCase();
      if (upper === 'Z') {
        x = startX;
        y = startY;
        prevCmd = upper;
        lastCubicControl = null;
        lastQuadControl = null;
        continue;
      }
    }
    if (!cmd) {
      i += 1;
      continue;
    }

    const upper = cmd.toUpperCase();
    const relative = cmd !== upper;
    const baseX = x;
    const baseY = y;

    if (upper === 'M') {
      const nx = read() + (relative ? baseX : 0);
      const ny = read() + (relative ? baseY : 0);
      x = nx;
      y = ny;
      startX = x;
      startY = y;
      addPoint(box, x, y);
      // Additional coordinate pairs after moveto are implicit linetos.
      cmd = relative ? 'l' : 'L';
      prevCmd = 'M';
      lastCubicControl = null;
      lastQuadControl = null;
      continue;
    }

    if (upper === 'L') {
      x = read() + (relative ? baseX : 0);
      y = read() + (relative ? baseY : 0);
      addPoint(box, x, y);
      lastCubicControl = null;
      lastQuadControl = null;
    } else if (upper === 'H') {
      x = read() + (relative ? baseX : 0);
      addPoint(box, x, y);
      lastCubicControl = null;
      lastQuadControl = null;
    } else if (upper === 'V') {
      y = read() + (relative ? baseY : 0);
      addPoint(box, x, y);
      lastCubicControl = null;
      lastQuadControl = null;
    } else if (upper === 'C') {
      const p1 = {
        x: read() + (relative ? baseX : 0),
        y: read() + (relative ? baseY : 0),
      };
      const p2 = {
        x: read() + (relative ? baseX : 0),
        y: read() + (relative ? baseY : 0),
      };
      const p3 = {
        x: read() + (relative ? baseX : 0),
        y: read() + (relative ? baseY : 0),
      };
      addCubicExtrema(box, { x: baseX, y: baseY }, p1, p2, p3);
      lastCubicControl = p2;
      lastQuadControl = null;
      x = p3.x;
      y = p3.y;
    } else if (upper === 'S') {
      const p1 =
        lastCubicControl && (prevCmd === 'C' || prevCmd === 'S')
          ? { x: 2 * baseX - lastCubicControl.x, y: 2 * baseY - lastCubicControl.y }
          : { x: baseX, y: baseY };
      const p2 = {
        x: read() + (relative ? baseX : 0),
        y: read() + (relative ? baseY : 0),
      };
      const p3 = {
        x: read() + (relative ? baseX : 0),
        y: read() + (relative ? baseY : 0),
      };
      addCubicExtrema(box, { x: baseX, y: baseY }, p1, p2, p3);
      lastCubicControl = p2;
      lastQuadControl = null;
      x = p3.x;
      y = p3.y;
    } else if (upper === 'Q') {
      const p1 = {
        x: read() + (relative ? baseX : 0),
        y: read() + (relative ? baseY : 0),
      };
      const p2 = {
        x: read() + (relative ? baseX : 0),
        y: read() + (relative ? baseY : 0),
      };
      addQuadraticExtrema(box, { x: baseX, y: baseY }, p1, p2);
      lastQuadControl = p1;
      lastCubicControl = null;
      x = p2.x;
      y = p2.y;
    } else if (upper === 'T') {
      const p1 =
        lastQuadControl && (prevCmd === 'Q' || prevCmd === 'T')
          ? { x: 2 * baseX - lastQuadControl.x, y: 2 * baseY - lastQuadControl.y }
          : { x: baseX, y: baseY };
      const p2 = {
        x: read() + (relative ? baseX : 0),
        y: read() + (relative ? baseY : 0),
      };
      addQuadraticExtrema(box, { x: baseX, y: baseY }, p1, p2);
      lastQuadControl = p1;
      lastCubicControl = null;
      x = p2.x;
      y = p2.y;
    } else if (upper === 'A') {
      // Not emitted by abc2svg, but handle endpoints conservatively.
      read();
      read();
      read();
      read();
      read();
      x = read() + (relative ? baseX : 0);
      y = read() + (relative ? baseY : 0);
      addPoint(box, x, y);
      lastCubicControl = null;
      lastQuadControl = null;
    }
    prevCmd = upper;
  }

  if (!Number.isFinite(box.minX)) return null;
  return box;
}

function transformBox(box, matrix) {
  const xs = [];
  const ys = [];
  for (const [x, y] of [
    [box.minX, box.minY],
    [box.maxX, box.minY],
    [box.maxX, box.maxY],
    [box.minX, box.maxY],
  ]) {
    xs.push(matrix[0] * x + matrix[2] * y + matrix[4]);
    ys.push(matrix[1] * x + matrix[3] * y + matrix[5]);
  }
  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
}

function unionBoxes(a, b) {
  if (!a) return b;
  if (!b) return a;
  return {
    minX: Math.min(a.minX, b.minX),
    minY: Math.min(a.minY, b.minY),
    maxX: Math.max(a.maxX, b.maxX),
    maxY: Math.max(a.maxY, b.maxY),
  };
}

function getCssRule(style, className) {
  if (!style || !className) return null;
  const escaped = className.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = style.match(new RegExp(`\\.${escaped}\\s*\\{([^}]*)\\}`));
  return match ? match[1] : null;
}

function getPathStrokeWidth(attrs, style, rootAttrs) {
  let stroked = false;
  let strokeWidth = null;

  if (attrs.stroke && attrs.stroke !== 'none') stroked = true;
  if (attrs.class) {
    for (const cls of attrs.class.split(/\s+/)) {
      const rule = getCssRule(style, cls);
      if (!rule) continue;
      const stroke = rule.match(/(?:^|;)\s*stroke\s*:\s*([^;}]+)/);
      if (stroke) stroked = stroke[1].trim() !== 'none';
      const sw = rule.match(/(?:^|;)\s*stroke-width\s*:\s*([\d.]+)/);
      if (sw) strokeWidth = Number(sw[1]);
    }
  }
  if (attrs['stroke-width']) {
    const value = Number(attrs['stroke-width']);
    if (Number.isFinite(value)) strokeWidth = value;
  }
  if (!stroked) return 0;
  if (strokeWidth == null) {
    const inherited = Number(rootAttrs['stroke-width'] ?? 0.7);
    strokeWidth = Number.isFinite(inherited) ? inherited : 0.7;
  }
  return Math.max(0, strokeWidth);
}

function approximateTextWidth(text, fontSize, bold) {
  let width = 0;
  for (const char of text) {
    let factor;
    if (char === ' ' || char === '\u00a0') factor = 0.25;
    else if ("ilI.,;:'!|".includes(char)) factor = 0.29;
    else if ('ftrj'.includes(char)) factor = 0.35;
    else if ('mwMW'.includes(char)) factor = 0.82;
    else if (/[A-ZĄĆĘŁŃÓŚŹŻ]/.test(char)) factor = 0.67;
    else if (/[0-9]/.test(char)) factor = 0.5;
    else if ('()-[]/'.includes(char)) factor = 0.34;
    else factor = 0.5;
    width += factor * fontSize * (bold ? 1.04 : 1);
  }
  return width;
}

function measureTextBox(attrs, inner, parent, style) {
  const token = attrs.class ? firstKnownClass(style, attrs.class) : parent.cls;
  const fontInfo = getFontInfo(style, token);
  const fontSize = fontInfo?.size || 12;
  const rule = getCssRule(style, token);
  const bold = /\bbold\b|font-weight\s*:\s*(?:[6-9]00|bold)/.test(rule || '');
  const text = decodeEntities(inner.replace(/<[^>]+>/g, ''));
  const width = approximateTextWidth(text, fontSize, bold);

  const xs = (attrs.x ?? '0').trim().split(/[\s,]+/).map(Number);
  const ys = (attrs.y ?? '0').trim().split(/[\s,]+/).map(Number);
  let x = Number.isFinite(xs[0]) ? xs[0] : 0;
  const y = Number.isFinite(ys[0]) ? ys[0] : 0;
  const anchor = attrs['text-anchor'] || parent.anchor;

  if (anchor === 'middle') x -= width / 2;
  else if (anchor === 'end') x -= width;

  return {
    minX: x,
    minY: y - fontSize * 0.92,
    maxX: x + width,
    maxY: y + fontSize * 0.28,
  };
}

function measureSvgDrawing(body, style, rootAttrs = {}) {
  let bbox = null;
  const stack = [
    {
      matrix: identityMatrix(),
      anchor: rootAttrs['text-anchor'] || 'start',
      cls: firstKnownClass(style, rootAttrs.class),
    },
  ];
  const tagRe = /<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|[^>"])*?)(\/?)>/g;
  let match;

  while ((match = tagRe.exec(body))) {
    const [fullTag, closing, tagName, attrsText, selfClosing] = match;
    const attrs = parseAttrs(attrsText);

    if (closing) {
      if (tagName === 'g' && stack.length > 1) stack.pop();
      continue;
    }

    const parent = stack[stack.length - 1];

    if (tagName === 'g' && !selfClosing) {
      const matrix = multiplyMatrices(parent.matrix, parseTransform(attrs.transform));
      stack.push({
        matrix,
        anchor: attrs['text-anchor'] || parent.anchor,
        cls: attrs.class ? firstKnownClass(style, attrs.class) || parent.cls : parent.cls,
      });
      continue;
    }

    if (tagName === 'text') {
      const endIndex = body.indexOf('</text>', tagRe.lastIndex);
      if (endIndex === -1) throw new Error('unterminated <text> element in abc2svg output');
      const inner = body.slice(tagRe.lastIndex, endIndex);
      tagRe.lastIndex = endIndex + '</text>'.length;

      const local = measureTextBox(attrs, inner, parent, style);
      if (local) {
        const matrix = multiplyMatrices(parent.matrix, parseTransform(attrs.transform));
        bbox = unionBoxes(bbox, transformBox(local, matrix));
      }
      continue;
    }

    if (tagName === 'path') {
      const local = parsePathBox(attrs.d || '');
      if (!local) continue;
      const halfStroke = getPathStrokeWidth(attrs, style, rootAttrs) / 2;
      if (halfStroke > 0) {
        local.minX -= halfStroke;
        local.minY -= halfStroke;
        local.maxX += halfStroke;
        local.maxY += halfStroke;
      }
      const matrix = multiplyMatrices(parent.matrix, parseTransform(attrs.transform));
      bbox = unionBoxes(bbox, transformBox(local, matrix));
    }
  }

  return bbox;
}


// Stack all notation systems of a song into one self-contained SVG file.
// Kindle handles an <img> referencing an SVG file much more reliably than
// multiple inline <svg> blocks (which it tends to paginate individually), so
// the songbook emits one image per song and references it from the chapter.
export function mergeSystemSvgs(svgs, gap = 12) {
  if (!Array.isArray(svgs) || svgs.length === 0) {
    throw new Error('cannot merge an empty list of notation SVGs');
  }

  const systems = svgs.map((svg) => {
    const openMatch = svg.match(/^<svg[^>]*>/);
    if (!openMatch) throw new Error('invalid SVG output: missing <svg> root');

    const openTag = openMatch[0];
    const attrs = parseAttrs(openTag);
    const viewBox = parseViewBox(attrs);
    const styles = [];
    const body = svg
      .slice(openTag.length)
      .replace(/<\/svg>\s*$/, '')
      .replace(/<style>[\s\S]*?<\/style>/g, (block) => {
        styles.push(block);
        return '';
      });

    const style = styles.join('\n');
    const measured = measureSvgDrawing(body, style, attrs);
    const box = measured
      ? {
          minX: measured.minX,
          minY: measured.minY,
          width: measured.maxX - measured.minX,
          height: measured.maxY - measured.minY,
        }
      : viewBox;

    return { openTag, box, styles, body };
  });

  const minX = Math.min(...systems.map((system) => system.box.minX));
  const maxX = Math.max(...systems.map((system) => system.box.minX + system.box.width));
  const totalWidth = Math.max(1, maxX - minX);

  let cursorY = 0;
  const groups = systems.map((system, index) => {
    if (index > 0) cursorY += gap;
    const translateX = -minX;
    const translateY = cursorY - system.box.minY;
    cursorY += system.box.height;
    return `<g transform="translate(${formatNumber(translateX)},${formatNumber(translateY)})">${system.body}</g>`;
  });
  const totalHeight = Math.max(1, cursorY);

  const styleMarkup = [...new Set(systems.flatMap((system) => system.styles))].join('\n');
  const rootAttrs = systems[0].openTag
    .replace(/^<svg/, '')
    .replace(/>\s*$/, '')
    .replace(/\s(?:width|height|viewBox|preserveAspectRatio)="[^"]*"/g, '');

  // Intrinsic pixel dimensions only give the aspect ratio; the image is
  // displayed with width:100%. Use a high resolution so readers that
  // rasterize SVG images get crisp output (Kindle guidelines suggest 1200px+
  // for a full-width image).
  const pixelScale = Math.max(1, Math.ceil(2400 / totalWidth));
  const pixelWidth = Math.round(totalWidth * pixelScale);
  const pixelHeight = Math.round(totalHeight * pixelScale);

  const merged = `<svg${rootAttrs} viewBox="0 0 ${formatNumber(totalWidth)} ${formatNumber(totalHeight)}" width="${pixelWidth}" height="${pixelHeight}" preserveAspectRatio="xMidYMid meet">
${styleMarkup}
${groups.join('\n')}
</svg>`;

  // External SVG images do not inherit color from the chapter, and some
  // readers (including Kindle's rasterizer) do not resolve currentColor.
  return merged.replace(/currentColor/g, '#000000');
}
