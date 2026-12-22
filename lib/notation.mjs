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
    const box = parseViewBox(attrs);
    const styles = [];
    const body = svg
      .slice(openTag.length)
      .replace(/<\/svg>\s*$/, '')
      .replace(/<style>[\s\S]*?<\/style>/g, (block) => {
        styles.push(block);
        return '';
      });

    return { openTag, box, styles, body };
  });

  const minX = Math.min(...systems.map((system) => system.box.minX));
  const minY = Math.min(...systems.map((system) => system.box.minY));
  const maxX = Math.max(...systems.map((system) => system.box.minX + system.box.width));
  const totalWidth = Math.max(1, Math.round(maxX - minX));

  let cursorY = 0;
  const groups = systems.map((system, index) => {
    if (index > 0) cursorY += gap;
    const translateX = system.box.minX - minX;
    const translateY = cursorY - system.box.minY;
    cursorY += system.box.height;
    return `<g transform="translate(${translateX},${translateY})">${system.body}</g>`;
  });
  const totalHeight = Math.max(1, Math.round(cursorY + minY));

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
  const pixelWidth = totalWidth * pixelScale;
  const pixelHeight = totalHeight * pixelScale;

  const merged = `<svg${rootAttrs} viewBox="0 0 ${totalWidth} ${totalHeight}" width="${pixelWidth}" height="${pixelHeight}" preserveAspectRatio="xMidYMid meet">
${styleMarkup}
${groups.join('\n')}
</svg>`;

  // External SVG images do not inherit color from the chapter, and some
  // readers (including Kindle's rasterizer) do not resolve currentColor.
  return merged.replace(/currentColor/g, '#000000');
}
