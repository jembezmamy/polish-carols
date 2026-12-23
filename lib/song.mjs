import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

function parseSourcesBlock(text) {
  const entries = [];
  let current = null;

  for (const rawLine of text.replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const isEntryStart = line.startsWith('-');
    if (isEntryStart) {
      current = {};
      entries.push(current);
    } else if (!current) {
      throw new Error(`invalid sources line (expected an entry starting with "-"): ${rawLine}`);
    }

    const body = isEntryStart ? line.replace(/^-\s*/, '') : line;
    if (!body) {
      throw new Error(`invalid sources line: ${rawLine}`);
    }

    const colon = body.indexOf(':');
    if (colon === -1) {
      throw new Error(`invalid sources line (expected "key: value"): ${rawLine}`);
    }
    const key = body.slice(0, colon).trim();
    let value = body.slice(colon + 1).trim();
    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }
    if (!key) {
      throw new Error(`invalid sources line (empty key): ${rawLine}`);
    }
    current[key] = value;
  }

  return entries;
}

function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    throw new Error('missing YAML-style frontmatter (--- ... ---)');
  }

  const meta = {};
  let rangeCheckDisabled = false;
  for (const rawLine of match[1].split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('#')) {
      if (/^#\s*range-check\s*:\s*disabled(?:\s|$)/i.test(line)) {
        rangeCheckDisabled = true;
      }
      continue;
    }

    const colon = line.indexOf(':');
    if (colon === -1) {
      throw new Error(`invalid frontmatter line: ${rawLine}`);
    }

    const key = line.slice(0, colon).trim();
    let value = line.slice(colon + 1).trim();
    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }
    meta[key] = value;
  }

  return { meta, rest: source.slice(match[0].length), rangeCheckDisabled };
}

function inlineMarkdownToXhtml(text) {
  const html = marked.parseInline(text, { gfm: true });
  if (typeof html !== 'string') {
    throw new Error('marked.parseInline returned a Promise; expected synchronous output');
  }

  return html
    .replace(/(<br|<hr|<img)([^>]*?)(?<!\/)>/g, '$1$2 />')
    .trim();
}

function renderLyricLines(lines) {
  return lines
    .map((line) => `<span class="line">${inlineMarkdownToXhtml(line)}</span>`)
    .join('\n');
}

function renderChorus(lines) {
  return `<div class="chorus">
<span class="chorus-label">Ref.</span>
${renderLyricLines(lines)}
</div>`;
}

// Lyrics are Markdown blocks separated by blank lines:
// - normal blocks are verses (rendered as an ordered list, numbered automatically)
// - blocks where every line starts with `>` (Markdown blockquote) are chorus
//   sections, rendered indented after the preceding verse
function lyricsToXhtml(markdown) {
  const blocks = markdown
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  const items = [];
  const leadingChoruses = [];
  const seenChoruses = new Set();

  for (const block of blocks) {
    const rawLines = block
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    if (rawLines.length === 0) continue;

    const isChorus = rawLines.every((line) => /^>\s?/.test(line));
    if (isChorus) {
      const lines = rawLines.map((line) => line.replace(/^>\s?/, ''));
      const key = lines.join('\n');
      if (seenChoruses.has(key)) continue;
      seenChoruses.add(key);
      if (items.length > 0) items[items.length - 1].choruses.push(lines);
      else leadingChoruses.push(lines);
    } else {
      items.push({ lines: rawLines, choruses: [] });
    }
  }

  const parts = [];
  for (const lines of leadingChoruses) {
    parts.push(renderChorus(lines));
  }

  if (items.length > 0) {
    const listItems = items
      .map((item) => {
        const verse = `<div class="verse">
${renderLyricLines(item.lines)}
</div>`;
        const choruses = item.choruses.map(renderChorus).join('\n');
        return `<li>
${verse}${choruses ? `\n${choruses}` : ''}
</li>`;
      })
      .join('\n');

    parts.push(`<ol class="verses">
${listItems}
</ol>`);
  }

  return parts.join('\n');
}

export function parseSongFile(filePath) {
  const source = fs.readFileSync(filePath, 'utf8');
  const { meta, rest, rangeCheckDisabled } = parseFrontmatter(source);

  if (!meta.title) {
    throw new Error('frontmatter is missing required "title"');
  }
  if (Object.prototype.hasOwnProperty.call(meta, 'author')) {
    throw new Error(
      'frontmatter field "author" has been replaced by "lyrics_author" and "music_author"',
    );
  }

  const fenceRe = /```([a-zA-Z0-9_-]+)[ \t]*\r?\n([\s\S]*?)```/g;
  const blocks = [...rest.matchAll(fenceRe)].map((match) => ({
    language: match[1].toLowerCase(),
    body: match[2],
    raw: match[0],
    index: match.index,
  }));

  const abcBlocks = blocks.filter((block) => block.language === 'abc');
  if (abcBlocks.length === 0) {
    throw new Error('missing ```abc ... ``` notation block');
  }
  if (abcBlocks.length > 1) {
    throw new Error('only one ```abc ... ``` notation block is supported per song');
  }

  const sourceBlocks = blocks.filter((block) => block.language === 'sources');
  if (sourceBlocks.length > 1) {
    throw new Error('only one ```sources ... ``` source log block is supported per song');
  }

  const abc = abcBlocks[0].body.trim();
  if (!abc) {
    throw new Error('the abc block is empty');
  }

  let sources = [];
  if (sourceBlocks.length === 1) {
    try {
      sources = parseSourcesBlock(sourceBlocks[0].body);
    } catch (error) {
      throw new Error(`sources block: ${error.message}`);
    }
  }

  let lyricsMarkdown = rest;
  for (const block of [...abcBlocks, ...sourceBlocks].sort((a, b) => b.index - a.index)) {
    lyricsMarkdown = lyricsMarkdown.slice(0, block.index) + lyricsMarkdown.slice(block.index + block.raw.length);
  }
  lyricsMarkdown = lyricsMarkdown.trim();

  if (!lyricsMarkdown) {
    throw new Error('missing lyrics below the abc block');
  }

  const slug = path.basename(filePath, path.extname(filePath));
  if (!/^[a-zA-Z0-9._-]+$/.test(slug)) {
    throw new Error(`unsupported characters in filename "${slug}"`);
  }

  return {
    slug,
    title: meta.title,
    lyricsAuthor: meta.lyrics_author || '',
    lyricsTranslator: meta.lyrics_translator || '',
    musicAuthor: meta.music_author || '',
    rangeCheckDisabled,
    abc,
    lyricsMarkdown,
    lyricsXhtml: lyricsToXhtml(lyricsMarkdown),
    sources,
    sourcePath: filePath,
  };
}
