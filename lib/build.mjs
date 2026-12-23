#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseSongFile } from './song.mjs';
import { collectSongFiles, formatValidationResult, validateSongs } from './validate.mjs';
import { mergeSystemSvgs, renderAbcToSvgs } from './notation.mjs';
import {
  buildChapterXhtml,
  buildContainerXml,
  buildCss,
  buildNavXhtml,
  buildNcx,
  buildOpf,
  buildTitleXhtml,
} from './epub.mjs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configPath = path.join(projectRoot, 'songbook.json');
const dataDir = path.join(projectRoot, 'data');
const ornamentsDir = path.join(dataDir, 'images');
const tmpDir = path.join(projectRoot, 'tmp');

const ornamentMediaTypes = {
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function loadConfig() {
  const raw = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const config = {
    title: raw.title || 'Śpiewnik',
    subtitle: raw.subtitle || '',
    language: raw.language || 'pl',
    filename: raw.filename || 'songbook',
    identifier: raw.identifier || 'urn:uuid:00000000-0000-4000-8000-000000000000',
    author: raw.author || '',
  };

  if (!/^[a-zA-Z0-9._-]+$/.test(config.filename)) {
    throw new Error('songbook.json: "filename" may only contain letters, digits, dot, dash and underscore');
  }
  return config;
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeFile(filePath, contents) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, contents, 'utf8');
}

function loadSongs() {
  if (!fs.existsSync(dataDir)) {
    throw new Error('The data/ directory does not exist.');
  }

  const files = fs
    .readdirSync(dataDir)
    .filter((name) => name.endsWith('.md'))
    .sort();

  if (files.length === 0) {
    throw new Error('No .md song files found in data/.');
  }

  const collator = new Intl.Collator('pl', { sensitivity: 'base', numeric: true });
  const songs = files.map((name) => {
    const filePath = path.join(dataDir, name);
    try {
      return parseSongFile(filePath);
    } catch (error) {
      throw new Error(`data/${name}: ${error.message}`);
    }
  });

  const seen = new Set();
  for (const song of songs) {
    if (seen.has(song.slug)) {
      throw new Error(`Duplicate song slug: ${song.slug}`);
    }
    seen.add(song.slug);
  }

  return songs.sort((a, b) => collator.compare(a.title, b.title));
}

function loadOrnaments() {
  if (!fs.existsSync(ornamentsDir)) {
    return [];
  }

  const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });
  return fs
    .readdirSync(ornamentsDir)
    .filter((filename) => {
      const mediaType = ornamentMediaTypes[path.extname(filename).toLowerCase()];
      return !filename.startsWith('.') && mediaType;
    })
    .sort((a, b) => collator.compare(a, b))
    .map((filename) => {
      const filePath = path.join(ornamentsDir, filename);
      const extension = path.extname(filename).toLowerCase();
      return {
        filename,
        filePath,
        mediaType: ornamentMediaTypes[extension],
      };
    })
    .filter((ornament) => fs.statSync(ornament.filePath).isFile());
}

function normalizeOrnamentSvg(filePath) {
  const svg = fs.readFileSync(filePath, 'utf8');
  return svg.replace(/<svg\b[^>]*>/, (tag) => {
    const viewBox = tag.match(/\bviewBox="([^"]+)"/);
    if (!viewBox) {
      return tag;
    }
    const parts = viewBox[1].trim().split(/[\s,]+/).map(Number);
    if (parts.length !== 4 || !Number.isFinite(parts[2]) || !Number.isFinite(parts[3])) {
      return tag;
    }
    let result = tag;
    if (/\bwidth="\d+(?:\.\d+)?%"/.test(result)) {
      result = result.replace(/\bwidth="[^"]*"/, `width="${parts[2]}"`);
    }
    if (/\bheight="\d+(?:\.\d+)?%"/.test(result)) {
      result = result.replace(/\bheight="[^"]*"/, `height="${parts[3]}"`);
    }
    return result;
  });
}

function buildEpub(buildDir, epubPath) {
  try {
    execFileSync('zip', ['-X', '-0', '-q', epubPath, 'mimetype'], { cwd: buildDir });
    execFileSync('zip', ['-X', '-r', '-q', epubPath, 'META-INF', 'OEBPS'], { cwd: buildDir });
  } catch (error) {
    throw new Error(
      `Could not create the EPUB archive with "zip". Make sure the zip utility is installed.\n${error.message}`,
    );
  }
}

function main() {
  const config = loadConfig();
  const songFiles = collectSongFiles(dataDir);
  if (songFiles.length > 0) {
    const validation = validateSongs(songFiles);
    for (const result of validation.results) {
      console.log(formatValidationResult(result, { projectRoot }));
    }
    if (!validation.ok) {
      throw new Error('Song validation failed; fix the errors above before building.');
    }
    console.log('');
  }
  const songs = loadSongs();
  const ornaments = loadOrnaments();
  const buildDir = fs.mkdtempSync(path.join(os.tmpdir(), 'songbook-epub-'));
  const epubPath = path.join(tmpDir, `${config.filename}.epub`);

  try {
    const modified = new Date()
      .toISOString()
      .replace(/\.\d{3}Z$/, 'Z');

    const oebps = path.join(buildDir, 'OEBPS');
    writeFile(path.join(buildDir, 'mimetype'), 'application/epub+zip');
    writeFile(path.join(buildDir, 'META-INF', 'container.xml'), buildContainerXml());
    writeFile(path.join(oebps, 'content.opf'), buildOpf(config, songs, modified, ornaments));
    writeFile(path.join(oebps, 'toc.ncx'), buildNcx(config, songs));
    writeFile(path.join(oebps, 'nav.xhtml'), buildNavXhtml(config, songs));
    writeFile(path.join(oebps, 'css', 'book.css'), buildCss());
    writeFile(path.join(oebps, 'text', 'title.xhtml'), buildTitleXhtml(config));

    for (const ornament of ornaments) {
      const dest = path.join(oebps, 'images', 'ornaments', ornament.filename);
      ensureDir(path.dirname(dest));
      if (ornament.mediaType === 'image/svg+xml') {
        writeFile(dest, normalizeOrnamentSvg(ornament.filePath));
      } else {
        fs.copyFileSync(ornament.filePath, dest);
      }
    }

    for (const [index, song] of songs.entries()) {
      const svgs = renderAbcToSvgs(song.abc, `data/${song.slug}.md`);
      const notationSvg = mergeSystemSvgs(svgs);
      writeFile(path.join(oebps, 'images', `${song.slug}.svg`), notationSvg);
      const ornament = ornaments.length > 0 ? ornaments[index % ornaments.length] : null;
      const ornamentHref = ornament
        ? `../images/ornaments/${encodeURIComponent(ornament.filename)}`
        : null;
      const chapter = buildChapterXhtml(config, song, `../images/${song.slug}.svg`, ornamentHref);
      writeFile(path.join(oebps, 'text', `${song.slug}.xhtml`), chapter);
      console.log(`  ✓ ${song.title} (${svgs.length} notation system${svgs.length === 1 ? '' : 's'})`);
    }

    ensureDir(tmpDir);
    fs.rmSync(epubPath, { force: true });
    buildEpub(buildDir, epubPath);

    const sizeKb = (fs.statSync(epubPath).size / 1024).toFixed(1);
    console.log(`\nBuilt ${path.relative(projectRoot, epubPath)} (${sizeKb} KB, ${songs.length} song${songs.length === 1 ? '' : 's'})`);
  } finally {
    fs.rmSync(buildDir, { recursive: true, force: true });
  }
}

main();
