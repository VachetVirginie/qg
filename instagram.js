import { palette, drawLogo } from './brand.js'

const frenchSentences = new Intl.Segmenter('fr', { granularity: 'sentence' })
const frenchWords = new Intl.Segmenter('fr', { granularity: 'word' })
const normalizeTopic = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr')
const hookIdeas = [
  ['pangee', 'Et si tous les continents n’en formaient qu’un ?'],
  ['derive des continents', 'Les continents ont-ils toujours été à cette place ?'],
  ['babbage', 'Comment calculer avec des engrenages ?'],
  ['carrington', 'Quand le Soleil perturbe les communications.'],
  ['kessler', 'Un satellite peut-il en détruire d’autres ?'],
  ['hans le malin', 'Ce cheval savait-il vraiment compter ?'],
  ['assemblees citoyennes', 'Et si les citoyens étaient choisis au hasard ?'],
  ['oh-my-god', 'Pourquoi cette particule porte-t-elle ce nom ?'],
  ['codex gigas', 'Que contient cet immense manuscrit ?'],
  ['neron', 'Que reste-t-il derrière la légende de Néron ?'],
  ['vespasien', 'Comment devient-on empereur après une guerre civile ?'],
  ['clair-obscur', 'Pourquoi l’ombre nous aide-t-elle à voir ?'],
  ['stroop', 'Pourquoi un mot peut-il nous ralentir ?'],
  ['tantale', 'Pourquoi parle-t-on d’un « supplice de Tantale » ?'],
  ['separation des pouvoirs', 'Pourquoi séparer les pouvoirs ?'],
  ['capital naturel', 'Peut-on compter ce que la nature nous apporte ?'],
  ['montjuic', 'Que raconte cette colline de Barcelone ?'],
  ['moires', 'Qui tisse le fil du destin ?'],
  ['danaides', 'Pourquoi leur tonneau ne se remplit-il jamais ?'],
  ['lentilles gravitationnelles', 'La gravité peut-elle dévier la lumière ?'],
  ['tour eiffel', 'Comment une tour devient-elle un symbole ?'],
  ['yellowstone', 'Pourquoi protéger un territoire entier ?'],
  ['bayeux', 'Comment raconter l’histoire avec du fil ?'],
  ['turing', 'Que peut vraiment calculer une machine ?'],
  ['grande puanteur', 'Une mauvaise odeur peut-elle transformer une ville ?'],
  ['doggerland', 'Et si l’on marchait autrefois sous la mer du Nord ?'],
  ['wallace', 'Pourquoi des îles proches ont-elles des animaux différents ?'],
  ['milankovitch', 'Comment l’orbite terrestre influence-t-elle le climat ?'],
  ['leidenfrost', 'Pourquoi cette goutte glisse-t-elle sur du chaud ?'],
  ['foxp2', 'Existe-t-il vraiment un « gène du langage » ?'],
  ['nimby', 'Un projet utile… mais où l’installer ?'],
]

export function tiktokWordCount(value) {
  return [...frenchWords.segment(value)].filter(word => word.isWordLike).length
}

// Les phrases restent complètes : une phrase de plus de 35 mots reste sur sa propre carte.
export function splitTikTokText(value, targetWords = 35) {
  const chunks = []
  let current = ''
  for (const { segment } of frenchSentences.segment(value)) {
    const sentence = segment.trim()
    if (!sentence) continue
    if (current && tiktokWordCount(current + ' ' + sentence) > targetWords) {
      chunks.push(current)
      current = ''
    }
    current += (current ? ' ' : '') + sentence
  }
  if (current) chunks.push(current)
  return chunks
}

export function buildTikTokSlides({ title, intro, points, anecdote, reference, sourceUrl, caption }) {
  const normalizedTitle = normalizeTopic(title)
  const hook = hookIdeas.find(([topic]) => normalizedTitle.includes(topic))?.[1] ?? 'Pourquoi s’intéresser à ce sujet ?'
  const introduction = splitTikTokText(intro)
  const slides = [{ kind: 'cover', tag: 'Une idée à découvrir', heading: hook, body: introduction[0], title }]
  for (const body of introduction.slice(1)) slides.push({ kind: 'detail', tag: 'L’essentiel', heading: 'Pour commencer.', body })
  const sections = [
    { tag: 'Le mécanisme', heading: 'Comment ça marche ?', color: 'mint' },
    { tag: 'La portée', heading: 'Pourquoi c’est important ?', color: 'blue' },
    { tag: 'La postérité', heading: 'Ce que ça change.', color: 'pink' },
  ]
  points.forEach((value, i) => {
    const chunks = splitTikTokText(value)
    chunks.forEach((body, j) => slides.push({
      kind: 'detail', ...sections[i], body,
      tag: sections[i].tag + (chunks.length > 1 ? ` · ${j + 1}/${chunks.length}` : ''),
      caption: i === 0 && j === chunks.length - 1 ? caption : undefined,
    }))
  })
  for (const body of splitTikTokText(anecdote)) slides.push({ kind: 'memory', tag: 'Le détail à raconter', heading: 'Tu t’en souviendras.', body, color: 'lavender' })
  slides.push({
    kind: 'memo', tag: 'À sauvegarder', heading: 'L’essentiel à garder.',
    items: points.map(value => [...frenchSentences.segment(value)][0].segment.trim()),
    reference, sourceUrl,
  })
  return slides
}

export function drawPageBadge(context, label, { x, y, width, height, size = 28, family = 'Arial, sans-serif' }) {
  context.save()
  context.beginPath()
  context.roundRect(x, y, width, height, height / 2)
  context.fillStyle = palette.ink
  context.fill()
  context.font = `700 ${size}px ${family}`
  context.textAlign = 'left'
  context.textBaseline = 'alphabetic'
  const metrics = context.measureText(label)
  const left = metrics.actualBoundingBoxLeft ?? 0
  const right = metrics.actualBoundingBoxRight ?? metrics.width
  const ascent = metrics.actualBoundingBoxAscent ?? size * .8
  const descent = metrics.actualBoundingBoxDescent ?? size * .2
  context.fillStyle = palette.paper
  context.fillText(label, x + (width + left - right) / 2, y + (height + ascent - descent) / 2)
  context.restore()
}

(() => {
  if (typeof document === 'undefined') return
  const trigger = document.querySelector('[data-instagram]')
  const tiktokTrigger = document.querySelector('[data-tiktok]')
  const dialog = document.querySelector('.instagram-dialog')
  const article = document.querySelector('[data-fiche-number]')
  if (!trigger || !dialog?.showModal || !article) return

  const width = 1080
  let height = 1350
  const margin = 72
  let serif = '"Cormorant Garamond", Georgia, serif'
  let sans = '"Plus Jakarta Sans", Arial, sans-serif'
  const colors = {
    ...palette, purple: palette.ink, lavender: '#e7deeb',
    mint: '#eee8df', blue: '#e7deeb', pink: '#f3e7dd',
    yellow: palette.apricot, cream: '#f3e7dd',
  }
  const instagramDescriptions = ['L’essentiel', 'Le mécanisme', 'La portée', 'La postérité', 'L’anecdote', 'À retenir']
  let descriptions = instagramDescriptions
  let activeText
  let opener = trigger
  const cache = new Map()
  const status = dialog.querySelector('.instagram-status')
  const preview = dialog.querySelector('.instagram-preview')
  const image = preview.querySelector('img')
  const label = preview.querySelector('[data-slide-label]')
  const transcript = preview.querySelector('[data-slide-text]')
  const download = preview.querySelector('[data-download]')
  const zip = preview.querySelector('[data-zip]')
  const share = preview.querySelector('[data-share]')
  const text = selector => article.querySelector(selector).textContent.trim()
  const number = article.dataset.ficheNumber
  const domain = article.dataset.ficheDomain
  const title = text('h1')
  const intro = text('.lead > p')
  const points = [...article.querySelectorAll('.key-points li')].map(item => {
    const heading = item.querySelector('strong').textContent.trim()
    return item.textContent.trim().slice(heading.length).trim()
  })
  const anecdote = text('.anecdote p')
  const reference = text('.reference a')
  const sourceUrl = article.querySelector('.reference a').href
  const segmenter = new Intl.Segmenter('fr', { granularity: 'sentence' })
  const sentences = value => [...segmenter.segment(value)].map(item => item.segment.trim())
  const summaries = points.map(value => sentences(value)[0])
  const slideText = [
    `${title}. ${intro}`,
    `${title}. Mécanisme. ${points[0]} ${text('.sketch figcaption span')}`,
    `${title}. Portée. ${points[1]}`,
    `${title}. Postérité. ${points[2]}`,
    `${title}. ${anecdote} Pour aller plus loin : ${reference}. ${sourceUrl}`,
    `${title}. ${summaries.join(' ')} Référence : ${reference}. ${sourceUrl}`,
  ]
  const tiktokSlides = buildTikTokSlides({ title, intro, points, anecdote, reference, sourceUrl, caption: text('.sketch figcaption span') })
  let images
  let index = 0
  let generating = false

  function font(context, size, family = sans, weight = 700) {
    context.font = `${weight} ${size}px ${family}`
  }

  function write(context, value, x, y, size, color = colors.ink, weight = 700, family = sans) {
    font(context, size, family, weight)
    context.fillStyle = color
    context.fillText(value, x, y)
  }

  function wrap(context, value, maxWidth) {
    const lines = []
    let line = ''
    for (const word of value.split(/\s+/)) {
      const candidate = line ? line + ' ' + word : word
      if (context.measureText(candidate).width <= maxWidth) {
        line = candidate
        continue
      }
      if (line) lines.push(line)
      line = ''
      for (const char of word) {
        if (line && context.measureText(line + char).width > maxWidth) {
          lines.push(line)
          line = ''
        }
        line += char
      }
    }
    if (line) lines.push(line)
    return lines
  }

  function rounded(context, fill, x, y, w, h, radius = 36, stroke) {
    context.beginPath()
    context.roundRect(x, y, w, h, radius)
    if (fill) {
      context.fillStyle = fill
      context.fill()
    }
    if (stroke) {
      context.strokeStyle = stroke
      context.lineWidth = 4
      context.stroke()
    }
  }

  function paragraph(context, value, box, style = {}) {
    const { size: preferred = 44, minSize = 30, weight = 600, leading = 1.32, color = colors.ink, family = sans } = style
    for (let size = preferred; size >= minSize; size--) {
      font(context, size, family, weight)
      const lines = wrap(context, value, box.width)
      const step = size * leading
      if ((lines.length - 1) * step + size * 1.2 > box.height) continue
      lines.forEach((value, i) => {
        const y = box.y + i * step
        write(context, value, box.x, y, size, color, weight, family)
      })
      return { size, height: (lines.length - 1) * step + size * 1.2, lines }
    }
    throw new Error('Le texte ne tient pas dans l’image.')
  }

  // Les deux formats partagent la même composition, adaptée à leur zone de lecture.
  function editorialBase(context, offset, total, isTikTok, dark) {
    context.textBaseline = 'top'
    context.fillStyle = dark ? colors.ink : colors.paper
    context.fillRect(0, 0, width, height)
    const x = isTikTok ? 88 : margin
    const y = isTikTok ? 170 : 62
    const foreground = dark ? colors.paper : colors.ink
    drawLogo(context, x, y, 100, foreground)
    write(context, 'LA CURIOSITÉ, AU QUOTIDIEN', x + 126, y + 20, 21, foreground, 600)
    const footer = isTikTok ? 1570 : 1220
    context.fillStyle = dark ? '#65506f' : colors.line
    context.fillRect(x, footer - 24, isTikTok ? 808 : 936, 1)
    write(context, 'Une idée à transmettre.', x, footer + 16, 25, foreground, 500)
    drawPageBadge(context, `${offset + 1} / ${total}`, {
      x: (isTikTok ? 896 : 1008) - 144, y: footer,
      width: 144, height: 62, size: 28, family: sans,
    })
    // Un contour sur fond sombre conserve une capsule visible et la même géométrie.
    if (dark) {
      context.beginPath()
      context.roundRect((isTikTok ? 896 : 1008) - 144, footer, 144, 62, 31)
      context.strokeStyle = '#a08baa'
      context.lineWidth = 1
      context.stroke()
    }
  }

  function topicIllustration(context, sketch, x, y, w, h) {
    context.save()
    context.translate(x, y)
    context.scale(w / 800, h / 260)
    rounded(context, colors.mint, 0, 0, 800, 260, 42)
    const topic = normalizeTopic(title)
    if (/pangee|derive des continents/.test(topic)) {
      write(context, 'Un seul ensemble', 38, 22, 27)
      write(context, 'Des blocs séparés', 440, 22, 27)
      const land = new Path2D('M18 5Q48 -8 68 20L87 29Q105 57 73 78L68 108Q30 123 15 91L-2 62Q-9 24 18 5Z')
      const drawLand = (cx, cy, scale, angle) => {
        context.save()
        context.translate(cx, cy)
        context.rotate(angle)
        context.scale(scale, scale)
        context.fillStyle = colors.purple
        context.fill(land)
        context.restore()
      }
      drawLand(117, 87, 1.12, -.1)
      drawLand(192, 105, .78, .35)
      drawLand(91, 123, .66, -.5)
      drawLand(455, 85, .55, -.3)
      drawLand(548, 108, .66, .1)
      drawLand(650, 66, .5, .4)
      drawLand(690, 170, .39, -.3)
      drawLand(455, 177, .38, .4)
      write(context, 'Schéma simplifié', 305, 224, 22, colors.purple, 500)
    } else if (topic.includes('babbage')) {
      write(context, 'Des additions répétées', 38, 22, 29)
      for (const [cx, cy, radius] of [[380, 151, 59], [502, 151, 59]]) {
        context.strokeStyle = colors.purple
        context.lineWidth = 6
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6
          context.beginPath()
          context.moveTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius)
          context.lineTo(cx + Math.cos(a) * (radius + 14), cy + Math.sin(a) * (radius + 14))
          context.stroke()
        }
        context.beginPath()
        context.arc(cx, cy, radius, 0, Math.PI * 2)
        context.stroke()
        context.beginPath()
        context.arc(cx, cy, 15, 0, Math.PI * 2)
        context.stroke()
      }
      write(context, '1  4  9  16', 39, 126, 40)
      write(context, '+', 656, 104, 76, colors.purple)
    } else if (topic.includes('kessler')) {
      write(context, 'Des fragments en orbite', 38, 22, 29)
      context.strokeStyle = colors.purple
      context.lineWidth = 4
      context.beginPath()
      context.ellipse(414, 154, 256, 69, -.13, 0, Math.PI * 2)
      context.stroke()
      context.fillStyle = colors.apricot
      context.beginPath()
      context.arc(414, 154, 48, 0, Math.PI * 2)
      context.fill()
      for (let i = 0; i < 14; i++) {
        const a = i * Math.PI * 2 / 14
        rounded(context, colors.purple, 414 + Math.cos(a) * 254, 154 + Math.sin(a) * 70, 9 + i % 3 * 3, 10, 2)
      }
    } else {
      context.drawImage(sketch, 260, 26, 280, 224)
    }
    context.restore()
  }

  function editorialCard(context, sketch, slide, offset, total, isTikTok) {
    const dark = slide.kind === 'cover' || slide.kind === 'memory'
    editorialBase(context, offset, total, isTikTok, dark)
    const x = isTikTok ? 88 : margin
    const w = isTikTok ? 808 : 936
    const foreground = dark ? colors.paper : colors.ink
    const tagY = isTikTok ? 285 : 156
    const titleY = isTikTok ? 386 : 246
    write(context, slide.tag.toLocaleUpperCase('fr'), x, tagY, 24, dark ? colors.apricot : colors.muted, 700)
    const heading = slide.kind === 'cover' && !isTikTok ? title : slide.heading
    paragraph(context, heading, { x, y: titleY, width: w, height: isTikTok ? 330 : 245 }, {
      size: isTikTok ? 104 : 110, minSize: isTikTok ? 60 : 54,
      weight: 700, family: serif, leading: .99, color: foreground,
    })
    if (slide.kind === 'memo') {
      const start = isTikTok ? 727 : 516
      const step = isTikTok ? 205 : 184
      slide.items.forEach((value, i) => {
        const y = start + i * step
        write(context, `0${i + 1}`, x, y + 4, 33, colors.ink, 700, serif)
        context.fillStyle = colors.apricot
        context.fillRect(x + 62, y + 3, 5, step - 33)
        paragraph(context, value, { x: x + 96, y, width: w - 100, height: step - 30 }, {
          size: isTikTok ? 36 : 35, minSize: 25, weight: 500, leading: 1.24,
        })
      })
      write(context, 'POUR ALLER PLUS LOIN', x, isTikTok ? 1400 : 1092, 22, colors.muted)
      paragraph(context, slide.reference, { x, y: isTikTok ? 1450 : 1133, width: w, height: isTikTok ? 90 : 65 }, {
        size: 27, minSize: 22, weight: 500, leading: 1.16,
      })
      return
    }
    if (slide.kind === 'cover') {
      if (isTikTok) paragraph(context, title, { x, y: 757, width: w, height: 93 }, {
        size: 32, minSize: 27, weight: 500, color: colors.paper, leading: 1.15,
      })
      topicIllustration(context, sketch, x, isTikTok ? 889 : 525, w, isTikTok ? 240 : 212)
      const bodyY = isTikTok ? 1172 : 780
      rounded(context, colors.paper, x, bodyY, w, isTikTok ? 360 : 375, 24)
      paragraph(context, slide.body, { x: x + 34, y: bodyY + 36, width: w - 68, height: isTikTok ? 287 : 302 }, {
        size: isTikTok ? 47 : 43, minSize: 30, weight: 500, leading: 1.3,
      })
      return
    }
    const bodyY = isTikTok ? 770 : 556
    paragraph(context, slide.body, { x, y: bodyY, width: w, height: isTikTok ? 425 : 375 }, {
      size: isTikTok ? 56 : 49, minSize: isTikTok ? 35 : 31,
      leading: 1.32, weight: 500, color: foreground,
    })
    const visualY = isTikTok ? 1260 : 994
    if (slide.kind === 'memory') {
      context.fillStyle = colors.apricot
      context.fillRect(x, visualY, 64, 5)
      if (slide.reference) paragraph(context, slide.reference, {
        x, y: visualY + 38, width: w, height: isTikTok ? 160 : 120,
      }, { size: 28, minSize: 23, color: colors.paper, weight: 500, leading: 1.22 })
      else write(context, 'Le savoir se transmet.', x, visualY + 58, 46, colors.apricot, 700, serif)
    } else if (slide.caption) {
      rounded(context, colors.lavender, x, visualY, 230, isTikTok ? 220 : 170, 22)
      context.drawImage(sketch, x + 25, visualY + 8, 180, 144)
      paragraph(context, slide.caption, { x: x + 270, y: visualY + 15, width: w - 270, height: isTikTok ? 210 : 160 }, {
        size: 30, minSize: 25, weight: 500, leading: 1.25,
      })
    } else topicIllustration(context, sketch, x, visualY, w, isTikTok ? 245 : 170)
  }

  async function loadSketch() {
    const svg = article.querySelector('.sketch svg').cloneNode(true)
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    svg.setAttribute('stroke', colors.purple)
    const illustration = new Image()
    illustration.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML)
    await illustration.decode()
    return illustration
  }

  async function renderSlides(format) {
    height = format === 'tiktok' ? 1920 : 1350
    const fonts = Promise.allSettled([
      document.fonts.load(`700 100px ${serif}`),
      ...[500, 600, 700, 800].map(weight => document.fonts.load(`${weight} 40px ${sans}`)),
    ])
    let timer
    const loaded = await Promise.race([
      fonts,
      new Promise(resolve => { timer = setTimeout(() => resolve(null), 4000) }),
    ])
    clearTimeout(timer)
    if (!loaded || loaded.some(result => result.status === 'rejected')) {
      // Une police système garde tout le carrousel cohérent si les polices distantes tardent.
      sans = 'Arial, sans-serif'
      serif = 'Georgia, serif'
    }
    const sketch = await loadSketch()
    const instagramSlides = [
      { kind: 'cover', tag: domain, body: intro },
      ...points.map((body, i) => ({
        kind: 'detail', tag: ['Le mécanisme', 'La portée', 'La postérité'][i],
        heading: ['Comment ça marche ?', 'Pourquoi c’est important ?', 'Ce que ça change.'][i],
        body, caption: i === 0 ? text('.sketch figcaption span') : undefined,
      })),
      { kind: 'memory', tag: 'Le détail à raconter', heading: 'Une histoire à retenir.', body: anecdote, reference },
      { kind: 'memo', tag: 'Le mémo QG', heading: 'Une idée à transmettre.', items: summaries, reference },
    ]
    const slides = format === 'tiktok' ? tiktokSlides : instagramSlides
    const draw = slides.map((slide, i) => (context, sketch) => editorialCard(context, sketch, slide, i, slides.length, format === 'tiktok'))
    const files = []
    for (const [offset, render] of draw.entries()) {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      render(canvas.getContext('2d'), sketch)
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw new Error('Le navigateur ne peut pas exporter cette image.')
      files.push(new File([blob], `qg-${number}-${format}-${String(offset + 1).padStart(2, '0')}.png`, { type: 'image/png' }))
    }
    return files
  }

  function crc32(bytes) {
    let crc = 0xffffffff
    for (const byte of bytes) {
      crc ^= byte
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    return (crc ^ 0xffffffff) >>> 0
  }

  // ZIP sans compression : les PNG sont déjà compressés.
  async function createZip(files) {
    const local = []
    const directory = []
    let offset = 0
    let directorySize = 0
    for (const file of files) {
      const name = new TextEncoder().encode(file.name)
      const data = new Uint8Array(await file.arrayBuffer())
      const checksum = crc32(data)
      const header = new DataView(new ArrayBuffer(30))
      header.setUint32(0, 0x04034b50, true)
      header.setUint16(4, 20, true)
      header.setUint16(12, 0x21, true)
      header.setUint32(14, checksum, true)
      header.setUint32(18, data.length, true)
      header.setUint32(22, data.length, true)
      header.setUint16(26, name.length, true)

      const entry = new DataView(new ArrayBuffer(46))
      entry.setUint32(0, 0x02014b50, true)
      entry.setUint16(4, 20, true)
      new Uint8Array(entry.buffer, 6, 26).set(new Uint8Array(header.buffer, 4, 26))
      entry.setUint32(42, offset, true)
      local.push(header.buffer, name, data)
      directory.push(entry.buffer, name)
      offset += header.byteLength + name.length + data.length
      directorySize += entry.byteLength + name.length
    }
    const end = new DataView(new ArrayBuffer(22))
    end.setUint32(0, 0x06054b50, true)
    end.setUint16(8, files.length, true)
    end.setUint16(10, files.length, true)
    end.setUint32(12, directorySize, true)
    end.setUint32(16, offset, true)
    return new Blob([...local, ...directory, end.buffer], { type: 'application/zip' })
  }

  function showSlide(nextIndex) {
    index = (nextIndex + images.length) % images.length
    const slide = images[index]
    image.src = slide.url
    image.alt = `${descriptions[index]} · ${title}`
    label.textContent = `${index + 1} / ${images.length} · ${descriptions[index]}`
    transcript.textContent = activeText[index]
    download.href = slide.url
    download.download = slide.file.name
  }

  async function openExport(format, button) {
    if (generating) return
    opener = button
    const isTikTok = format === 'tiktok'
    descriptions = isTikTok ? tiktokSlides.map(slide => slide.tag) : instagramDescriptions
    activeText = isTikTok ? tiktokSlides.map(slide => [slide.heading, slide.body, ...(slide.items ?? []), slide.caption, slide.reference, slide.sourceUrl].filter(Boolean).join(' ')) : slideText
    dialog.querySelector('#instagram-title').textContent = isTikTok ? 'Diaporama TikTok' : 'Carrousel Instagram'
    dialog.querySelector('[data-export-details]').textContent = `${descriptions.length} cartes · PNG · 1080 × ${isTikTok ? 1920 : 1350} px`
    image.height = isTikTok ? 1920 : 1350
    preview.hidden = true
    status.textContent = ''
    dialog.showModal()
    const display = entry => {
      images = entry.images
      zip.href = entry.zipUrl
      zip.download = `qg-${number}-${format}.zip`
      zip.textContent = `Télécharger les ${images.length} (ZIP)`
      share.textContent = `Partager les ${images.length} images`
      share.hidden = !navigator.canShare?.({ files: images.map(slide => slide.file) })
      showSlide(0)
      status.textContent = ''
      preview.hidden = false
    }
    if (cache.has(format)) {
      display(cache.get(format))
      return
    }
    generating = true
    trigger.disabled = true
    if (tiktokTrigger) tiktokTrigger.disabled = true
    status.textContent = isTikTok ? 'Préparation des cartes TikTok…' : 'Préparation des cartes QG…'
    try {
      const files = await renderSlides(format)
      const entry = {
        images: files.map(file => ({ file, url: URL.createObjectURL(file) })),
        zipUrl: URL.createObjectURL(await createZip(files)),
      }
      cache.set(format, entry)
      display(entry)
    } catch {
      status.textContent = 'L’export a échoué. Ferme cette fenêtre et réessaie.'
    } finally {
      generating = false
      trigger.disabled = false
      if (tiktokTrigger) tiktokTrigger.disabled = false
    }
  }
  trigger.addEventListener('click', () => openExport('instagram', trigger))
  tiktokTrigger?.addEventListener('click', () => openExport('tiktok', tiktokTrigger))
  dialog.addEventListener('close', () => opener.focus())
  preview.querySelector('[data-previous]').addEventListener('click', () => showSlide(index - 1))
  preview.querySelector('[data-next]').addEventListener('click', () => showSlide(index + 1))
  share.addEventListener('click', async () => {
    try {
      await navigator.share({ files: images.map(slide => slide.file) })
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = 'Le partage a échoué. Tu peux télécharger les images.'
    }
  })
  trigger.hidden = false
  if (tiktokTrigger) tiktokTrigger.hidden = false
})()
