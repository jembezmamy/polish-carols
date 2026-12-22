# Polskie kolędy i pastorałki — śpiewnik EPUB

Polskie kolędy i pastorałki w darmowym śpiewniku EPUB: teksty kolęd, zapis nutowy, nuty i chwyty gitarowe oraz pełne słowa w jednym pliku na czytnik e-booków, telefon, tablet i komputer. Idealny na Wigilię i wspólne kolędowanie — pobierz gotowy ebook EPUB jednym kliknięciem.

[![Pobierz EPUB](https://img.shields.io/badge/Polskie_kol%C4%99dy-Pobierz_EPUB-2ea44f?style=for-the-badge&logo=bookstack&logoColor=white)](https://github.com/jembezmamy/polish-carols/releases/latest/download/koledy-i-pastoralki.epub)

## English

Polish Christmas carols and pastorałki in a free EPUB songbook: lyrics, sheet music, notes and guitar chords, and full verses in a single file for e-readers, phones, tablets and computers. Perfect for Christmas Eve (Wigilia) and singing together — download the ready-to-use EPUB ebook with one click.

[Download EPUB](https://github.com/jembezmamy/polish-carols/releases/latest/download/koledy-i-pastoralki.epub)

## Installation

Requirements:

- Node.js 20+ (tested with Node 24)
- `zip` command-line utility (used to create the EPUB container)

Install dependencies and build the EPUB:

```sh
git clone https://github.com/jembezmamy/polish-carols.git
cd polish-carols
npm install
npm run build
```

The generated EPUB is written to `tmp/koledy-i-pastoralki.epub`. Prebuilt editions are available on the [Releases](https://github.com/jembezmamy/polish-carols/releases) page. See [`AGENTS.md`](AGENTS.md) for project layout, song format, build details, validation and releasing.

## Contributing

Contributions are welcome — corrections to lyrics, sheet music, guitar chords and sources, as well as new carols.

Read [`AGENTS.md`](AGENTS.md) for the song format, authoring standards, build and validation workflow, and versioning rules before making changes. Add or edit songs in `data/`, run `npm run validate`, and open a pull request. Make sure every song cites its research sources in the `sources` block and respects copyright.

## License

This project is licensed under the MIT License. See [`LICENSE`](LICENSE) for details.
