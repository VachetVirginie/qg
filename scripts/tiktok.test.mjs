import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import test from 'node:test'
import { buildTikTokSlides, tiktokWordCount, drawPageBadge } from '../instagram.js'

const root = new URL('../', import.meta.url)
const library = JSON.parse(await readFile(new URL('data/fiches-pretes.json', root), 'utf8'))
const archive = await Promise.all((await readdir(new URL('contenu/', root)))
  .filter(name => name.endsWith('.json'))
  .map(async name => JSON.parse(await readFile(new URL('contenu/' + name, root), 'utf8'))))
const fiches = [...archive.filter(fiche => fiche.intro), ...library]
const wordsOnly = value => value.replace(/\s+/gu, ' ').trim()

test('les six cartes conservent le texte complet, les sources et le sujet de chaque fiche', () => {
  for (const fiche of fiches) {
    const inputs = [fiche.intro.join(' '), fiche.mecanisme, fiche.portee, fiche.posterite, fiche.anecdote]
    const slides = buildTikTokSlides({
      title: fiche.title, intro: inputs[0], points: inputs.slice(1, 4), anecdote: inputs[4],
      reference: fiche.reference.label, sourceUrl: fiche.reference.url, caption: fiche.sketch.caption,
    })
    assert.equal(wordsOnly(slides.filter(slide => slide.body).map(slide => slide.body).join(' ')), wordsOnly(inputs.join(' ')), fiche.title)
    assert.equal(slides[0].kind, 'cover')
    assert.equal(slides[0].heading, fiche.title)
    assert.ok(slides.every(slide => slide.title === fiche.title), fiche.title)
    assert.equal(slides.at(-1).kind, 'memo')
    assert.equal(slides.at(-1).reference, fiche.reference.label)
    assert.equal(slides.at(-1).sourceUrl, fiche.reference.url)
    assert.equal(slides.at(-1).items.length, 3)
    assert.equal(slides.length, 6, fiche.title)
    assert.ok(slides.filter(slide => slide.body).every(slide => tiktokWordCount(slide.body) <= 55), fiche.title)
  }
})

test('un sujet nouveau reçoit une accroche sans affirmation inventée', () => {
  const slides = buildTikTokSlides({ title: 'Un sujet encore inédit', intro: 'Une introduction.', points: ['Un mécanisme.', 'Une portée.', 'Une postérité.'], anecdote: 'Un détail.', reference: 'Une référence', sourceUrl: 'https://example.org/', caption: 'Un schéma.' })
  assert.equal(slides[0].heading, 'Un sujet encore inédit')
  assert.equal(slides[0].hook, 'Le sujet, expliqué simplement.')
})

test('une question d’accroche reste secondaire au nom du sujet', () => {
  const slides = buildTikTokSlides({ title: 'Les Moires : les tisseuses du destin', intro: 'Une introduction.', points: ['Un mécanisme.', 'Une portée.', 'Une postérité.'], anecdote: 'Un détail.', reference: 'Une référence', sourceUrl: 'https://example.org/', caption: 'Un schéma.' })
  assert.equal(slides[0].heading, 'Les Moires : les tisseuses du destin')
  assert.equal(slides[0].hook, 'Qui tisse le fil du destin ?')
  assert.equal(slides.length, 6)
})


test('la pagination centre les glyphes, y compris les décomptes à deux chiffres', () => {
  for (const [label, metrics] of [
    ['1 / 6', { width: 60, actualBoundingBoxLeft: -2, actualBoundingBoxRight: 58, actualBoundingBoxAscent: 21, actualBoundingBoxDescent: 3 }],
    ['10 / 10', { width: 106, actualBoundingBoxLeft: 1, actualBoundingBoxRight: 104, actualBoundingBoxAscent: 23, actualBoundingBoxDescent: 2 }],
  ]) {
    for (const box of [{ x: 864, y: 1228, width: 144, height: 65 }, { x: 752, y: 170, width: 144, height: 62 }]) {
      let drawn
      const context = {
        save() {}, restore() {}, beginPath() {}, roundRect() {}, fill() {},
        measureText: () => metrics,
        fillText: (text, x, y) => { drawn = { text, x, y } },
      }
      drawPageBadge(context, label, box)
      assert.equal(drawn.text, label)
      const left = drawn.x - metrics.actualBoundingBoxLeft
      const right = drawn.x + metrics.actualBoundingBoxRight
      const top = drawn.y - metrics.actualBoundingBoxAscent
      const bottom = drawn.y + metrics.actualBoundingBoxDescent
      assert.equal((left + right) / 2, box.x + box.width / 2)
      assert.equal((top + bottom) / 2, box.y + box.height / 2)
      assert.ok(left >= box.x && right <= box.x + box.width)
      assert.ok(top >= box.y && bottom <= box.y + box.height)
    }
  }
})
