---
title: Do szopy, hej pasterze
---

```abc
M:3/4
L:1/8
K:E
"E"B,2 E2 E2 | "B7"F E D2 D2 | "B7"B,2 F2 F2 | "E"G F E4 |
w: Do szo-py, hej pa-ste-rze, Do szo-py, bo tam cud,
"E"B,2 E2 E2 | "B7"F E D2 D2 | "B7"B,2 F2 F2 | "E"G F E4 |]
w: Syn Bo-ży w żło-bie le-ży, By zba-wić lu-dzki ród.
|: "E"B,2 G2 G2 | "B7"A G F2 F2 | "A"A2 A2 c2 | "E"B ^A B4 |
w: Śpie-waj-cie A-nio-ło-wie, Pa-ste-rze graj-cie Mu.
"E"B,2 G2 G2 | "B7"A G F2 F2 | "B7"B,2 F2 F2 | "E"G F E4 :|
w: Kła-niaj-cie się kró-lo-wie, Nie budź-cie Go ze snu.
```

```sources
# Research log — kept in the song source, excluded from the EPUB build.
# Notes record the selected wording, discrepancies and notation choice.
- type: lyrics
  title: Niezbędnik Katolika — Do szopy, hej pasterze
  url: https://niezbednik.niedziela.pl/artykul/60/Do-szopy-hej-pasterze
  accessed: 2026-12-22
  note: Modern 6-verse version chosen (with minor capitalization/punctuation normalization); confirms "bydlęty", "zbutwiałej", "Masz tron i służbę swą"; also lists alternate chorus ending "I dary złóżcie Mu".
- type: lyrics
  title: PolskaTradycja — Do szopy, hej pasterze
  url: https://polskatradycja.pl/piesni/koledy/do-szopy-hej-pasterze.html
  accessed: 2026-12-22
  note: Confirms the 6-verse text; has "w Bóstwie" capitalized and repeats the chorus after every verse. Notes the 1931 Lwów Śpiewajmy Panu! printing, probable eastern Małopolska origin, and some verses attributed to Józef Albin Gwoździowski.
- type: lyrics
  title: StareMelodie — Do szopy, hej pasterze
  url: https://staremelodie.pl/piosenka/6002/Do_szopy_hej_pasterze
  accessed: 2026-12-22
  note: Independent 6-verse cross-check; notes the alternate final chorus line "I dary złóżcie Mu".
- type: lyrics
  title: Biblioteka Polskiej Piosenki — Do szopy, hej pasterze (tekst)
  url: https://bibliotekapiosenki.pl/utwory/Do_szopy_hej_pasterze/tekst
  accessed: 2026-12-22
  note: Lists alternative versions, including a 4-verse text beginning "Bóg przedwiecznej chwały" and older chorus forms ("Śpiewajcież", "Pasterze grajcież", "Nie zbudźcież"); cross-check only, modern 6-verse version chosen.
- type: reference
  title: Wikiźródła — Do szopki już pasterze (1943)
  url: https://pl.wikisource.org/wiki/Do_szopki_ju%C5%BC_pasterze_(1943)
  accessed: 2026-12-22
  note: Older 4-verse variant with different opening ("Do szopki już pasterze") and wording; confirms a separate textual tradition and was not used.
- type: author
  title: Wikipedia (pl) — Do szopy, hej pasterze
  url: https://pl.wikipedia.org/wiki/Do_szopy,_hej_pasterze
  accessed: 2026-12-22
  note: Anonymous pastorałka; first published in 1931 in Otto Mieczysław Żukowski's Śpiewajmy Panu! (Lwów), with melody noted as from eastern Małopolska; further verses and notes printed in 1938 in Albin Józef Gwoździowski's Największa kantyczka. No personal author credits assigned.
- type: melody
  title: Forum Akordeonowe — Do szopy, hej pasterze (nuty, Accord Duo Silesia / Włodzimierz Królikowski)
  url: https://forum.akordeonowe.pl/darmowe-nuty-akordeonowe/do-szopy-hej-pasterze-nuty/
  accessed: 2026-12-22
  note: Primary score source; G major, 3/4, 16 bars (8 verse + 8 chorus), chords g/d/c → G/D/C. Verified noteheads, durations, chromatic lower-neighbour C# in bar 12 and chord changes by pixel-level inspection of the score images. Transposed down a minor third to E major (written range B3–C#5; B3–C5 in ABC key-relative notation) to fit the vocal hard limit A3–D5 and use guitar-friendly chords E, B7, A; bar 12 accidental becomes ^A (A#).
- type: melody
  title: ProsteNuty — Do szopy, hej pasterze nuty literowe
  url: https://prostenuty.pl/do-szopy-hej-pasterze-nuty-literowe/
  accessed: 2026-12-22
  note: Independent C-major letter-note transcription (G-C-C-D-C-B-B-G-D-D-E-D-C ...); confirms the verse/chorus pitches, 3/4 rhythm, and the F# chromatic lower neighbour in the chorus; used to cross-check the Accord score.
- type: midi
  title: Midi24 — Do szopy, hej pasterze (demo MIDI, arr. Daniel Kozłowski)
  url: https://www.midi24.pl/baza/globaldemo/4819.mid
  accessed: 2026-12-22
  note: Parsed with npm run midi-melodies (format 0, 1 track, 480 PPQN, tempo 100.01 BPM, 3/4, key C major, 12 pitched streams, 19 candidates). Selected candidate c5 (track 1, channel 4, role top, Oboe; 80 notes including 12 dummy C-1 artifacts, 68 real notes; melody starts at beat 15). Its sequential 52-note core (G4 C5 C5 D5 C5 B4 B4 G4 D5 D5 E5 D5 C5 ... plus chorus with F#5) matches all 16 bars of the verified score transposed to C major; the remaining notes repeat the verse. Other high-scoring candidates (c16 Flute, c12 Trumpet, c9/c11 strings, c1 Glockenspiel) are ornamented/counter lines or incomplete. Used as programmatic melody verification; final ABC transposed down a major sixth from this C-major MIDI to E major.
```

Do szopy, hej pasterze,
Do szopy, bo tam cud,
Syn Boży w żłobie leży,
By zbawić ludzki ród.

> Śpiewajcie Aniołowie,
> Pasterze grajcie Mu.
> Kłaniajcie się królowie,
> Nie budźcie Go ze snu.

Padnijmy na kolana,
To Dziecię to nasz Bóg,
Witajmy swego Pana;
Wdzięczności złóżmy dług.

O Boże niepojęty,
Kto pojmie miłość Twą?
Na sianie wśród bydlęty,
Masz tron i służbę swą.

On Ojcu równy w bóstwie,
Opuszcza niebo swe,
A rodzi się w ubóstwie
I cierpi wszystko złe.

Bóg, Stwórca wiecznej chwały,
Bóg godzien wszelkiej czci,
Patrz, w szopie tej zbutwiałej,
Jak słodko On tam śpi.

Jezuniu mój najsłodszy,
Tobie oddaję się.
O skarbie mój najdroższy,
Racz wziąć na własność mnie.
