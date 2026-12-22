# Polskie kolędy — EPUB songbook

A small, dependency-light pipeline that turns one Markdown file per song into a
self-contained EPUB 3 songbook with guitar chords, a melody staff and full
lyrics.

## Project layout

```
data/                 source songs (one Markdown file per song)
dist/                 generated EPUB files
lib/
  build.mjs           build entry point (`npm run build`)
  song.mjs            Markdown/frontmatter + ABC extraction
  notation.mjs        ABC -> SVG via abc2svg, music glyphs -> vector paths
  epub.mjs            XHTML, OPF, nav, NCX and CSS generation
songbook.json         book metadata (title, language, output filename, UUID)
```

## Requirements

- Node.js 20+ (tested with Node 24)
- `zip` command-line utility (used to create the EPUB container with an
  uncompressed first `mimetype` entry)

Install dependencies with:

```sh
npm install
```

## Song file format

One song per Markdown file in `data/`. The file has YAML-style frontmatter,
one `abc` code block, then the full lyrics:

````markdown
---
title: Lulajże, Jezuniu
author: kolęda tradycyjna
---

```abc
M:3/4
L:1/8
K:C
"C"E2 ED E2 | "F"F2 F2 E2 | "G7"D2 D2 EF | "C"A2 G4 |
w: Lu-laj-że Je-zu-*niu mo-ja pe-reł-ko *
"C"E2 ED E2 | "F"F2 F2 E2 | "G7"D2 G3 F | "C"F2 E4 |]
w: Lu-laj, u-lu-bio-ne me pie-ści-deł-ko *
|: "C"G2 G2 cB | "F"A2 AG AG | "Dm"F2 F2 A2 | "C"A2 G4 |
w: Lu-laj-że Je-zu-*niu lu-laj-że lu-laj * *
"C"E2 ED E2 | "F"F2 F2 E2 | "G7"D2 G3 F | "C"F2 E4 :|
w: A Ty Go, Ma-tu-lu, w pła-czu u-tu-laj.
```

Lulajże, Jezuniu, moja perełko,
Lulaj, ulubione me pieścidełko.

> Lulajże, Jezuniu, lulajże, lulaj,
> A Ty Go, Matulu, w płaczu utulaj.

Zamknijże znużone płaczem powieczki,
Utulże zemdlone łkaniem usteczki.
````

## Authoring standards

Follow these rules for every song so the songbook stays consistent.

### Files and metadata

- One song per file in `data/`, named with a lowercase ASCII slug:
  `lulajze-jezuniu.md` (use kebab-case, no spaces or Polish characters).
- Frontmatter must contain `title`; use the full Polish title with correct
  diacritics and capitalization (e.g. `Lulajże, Jezuniu`).
- `author` is optional. For traditional carols use `kolęda tradycyjna`;
  otherwise give the author/composer name.
- Do not repeat title or author inside the ABC block.

### ABC notation block

- Put exactly one `abc` fenced block in the file.
- Keep it a single melody line with guitar chords and a first-verse/chorus
  lyric line under the staff — not the full lyrics.
- Start the block with the meter, unit length and key (`M:`, `L:`, `K:`).
  Do not include ABC title/composer/origin/tempo headers (`X:`, `T:`, `C:`,
  `O:`, `Q:`) or layout directives such as `%%pagewidth`; the songbook supplies
  those.
- Write guitar chords as standard ABC chord symbols before the note where the
  chord changes: `"C"`, `"Am"`, `"G7"`, `"Dm"`, etc. Use common, guitar-friendly
  chords and keep the chord rhythm simple and singable.
- Separate the verse from the chorus in the notation with a thick bar line:
  put `|]` (thin-thick) or `[|` (thick-thin) at the boundary. The samples use
  `|]` at the end of the verse, `|:` at the start of the chorus and `:|` at the
  end of the chorus.

### Lyrics under the staff (`w:` lines)

- Put a `w:` line immediately below the music line it belongs to.
- Under the notation, include only the first verse and the chorus (each music
  line gets its matching `w:` line). All other verses go only in the full lyrics
  section below.
- Break words into syllables with hyphens: `Lu-laj-że`.
- **Melisma / extended syllables:** do not use underscores `_` (they draw a
  horizontal line, which is not used in Polish lyrics here). To hold a syllable
  over extra notes and keep the dash between syllables, put one `*` for each
  skipped note after the hyphen:
  - `Je-zu-*niu` — one extra note on `zu`
  - `Je-zu-**niu` — two extra notes on `zu`
  - `laj * *` — a word/phrase-final syllable held over two extra notes (no dash)
- Do not use the double-hyphen alternative (`Je-zu--niu`); stick to the `-*`
  form for consistency.
- Do not add slurs or ties by hand in ABC; they are derived from the lyric
  grouping.
- Keep the number of syllables/tokens aligned with the notes; check that the
  rendered line under the staff matches the melody.

### Full lyrics section

- Write the full lyrics immediately after the ABC fenced block.
- Each verse is one Markdown paragraph block: lines of the stanza are separated
  by single newlines, and stanzas are separated by one blank line.
- Do not number verses manually (no `1.`, `2.`, ...) — numbering is applied as an
  ordered list.
- Do not add `Tekst`, `Refren`, `Ref.` or other headings/labels in the source.
- Mark the chorus with a Markdown blockquote: every chorus line starts with
  `> ` (greater-than and a space). Place the chorus block right after the verse
  where it first appears (normally verse 1).
- Write the chorus only once; do not repeat it after later verses.
- Include every verse of the song in performance order; the words must match the
  version under the notation.
- Write each lyric line as one source line and let the e-reader wrap it — do not
  insert manual line breaks for layout or pad lines with spaces. Wrapped lines
  are indented automatically.
- Use UTF-8 Polish characters and consistent punctuation. Basic inline Markdown
  (e.g. `*emphasis*`) is allowed, but avoid raw HTML and headings inside the
  lyrics.

## Build

```sh
npm run build
```

The output is written to `dist/<filename>.epub` (currently
`dist/koledy-i-pastoralki.epub`). Each song becomes a separate chapter/spine item
and a separate entry in the EPUB navigation and NCX table of contents. The book
also contains a title page and a table of contents.

## Design decisions

- **Notation stays vector and portable.** ABC is rendered with `abc2svg`, then
  the music font glyphs are converted to SVG `<path>` outlines. The resulting
  inline SVG does not depend on an embedded music font, adapts to dark mode via
  `currentColor`, and stays sharp at any zoom level.
- **Reflowable text respects reader settings.** Song titles, lyrics and headings
  use relative `em` sizes and no forced background/foreground colours, so the
  e-reader's font-size and theme preferences apply. No fonts are embedded; only
  the generic `serif` family is specified everywhere (including notation text),
  so the reader's serif font choice is used. Each notation system is its own
  inline SVG block that scales to 100% of the text column, capped at `36em` on
  wide screens.
- **Lyrics layout.** Verses use an ordered list with `list-style-position:
  outside`; each lyric line uses a hanging indent so wrapped lines are slightly
  indented. Chorus blocks are indented, with a `Ref.` label in the left margin.
- **EPUB 3 with EPUB 2 fallback.** The package includes an EPUB 3 `nav.xhtml`
  and a `toc.ncx` for older readers. Inline SVG chapters are declared with
  `properties="svg"` in the OPF manifest.

## Validation

The generated sample has been checked with `xmllint` (well-formed XHTML/XML) and
EPUBCheck 5.3.0: **0 errors, 0 warnings**.
