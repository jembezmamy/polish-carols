---
title: Dzisiaj chór aniołów
---

```abc
M:2/4
L:1/8
K:A
"A"E C A F | E2 C2 | "E7"E D B, D | "A"C2 z2 |
w: Dzi-siaj chór a-nio-łów gło-si no-wi-nę
"A"E C A F | E2 C2 | "E7"E D B, D | "A"C2 z2 |
w: że nam nie-bo da-je Szczę-ście je-dy-ne.
"A"E A G B | "F#m"A c B/2 A/2 G/2 F/2 |
w: Cud-ne te a-niel-skie pie-*nia *
"A"E A G B | "F#m"A c B/2 A/2 G/2 F/2 |
w: bu-dzą ca-ły świat z u-śpie-*nia *
"A"E C A F | E2 C2 |
w: a-by śpie-szył wi-tać
"E7"E D B, D | "A"C2 z2 |]
w: Bo-ga Dzie-ci-nę.
```

```sources
# Research log — kept in the song source, excluded from the EPUB build.
# Notes record the selected wording, discrepancies and notation choice.
- type: lyrics
  title: Śpiewnik kościelny ks. J. Siedleckiego — Narodzenie Pańskie: 46. Dzisiaj chór aniołów
  url: https://spiewniksiedleckiego.pl/?page_id=252
  accessed: 2026-12-23
  note: Official songbook page; 2-verse text chosen for verses 1–2 and official recording linked. Only 2 verses are printed here.
- type: lyrics
  title: Parafia św. Kazimierza — Śpiewnik: Dzisiaj chór aniołów (46)
  url: https://kazimierz.archibial.pl/piesni_spiewnik.php
  accessed: 2026-12-23
  note: Independently confirms the same 2-verse Siedlecki wording.
- type: lyrics
  title: Piosenki religijne — Dzisiaj chór aniołów głosi nowinę
  url: https://piosenkireligijne.pl/dzisiaj-chor-aniolow-glosi-nowine/
  accessed: 2026-12-23
  note: 3-verse popular text; verse 3 (“Potem Mędrcy…”) chosen from this page, which has correct “Mirrę” and “Koło żłóbka”. Line-initial capitals normalised to the Siedlecki sentence-case style; no personal author credited.
- type: lyrics
  title: Morindia — Polskie pastorałki i stare kolędy (teksty)
  url: https://morindia.eu/polskie-pastoralki-stare-koledy-teksty/
  accessed: 2026-12-23
  note: 4-verse variant; adds an unverified fourth “My też do Bożego…” verse absent from Siedlecki and Piosenki religijne, has “Mirę” typo and questionable “I zamieszka” grammar. That verse is omitted; the 3 chosen verses are cross-checked here.
- type: author
  title: Tyski Chór Mieszany Presto Cantabile — Repertuar (kolędy)
  url: http://chorprestocantabile.tychy.pl/?page_id=142
  accessed: 2026-12-23
  note: Lists “Dzisiaj chór aniołów – J. Czech”, apparently an arrangement/choral credit, not an authoritative lyrics or melody attribution. Author fields therefore omitted as traditional/anonymous.
- type: reference
  title: Chór parafii św. Katarzyny — Repertuar
  url: http://chor.swkatarzyna.org/pl/repertuar
  accessed: 2026-12-23
  note: Lists “Dzisiaj Chór Aniołów – Dwornik R.”, apparently an arrangement; supports leaving author fields blank for the traditional carol.
- type: midi
  title: nuty.religijne.org — Dzisiaj Chór aniołów (MIDI)
  url: https://nuty.religijne.org/galeria/Dzisiaj_chor_aniolow_471489_1.mid
  accessed: 2026-12-23
  note: Parsed with npm run midi-melodies. Source is 2/4, Bb major, 72 BPM; selected candidate c1 (track 1, Choir Aahs, 53 notes, C4–D5, monophonic melody); candidate c2 is the lower accompaniment voice. Melody has 16 two-beat bars in six phrases (11+11+10+10+6+5 notes) and no separate chorus.
- type: midi
  title: ewa.bicom.pl — Dzisiaj chór aniołów (MIDI/.kar with lyrics)
  url: https://www.ewa.bicom.pl/koledy/music/Dzisiaj_chor_Aniolow.kar
  accessed: 2026-12-23
  note: Independent MIDI/karaoke source in C major (4/4, 106 BPM); parsed with npm run midi-melodies, selected vocal candidate c1 (track 4, ch 3, Choir Aahs, 159 notes = 53-note melody repeated 3 times), exact transposition of the nuty.religijne.org melody. Embedded lyric track confirms syllabic alignment and melismas in verses 1–2. The melody was transposed from Bb down a semitone to A major (B3–C#5), with chord symbols fitted to the melody.
- type: reference
  title: ewa.bicom.pl — Kolędy: Dzisiaj chór aniołów (tekst)
  url: https://www.ewa.bicom.pl/koledy/l81.htm
  accessed: 2026-12-23
  note: Text page accompanying the .kar file; repeats the 2-verse Siedlecki text twice (performance repeat) and adds no new stanzas.
```

Dzisiaj chór aniołów głosi nowinę,
że nam niebo daje Szczęście jedyne.
Cudne te anielskie pienia
budzą cały świat z uśpienia,
aby śpieszył witać
Boga Dziecinę.

Pastuszkowie wtedy w polu drzemali
i na głos aniołów wnet się zerwali.
Pełni szczęścia i wesela
poszli witać Zbawiciela,
swoje czyste serca
Panu oddali.

Potem Mędrcy przyszli od wschodniej strony,
przed Dzieciątkiem Bożym bili pokłony.
Mirrę, kadzidło i złoto
złożyli z wielką ochotą
koło żłóbka, gdzie był
Jezus złożony.
