---
title: Dnia jednego o północy
---

```abc
M:3/4
L:1/8
K:C
"C"G4 "F"A2 | "C"G4 E2 | "Dm"F4 "G"D2 | G2 "C"E2 z2 |
w: Dnia jed-ne-go o pół-no-cy,
"C"G4 "F"A2 | "C"G4 E2 | "Dm"F4 "G"B,2 | D2 "C"C2 z2 |
w: gdym za-snął w wiel-kiej nie-mo-cy,
"C"E2 E2 E2 | "Dm"F2 F2 F2 | D2 D2 D2 | A2 "C"G2 z2 |
w: nie wiem, czy na ja-wie, czy mi się śni-ło,
"C"E2 E2 E2 | "Dm"F2 F2 F2 | "G"D2 G3 F | F2 "C"E2 z2 |]
w: że we-dle mej bu-dy słoń-ce świe-ci-ło.
"C"G2 G2 c2 | "Dm"A2 A2 A2 | F2 F2 F2 | A2 "C"G2 z2 |
w: nie wiem, czy na ja-wie, czy mi się śni-ło,
"C"E2 E2 E2 | "Dm"F2 F2 F2 | "G"D2 G3 B, | D2 "C"C2 z2 |]
w: że we-dle mej bu-dy słoń-ce świe-ci-ło.
```

```sources
# Research log — kept in the song source, excluded from the EPUB build.
# Notes record the selected wording, discrepancies and notation choice.
- type: lyrics
  title: Biblioteka Polskiej Piosenki — Dnia jednego o północy (tekst)
  url: https://bibliotekapiosenki.pl/utwory/Dnia_jednego_o_polnocy/tekst
  accessed: 2026-12-23
  note: Modern 11-stanza Wariant 2 selected here (same wording as the Giszowiec song page), with minor punctuation tidied. Wariant 1 is a two-stanza dialect version from Trebunie Tutki; the page's bibliography also lists Wolański and other reprints.
- type: lyrics
  title: Biblioteka Polskiej Piosenki — Dnia jednego o północy (opis utworu)
  url: https://bibliotekapiosenki.pl/utwory/Dnia_jednego_o_polnocy
  accessed: 2026-12-23
  note: Catalogue entry classifies the song as a kolęda and explicitly lists "Melodia: tradycyjna" and "Słowa tradycyjne"; supports the anonymous/traditional attribution and omitting author frontmatter fields.
- type: lyrics
  title: Giszowiec — Dnia jednego o północy (śpiewnik)
  url: https://giszowiec.org/piesn/dnia-jednego-o-polnocy/
  accessed: 2026-12-23
  note: Modern 11-stanza parish songbook text matching BPP Wariant 2 (including "twardo zasnęli", "Kaźmierz wprawdzie", "Mój Macieju" and "czem prędzej bieżcie"); used to cross-check the selected stanza order and wording. Links the PDF lead sheet used for the melody.
- type: lyrics
  title: Wikiźródła — Pastorałki i kolędy: Dnia jednego o północy (Mioduszewski 1843)
  url: https://pl.wikisource.org/wiki/Pastora%C5%82ki_i_kol%C4%99dy/Dnia_jednego_o_p%C3%B3%C5%82nocy
  accessed: 2026-12-23
  note: Public-domain 13-stanza older wording, with dialect/archaic variants ("wielkiej niemocy", "Nu Macieju", "Stasiek fujarę", extra Stach/Sobek/Jacek verses). Historical cross-check only; the modern 11-stanza version is chosen.
- type: lyrics
  title: Wikiźródła — Kantyczki czyli Zbiór najpiękniejszych kolęd i pastorałek (Cebulski 1943)
  url: https://pl.wikisource.org/wiki/Kantyczki_czyli_Zbi%C3%B3r_najpi%C4%99kniejszych_kol%C4%99d_i_pastora%C5%82ek/ca%C5%82o%C5%9B%C4%87
  accessed: 2026-12-23
  note: Public-domain shorter 6-stanza version (carol 21) with "ciężkiej niemocy", "Staszka", "Boga Dziecinę" and "jesteś ty u Boga służką". Anonymous traditional text; confirms the early circulation of the pastorałka.
- type: lyrics
  title: Biblioteka Polskiej Piosenki — Lekcja Śpiewania 63 (PDF)
  url: https://www.bibliotekapiosenki.pl/strona/pliki/pdf/lekcja_spiewania_63.pdf
  accessed: 2026-12-23
  note: Songbook PDF headed "DNIA JEDNEGO O PÓŁNOCY — słowa i muzyka: autor nieznany", with an 11-stanza older-wording text ("Nu Macieju", "Stasiek", "Boga Dziecinę"). Confirms the anonymous attribution; its variants are not used for the chosen modern text.
- type: melody
  title: Giszowiec — Dnia jednego o północy (PDF nuty)
  url: https://giszowiec.org/images/pdf/KOLEDY/Dnia_jednego_o_polnocy.pdf
  accessed: 2026-12-23
  note: Primary notation source, credited "sł. i muz. trad." from Kantyczki z nutami, J. Kaszycki, Kraków 1911. One-page 3/4 lead sheet in C major, 24 bars laid out as six 4-bar phrases: lines 1–2 then lines 3–4, followed by lines 3–4 again with a varied closing melody (high C5 in phrase 5 and a tonic ending in phrase 6). Range B3–C5. Chords printed as C, F, d (Dm), G; written here as C, F, Dm, G. The sheet prints 15 older-text stanzas below; its melody and the repeated closing couplet were used. In the full lyrics the closing couplet is printed once per stanza with `×2`; the repeat is written out under the notation.
- type: midi
  title: Polska.ru — Dnia jednego o północy (MIDI)
  url: http://old.polska.ru/kultura/muzyka/koledy/midi/dnia_jednego_o_polnocy.mid
  accessed: 2026-12-23
  note: Parsed with npm run midi-melodies: single candidate c1 (track 1, channel 1, role top, Glockenspiel, 60 notes, 3/4, 24 bars, 72 beats, actual pitch collection D major with key-signature metadata C). Its six 4-bar phrases match the Giszowiec score after transposition down a major ninth to C major (D major → C major; written range B3–C5, matching the PDF exactly). MIDI onsets confirm the pitches, dotted cadence rhythms and phrase rests; exact note values and chords follow the PDF. Used as programmatic melody verification.
- type: reference
  title: Polska.ru — Dnia jednego o północy (текст и MIDI)
  url: http://old.polska.ru/kultura/muzyka/koledy/dnia_jednego_o_polnocy.html
  accessed: 2026-12-23
  note: Labels the text "Текст XVIII в." and prints selected stanzas (1–3, 9–10) with repeat signs around lines 3–4, confirming that the closing couplet is repeated; it renders the melody as MIDI linked above.
- type: melody
  title: SBC — Dnia jednego o północy [zapis oryginalny] (skan, Dygacz)
  url: https://sbc.org.pl/Content/785429/PDF/Publikacja-GPE-026037.pdf
  accessed: 2026-12-23
  note: Public-domain handwritten folk transcription of the first stanza, in F major, 3/8, with a different phrase layout (one flat, lower-register cadence). Confirms the tune family independently, but its meter and melody are a folk variant, so the Giszowiec/Kaszycki 1911 setting was retained as primary.
- type: reference
  title: Boże Narodzenia — kolędy (akordy: Dnia jednego o północy)
  url: http://bozegonarodzeniaswieta.prv.pl/koledy.html
  accessed: 2026-12-23
  note: Independent C-major chord chart gives C/G7/F family chords and marks the closing couplet "/bis/" (repeat). Supports the C, F, G/Dm harmonization and repeated last two lines; the Giszowiec sheet's simpler C, F, Dm, G chords are used.
```

Dnia jednego o północy,
gdym zasnął w wielkiej niemocy,
nie wiem, czy na jawie, czy mi się śniło,
że wedle mej budy słońce świeciło. *×2*

Sam się czym prędzej porwałem
i na drugich zawołałem;
na Kubę, na Maćka i na Kaźmierza,
by wstali czym prędzej mówić pacierza. *×2*

Nie zaraz się podźwignęli,
bo byli twardo zasnęli;
alem ich po trochu wziął za czuprynę,
by wstali, bieżeli witać Dziecinę. *×2*

Kaźmierz wprawdzie wszystko słyszał,
Bo na słomie w budzie dyszał,
Ale nam od strachu nie chciał powiedzieć,
Na Maćka wskazywał: „Ten musi wiedzieć!” *×2*

„Mój Macieju, ty nam powiesz,
Albowiem ty sam wszystko wiesz!”
„Widziałem, widziałem śliczne widzenie,
Słyszałem, słyszałem anielskie pienie, *×2*

Bo mi sam anioł powiedział,
Gdym na polu w budzie siedział:
„Nie bój się, nie bój się, Maćku-pastuszku!
Jestem ja, jestem ja u Boga służką. *×2*

Zwiastuję wesołe lata,
Że się nam Zbawiciel świata
Narodził, narodził w Betlejem mieście,
Idźcież Go przywitać, czem prędzej bieżcie! *×2*

Niech weźmie Szymek fujarę,
A Maciek gołąbków parę,
A Józef będzie stał u drzwi z obuszkiem,
Bo się tam nie zmieści z swym wielkim brzuszkiem!” *×2*

Porwawszy się, biegli drogą,
gdzie widzieli jasność srogą:
w Betlejem miasteczku, gdzie Dziecię było,
które się dla wszystkich na świat zjawiło. *×2*

Wbiegliśmy zaraz do szopy,
uściskaliśmy Mu stopy;
jam dobył fujary, a Kuba rogu,
graliśmy wesoło na chwałę Bogu. *×2*

Pójdźmyż i my tam ostatni,
Czeka nas tam bal dostatni
Pastuszków ochota, królewskie dary
które z rąk Jezusa będziemy brali. *×2*
