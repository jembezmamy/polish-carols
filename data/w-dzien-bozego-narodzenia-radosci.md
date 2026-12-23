---
title: W dzień Bożego Narodzenia radość
music_author: Feliks Szumlański
---

```abc
M:3/4
L:1/8
K:F
"F"F E F2 A2 | "C"G ^F G2 C2 |
w: W dzień Bo-że-go na-ro-dze-nia,
"F"A B c2 "Bb"d2 | "F"c =B c2 A2 |]
w: Ra-dość wszy-stkie-go stwo-rze-nia:
|: "F"c c c2 "D7"d c | "Gm"B B B2 "C"c B |
w: Pta-szki do szo-py zla-tu-ją-* *
"F"A A A2 "Bb"B A | "Gm"G ^F G2 "C"C2 |
w: Je-zu-so-wi-* przy-śpie-wu-ją,
"C7"c3 B B2 | "F"A4 z2 :|
w: przy-śpie-wu-ją.
```

```sources
# Research log: sources, dates, discrepancies and melody selection.
- type: lyrics
  title: Polska Tradycja — W dzień Bożego Narodzenia (tekst)
  url: https://www.polskatradycja.pl/piesni/koledy/w-dzien-bozego-narodzenia.html
  accessed: 2026-12-23
  note: Chosen modern seven-stanza text with the final word repeated in every stanza. Notes that the text appears unchanged in the 1767 Chybiński and 1785 Szlichtyn cantional, that Mioduszewski printed a notation in 1843, and that the commonly sung melody is by Feliks Szumlański; the text author is unknown. Also records the 1915 Legion carol parody.
- type: lyrics
  title: Biblioteka Polskiej Piosenki — W dzień Bożego Narodzenia (tekst)
  url: https://bibliotekapiosenki.pl/utwory/W_dzien_Bozego_Narodzenia_(koleda)/tekst
  accessed: 2026-12-23
  note: Wariant 1 is the same seven-stanza mainstream text (without the printed repeated final words) and cites Szweykowska's anthology with Szumlański's musical setting. Variants 2-4 and the old "Ptastwo chwali Pana" text are recorded there; variant 2 has "Ptaszki w górę podlatują" and "szczygieł mu wtóruje altem", which are not chosen.
- type: lyrics
  title: Blisko Polski — W dzień Bożego Narodzenia
  url: https://bliskopolski.pl/kosciol/koledy/w-dzien-bozego-narodzenia
  accessed: 2026-12-23
  note: Seven-stanza modern text with repeated final words; agrees with Polska Tradycja on wording and describes the 18th-century anonymous text and Szumlański melody versus the older Mioduszewski tune.
- type: lyrics
  title: Wikiźródła — W dzień Bożego narodzenia radość (1904)
  url: https://pl.wikisource.org/wiki/W_dzie%C5%84_Bo%C5%BCego_narodzenia_rado%C5%9B%C4%87_(1904)
  accessed: 2026-12-23
  note: Public-domain seven-stanza text from Kantyczki edited by Karol Miarka (1904); older spelling ("dobierał altem", "żórawie", "w ciele powitajcie"). Used as a historical wording cross-check; archaic forms are modernized to match the contemporary sources.
- type: melody
  title: Wikiźródła — Kantyczki (red. Karol Miarka, 1904), Kolęda 172, pp. 246-247 (scan and LilyPond)
  url: https://pl.wikisource.org/wiki/Strona:PL_Karol_Miarka_-_Kantyczki_01.djvu/246
  accessed: 2026-12-23
  note: Public-domain primary notation source. 3/4, "Wesoło", one flat; ten bars with the last six bars marked repeat volta (matching the modern "Ref. (x2)" indication); printed underlay aligns "W dzień Bożego narodzenia, radość wszystkiego stworzenia" to bars 1-4 and "Ptaszki do szopy zlatują, Jezusowi przyśpiewują, przyśpiewują" to bars 5-10. The scan shows B natural in bar 4; melody range C4-D5. Bars 1-6 and 9-10 agree with the modern Szumlański melody, but the print has a chromatic variant in bars 7-8 (A-A-A-C and G-G#-G#-C) that was not used; see the modern lead sheet and MIDI entries for the commonly sung bars 7-8. Kept in F major (one flat) at its original height, matching the common modern F-major chord sheets; the resulting D5 is within the hard A3-D5 limit (one preferred-range warning).
- type: melody
  title: Bliżej Przedszkola — W dzień Bożego Narodzenia (lead sheet)
  url: https://blizejprzedszkola.pl/upload/nuty/w-dzien-bozego-narodzenia-146-nuty-b5dc.pdf
  accessed: 2026-12-23
  note: Modern lead sheet in D major, 3/4, credited "sł. XVIII w., mel. Feliks Szumlański" (uses the "Aniołowie się radują" text variant with the same Szumlański tune). Transposed up a minor third to the F major used here, it confirms bars 1-6 and 9-10 of the 1904 print and gives the commonly sung bars 7-8: F#-F#-F#-G-F# | E-D#-E-A, i.e. A-A-A-Bb-A | G-F#-G-C in F major. Its chord labels D-G / A / A7 / D (transposed to F-Bb / C / C7 / F) guided the harmony.
- type: midi
  title: Nuty Religijne — W dzień Bożego Narodzenia (wer.1) MIDI
  url: https://nuty.religijne.org/galeria/W_dzien_Bozego_Narodzenia_(wer_1)_306681_1.mid
  accessed: 2026-12-23
  note: Downloaded from the entry at https://nuty.religijne.org/nuty-szczegoly.html,303 and analyzed with `npm run midi-melodies --`. Format 1, one track, PPQN 480, 72 BPM, 3/4, key signature F major (one flat), one pitched stream (Choir Aahs) with 39 notes, range C4-D5, candidate c1 (score 77). It matches the 1904 melody in bars 1-6 and 9-10 and agrees with the modern lead sheet on bars 7-8 (A-A-A-Bb-A and G-F#-G-C), confirming the commonly sung version used for those bars. The wer.2 MIDI at https://nuty.religijne.org/nuty-szczegoly.html,304 has the same note sequence.
- type: reference
  title: Mioduszewski — Pastorałki i kolędy: W dzień Bożego Narodzenia (1843)
  url: https://pl.wikisource.org/wiki/Pastora%C5%82ki_i_kol%C4%99dy/W_dzie%C5%84_Bo%C5%BCego_Narodzenia
  accessed: 2026-12-23
  note: Older 1843 text and melody ("Ptastwo chwali Pana...", 3/8, F major) that differs from the modern melody; recorded as the historical alternative, not used for the ABC transcription.
- type: reference
  title: Stare Melodie — W dzień Bożego Narodzenia (kolęda)
  url: https://staremelodie.pl/piosenka/7156/W_dzien_Bozego_Narodzenia_koleda
  accessed: 2026-12-23
  note: "Wersja ptasia" text with repeated final words; credits the music to Feliks Szumlański (1814-1874) and the words as anonymous. Helps confirm the composer field and the seven-stanza selection.
- type: reference
  title: CDur.pl — W dzień Bożego Narodzenia (akordy)
  url: http://www.cdur.pl/Piosenki/367,W_dzien_Bozego_Narodzenia
  accessed: 2026-12-23
  note: Modern F-major chord reference (F C F Bb F / F D7 Gm C / F/A Bb Gm C C7 F) used as a harmony guide for the guitar chords. Its text is a variant ("wszelkiego", "Ptaszki w górę podlatują", "Narodził się Bóg prawdziwy"), so it is not the chosen wording.
- type: reference
  title: Portal Pomorza (portel.pl) — Historia jednej kolędy
  url: https://www.portel.pl/spoleczenstwo/historia-jednej-koledy/137378
  accessed: 2026-12-23
  note: Discusses textual variants and history; its claim that Mieczysław Otton Żukowski wrote the text conflicts with the mainstream sources, which record the text as 18th-century anonymous. The lyrics author remains uncredited.
```

W dzień Bożego Narodzenia,
radość wszystkiego stworzenia:
ptaszki do szopy zlatują,
Jezusowi przyśpiewują, przyśpiewują.

Słowik zaczyna dyszkantem,
szczygieł mu dobiera altem.
Szpak tenorem krzyknie czasem,
a gołąbek gruchnie basem, gruchnie basem.

Wróbel, ptaszek-nieboraczek,
uziąbłszy śpiewa jak żaczek:
Dziw, dziw, dziw, dziw, dziw nad dziwy,
Bóg i człowiek wraz prawdziwy, prawdziwy.

A mazurek z swoim synem
tak świergocze za kominem:
Cierp, cierp, cierp, cierp, miły Panie,
póki ten mróz nie ustanie, nie ustanie.

I żurawie w swoje nosy
wykrzykują pod niebiosy;
czajka w górę podlatuje,
chwałę Bogu wyśpiewuje, wyśpiewuje.

Sroka wlazłszy na jedlinę
odarła sobie łysinę.
I choć gołe świeci czoło,
gwarzy jednak dość wesoło, dość wesoło.

Kur na grzędzie krzyczy wszędzie:
Wstańcie, ludzie, bo dzień będzie.
Do Betlejem pospieszajcie,
Boga w ciele przywitajcie, przywitajcie.
