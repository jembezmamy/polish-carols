---
title: Przystąpmy do szopy
---

```abc
M:3/4
L:1/8
K:C
"C"C E G G "Am"G G | "F"A A A B "Dm"c A | "C"G G "Dm"F2 "G"G F |
w: Przy-stąp-my do szo-py u-ści-skaj-my sto-py Je-zu-sa ma-le-
"C"E D E2 z2 | "Am"C E G G G G | "F"A A A B "Dm"c A |
w: ńkie-*go, któ-ry swo-je Bó-stwo wy-dał na u-bó-stwo
"C"G G "Dm"F2 "G"G F | "C"E D E2 z2 |]
w: dla zba-wie-nia na-sze-*go.
"F"c2 c2 c2 | "G"B d d c B A | "C"G2 c2 "Em"B2 | "F"A A "G"G2 z2 |
w: Za-wi-taj, Zba-wco na-ro-dzo-ny z Prze-czy-stej Pa-nie-nki.
"C"G c E4 | "Dm"F E F G A F | "G"D2 G2 D2 |
w: Gdzie be-rło, gdzie Two-je ko-ro-ny? Gdzie be-rło,
"F"A A A B "Dm"c A | "C"G2 c2 "F"c c | "G7"B2 "C"c2 z2 |]
w: gdzie Two-je ko-ro-ny, Je-zu ma-lu-sień-ki?
```

```sources
# Research log — kept in the song source, excluded from the EPUB build.
# Notes record the selected wording, discrepancies and notation choice.
- type: lyrics
  title: Polska Tradycja — Przystąpmy do szopy
  url: https://www.polskatradycja.pl/piesni/koledy/przystapmy-do-szopy.html
  accessed: 2026-12-23
  note: Four-stanza older arrangement with variants ("Jezusa narodzonego", "gdzież berło", "w żłobie położony"); states the carol is anonymous, from the second half of the 19th century, associated with Wielkopolska and first included in Śpiewnik kościelny (oprac. T. Flasza, 1903–1909). Not chosen verbatim; used for provenance and variant comparison.
- type: lyrics
  title: Śpiewnik Siedleckiego — Przystąpmy do szopy
  url: https://spiewniksiedleckiego.pl/?page_id=252
  accessed: 2026-12-23
  note: Entry 63; two-stanza modern text selected as the primary wording ("maleńkiego", "wyniszczony", "Jezus, Bóg wcielony", "gdzie berło", "O Boże, bądźże pochwalony"). Chorus lines "Zawitaj... / gdzie berło... / Jezu malusieńki." match the notation underlay.
- type: lyrics
  title: Biblioteka Polskiej Piosenki — Przystąpmy do szopy
  url: https://bibliotekapiosenki.pl/utwory/Przystapmy_do_szopy
  accessed: 2026-12-23
  note: Author of words: nieznany. Notes that the carol appears only in Śpiewnik kościelny (oprac. T. Flasza, 1903–1909), with a slightly modified modern text and a second Wielkopolska textual variant; bibliography includes Siedlecki 1908 and Flasza 1930. Confirms anonymous attribution and two-stanza form.
- type: lyrics
  title: Kolędy — teksty i nuty (koleda.kdm.pl) — Przystąpmy do szopy
  url: http://www.koleda.kdm.pl/koltext.html
  accessed: 2026-12-23
  note: Two-stanza modern text with guitar chord chart in A major (A D A h E E7 A; chorus A fis h / E D / A fis D E7 A). Transposed from A major to C major (up a minor third) the chart corresponds to C F C Dm G G7 C and chorus C Am Dm / G F / C Am F G7 C, consistent with the C-major sheet harmonization; wording agrees ("wyniszczony", "pochwalony", "gdzie berło").
- type: melody
  title: Liturgia.wiara.pl — Śpiewnik kolęd: Przystąpmy do szopy (PDF, C major)
  url: http://www.liturgia.wiara.pl/files_upload/old/liturgia.wiara.pl/elementy/spiewnik_koledy/przystapmy_do_szopy.pdf
  accessed: 2026-12-23
  note: Primary notation source. Single melody with chord symbols and two-stanza underlay; C major, 3/4, 18 bars (verse 8 bars + chorus 10 bars), range C4–D5. Pitches, rhythms, chords and lyric underlay transcribed from the PDF (C, a, F, d, G, e, G7). Melismas on "ńkie" and "sze" confirmed (two eighths E4–D4). Bars 11–12 follow the kylos/MIDI reading (quarters G4 C5 B4 | eighths A4 A4, quarter G4, rest) rather than the liturgia distribution (quarters G4 C5, eighths B4 B4 | quarters A4 G4, rest), because two independent sources agree and the text aligns cleanly; contour and harmony remain consistent.
- type: melody
  title: Kylos — Przystąpmy do szopy (MuseScore PDF, B♭ major)
  url: https://msus.kylos.pl/pliki/nutkosc/bonarm/Przyst%C4%85pmy%20do%20szopy.pdf
  accessed: 2026-12-23
  note: Independent two-part arrangement with two-stanza underlay; B♭ major, 3/4, quarter = 112, 18 bars. Transposed up a whole tone to C major it matches the liturgia melody in bars 1–10 and confirms the bars 11–12 rhythm used here; differs in some later bars (bars 13–18 distribution/register) and uses a richer harmonization drawn from the B♭ major chord set (B♭, E♭, F, F7, g, d, c). Used as cross-check, not as primary melody.
- type: midi
  title: adartemmusicae — Przystąpmy do szopy (MIDI, arr. T. Flasza, seq. Bogusław Krawczyk)
  url: http://www.adartemmusicae.com/completorium/carols/przystap.mid
  accessed: 2026-12-23
  note: Parsed with npm run midi-melodies; format 1, 4 SATB tracks, 100 BPM. Candidate c1 (track 2, channel 1, Sopran, 103 notes, range E4–F#5) selected as the melody; transposed down a major third to C major gives range C4–D5. Matches the verse (bars 1–8) and confirms the bars 11–12 reading; its meta meter says 4/4 (irrelevant to the 3/4 melody), it has 24 bars (repeats the closing section), dotted openings in bars 1–2/5–6/14/16/20/22 and a different bar 15/17–18 distribution. Used as a cross-check; the sheet reading was preferred where sources differ.
- type: reference
  title: Biblioteka Polskiej Piosenki — Lekcja Śpiewania 32 (PDF, 2008)
  url: https://www.bibliotekapiosenki.pl/strona/pliki/pdf/lekcja_spiewania_32.pdf
  accessed: 2026-12-23
  note: Songbook entry 24, "słowa i muzyka: autor nieznany"; gives an expanded five-part text variant ("przyodział w ubóstwo", "Królu wśród stajenki", "bądźże pozdrowiony / Nasze pocieszenie") and confirms the anonymous attribution; its alternative wording was not chosen.
```

Przystąpmy do szopy,
uściskajmy stopy
Jezusa maleńkiego,
który swoje Bóstwo
wydał na ubóstwo
dla zbawienia naszego.
Zawitaj, Zbawco narodzony
z Przeczystej Panienki;
gdzie berło, gdzie Twoje korony,
gdzie berło, gdzie Twoje korony,
Jezu malusieńki.

Ten, co wszechświat dzierży,
w żłobie dzisiaj leży,
ludzkiej pomocy czeka.
Jezus, Bóg wcielony,
w żłobie wyniszczony
dla zbawienia człowieka.
O Boże, bądźże pochwalony
za Twe narodzenie!
Racz zbawić ludzki ród zgubiony,
racz zbawić ludzki ród zgubiony,
daj duszy zbawienie.
