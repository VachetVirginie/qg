import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { validateFiche } from './carnet.mjs'
import { curateFiche } from './curation.mjs'
import { carnet, escapeHtml, instagramDialog, sketchSvg, tools } from './maquette.mjs'
import { logoSvg, brandBaseline } from '../brand.js'

const root = new URL('../', import.meta.url)
const content = new URL('contenu/', root)
const pages = new URL('fiches/', root)
const today = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(new Date())
const frenchDate = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' })

function identifier(fiche) {
  return String(fiche.number).padStart(3, '0')
}

function displayNumber(fiche) {
  return String(fiche.number).padStart(2, '0')
}

function dateTag(fiche) {
  return `<time datetime="${fiche.date}">${frenchDate.format(new Date(fiche.date + 'T00:00:00Z'))}</time>`
}

function html(title, relative, markup, description, interactive = false) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}">
  <title>${escapeHtml(title)}</title>
  <link rel="icon" href="${relative}favicon.svg?v=logo-four-1" type="image/svg+xml">
${interactive ? `  <link rel="stylesheet" href="${relative}tailwind.css">
  <script src="${relative}carnet.js" defer></script>
  <script type="module" src="${relative}instagram.js?v=logo-four-1"></script>
` : ''}  <link rel="stylesheet" href="${relative}style.css?v=logo-four-1">
</head>
<body>
  <a class="skip-link" href="#contenu">Aller au contenu</a>
${markup}
</body>
</html>
`
}

function homepage(fiches) {
  const [latest, ...archive] = [...fiches].reverse()
  const card = fiche => `<li><a class="card" href="fiches/${identifier(fiche)}.html">
          <span class="card-figure">${sketchSvg(fiche.sketch?.motif)}</span>
          <span class="eyebrow">#${displayNumber(fiche)}${fiche.domain ? ` · ${escapeHtml(fiche.domain)}` : ''}</span>
          <h3>${escapeHtml(fiche.title)}</h3>
          <span class="card-bottom">${dateTag(fiche)}</span>
        </a></li>`

  return html(`QG — ${brandBaseline}`, '', `<main class="shell collection" id="contenu" tabindex="-1">
  <header class="masthead">
    <nav class="collection-nav" aria-label="Collection">
      <a class="wordmark" href="./" aria-label="QG, accueil">${logoSvg}<span class="brand-baseline">${brandBaseline}</span></a>
      <div>
        ${archive.length ? '<a href="#archives">Archives</a>' : ''}
        <a class="topics-link" href="https://github.com/VachetVirginie/qg/edit/main/sujets.txt">Ajouter des sujets sur GitHub</a>
      </div>
    </nav>
    <div class="collection-heading">
      <div>
        <p class="eyebrow">${brandBaseline}</p>
        <h1>Une idée par jour.<br> <em>Un monde à découvrir.</em></h1>
        <p class="intro">Votre rendez-vous de culture générale.<br>À découvrir en slides, à retenir et à transmettre.</p>
      </div>
      <p class="count"><strong>${fiches.length}</strong> ${fiches.length === 1 ? 'fiche' : 'fiches'}</p>
    </div>
  </header>
  ${latest ? `<section class="featured" aria-labelledby="latest-title">
    <div class="featured-copy">
      <p class="eyebrow">À la une · #${displayNumber(latest)}${latest.domain ? ` · ${escapeHtml(latest.domain)}` : ''}</p>
      <h2 id="latest-title">${escapeHtml(latest.title)}</h2>
      <p class="feature-date">${dateTag(latest)}</p>
      ${latest.intro ? `<p class="feature-excerpt">${escapeHtml(latest.intro[0])}</p>` : ''}
      <a class="read-link" href="fiches/${identifier(latest)}.html">Découvrir le sujet <span aria-hidden="true">↗</span></a>
    </div>
    <div class="featured-figure" aria-hidden="true">${sketchSvg(latest.sketch?.motif)}</div>
  </section>` : '<p>La collection accueillera bientôt sa première fiche.</p>'}
  ${archive.length ? `<section class="archive" id="archives" aria-labelledby="archive-title">
    <p class="eyebrow">La collection QG</p>
    <h2 id="archive-title">La curiosité se cultive.</h2>
    <ul class="grid" role="list">
        ${archive.map(card).join('\n        ')}
    </ul>
  </section>` : ''}
  <footer class="collection-footer"><span class="footer-mark">${logoSvg}</span><p>${brandBaseline}</p></footer>
</main>`, 'Une fiche de culture générale en français chaque jour, au format A5.')
}

function fichePage(fiche) {
  if (fiche.intro) {
    validateFiche(fiche)
    return html(`Fiche #${displayNumber(fiche)} — ${fiche.title} | QG`, '../', `<main class="shell reader carnet-reader" id="contenu" tabindex="-1">
  <nav class="reader-nav" aria-label="Collection"><a class="wordmark" href="../" aria-label="QG, accueil">${logoSvg}<span class="brand-baseline">${brandBaseline}</span></a><a class="back" href="../">Toute la collection <span aria-hidden="true">↗</span></a></nav>
  ${tools()}
  ${carnet(fiche, displayNumber(fiche))}
  ${instagramDialog()}
</main>`, `Fiche de culture générale sur ${fiche.title}, au format A5.`, true)
  }

  const revisionUrl = new URL('/w/index.php', 'https://fr.wikipedia.org')
  revisionUrl.searchParams.set('oldid', fiche.revision)
  return html(`Fiche #${identifier(fiche)} — ${fiche.title} | QG`, '../', `<main class="shell reader" id="contenu" tabindex="-1">
  <nav aria-label="Collection"><a class="back" href="../">Toutes les fiches</a></nav>
  <article class="sheet">
    <header>
      <p class="eyebrow">QG · Fiche #${identifier(fiche)}</p>
      <h1>${escapeHtml(fiche.title)}</h1>
      <p class="feature-date">${dateTag(fiche)}</p>
    </header>
    <div class="reading">
      ${fiche.paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('\n      ')}
    </div>
    <footer class="source">
      <p>Source · <a href="${escapeHtml(revisionUrl.href)}">« ${escapeHtml(fiche.title)} » sur Wikipédia</a></p>
      <p>Texte des contributeurs de Wikipédia, abrégé pour cette fiche. Licence <a rel="license" href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr">CC BY-SA 4.0</a>.</p>
    </footer>
  </article>
</main>`, `Fiche de culture générale sur ${fiche.title}, à lire ou à imprimer au format A5.`)
}

const { values } = parseArgs({
  options: { daily: { type: 'boolean' }, subject: { type: 'string' } },
})
await mkdir(content, { recursive: true })
await mkdir(pages, { recursive: true })
const filenames = (await readdir(content)).filter(name => /^\d+\.json$/.test(name))
const fiches = await Promise.all(filenames.map(async name => JSON.parse(await readFile(new URL(name, content), 'utf8'))))
fiches.sort((first, second) => first.number - second.number)

const subject = values.subject?.trim()
if (subject || values.daily) {
  const selected = await curateFiche(fiches, today, subject)
  if (selected) {
    const fiche = { ...selected, date: today, number: (fiches.at(-1)?.number ?? 0) + 1 }
    await writeFile(new URL(`${identifier(fiche)}.json`, content), JSON.stringify(fiche, null, 2) + '\n', { flag: 'wx' })
    fiches.push(fiche)
    console.log(`Fiche #${displayNumber(fiche)} créée · ${fiche.title}`)
  }
}
await writeFile(new URL('index.html', root), homepage(fiches))
await writeFile(new URL('favicon.svg', root), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220"><rect width="220" height="220" rx="48" fill="#29143d"/><g fill="#f6f2ea" transform="translate(18 60)">${logoSvg.match(/<path[^>]+\/>/g).join('')}</g></svg>\n`)
await Promise.all(fiches.map(fiche => writeFile(new URL(`${identifier(fiche)}.html`, pages), fichePage(fiche))))
