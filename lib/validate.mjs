import fs from 'node:fs';
import path from 'node:path';
import { parseSongFile } from './song.mjs';

const NOTE_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function midiToNoteName(midi) {
  const rounded = Math.round(midi);
  return `${SHARP_NAMES[((rounded % 12) + 12) % 12]}${Math.floor(rounded / 12) - 1}`;
}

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

function readAbcLength(line, index) {
  let i = index;
  let digits = '';
  while (i < line.length && /\d/.test(line[i])) {
    digits += line[i];
    i += 1;
  }
  const numerator = digits ? Number(digits) : 1;
  let denominator = 1;

  if (line[i] === '/') {
    let slashes = 0;
    while (line[i] === '/') {
      slashes += 1;
      i += 1;
    }
    let denDigits = '';
    while (i < line.length && /\d/.test(line[i])) {
      denDigits += line[i];
      i += 1;
    }
    if (denDigits) denominator = Number(denDigits) * 2 ** Math.max(0, slashes - 1);
    else denominator = 2 ** slashes;
  }

  return { end: i, factor: numerator / denominator };
}

function parseMeterBeats(value) {
  if (value === 'C') return 4;
  if (value === 'C|') return 2;
  const match = /^(\d+)\/(\d+)$/.exec(value);
  if (!match) return null;
  const numerator = Number(match[1]);
  const denominator = Number(match[2]);
  if (!numerator || !denominator || (denominator & (denominator - 1)) !== 0) return null;
  return numerator * (4 / denominator);
}

function parseAbcMusicLine(line, barBeats, unitBeats) {
  const events = [];
  const chords = [];
  const errors = [];
  let unsupportedDuration = null;
  let index = 0;

  while (index < line.length) {
    const char = line[index];

    if (/\s/.test(char)) {
      index += 1;
      continue;
    }
    if (char === '%') break;

    if (char === '"') {
      const end = line.indexOf('"', index + 1);
      if (end === -1) {
        errors.push('unterminated guitar chord symbol');
        break;
      }
      const chord = line.slice(index + 1, end).trim();
      if (!chord) errors.push('empty guitar chord symbol');
      else chords.push(chord);
      index = end + 1;
      continue;
    }

    if (char === '!') {
      const end = line.indexOf('!', index + 1);
      index = end === -1 ? line.length : end + 1;
      continue;
    }

    if (char === '{') {
      const end = line.indexOf('}', index + 1);
      index = end === -1 ? line.length : end + 1;
      continue;
    }

    if (char === '+') {
      const end = line.indexOf('+', index + 1);
      index = end === -1 ? line.length : end + 1;
      continue;
    }

    if (char === '[') {
      if (line[index + 1] === '|') {
        events.push({ kind: 'bar', text: '[|' });
        index += 2;
        continue;
      }
      const end = line.indexOf(']', index + 1);
      if (end === -1) {
        errors.push('unterminated "[" in music line');
        index += 1;
        continue;
      }
      const inner = line.slice(index + 1, end);
      if (/^[A-Za-z]:/.test(inner)) {
        const meterMatch = /^M:\s*(.+)$/.exec(inner);
        if (meterMatch) {
          const beats = parseMeterBeats(meterMatch[1].trim());
          if (beats === null) errors.push(`invalid meter "${inner}"`);
          else events.push({ kind: 'meter', beats });
        }
        index = end + 1;
        continue;
      }
      if (/[A-Ga-g]/.test(inner)) {
        errors.push('bracketed chords/polyphony are not supported; use a single melody line');
      }
      index = end + 1;
      continue;
    }

    if (char === '|' || ((char === ':' || char === '[' || char === ']') && line[index + 1] === '|')) {
      let j = index;
      let text = '';
      while (j < line.length && /[|:\]]/.test(line[j])) {
        text += line[j];
        j += 1;
      }
      events.push({ kind: 'bar', text });
      index = j;
      continue;
    }

    if (char === ':') {
      index += 1;
      continue;
    }

    if (char === '(') {
      if (/\d/.test(line[index + 1] || '')) {
        unsupportedDuration = 'tuplet';
        index += 1;
        while (index < line.length && /[\d:]/.test(line[index])) index += 1;
      } else {
        index += 1;
      }
      continue;
    }

    if (char === '>' || char === '<') {
      unsupportedDuration = 'broken rhythm';
      index += 1;
      continue;
    }

    if (char === '&') {
      errors.push('overlay (&) is not supported; use a single melody line');
      index += 1;
      continue;
    }

    if (char === '\\') {
      index += 1;
      continue;
    }

    if (char === 'z' || char === 'x') {
      const length = readAbcLength(line, index + 1);
      events.push({ kind: 'rest', durationUnits: length.factor });
      index = length.end;
      continue;
    }

    if (char === 'Z' || char === 'X') {
      const length = readAbcLength(line, index + 1);
      const bars = Number.isFinite(length.factor) ? Math.max(1, Math.round(length.factor)) : 1;
      events.push({ kind: 'rest', durationBeats: bars * barBeats });
      index = length.end;
      continue;
    }

    if (char === 'y') {
      const length = readAbcLength(line, index + 1);
      index = length.end;
      continue;
    }

    if (char === '^' || char === '_' || char === '=') {
      let j = index;
      let accidental = 0;
      while (j < line.length && (line[j] === '^' || line[j] === '_' || line[j] === '=')) {
        if (line[j] === '^') accidental += 1;
        else if (line[j] === '_') accidental -= 1;
        j += 1;
      }
      if (j < line.length && /[A-Ga-g]/.test(line[j])) {
        index = j;
        // Fall through to note handling with the accumulated accidental.
        index = handleNote(index, accidental);
        continue;
      }
      index = j;
      continue;
    }

    if (/[A-Ga-g]/.test(char)) {
      index = handleNote(index, 0);
      continue;
    }

    index += 1;
  }

  function handleNote(start, accidental) {
    const letter = line[start].toUpperCase();
    let octave = /[a-g]/.test(line[start]) ? 5 : 4;
    let j = start + 1;
    while (j < line.length && (line[j] === "'" || line[j] === ',')) {
      if (line[j] === "'") octave += 1;
      else octave -= 1;
      j += 1;
    }
    const length = readAbcLength(line, j);
    const midi = (octave + 1) * 12 + NOTE_PC[letter] + accidental;
    events.push({ kind: 'note', midi, durationUnits: length.factor });
    return length.end;
  }

  return { events, chords, errors, unsupportedDuration, unitBeats };
}

function validateAbc(song, errors, warnings) {
  const lines = song.abc.replace(/\r\n?/g, '\n').split('\n');
  let stage = 0;
  let meterBeats = null;
  let unitBeats = null;
  let keyName = '';
  let lastMusicPendingW = false;
  let lastMusicNoteCount = 0;
  const wTexts = [];
  const allChords = [];
  let minMidi = Infinity;
  let maxMidi = -Infinity;
  let hasThickBar = false;
  let repeatStarts = 0;
  let repeatEnds = 0;
  let musicLineCount = 0;
  let lyricLineCount = 0;
  let seenMusic = false;
  let writtenBarCount = 0;
  const lastMusicLineIndex = lines.reduce((last, raw, idx) => {
    const trimmed = raw.trim();
    if (trimmed && !trimmed.startsWith('%') && !/^[A-Za-z]:/.test(trimmed)) return idx;
    return last;
  }, -1);

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const rawLine = lines[lineIndex];
    const line = rawLine.trim();
    const where = `ABC line ${lineIndex + 1}`;

    if (!line || line.startsWith('%')) {
      if (line.startsWith('%%')) errors.push(`${where}: layout/directive lines ("%%") are not allowed`);
      continue;
    }

    if (line.startsWith('w:')) {
      if (!seenMusic || !lastMusicPendingW) {
        errors.push(`${where}: every w: line must immediately follow its music line (one w: per music line)`);
      }
      const text = line.slice(2).trim();
      if (!text) errors.push(`${where}: empty w: lyric line`);
      if (text.includes('_')) {
        errors.push(`${where}: underscore "_" is not allowed in w: lyrics; use "*" for melisma`);
      }
      if (text.includes('--')) {
        errors.push(`${where}: double hyphen "--" is not allowed in w: lyrics; use "-*" form`);
      }
      const tokens = parseLyricTokens(text);
      if (tokens.length !== lastMusicNoteCount) {
        errors.push(
          `${where}: w: lyric has ${tokens.length} token${tokens.length === 1 ? '' : 's'} but the music line has ${lastMusicNoteCount} note${lastMusicNoteCount === 1 ? '' : 's'}`,
        );
      }
      wTexts.push(text);
      lyricLineCount += 1;
      lastMusicPendingW = false;
      continue;
    }

    const field = /^([A-Za-z]):(.*)$/.exec(line);
    if (field) {
      const key = field[1];
      const value = field[2].trim();

      if (key === 'M' && stage === 0) {
        const parsedMeter = parseMeterBeats(value);
        if (parsedMeter === null) {
          errors.push(`${where}: invalid M: meter "${value}"`);
          meterBeats = null;
        } else {
          meterBeats = parsedMeter;
        }
        stage = 1;
        continue;
      }

      if (key === 'L' && stage === 1) {
        const match = /^(\d+)\/(\d+)$/.exec(value);
        if (!match || !Number(match[1]) || !Number(match[2])) {
          errors.push(`${where}: invalid L: unit length "${value}"`);
          unitBeats = null;
        } else {
          unitBeats = Number(match[1]) / Number(match[2]) * 4;
        }
        stage = 2;
        continue;
      }

      if (key === 'K' && stage === 2) {
        if (!value) errors.push(`${where}: empty K: key header`);
        keyName = value;
        stage = 3;
        continue;
      }

      if (/[XTCOQ]/.test(key)) {
        errors.push(`${where}: ABC header "${key}:" is not allowed`);
        continue;
      }
      if (key === 'V') {
        errors.push(`${where}: multiple voices (V:) are not allowed; use a single melody line`);
        continue;
      }
      errors.push(`${where}: unsupported/extra ABC field "${key}:" (only M:, L:, K: and w: are allowed)`);
      continue;
    }

    if (stage < 3) {
      errors.push(`${where}: ABC block must start with M:, L:, K: headers`);
      stage = 3;
      continue;
    }

    if (lastMusicPendingW) {
      errors.push(`${where}: previous music line is missing its immediately following w: lyric line`);
      lastMusicPendingW = false;
    }

    const parsed = parseAbcMusicLine(line, meterBeats || 4, unitBeats || 0.5);
    for (const message of parsed.errors) errors.push(`${where}: ${message}`);
    allChords.push(...parsed.chords);
    if (parsed.unsupportedDuration) {
      warnings.push(`${where}: bar duration check skipped because of ${parsed.unsupportedDuration}`);
    }

    const notes = parsed.events.filter((event) => event.kind === 'note');
    if (notes.length === 0 && !parsed.events.some((event) => event.kind === 'bar')) {
      errors.push(`${where}: music line contains no notes`);
    }
    for (const note of notes) {
      if (note.midi < minMidi) minMidi = note.midi;
      if (note.midi > maxMidi) maxMidi = note.midi;
    }
    for (const event of parsed.events) {
      if (event.kind !== 'bar') continue;
      if (event.text.includes('|]') || event.text.includes('[|')) hasThickBar = true;
      if (event.text.includes('|:')) repeatStarts += 1;
      if (event.text.includes(':|')) repeatEnds += 1;
    }

    if (!parsed.unsupportedDuration && meterBeats && unitBeats) {
      const segments = [];
      let segment = { events: [], beforeBar: null, afterRepeatStart: false, meter: meterBeats };
      let afterRepeatStart = false;
      let lineMeter = meterBeats;
      for (const event of parsed.events) {
        if (event.kind === 'meter') {
          lineMeter = event.beats;
          segment.meter = lineMeter;
        } else if (event.kind === 'bar') {
          if (segment.events.length > 0) {
            segment.beforeBar = event.text;
            segments.push(segment);
          }
          if (event.text.includes('|:')) afterRepeatStart = true;
          segment = {
            events: [],
            beforeBar: null,
            afterRepeatStart,
            meter: lineMeter,
          };
          if (event.text.includes('|:')) afterRepeatStart = false;
        } else {
          segment.events.push(event);
        }
      }
      if (segment.events.length > 0) segments.push(segment);
      meterBeats = lineMeter;

      segments.forEach((seg, segIndex) => {
        const beats = seg.events.reduce((sum, event) => {
          if (event.kind === 'rest' && event.durationBeats != null) return sum + event.durationBeats;
          return sum + (event.durationUnits || 0) * unitBeats;
        }, 0);
        const segMeter = seg.meter || meterBeats;
        const isFirst = writtenBarCount === 0 && segIndex === 0;
        const isLast = lineIndex === lastMusicLineIndex && segIndex === segments.length - 1;
        const isPickup = (isFirst || seg.afterRepeatStart) && beats > 0 && beats < segMeter - 1e-6;
        const isEnd = isLast && beats > 0 && beats < segMeter - 1e-6;
        if (Math.abs(beats - segMeter) > 1e-6 && !isPickup && !isEnd) {
          errors.push(
            `${where}: bar has ${Number(beats.toFixed(4))} beats, expected ${segMeter} (M: meter)`,
          );
        }
      });
      writtenBarCount += segments.length;
    } else if (parsed.events.some((event) => event.kind === 'meter')) {
      meterBeats = parsed.events.filter((event) => event.kind === 'meter').pop().beats;
    }

    lastMusicNoteCount = notes.length;
    lastMusicPendingW = true;
    seenMusic = true;
    musicLineCount += 1;
  }

  if (stage < 3) errors.push('ABC block is missing required M:, L:, K: headers');
  if (lastMusicPendingW) errors.push('last music line is missing its immediately following w: lyric line');
  if (musicLineCount === 0) errors.push('ABC block has no music lines');
  if (lyricLineCount === 0) errors.push('ABC block has no w: lyric lines');
  if (allChords.length === 0) errors.push('ABC block should contain guitar chord symbols in "..."');
  for (const chord of allChords) {
    if (!/^[A-G][#b]?[A-Za-z0-9+#°()\/-]*$/.test(chord)) {
      warnings.push(`unusual guitar chord symbol "${chord}"`);
    }
  }
  if (!hasThickBar) {
    errors.push('ABC block is missing the thick verse/chorus bar line ("|]" or "[|")');
  }
  if (repeatStarts !== repeatEnds) {
    errors.push(`unbalanced repeat barlines: ${repeatStarts} of "|:" and ${repeatEnds} of ":|"`);
  }

  if (minMidi !== Infinity && maxMidi !== -Infinity) {
    const range = `${midiToNoteName(minMidi)}–${midiToNoteName(maxMidi)}`;
    if (song.rangeCheckDisabled) {
      warnings.push(`melody range check disabled by frontmatter comment; melody range ${range}`);
    } else if (minMidi < 57 || maxMidi > 74) {
      errors.push(`melody range ${range} exceeds hard limit A3–D5`);
    } else if (minMidi < 59 || maxMidi > 72) {
      warnings.push(`melody range ${range} is outside preferred B3–C5 (still within A3–D5)`);
    }
  }

  return { wTexts, keyName };
}

function normalizeLyrics(text) {
  return text
    .normalize('NFC')
    .toLocaleLowerCase('pl')
    .replace(/[\p{P}\p{S}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wTextsToPlainText(wTexts) {
  const words = [];
  for (const line of wTexts) {
    for (const chunk of line.replace(/\|/g, ' ').split(/\s+/)) {
      if (!chunk) continue;
      const cleaned = chunk.replace(/\*/g, '').replace(/-/g, '');
      if (cleaned) words.push(cleaned);
    }
  }
  return words.join(' ');
}

function expandRepeatMarker(lines) {
  if (lines.length < 2) return lines;
  const last = lines[lines.length - 1];
  const match = last.match(/\s+(?:[*_]*[×xX]2[*_]*|[(*]×2[*)])\s*$/);
  if (!match) return lines;
  const stripped = last.slice(0, match.index).trim();
  if (!stripped) return lines;
  const base = [...lines.slice(0, -1), stripped];
  return [...base, ...base.slice(-2)];
}

function validateLyrics(song, wTexts, errors, warnings) {
  const blocks = song.lyricsMarkdown
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  if (blocks.length === 0) {
    errors.push('missing full lyrics below the ABC block');
    return;
  }

  const verses = [];
  const choruses = [];
  let seenVerse = false;

  for (const block of blocks) {
    if (block.includes('```')) {
      errors.push('unexpected fenced code block in lyrics (only abc and sources blocks are supported)');
      continue;
    }
    const lines = block.split('\n').map((line) => line.trim()).filter(Boolean);
    const quoted = lines.some((line) => line.startsWith('>'));
    if (quoted) {
      if (!lines.every((line) => line.startsWith('>'))) {
        errors.push('chorus block must start every line with "> " (blockquote)');
      }
      if (!lines.every((line) => line.startsWith('> '))) {
        errors.push('chorus lines must start with "> " (greater-than and a space)');
      }
      const stripped = lines.map((line) => line.replace(/^>\s?/, '').trim());
      if (stripped.some((line) => !line)) errors.push('empty line inside chorus block');
      if (choruses.length > 0) errors.push('chorus block must appear only once');
      if (!seenVerse) errors.push('chorus block must be placed after a verse');
      choruses.push(stripped);
      continue;
    }

    for (const line of lines) {
      if (/^#{1,6}\s/.test(line)) errors.push(`headings are not allowed in lyrics: "${line}"`);
      if (/^(?:Tekst|Refren|Ref\.)\b/i.test(line)) {
        errors.push(`lyrics labels/headings are not allowed: "${line}"`);
      }
      if (/^\s*(?:\d+[.)]|[IVXLC]+[.)])\s+/i.test(line)) {
        errors.push(`manual verse numbering is not allowed: "${line}"`);
      }
      if (/<\/?[A-Za-z][^>]*>/.test(line)) {
        warnings.push(`raw HTML found in lyrics: "${line}"`);
      }
    }
    verses.push(lines);
    seenVerse = true;
  }

  if (verses.length === 0) errors.push('no verses found in full lyrics');

  const stripRepeatMarker = (lines) => {
    if (lines.length === 0) return lines;
    const last = lines[lines.length - 1];
    const match = last.match(/\s+(?:[*_]*[×xX]2[*_]*|[(*]×2[*)])\s*$/);
    if (!match) return lines;
    const stripped = last.slice(0, match.index).trim();
    if (!stripped) return lines;
    return [...lines.slice(0, -1), stripped];
  };
  const baseBlocks = [];
  if (verses.length > 0) baseBlocks.push(...stripRepeatMarker(verses[0]));
  if (choruses.length > 0) baseBlocks.push(...choruses[0]);
  const expandedBlocks = [];
  if (verses.length > 0) expandedBlocks.push(...expandRepeatMarker(verses[0]));
  if (choruses.length > 0) expandedBlocks.push(...choruses[0]);
  const actual = normalizeLyrics(wTextsToPlainText(wTexts));
  const compact = (text) => text.replace(/\s+/g, '');
  const matches = (blocks) => {
    const expected = normalizeLyrics(blocks.join(' '));
    return !expected || actual === expected || compact(actual) === compact(expected);
  };

  // Allow under-staff syllables that merge a non-syllabic prefix with the next
  // word (e.g. "wpła-czu" under notes for "w płaczu"), while still checking
  // that the letters and punctuation match the full lyrics. When the repeated
  // couplet is marked with repeat barlines in the ABC notation instead of
  // being written out twice under the staff, accept the unexpanded text too.
  const hasRepeatBarlines = /:\||\|:/.test(song.abc);
  const accepted =
    matches(expandedBlocks) ||
    (hasRepeatBarlines &&
      expandedBlocks.length !== baseBlocks.length &&
      matches(baseBlocks));
  if (!accepted) {
    errors.push('first verse/chorus under the ABC staff do not match the full lyrics text');
  }
}

function validateSourceLog(song, errors) {
  const sources = song.sources || [];
  if (sources.length === 0) {
    errors.push('missing ```sources ... ``` source log block (required for URLs and access dates)');
    return;
  }

  const allowedTypes = new Set(['lyrics', 'author', 'melody', 'midi', 'reference']);
  const urls = new Set();
  let lyricsLike = 0;
  let melodyLike = 0;

  sources.forEach((entry, index) => {
    const label = `sources entry ${index + 1}`;
    for (const key of ['type', 'title', 'url', 'accessed']) {
      if (!entry[key]) errors.push(`${label}: missing required "${key}"`);
    }
    if (entry.type) {
      if (!allowedTypes.has(entry.type)) {
        errors.push(`${label}: unknown source type "${entry.type}" (allowed: ${[...allowedTypes].join(', ')})`);
      }
      if (entry.type === 'lyrics' || entry.type === 'author' || entry.type === 'reference') lyricsLike += 1;
      if (entry.type === 'melody' || entry.type === 'midi') melodyLike += 1;
    }
    if (entry.url) {
      if (!/^https?:\/\/\S+$/i.test(entry.url)) {
        errors.push(`${label}: invalid URL "${entry.url}"`);
      } else {
        urls.add(entry.url);
      }
    }
    if (entry.accessed) {
      const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(entry.accessed);
      if (!dateMatch) {
        errors.push(`${label}: "accessed" must be a date in YYYY-MM-DD format`);
      } else {
        const year = Number(dateMatch[1]);
        const month = Number(dateMatch[2]);
        const day = Number(dateMatch[3]);
        const date = new Date(Date.UTC(year, month - 1, day));
        if (
          date.getUTCFullYear() !== year ||
          date.getUTCMonth() !== month - 1 ||
          date.getUTCDate() !== day
        ) {
          errors.push(`${label}: invalid calendar date "${entry.accessed}"`);
        }
      }
    }
  });

  if (sources.length < 3) errors.push('source log should contain at least 3 sources');
  if (urls.size < 3) errors.push('source log should contain at least 3 unique source URLs');
  if (lyricsLike === 0) errors.push('source log needs at least one lyrics/author/reference source');
  if (melodyLike === 0) errors.push('source log needs at least one melody/midi source');
}

function validateAuthorCredits(song, errors) {
  const genericCreditPattern =
    /\b(tradycyjn\w*|anonim\w*|nieznan\w*|ludow\w*|traditional|anonymous|unknown)\b/i;
  for (const [field, value] of [
    ['lyrics_author', song.lyricsAuthor],
    ['lyrics_translator', song.lyricsTranslator],
    ['music_author', song.musicAuthor],
  ]) {
    if (value && genericCreditPattern.test(value)) {
      errors.push(
        `${field} must contain an actual name, not a generic credit ("${value}"); omit the field for traditional or anonymous works`,
      );
    }
  }
}

export function validateSongFile(filePath) {
  const errors = [];
  const warnings = [];
  const basename = path.basename(filePath);
  const slug = path.basename(filePath, path.extname(filePath));

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    errors.push(`filename "${basename}" must be lowercase kebab-case ASCII`);
  }

  let song;
  try {
    song = parseSongFile(filePath);
  } catch (error) {
    return { filePath, errors: [error.message], warnings, stats: null };
  }

  const { wTexts } = validateAbc(song, errors, warnings);
  validateLyrics(song, wTexts, errors, warnings);
  validateSourceLog(song, errors);
  validateAuthorCredits(song, errors);
  return {
    filePath,
    errors,
    warnings,
    stats: {
      title: song.title,
      lyricsAuthor: song.lyricsAuthor,
      lyricsTranslator: song.lyricsTranslator,
      musicAuthor: song.musicAuthor,
      sourceCount: song.sources.length,
    },
  };
}

export function collectSongFiles(dataDir, argvFiles = []) {
  if (argvFiles.length > 0) {
    return argvFiles.map((file) => path.resolve(process.cwd(), file));
  }
  if (!fs.existsSync(dataDir)) return [];
  return fs
    .readdirSync(dataDir)
    .filter((name) => name.endsWith('.md'))
    .sort()
    .map((name) => path.join(dataDir, name));
}

export function validateSongs(filePaths) {
  const results = filePaths.map((filePath) => validateSongFile(filePath));
  const ok = results.length > 0 && results.every((result) => result.errors.length === 0);
  return { ok, results };
}

export function formatValidationResult(result, { projectRoot = process.cwd() } = {}) {
  const rel = path.relative(projectRoot, result.filePath) || result.filePath;
  if (result.errors.length === 0) {
    const warnings = result.warnings.map((warning) => `  ⚠ ${rel}: ${warning}`);
    return [`  ✓ ${rel}`, ...warnings].join('\n');
  }
  const lines = [`  ✗ ${rel}`];
  for (const error of result.errors) lines.push(`    - ${error}`);
  for (const warning of result.warnings) lines.push(`    ⚠ ${warning}`);
  return lines.join('\n');
}
