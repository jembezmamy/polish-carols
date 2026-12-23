export function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function xhtmlDocument({ title, bodyClass, body, lang, cssHref }) {
  return `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${escapeXml(lang)}" lang="${escapeXml(lang)}">
<head>
  <meta charset="utf-8"/>
  <title>${escapeXml(title)}</title>
  <link rel="stylesheet" type="text/css" href="${escapeXml(cssHref)}"/>
</head>
<body${bodyClass ? ` class="${escapeXml(bodyClass)}"` : ''}>
${body}
</body>
</html>
`;
}

export function buildCss() {
  return `@charset "UTF-8";

/* All sizes are relative so the reader's font-size preference is respected.
   Colours are inherited so the reader's theme (including dark mode) is respected too. */

html {
  font-size: 100%;
}

body {
  font-family: serif;
  line-height: 1.55;
  margin: 0 6%;
  text-align: left;
}

h1, h2 {
  font-family: serif;
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
  page-break-after: avoid;
  break-after: avoid;
}

.title-page {
  padding-top: 22%;
  text-align: center;
}

.book-title {
  font-size: 2.1em;
  margin: 0;
}

.book-subtitle {
  font-size: 1.15em;
  font-style: italic;
  margin: 0.6em 0 0;
  opacity: 0.8;
}

.song {
  max-width: 40em;
  margin: 0 auto;
  page-break-before: always;
  break-before: page;
}

.song-header {
  margin: 1.5em 0 1.2em;
  text-align: left;
}

.song-ornament {
  float: right;
  width: 4.4em;
  height: auto;
  margin: 0 0 0 1em;
  padding: 0;
  vertical-align: top;
}

.song-title {
  font-size: 1.65em;
  margin: 0 0 0.3em;
  text-align: left;
}

.song-author {
  font-size: 0.85em;
  font-style: normal;
  margin: 0;
  text-align: left;
  opacity: 0.75;
}

.notation {
  clear: both;
  margin: 1.2em 0 1.6em;
}

.notation img {
  display: block;
  width: 100%;
  height: auto;
  max-width: 100%;
  object-fit: contain;
  margin: 0 auto;
}

@media (prefers-color-scheme: dark) {
  .notation img {
    filter: invert(100%);
  }

  .song-ornament {
    filter: invert(100%) hue-rotate(20deg);
  }
}

.calibre-viewer-dark-colors .notation img {
  filter: invert(100%);
}

.calibre-viewer-dark-colors .song-ornament {
  filter: invert(100%) hue-rotate(20deg);
}

.lyrics {
  max-width: 34em;
  margin: 0 auto;
}

.verses {
  list-style-type: decimal;
  list-style-position: outside;
  margin: 0;
  padding: 0 0 0 2.4em;
  text-align: left;
}

.verses > li {
  margin: 0 0 1.15em;
  padding: 0;
  page-break-inside: avoid;
  break-inside: avoid;
}

.verses > li::marker {
  font-weight: 400;
}

.line {
  display: block;
  padding-left: 1.2em;
  text-indent: -1.2em;
}

.chorus {
  position: relative;
  margin: 0.45em 0 0 0;
  padding-left: 2.9em;
}

.chorus-label {
  position: absolute;
  left: 0;
  width: 2.3em;
  text-align: right;
  white-space: nowrap;
}

#toc ol {
  list-style: none;
  padding: 0;
  margin: 1.5em auto 0;
  max-width: 34em;
}

#toc li {
  margin: 0.55em 0;
  text-align: center;
  font-size: 1.08em;
}

#toc a {
  text-decoration: none;
  color: inherit;
}

#toc a:hover,
#toc a:focus {
  text-decoration: underline;
}
`;
}

export function buildTitleXhtml(config) {
  const subtitle = config.subtitle
    ? `\n  <p class="book-subtitle">${escapeXml(config.subtitle)}</p>`
    : '';
  const body = `<section class="title-page" epub:type="titlepage">
  <h1 class="book-title">${escapeXml(config.title)}</h1>${subtitle}
</section>`;

  return xhtmlDocument({
    title: config.title,
    body,
    lang: config.language,
    cssHref: '../css/book.css',
  });
}

export function buildNavXhtml(config, songs) {
  const items = songs
    .map(
      (song) =>
        `      <li><a href="text/${song.slug}.xhtml">${escapeXml(song.title)}</a></li>`,
    )
    .join('\n');

  const body = `<nav epub:type="toc" id="toc">
  <h1>Spis treści</h1>
  <ol>
${items}
  </ol>
</nav>`;

  return xhtmlDocument({
    title: 'Spis treści',
    body,
    lang: config.language,
    cssHref: 'css/book.css',
  });
}

export function buildChapterXhtml(config, song, notationImageHref, ornamentImageHref) {
  const credits = [];
  if (song.lyricsAuthor) credits.push(`sł. ${song.lyricsAuthor}`);
  if (song.lyricsTranslator) credits.push(`tłum. ${song.lyricsTranslator}`);
  if (song.musicAuthor) credits.push(`muz. ${song.musicAuthor}`);
  const author = credits.length > 0
    ? `\n    <p class="song-author">${escapeXml(credits.join(', '))}</p>`
    : '';
  const ornament = ornamentImageHref
    ? `\n    <img class="song-ornament" src="${escapeXml(ornamentImageHref)}" alt=""/>`
    : '';

  const body = `<section class="song" epub:type="chapter" id="${escapeXml(song.slug)}">
  <header class="song-header">${ornament}
    <h1 class="song-title">${escapeXml(song.title)}</h1>${author}
  </header>
  <div class="notation">
    <img src="${escapeXml(notationImageHref)}" alt="Zapis nutowy z akordami gitarowymi" style="display:block;width:100%;height:auto;object-fit:contain;"/>
  </div>
  <section class="lyrics">
${song.lyricsXhtml}
  </section>
</section>`;

  return xhtmlDocument({
    title: song.title,
    body,
    lang: config.language,
    cssHref: '../css/book.css',
  });
}

export function buildNcx(config, songs) {
  const navPoints = songs
    .map(
      (song, index) => `    <navPoint id="navpoint-${index + 1}" playOrder="${index + 1}">
      <navLabel><text>${escapeXml(song.title)}</text></navLabel>
      <content src="text/${song.slug}.xhtml"/>
    </navPoint>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="utf-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1" xml:lang="${escapeXml(config.language)}">
  <head>
    <meta name="dtb:uid" content="${escapeXml(config.identifier)}"/>
    <meta name="dtb:depth" content="1"/>
    <meta name="dtb:totalPageCount" content="0"/>
    <meta name="dtb:maxPageNumber" content="0"/>
  </head>
  <docTitle><text>${escapeXml(config.title)}</text></docTitle>
  <navMap>
${navPoints}
  </navMap>
</ncx>
`;
}

export function buildOpf(config, songs, modified, ornaments = []) {
  const chapterItems = songs
    .map(
      (song) =>
        `    <item id="song-${escapeXml(song.slug)}" href="text/${song.slug}.xhtml" media-type="application/xhtml+xml"/>`,
    )
    .join('\n');

  const notationItems = songs
    .map(
      (song) =>
        `    <item id="notation-${escapeXml(song.slug)}" href="images/${song.slug}.svg" media-type="image/svg+xml"/>`,
    )
    .join('\n');

  const ornamentItems = ornaments
    .map(
      (ornament, index) =>
        `    <item id="ornament-${index + 1}" href="images/ornaments/${escapeXml(encodeURIComponent(ornament.filename))}" media-type="${escapeXml(ornament.mediaType)}"/>`,
    )
    .join('\n');

  const spineItems = songs
    .map((song) => `    <itemref idref="song-${escapeXml(song.slug)}"/>`)
    .join('\n');

  const creator = config.author
    ? `\n    <dc:creator id="creator">${escapeXml(config.author)}</dc:creator>`
    : '';
  const titles = config.subtitle
    ? `<dc:title id="title">${escapeXml(config.title)}</dc:title>
    <dc:title id="subtitle">${escapeXml(config.subtitle)}</dc:title>
    <meta refines="#title" property="title-type">main</meta>
    <meta refines="#subtitle" property="title-type">subtitle</meta>`
    : `<dc:title id="title">${escapeXml(config.title)}</dc:title>`;

  return `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="pub-id" xml:lang="${escapeXml(config.language)}">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="pub-id">${escapeXml(config.identifier)}</dc:identifier>
    ${titles}
    <dc:language>${escapeXml(config.language)}</dc:language>${creator}
    <meta property="dcterms:modified">${escapeXml(modified)}</meta>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
    <item id="css" href="css/book.css" media-type="text/css"/>
    <item id="titlepage" href="text/title.xhtml" media-type="application/xhtml+xml"/>
${chapterItems}
${notationItems}
${ornamentItems}
  </manifest>
  <spine toc="ncx">
    <itemref idref="titlepage"/>
    <itemref idref="nav"/>
${spineItems}
  </spine>
</package>
`;
}

export function buildContainerXml() {
  return `<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>
`;
}
