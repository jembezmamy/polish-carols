---
title: Nie było miejsca dla Ciebie
lyrics_author: Mateusz Jeż
music_author: Józef Łaś
---

```abc
M:4/4
L:1/8
K:Em
"Em"z B, ^A, B, G2 G3/2 G/2 | "B7"F2 F2 z B, ^A, B, | F2 F3/2 "Em"G/2 E2 E2 |
w: Nie by-ło miej-sca dla Cie-bie, w Be-tle-jem, w ża-dnej go-spo-dzie,
"Em"z B, ^A, B, G2 G3/2 G/2 | "B7"F2 F2 z B, ^A, B, | F2 F3/2 "Em"G/2 E2 E2 |]
w: i na-ro-dzi-łeś się, Je-zu, w staj-ni, u-bó-stwie i chło-dzie.
|: "Em"z E G A B2 B3/2 "Am"c/2 | A2 A2 z "B7"B, ^D F | A2 A B "Em"G2 G2 |
w: Nie by-ło miej-sca, choć zszed-łeś ja-ko Zba-wi-ciel na zie-mię,
"Em"z B, ^A, B, G2 G3/2 G/2 | "B7"F2 F2 z B, ^A, B, | F2 F3/2 "Em"G/2 E2 E2 :|
w: by wyr-wać z czar-ta nie-wo-li nie-szczę-sne A-da-ma ple-mię.
```

```sources
# Research log — kept in the song source, excluded from the EPUB build.
# Notes record the selected wording, discrepancies and notation choice.
- type: melody
  title: Wychowanie Muzyczne 5/2012 — Nie było miejsca dla Ciebie (oprac. Stanisław Moryto, PDF)
  url: https://www.wychmuz.pl/public/files/materialy/71-327.pdf
  accessed: 2026-12-23
  note: Primary notation source (score reproduced from Śpiewnik polski, ed. Maria Wacholc, Impuls 2010). Attributions on the score — sł. ks. Mateusz Jeż, muz. ks. Józef Łaś, akompaniament Stanisław Moryto. 4/4, A minor, 12 bars, 3-stanza text. Melody has chromatic lower neighbours D# (verse) and G# (chorus); transposed down a perfect fourth to E minor (range A#3–C5) with guitar chords Em, Am, B7, G, D. Note — melody by ks. Józef Łaś (1907–1990) is still protected by copyright (life+70); included at the user's explicit request.
- type: melody
  title: a-pesni.org — Nie było miejsca dla Ciebie (sheet-music scan, A minor)
  url: http://a-pesni.org/ww2-polsk/niebylo.png
  accessed: 2026-12-23
  note: Same Moryto arrangement as the Wychowanie Muzyczne PDF; independent scan cross-check of melody, dotted rhythms, accidentals and 12-bar structure. The accompanying HTML page has a typo "Zbawictel"; the scan reads "Zbawiciel".
- type: midi
  title: Nuty Religijne — Nie było miejsca dla Ciebie (MIDI, e-moll)
  url: http://www.nuty.religijne.org/galeria/Nie_bylo_miejsca_popr3e_308247_1.mid
  accessed: 2026-12-23
  note: Parsed with npm run midi-melodies; candidate c1 (track 1, channel 1, Choir Aahs, 64 notes, E minor, 4/4, 72 BPM, range A3–C5). Matches the sheet melody and rhythm in all 8 phrases except note 2/10, which this MIDI has as A natural whereas the Moryto sheet writes a chromatic lower neighbour D# (A# in E minor); the sheet's reading was used.
- type: midi
  title: Nuty Religijne — Nie było miejsca dla Ciebie (wersja poprawiona G-dur/g-moll, MIDI)
  url: http://www.nuty.religijne.org/galeria/Nie_bylo_miejsca_dla_Ciebie_popraw_g_675811_1.mid
  accessed: 2026-12-23
  note: Parsed with npm run midi-melodies; candidate c1 (96 notes, 93.5 beats, range C#4–D#5). Its verse/chorus phrases confirm the raised chromatic lower neighbour C# (corresponding to D# in A minor and A# in E minor) from the Moryto sheet. Longer file with a different section order; used only as a cross-check.
- type: midi
  title: adartemmusicae — Nie było miejsca dla Ciebie (MIDI, arr. Ludomir Szopiński)
  url: http://www.adartemmusicae.com/completorium/carols/nie_bylo.mid
  accessed: 2026-12-23
  note: Parsed with npm run midi-melodies; 4-part SATB choir, 5 tracks, 63 BPM. Candidate c1 (Soprani, 79 notes, range F#4–F#5, long opening note) is a different Szopiński melody arrangement, not the Łaś melody; rejected as primary.
- type: lyrics
  title: Parafia Boernerowo — Śpiewnik kolęd 2024 (PDF)
  url: https://parafiaboernerowo.pl/wp-content/uploads/2024/01/spiewnik-koled-2024.pdf
  accessed: 2026-12-23
  note: Modern 3-stanza text and guitar chord chart in E minor (verse e a / H7 e; chorus G D / a e / e a / H7 e). Wording differs slightly ("w stajni, w ubóstwie i chłodzie", "Gdy lisy mają swe jamy", "ptaszki"); the Moryto/Wacholc wording was chosen. Chord chart used as a reference for the guitar harmonization.
- type: lyrics
  title: zanotowane.pl — Śpiewnik kolęd: Nie było miejsca dla Ciebie (akordy, D minor)
  url: https://www.zanotowane.pl/55/8811/
  accessed: 2026-12-23
  note: D-minor chord chart (d g / A d; chorus F C / g d / d g / A d); after transposition to E minor this gives Em Am / B7 Em and G D / Am Em / Em Am / B7 Em, consistent with the Boernerowo chart and used to guide the chords.
- type: lyrics
  title: Sylwek Szweda — Śpiewnik: Nie było miejsca dla Ciebie
  url: https://sylwekszweda.pl/www/php/showsong.php?id=1550
  accessed: 2026-12-23
  note: History and D-minor chord chart (d A, d C, A7 d, d A, A d); confirms melody written by 1938 and published in "Największa kantyczka z nutami na 2–3 głosy" (oprac. Józef Albin Gwoździowski, Wieliczka–Tarnów 1938, s. 179–180); notes the alternative melody by Ludomir Szopiński. Text variants "liszki"/"ptaszki".
- type: lyrics
  title: Polska Tradycja — Nie było miejsca dla Ciebie
  url: https://www.polskatradycja.pl/piesni/koledy/nie-bylo-miejsca-dla-ciebie.html
  accessed: 2026-12-23
  note: 4-stanza popular text with variants ("lisy mają swe nory", "czemuż Jezu"), states text written in Kraków in 1932 by ks. Mateusz Jeż, music composed in 1938 by ks. Józef Łaś, first sung 2 February 1939 in Nowy Sącz by a choir from Mielec.
- type: lyrics
  title: Brzesko.ws — Kolęda "Nie było miejsca dla Ciebie"
  url: https://brzesko.ws/_brzesko/documents/News/2008/12/cj_koleda.htm
  accessed: 2026-12-23
  note: Original 9-verse version (attributed to o. Mateusz Jeż) — verses 2–7 are separate 4-line stanzas ("Nie było miejsca, choć szedłeś...") rather than the later 3-stanza arrangement; confirms first public performance 2 February 1939 and the siercan/diocesan origin.
- type: lyrics
  title: Niedziela — Nie było miejsca dla Ciebie
  url: https://www.niedziela.pl/artykul/116525/nd/Nie-bylo-miejsca-dla-Ciebie
  accessed: 2026-12-23
  note: Original 9-verse text with variants "na trud i na ból niezmierny" (vs "bezmierny"), "o Jezu, między swymi"; cross-checks the original stanza wording.
- type: author
  title: Wikipedia (pl) — Nie było miejsca dla Ciebie
  url: https://pl.wikipedia.org/wiki/Nie_by%C5%82o_miejsca_dla_Ciebie
  accessed: 2026-12-23
  note: Authors and dates — text by ks. Mateusz Jeż (c. 1932, Kraków; first printed 1933 in "Boże Narodzenie w pieśni"), music by ks. Józef Łaś (by 1938); first performance 2 February 1939 (some sources 1938) in Nowy Sącz. Lyrics public domain (Jeż died 1949); music by Łaś (d. 1990) remains under copyright.
- type: author
  title: Sercanie — ks. Mateusz Jeż — nasz promotor
  url: https://www.sercanie.pl/strony/ks--mateusz-jez---nasz-promotor
  accessed: 2026-12-23
  note: Biography of ks. Mateusz Jeż (born 17 September 1862 in Mielec, ordained 1885, died 1949); clarifies he was a diocesan priest (not a Jesuit); gives first public performance as 2 February 1938.
- type: author
  title: DTS24 — Jedna z najpiękniejszych polskich kolęd
  url: https://www.dts24.pl/news/jedna-z-najpiekniejszych-polskich-koled
  accessed: 2026-12-23
  note: Corrects the frequent error that Jeż was a Jesuit; first print in 1933 with 10 verses; biographies of Jeż and Łaś; notes the first performance date discrepancy (1938 vs 1939).
- type: author
  title: IDN — ks. Józef Łaś (biogram)
  url: http://idn.org.pl/towmuz/biblioteka/htmlutf/ks_jozef_las.html
  accessed: 2026-12-23
  note: Biography of ks. Józef Łaś SJ (1907–1990), composer of the melody.
- type: author
  title: Stowarzyszenie Polskich Muzyków Kościelnych — Rocznik 16, biogram ks. Józefa Łasia (PDF)
  url: https://www.spmk.pl/files/roczniki/spmk16/03-Ziemianski.pdf
  accessed: 2026-12-23
  note: Confirms Łaś's dates — born 19 March 1907 in Stary Sącz, died 25 July 1990 in Kraków.
- type: reference
  title: Strona o Bożym Narodzeniu — Kolędy: Nie było miejsca (akordy i tekst)
  url: http://bozegonarodzeniaswieta.prv.pl/koledy.html
  accessed: 2026-12-23
  note: 3-stanza text and alternative chord list (e, Fis, H7, G, a); chord symbols are rough and partly inconsistent with the melody, so the harmonization follows the Boernerowo and zanotowane charts instead.
- type: reference
  title: Śpiewnik SMB — Nie było miejsca dla Ciebie (PDF, e-moll)
  url: http://mlodebaranki.gcygan.webd.pl/pobieranie/spiewnikSMB.pdf
  accessed: 2026-12-23
  note: Short 3-verse śpiewnik text with E-minor chords; cross-check of key, accents and modern wording.
```

Nie było miejsca dla Ciebie
w Betlejem, w żadnej gospodzie,
i narodziłeś się, Jezu,
w stajni, ubóstwie i chłodzie.
Nie było miejsca, choć zszedłeś
jako Zbawiciel na ziemię,
by wyrwać z czarta niewoli
nieszczęsne Adama plemię.

Nie było miejsca, choć chciałeś
ludzkość przytulić do łona
i podać z krzyża grzesznikom
zbawcze, skrwawione ramiona.
Nie było miejsca, choć szedłeś
ogień miłości zapalić
i przez swą Mękę najdroższą
świat od zagłady ocalić.

Gdy liszki mają swe jamy
i ptaszki swoje gniazdeczka,
dla Ciebie brakło gospody,
Tyś musiał szukać żłóbeczka.
A dzisiaj czemu wśród ludzi
tyle łez, jęków, katuszy?
Bo nie ma miejsca dla Ciebie
w niejednej człowieczej duszy!
