---
name: add-carol
description: >-
  Add a new Polish carol or pastorałka to the EPUB songbook in this repository.
  Use when the user asks to add, research, transcribe, or prepare a new
  carol/song. Covers collecting and verifying sources, logging provenance into
  the song Markdown, extracting MIDI melodies programmatically, preparing lyrics
  and notation, validating, asking the user for review, rebuilding the EPUB,
  and committing after approval.
---

# Add a new carol

Follow this workflow whenever adding a song to the songbook. **Follow the
authoring guidelines in `AGENTS.md`** (the Authoring standards section) and use
`data/lulajze-jezuniu.md` as the reference example before writing a new song
file.

## 1. Gather and verify the data

1. Find **at least 3 independent online sources** for the full lyrics and author
   information. Open the pages, do not rely only on search snippets, and keep
   the URLs for the source log and review summary.
   - Prefer reputable songbook, parish, cultural, Wikipedia, or public-domain
     archive sources.
   - Compare the sources: check all verses are present, note wording or verse
     count differences, and verify Polish diacritics and punctuation.
   - Determine lyrics, translation and music authors separately. Use
     `lyrics_author`, `lyrics_translator` and `music_author` with actual
     personal names only; omit a field when that author is traditional,
     anonymous or unknown (never write entries such as `kolęda tradycyjna` or
     `melodia tradycyjna`). Keep translator credits out of `lyrics_author`.
   - Respect copyright: use traditional/public-domain texts; do not copy
     modern translations or copyrighted arrangements.
   - Record every checked source (not just the chosen one) in the song file's
     `sources` block, with URL, `accessed: YYYY-MM-DD` date, and a `note`
     describing discrepancies or the chosen version.
2. Verify the melody programmatically where possible:
   - Look for a public-domain MIDI file, ABC notation, or a public-domain
     sheet-music source. Do **not** rely on visual/audio analysis alone.
   - If a MIDI file is available, run the extractor:
     ```sh
     npm run midi-melodies -- path/to/song.mid
     npm run midi-melodies -- path/to/song.mid --candidate c1
     npm run midi-melodies -- path/to/song.mid --json
     ```
     The tool lists every candidate melody line from every pitched
     track/channel (monophonic `line`, plus `top`/`bottom` roles for polyphonic
     streams) with track/instrument names, range, duration, note count and
     heuristic stats. **The agent must inspect the candidates and decide which
     candidate is the main melody** by matching it with the verified lyrics,
     meter, phrase structure and register. `--candidate <id>` prints its full
     note list for transcription. Record the MIDI source URL, chosen candidate
     ID/track and rationale in the `sources` block.
   - Cross-check the chosen melody/rhythm against an independent notation source
     (ABC or sheet music) when available; note the source and any transposition
     in the `sources` block.
   - Transpose to a practical, guitar-friendly singing key. Keep the melody
     preferably within **B3–C5** (hard limit **A3–D5**) as recommended in
     `AGENTS.md`, and when transposing prefer to keep the melody towards the
     higher end of the range.
   - Prepare a single-melody ABC block with guitar chord symbols.
   - **Stop condition:** if no reliable public-domain MIDI or notation source
     can be found and verified, do not invent a melody. Stop and ask the user
     how to proceed (the generator requires an ABC block).

## 2. Produce the song Markdown

Create `data/<slug>.md` where `<slug>` is lowercase kebab-case ASCII (for
example `bog-sie-rodzi.md`). Follow every rule in the **Authoring standards**
section of `AGENTS.md`, in particular:

- Frontmatter: `title` with correct Polish spelling/diacritics, plus optional
  `lyrics_author`, `lyrics_translator` and `music_author` (actual names only;
  omit if traditional, anonymous or unknown).
- Follow the AGENTS.md authoring guidelines throughout; check the vocal range
  (prefer B3–C5, hard limit A3–D5, keeping the melody towards the higher end of
  the range when transposing) and transpose the melody if necessary.
- Exactly one `abc` block:
  - start with `M:`, `L:`, `K:`;
  - no `X:`, `T:`, `C:`, `O:`, `Q:` or layout directives;
  - single melody with guitar chords in `"..."`;
  - first verse and chorus only under the staff, one `w:` line immediately
    below each music line;
  - separate verse and chorus with a thick bar line (`|]` at the end of the
    verse, `|:` at the start of the chorus, `:|` at the end of the chorus);
  - Polish melisma convention: `Je-zu-*niu` / `Je-zu-**niu` for skipped notes
    after a hyphen, trailing `*` for phrase-final held notes; never use `_` or
    `--`.
  - Never glue two words together in `w:` lyrics; if the space must stay attached
    to the next word, use a non-breaking space (`U+00A0`), e.g.
    `w Bet-le-jem`, not `wBet-le-jem`.
- Exactly one `sources` block in the same Markdown file, after the ABC block
  (before the full lyrics). It records the research log and is excluded from
  the EPUB. Each entry uses `type` (`lyrics`, `author`, `melody`, `midi`, or
  `reference`), `title`, `url`, `accessed` (`YYYY-MM-DD`), and optional `note`.
  Include at least 3 unique URLs, with lyrics/author/reference and
  melody/midi sources represented, plus notes on source discrepancies, chosen
  wording, and chosen melody candidate/key.
- Full lyrics below the ABC block:
  - one normal Markdown block per verse, blank line between verses;
  - no manual verse numbers, no `Tekst`/`Refren` headings, no `Ref.` labels;
  - mark the chorus with a Markdown blockquote (`> ` on every line) only when
    the chorus text is exactly the same for every verse; place it once after the
    verse where it first appears (normally verse 1) and do not repeat it after
    later verses;
  - if the chorus/refrain wording differs between stanzas (not a repeated
    chorus), do not use a blockquote; keep those lines as plain text in each
    stanza's own paragraph block;
  - all verses included in performance order, matching the verified sources.

Then run automated validation and build:

```sh
npm run validate
npm run build
```

Confirm validation passes without errors and the new song builds cleanly and
appears in `tmp/koledy-i-pastoralki.epub`. If an EPUB checker is available,
validate the generated EPUB as well.

## 3. Ask the user for review

Before committing, present a concise review package to the user:

- the created/updated file path;
- song title, lyrics/music authors (if known), with the sources (URLs) used for
  lyrics and author information;
- summary of the `sources` block (URLs, access dates, discrepancies between
  sources, and which version was chosen);
- source/confidence for the music notation, MIDI candidate selected and why,
  chosen key, and chords;
- summary of validation (`npm run validate`) and what was generated
  (`npm run build` result);
- ask the user to review and approve or request changes.

Do not commit until the user explicitly approves. If they request changes,
apply them, rebuild, and ask for review again.

## 4. Commit once approved

- Check `git status` and stage only the relevant files (the new song Markdown,
  plus any files explicitly requested). The generated EPUB lives in `tmp/` and
  is gitignored, so do not stage it.
- Commit with a conventional commit message, e.g. `feat: add <Title> carol`.
- Do not push unless the user asks.
