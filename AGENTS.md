# Agent instructions

## Commits

Always use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages:

```
<type>[optional scope]: <description>
```

Use common types such as `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, and `ci`.
For example:

- `feat: add Bog się rodzi carol`
- `fix: correct Lulajże Jezuniu notation`
- `docs: document EPUB validation workflow`

## Project layout

```
data/                 source songs (one Markdown file per song)
tmp/                  generated EPUB files (gitignored)
lib/
  build.mjs           build entry point (`npm run build`)
  song.mjs            Markdown/frontmatter + ABC/sources extraction
  notation.mjs        ABC -> SVG via abc2svg, music glyphs -> vector paths
  validate.mjs        song source validation (ABC, lyrics, range, source log)
  midi.mjs            Standard MIDI File parser + melody candidate extraction
  epub.mjs            XHTML, OPF, nav, NCX and CSS generation
tools/
  validate-songs.mjs  CLI validation (`npm run validate`)
  midi-melodies.mjs   CLI MIDI melody extractor (`npm run midi-melodies --`)
songbook.json         book metadata (title, language, output filename, UUID)
.opencode/skills/
  add-carol/SKILL.md  agent workflow for researching and adding a new carol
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
exactly one `abc` code block, an optional `sources` code block (required by the
validator) with the research log, then the full lyrics:

````markdown
---
title: Lulajże, Jezuniu
---

```abc
M:3/4
L:1/8
K:C
"C"E2 E2 E2 | "F"G2 F E F2 | "G7"D2 D3 F | "C"A2 G4 |]
w: Lu-laj-że Je-zu-*niu mo-ja pe-reł-ko
"C"E2 E2 E2 | "F"G2 F E F2 | "G7"D2 G3 F | "C"F2 E4 |]
w: Lu-laj, u-lu-bio-*ne me pie-ści-deł-ko
|: "C"G2 G2 c B | "F"A2 A3 G | "Dm"F2 F2 A2 | "C"A2 G4 |
w: Lu-laj-że * Je-zu-niu lu-laj-że lu-laj
"C"E2 E2 E2 | "F"G2 F E F2 | "G7"D2 G3 F | "C"F2 E4 :|
w: A Ty Go, Ma-tu-*lu, w pła-czu u-tu-laj.
```

```sources
# Research log: sources, dates, discrepancies and melody selection.
- type: lyrics
  title: Wikiźródła — Pastorałki i kolędy: Lulajże Jezuniu
  url: https://pl.wikisource.org/wiki/Pastora%C5%82ki_i_kol%C4%99dy/Lulaj%C5%BCe_Jezuniu
  accessed: 2026-12-22
  note: Public-domain 1843 text; older wording.
- type: lyrics
  title: Biblioteka Polskiej Piosenki — Lulajże Jezuniu (tekst)
  url: https://bibliotekapiosenki.pl/utwory/Lulajze_Jezuniu_(koleda)/tekst
  accessed: 2026-12-22
  note: Modern 9-verse version chosen.
- type: author
  title: Wikipedia (pl) — Lulajże, Jezuniu
  url: https://pl.wikipedia.org/wiki/Lulaj%C5%BCe,_Jezuniu
  accessed: 2026-12-22
- type: melody
  title: Wikimedia Commons — Lulajże, Jezuniu (1843) sheet-music scan
  url: https://commons.wikimedia.org/wiki/File:Lulaj%C5%BCe,_Jezuniu_(1843).jpg
  accessed: 2026-12-22
  note: Public-domain 1843 melody; transposed to C major.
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
- `lyrics_author`, `lyrics_translator` and `music_author` are optional and kept
  separately. Use only actual personal names (lyrics author, lyrics translator
  and music/composer author respectively). Keep translator credits out of
  `lyrics_author`; put them in `lyrics_translator`.
- Do not record generic descriptions such as `kolęda tradycyjna`,
  `melodia tradycyjna`, `pastorałka ludowa`, `autor nieznany`, `anonim`, etc.
  If the lyrics or music author is traditional/anonymous/unknown, omit that
  field. The validator rejects such generic credits.
- In the EPUB chapter header they are rendered as
  `sł. <lyrics_author>, tłum. <lyrics_translator>, muz. <music_author>`; parts
  with missing data are omitted (and no credit line is printed if all are
  absent).
- Do not repeat title or author credits inside the ABC block.

### Source log (`sources` block)

- Keep research provenance in exactly one `sources` fenced block in the same
  song Markdown file. It is stripped before EPUB generation and never appears
  in the book or in the rendered lyrics.
- Each source entry starts with `- type: ...`; additional fields use indented
  `key: value` lines. Blank lines and lines starting with `#` are ignored.
- Required fields for every entry: `type`, `title`, `url`, `accessed`
  (`YYYY-MM-DD`). Optional `note` records discrepancies, chosen wording, or
  melody selection rationale.
- Allowed `type` values: `lyrics`, `author`, `melody`, `midi`, `reference`.
- The validator requires at least 3 entries with 3 unique URLs, at least one
  lyrics/author/reference source, and at least one melody/midi source. Listing
  more independent sources (including all checked lyrics pages) is encouraged.
- Record the chosen version and any source differences in entry `note` fields
  so the research log stays with the song and can be reviewed in one file.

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
- **Vocal range:** keep the melody easy to sing. Transpose to a comfortable
  singing key so the melody preferably stays within **B3–C5**; the hard limit is
  **A3–D5** — never go outside that range. When transposing, prefer to keep the
  melody towards the higher end of the range rather than the lowest notes that
  still fit. (In ABC pitch notation, middle C is
  `C`; `B,` is B3, `c` is C5, `A,` is A3 and `d` is D5.)
- **Range-check exception:** to explicitly disable the range check for one
  song (for example to preserve a characteristic octave drop), add a comment
  line to its frontmatter:
  `# range-check: disabled — reason (range X–Y)`.
  The validator skips the range check for that file and reports a warning with
  the actual melody range instead.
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
- **Word spacing:** never glue two words together in `w:` lyrics (for example,
  do not write `wpła-czu` for “w płaczu”). Keep the words separated; when the
  space must stay attached to the following word, use a non-breaking space
  (`U+00A0`), e.g. `w pła-czu` or `w Bet-le-jem`.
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
  by single newlines, and stanzas are separated by one blank line. A
  non-repeating refrain/chorus belongs in the same block as its stanza.
- Do not number verses manually (no `1.`, `2.`, ...) — numbering is applied as an
  ordered list.
- Do not add `Tekst`, `Refren`, `Ref.` or other headings/labels in the source.
- Mark the chorus with a Markdown blockquote **only when the chorus is exactly
  the same for every verse** (a true repeated refrain): every chorus line
  starts with `> ` (greater-than and a space), placed once right after the
  verse where it first appears (normally verse 1), and not repeated after later
  verses.
- If the refrain/chorus wording changes between verses or is not repeated
  verbatim, do not mark it as a blockquote (and do not add a `Ref.` label);
  keep those lines as plain text in each stanza's own paragraph block.
- When the last two lines of **every** stanza are sung twice, print that couplet
  once in the full lyrics and append `*×2*` to its last line (e.g.
  `że wedle mej budy słońce świeciło. *×2*`). Still write the repeated couplet
  out under the notation (`w:` lines), matching the melody's varied repeat;
  the validator expands the `×2` marker when comparing the full lyrics with the
  notation.
- Include every verse of the song in performance order; the words must match the
  version under the notation.
- Write each lyric line as one source line and let the e-reader wrap it — do not
  insert manual line breaks for layout or pad lines with spaces. Wrapped lines
  are indented automatically.
- Use UTF-8 Polish characters and consistent punctuation. Basic inline Markdown
  (e.g. `*emphasis*`) is allowed, but avoid raw HTML and headings inside the
  lyrics.

### MIDI melody extraction

When a public-domain MIDI file is available, extract every candidate melody
programmatically instead of relying on visual inspection:

```sh
npm run midi-melodies -- path/to/song.mid
npm run midi-melodies -- path/to/song.mid --candidate c5
npm run midi-melodies -- path/to/song.mid --json > candidates.json
```

The tool parses Standard MIDI Files without external dependencies and lists
all pitched track/channel streams as candidates: monophonic streams as `line`,
polyphonic streams as `top` (melody) and `bottom` (bass) roles. Each candidate
reports its track/channel, track and instrument names, note count, range,
duration, stepwise ratio, overlap and a heuristic score. **The heuristics are
only hints — the agent must inspect the candidates and decide which one is the
main melody**, cross-checking it against the verified lyrics, meter and
phrase structure. Record the chosen MIDI source/candidate and rationale in the
song's `sources` block, then transcribe it to ABC with chords.

## Build

```sh
npm run build
```

The build validates every `data/*.md` song first and aborts if any validation
fails, then writes the output to `tmp/<filename>.epub` (currently
`tmp/koledy-i-pastoralki.epub`, created automatically and gitignored). Each song becomes a separate chapter/spine item
and a separate entry in the EPUB navigation and NCX table of contents. The book
also contains a title page and a table of contents.

## Releasing

Releases are built and published automatically by the `Release` GitHub Actions
workflow (`.github/workflows/release.yml`). Pushing a tag starting with `v`
runs validation, builds the EPUB and creates a GitHub Release with the EPUB
attached as a downloadable asset:

```sh
git tag v1.0.0
git push origin v1.0.0
```

The release notes are generated from the commits since the previous tag.

### Versioning

Releases follow `MAJOR.MINOR.PATCH` (tags prefixed with `v`):

- **MAJOR** — carols are added or removed.
- **MINOR** — content of existing carols is updated (sheet music or lyrics).
- **PATCH** — only stylistic updates.

For example, adding a new carol bumps the major version, changing a melody or
lyrics bumps the minor version, and layout or typography tweaks bump the patch
version.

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
- **Source log stays with the source.** The `sources` block is parsed and
  removed before chapter generation, so URLs, access dates and research notes
  remain reviewable in `data/<slug>.md` without leaking into the EPUB.

## Validation

Run the automated song validation at any time (the build runs it too):

```sh
npm run validate
# or validate specific files
npm run validate -- data/lulajze-jezuniu.md
```

It checks the filename, frontmatter and block parsing, ABC headers and single
melody, chord symbols, thick verse/chorus bar line, balanced repeats, bar
durations against the meter, vocal range (hard A3–D5, preferred B3–C5; can be
explicitly disabled per song with a frontmatter comment), lyric
token/melisma alignment under the staff (`w:` lines), first verse/chorus
matching the full lyrics, no manual numbering/labels/headings, author credit
fields (`lyrics_author`/`lyrics_translator`/`music_author` must contain actual
names, not generic credits), and the source log (required fields, dates, URLs, source counts and
types). It exits non-zero on errors and prints warnings separately.

The generated EPUB should also be checked with `xmllint` (well-formed
XHTML/XML) and EPUBCheck 5.3.0 when available.
