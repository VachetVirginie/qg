import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import test from 'node:test'
import { buildTikTokSlides, splitTikTokText, tiktokWordCount } from '../instagram.js'

const root = new URL('../', import.meta.url)
const library = JSON.parse(await readFile(new URL('data/fiches-pretes.json', root), 'utf8'))
const archive = await Promise.all((await readdir(new URL('contenu/', root)))
  .filter(name => name.endsWith('.json'))
  .map(async name => JSON.parse(await readFile(new URL('contenu/' + name, root), 'utf8'))))
const fiches = [...archive.filter(fiche => fiche.intro), ...library]
const wordsOnly = value => value.replace(/\s+/gu, ' ').trim()

test('la découpe TikTok conserve toutes les phrases et tous les mots des fiches', () => {
  for (const fiche of fiches) {
    const inputs = [fiche.intro.join(' '), fiche.mecanisme, fiche.portee, fiche.posterite, fiche.anecdote]
    const slides = buildTikTokSlides({
      title: fiche.title, intro: inputs[0], points: inputs.slice(1, 4), anecdote: inputs[4],
      reference: fiche.reference.label, sourceUrl: fiche.reference.url, caption: fiche.sketch.caption,
    })
    assert.equal(wordsOnly(slides.filter(slide => slide.body).map(slide => slide.body).join(' ')), wordsOnly(inputs.join(' ')), fiche.title)
    assert.equal(slides[0].kind, 'cover')
    assert.equal(slides.at(-1).kind, 'memo')
    assert.equal(slides.at(-1).reference, fiche.reference.label)
    assert.equal(slides.at(-1).sourceUrl, fiche.reference.url)
    assert.equal(slides.at(-1).items.length, 3)
    assert.ok(slides.length >= 6 && slides.length <= 14, fiche.title)
  }
})

test('une phrase longue reste entière et ne déborde pas sur la carte suivante', () => {
  const long = 'Cette phrase ' + 'garde son sens '.repeat(15) + 'jusqu’au point.'
  const chunks = splitTikTokText(long + ' Une autre phrase commence ici.')
  assert.equal(chunks[0], long)
  assert.equal(chunks[1], 'Une autre phrase commence ici.')
  assert.ok(tiktokWordCount(chunks[0]) > 35)
})

test('le découpage regroupe les phrases courtes dans la limite de 35 mots', () => {
  const value = 'Chaque carte conserve une idée entière. '.repeat(20).trim()
  assert.ok(splitTikTokText(value).every(chunk => tiktokWordCount(chunk) <= 35))
  assert.equal(splitTikTokText(value).join(' '), value)
})

test('un sujet nouveau reçoit une accroche sans affirmation inventée', () => {
  const slides = buildTikTokSlides({ title: 'Un sujet encore inédit', intro: 'Une introduction.', points: ['Un mécanisme.', 'Une portée.', 'Une postérité.'], anecdote: 'Un détail.', reference: 'Une référence', sourceUrl: 'https://example.org/', caption: 'Un schéma.' })
  assert.equal(slides[0].heading, 'Pourquoi s’intéresser à ce sujet ?')
})
