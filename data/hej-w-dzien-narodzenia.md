---
title: Hej, w dzień Narodzenia
---

```abc
M:3/4
L:1/8
K:F
"F"F G A2 B2 | c4 d c | "C7"B A B2 d2 | "F"c2 A2 z2 |
w: Hej w dzień na-ro-dze-nia Sy-na Je-dy-ne-go.
"F"F G A2 B2 | c4 d c | "C7"B A B2 d2 | "F"c2 A2 z2 |
w: Oj-ca Przed-wiecz-ne-go-* Bo-ga praw-dzi-we-go,
"C7"B4 B2 | "F"A G A2 A2 | "C"G4 c2 | G F E D C2 |]
w: We-so-ło śpie-waj-my, chwa-łę Bo-gu-daj-*my.
|: "F"F G A2 B2 | c4 A G | F4 :|
w: Hej, ko-lę-da, ko-lę-*da.
```

```sources
# Research log — kept in the song source, excluded from the EPUB build.
# Notes record the selected wording, discrepancies and notation choice.
- type: lyrics
  title: Biblioteka Polskiej Piosenki — Hej, w dzień Narodzenia (tekst)
  url: https://bibliotekapiosenki.pl/utwory/Hej_w_dzien_Narodzenia/tekst
  accessed: 2026-12-23
  note: Selected the 9-verse "Wariant 1" text with one-line refrain "Hej, kolęda, kolęda."; wording confirmed by PolskaTradycja and Blisko Polski. BPP lists other variants too.
- type: lyrics
  title: PolskaTradycja — Hej, w dzień Narodzenia
  url: https://www.polskatradycja.pl/piesni/koledy/hej-w-dzien-narodzenia.html
  accessed: 2026-12-23
  note: Independent confirmation of the selected 9-verse wording, including "spieszno ni tak ni siak" and "funda funda funda / tota risibunda".
- type: lyrics
  title: Blisko Polski — Hej, w dzień Narodzenia
  url: https://bliskopolski.pl/kosciol/koledy/hej-w-dzien-narodzenia
  accessed: 2026-12-23
  note: Third confirmation of the selected wording; describes the anonymous 18th-century carol and its mazurka rhythm.
- type: lyrics
  title: Giszowiec — Hej, w dzień Narodzenia (tekst i akordy)
  url: https://giszowiec.org/piesn/hej-w-dzien-narodzenia
  accessed: 2026-12-23
  note: Shorter popular 7-verse variant from Śpiewnik archidiecezji katowickiej (Wyd. Księgarnia św. Jacka, Katowice 2000); combines the third and fourth lines of verse 1 into "Wesoło śpiewajmy, chwałę Bogu dajmy" and credits "sł. XVII w., muz. trad." Not used for the full text, but is the source page for the melody PDF below.
- type: lyrics
  title: Rokiczanka — Hej, w dzień Narodzenia (tekst)
  url: https://podklady.rokiczanka.pl/pages/hej-w-dzien-narodzenia-tekst
  accessed: 2026-12-23
  note: 6-verse variant; credits "Słowa: Anonim (XVII w.), Muzyka: Anonim (XIX w.)" and arrangement by Ireneusz Bachonko (arrangement credit not treated as authorship). Confirms the shorter "Kuba"/"Dobył"/"Mówi" stanza tradition.
- type: lyrics
  title: Nasza Wiara — Hej, w dzień Narodzenia (Kantyczki 1943)
  url: https://nasza-wiara.pl/koledy/hej-w-dzien-narodzenia/
  accessed: 2026-12-23
  note: 6-verse text from Kantyczki (Cebulski, nr 95, s. 117–118); older variant with "nie miał co dać Panu, śpiewa wedle stanu" and "Mówi mu staruszek". Not selected.
- type: lyrics
  title: Wikiźródła — Pastorałki i kolędy: Hej w dzień narodzenia (Mioduszewski 1843)
  url: https://pl.wikisource.org/wiki/Pastora%C5%82ki_i_kol%C4%99dy/Hej_w_dzie%C5%84_narodzenia
  accessed: 2026-12-23
  note: Public-domain 1843 printing with 6 verses and archaic spelling ("Betleem czemprędzej", "Stacho", "ni tak ni sak", "aleć drudzy przyszli"); shows the older textual tradition; not used for the modern selected text.
- type: author
  title: Wikipedia (pl) — Hej, w dzień narodzenia
  url: https://pl.wikipedia.org/wiki/Hej,_w_dzie%C5%84_narodzenia
  accessed: 2026-12-23
  note: Anonymous pastorałka; text dates from the early 18th century and melody was first published in 1843 by Michał Mioduszewski. No personal author or composer is known, so author frontmatter fields are omitted.
- type: melody
  title: Giszowiec — Hej w dzień narodzenia (nuty, PDF)
  url: https://giszowiec.org/images/pdf/KOLEDY/Hej_w_dzien_narodzenia.pdf
  accessed: 2026-12-23
  note: Alternative traditional variant, not transcribed. D major, 3/4, 15 bars in four systems, printed chords D, h (=B minor), G and C, 7 verses; melody range A3–B4. Its phrase endings and middle phrase differ from the Kunstderfuge MIDI version selected below (for example its first phrase ends A–G–F# held, while the selected version ends A–F# after a quarter rest). Verified by pixel-level inspection at 400 dpi during research and kept as a cross-check / alternative.
- type: midi
  title: Kunstderfuge — Hej w dzień narodzenia (MIDI, hej_w_dz_(c)krawczyk.mid)
  url: https://kunstderfuge.com/-/mid.files/polish/carols/hej_w_dz_(c)krawczyk.mid
  accessed: 2026-12-23
  note: Primary notation source (selected by the user as the melody they know); listed on http://www.kunstderfuge.com/polish.htm. Parsed with npm run midi-melodies (Standard MIDI format 1, 6 tracks, 384 PPQN, 3/4, 130 BPM, 4 pitched streams). Selected candidate c1 (track 2, channel 1, role line, Pad 1, 47 notes, range D4–E5, 43.99 quarter beats, score 54, stepwise ratio 0.761); c2–c4 are the other harmony/accompaniment voices used to check the chord progression. The MIDI is in G major (F# in the melody; the tool's "C major" report ignores the key signature); transcribed down a whole tone to F major so the melody sits higher than the earlier D-major draft, with range C4–D5, within the hard limit A3–D5 but above the preferred B3–C5 (top D5). Guitar chords F, C7 and C follow the four-part MIDI harmony (transposed accordingly). The final F is a 2-beat short bar; melismas are written as `go-*` in verse line 2, `daj-*` in verse line 3, and `lę-*da` in the refrain.
- type: reference
  title: msus.kylos.pl — Hej w dzień narodzenia (nuty, PDF)
  url: https://msus.kylos.pl/pliki/nutkosc/bonare/Hej%20w%20dzie%C5%84%20narodzenia.pdf
  accessed: 2026-12-23
  note: Additional two-voice vocal score in F major with chords F/C7/Bb/G7/C, 4-bar instrumental intro and the shorter Katowice/Rokiczanka wording; consulted as a reference for the variant tradition, not transcribed.
```

Hej, w dzień narodzenia Syna Jedynego
Ojca Przedwiecznego, Boga prawdziwego,
wesoło śpiewajmy,
chwałę Bogu dajmy.

> Hej, kolęda, kolęda.

Panna porodziła niebieskie Dzieciątko,
w żłobie położyła małe pacholątko;
pasterze śpiewają,
na multankach grają.

Skoro pastuszkowie o tym usłyszeli,
zaraz do Betlejem czym prędzej bieżeli,
witając Dzieciątko,
małe pacholątko.

Jeden z gardła krzyczy, że oglądał Pana,
drugi wyskakuje, wziąwszy wiązkę siana,
do szopy przychodzą,
ku Dzieciątku godzą.

A Klimas porwawszy barana jednego
i Staszek czym prędzej schwytawszy drugiego,
tych bydlątek parę
Panu na ofiarę.

Kuba nieboraczek nierychło przybieżał,
spieszno ni tak ni siak wszystkiego odbieżał,
Panu nie miał co dać,
kazali mu śpiewać.

Dobył tak wdzięcznego głosu baraniego,
aż się Józef stary przestraszył od niego;
już uciekać myśli,
ale drudzy przyśli.

Mówi Józef stary: Nie śpiewaj tak pięknie,
bo się głosu twego Dzieciątko przelęknie;
lepiej Mu zagrajcie,
Panu chwałę dajcie.

I tak wszyscy społem wokoło stanęli,
Panu maleńkiemu wesoło krzyknęli:
funda funda funda
tota risibunda.
