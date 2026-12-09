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
  context.fillStyle = '#7040a0'
  context.fill()
  context.font = `700 ${size}px ${family}`
  context.textAlign = 'left'
  context.textBaseline = 'alphabetic'
  const metrics = context.measureText(label)
  const left = metrics.actualBoundingBoxLeft ?? 0
  const right = metrics.actualBoundingBoxRight ?? metrics.width
  const ascent = metrics.actualBoundingBoxAscent ?? size * .8
  const descent = metrics.actualBoundingBoxDescent ?? size * .2
  context.fillStyle = '#fffdf7'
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
    ink: '#29143d', paper: '#fffdf7', purple: '#7040a0', lavender: '#ecdafa',
    mint: '#e3f2e7', blue: '#e3edfb', pink: '#fbe5ed', yellow: '#ffe78a', cream: '#fff5d9',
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
  const normalized = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr').replace(/[^\p{Letter}\p{Number}]/gu, '')
  const stopWords = new Set(['cette', 'celles', 'celui', 'comme', 'dans', 'depuis', 'leurs', 'notre', 'pour', 'selon', 'sujet', 'entre'])
  const keywords = new Set(title.split(/[^\p{Letter}\p{Number}]+/u).map(normalized).filter(word => word.length > 4 && !stopWords.has(word)))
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
    const { size: preferred = 44, minSize = 30, weight = 600, leading = 1.32, color = colors.ink, highlight = false } = style
    for (let size = preferred; size >= minSize; size--) {
      font(context, size, sans, weight)
      const lines = wrap(context, value, box.width)
      const step = size * leading
      if ((lines.length - 1) * step + size * 1.2 > box.height) continue
      lines.forEach((value, i) => {
        const y = box.y + i * step
        if (highlight) {
          let x = box.x
          for (const word of value.split(' ')) {
            const length = context.measureText(word).width
            if (keywords.has(normalized(word))) rounded(context, colors.yellow, x - 3, y + size * .15, length + 6, size * 1.03, 10)
            x += context.measureText(word + ' ').width
          }
        }
        write(context, value, box.x, y, size, color, weight)
      })
      return { size, height: (lines.length - 1) * step + size * 1.2, lines }
    }
    throw new Error('Le texte ne tient pas dans l’image.')
  }

  function pill(context, value, x, y, fill = colors.lavender, size = 27) {
    font(context, size)
    const w = context.measureText(value).width + 44
    rounded(context, fill, x, y, w, size + 27, 24)
    write(context, value, x + 22, y + 10, size)
    return w
  }

  function rays(context, x, y, scale = 1) {
    context.save()
    context.translate(x, y)
    context.scale(scale, scale)
    context.strokeStyle = '#e9b830'
    context.lineWidth = 10
    context.lineCap = 'round'
    for (const [a, b, c, d] of [[-25, -14, -48, -32], [-8, -31, -15, -59], [12, -30, 22, -56]]) {
      context.beginPath()
      context.moveTo(a, b)
      context.lineTo(c, d)
      context.stroke()
    }
    context.restore()
  }

  const icons = {
    book: ['M16 26Q42 12 64 28Q86 12 112 26V104Q87 91 64 107Q42 91 16 104Z', 'M64 28V107M28 37Q41 31 52 38M28 51Q41 45 52 52M28 65Q41 59 52 66M76 38Q89 31 101 37M76 52Q89 45 101 51M76 66Q89 59 101 65'],
    bulb: ['M43 83C43 72 26 65 26 46A38 38 0 0 1 102 46C102 65 85 72 85 83Z', 'M45 94H83M48 105H80M56 115H72M57 81V62L47 50M71 81V62L81 50'],
    target: ['M105 64A41 41 0 1 1 64 23M88 64A24 24 0 1 1 64 40', 'M64 64L108 20M88 20H108V40'],
    branches: ['M64 106V60M24 24L64 60L104 24', 'M24 16A8 8 0 1 1 24 32A8 8 0 1 1 24 16M104 16A8 8 0 1 1 104 32A8 8 0 1 1 104 16'],
    leaf: ['M30 98C17 46 53 18 105 19C108 68 89 106 38 94', 'M24 112L87 39M47 86L45 62M64 66L88 67'],
  }

  function icon(context, name, x, y, size, fill = colors.lavender) {
    context.save()
    context.translate(x, y)
    context.scale(size / 128, size / 128)
    context.lineJoin = 'round'
    context.lineCap = 'round'
    context.lineWidth = 4.5
    context.fillStyle = fill
    context.strokeStyle = colors.purple
    for (const [i, path] of icons[name].entries()) {
      const shape = new Path2D(path)
      if (i === 0) context.fill(shape)
      context.stroke(shape)
    }
    context.restore()
  }

  function base(context, position) {
    context.textBaseline = 'top'
    context.fillStyle = colors.paper
    context.fillRect(0, 0, width, height)
    context.save()
    context.fillStyle = colors.lavender
    context.beginPath()
    context.ellipse(20, 1318, 205, 132, -.25, 0, Math.PI * 2)
    context.ellipse(1080, 1285, 180, 145, .5, 0, Math.PI * 2)
    context.fill()
    context.restore()
    write(context, 'QG', margin, 48, 49, colors.purple, 700, serif)
    write(context, 'UNE IDÉE À RETENIR', 162, 65, 24, colors.purple)
    context.textAlign = 'right'
    write(context, `FICHE #${number}`, width - margin, 65, 23, colors.purple)
    context.textAlign = 'left'
    drawPageBadge(context, `${position} / ${descriptions.length}`, { x: 864, y: 1228, width: 144, height: 65, size: 29, family: sans })
  }

  function heading(context, value, y = 201, h = 213) {
    return paragraph(context, value, { x: margin, y, width: width - 2 * margin, height: h }, { size: 100, minSize: 51, leading: 1.09, weight: 800, highlight: true })
  }

  function cover(context, sketch) {
    base(context, 1)
    pill(context, domain, margin, 145)
    paragraph(context, title, { x: margin, y: 244, width: 936, height: 303 }, { size: 126, minSize: 56, weight: 800, leading: 1.09, highlight: true })
    rounded(context, colors.lavender, 386, 566, 430, 222, 100)
    icon(context, 'book', 164, 536, 286, colors.mint)
    context.drawImage(sketch, 501, 594, 185, 148)
    rays(context, 824, 586, 1.25)
    pill(context, 'L’essentiel en bref', margin, 830, colors.yellow, 30)
    rounded(context, colors.cream, margin, 913, 936, 282, 48)
    paragraph(context, intro, { x: 112, y: 948, width: 856, height: 210 }, { size: 44, minSize: 30, highlight: true })
  }

  function detail(context, sketch, { position, heading: label, value, tag, color, symbol }) {
    base(context, position)
    pill(context, tag, margin, 145, color)
    heading(context, label, 250, 212)
    paragraph(context, title, { x: margin + 4, y: 475, width: 932, height: 91 }, { size: 30, minSize: 26, color: colors.purple, weight: 600, leading: 1.2 })
    rounded(context, color, margin, 609, 936, 365, 46)
    paragraph(context, value, { x: 114, y: 650, width: 852, height: 283 }, { size: 48, minSize: 32, leading: 1.32, highlight: true })
    rays(context, 966, 602, .9)
    if (position === 2) {
      rounded(context, colors.lavender, 742, 1008, 266, 187, 48)
      context.drawImage(sketch, 790, 1030, 170, 136)
      paragraph(context, text('.sketch figcaption span'), { x: margin + 4, y: 1031, width: 618, height: 151 }, { size: 32, minSize: 27, color: colors.purple, weight: 600 })
    } else {
      icon(context, symbol, 781, 1003, 171, colors.lavender)
      write(context, 'Le point clé', margin + 4, 1022, 28, colors.purple)
      paragraph(context, sentences(value)[0], { x: margin + 4, y: 1072, width: 650, height: 135 }, { size: 30, minSize: 25, weight: 600, leading: 1.2 })
    }
  }

  function memory(context) {
    base(context, 5)
    pill(context, 'Pour s’en souvenir', margin, 145, colors.pink)
    heading(context, 'Le détail qui reste.', 250, 205)
    icon(context, 'bulb', 786, 417, 180, colors.yellow)
    rounded(context, colors.lavender, margin, 637, 936, 352, 46)
    paragraph(context, anecdote, { x: 114, y: 679, width: 852, height: 267 }, { size: 46, minSize: 32, highlight: true })
    pill(context, 'Pour aller plus loin', margin, 1032, colors.cream, 25)
    paragraph(context, reference, { x: margin + 4, y: 1101, width: 926, height: 95 }, { size: 29, minSize: 25, leading: 1.2, weight: 500 })
  }

  function recap(context) {
    base(context, 6)
    pill(context, 'Le mémo QG', margin, 145)
    heading(context, 'À retenir', 245, 124)
    paragraph(context, title, { x: margin + 4, y: 393, width: 930, height: 112 }, { size: 40, minSize: 30, leading: 1.2, highlight: true })
    const rows = [
      { label: 'Le mécanisme', color: colors.mint, icon: 'branches' },
      { label: 'La portée', color: colors.blue, icon: 'target' },
      { label: 'La postérité', color: colors.pink, icon: 'leaf' },
    ]
    rows.forEach((row, i) => {
      const y = 530 + i * 222
      rounded(context, row.color, margin, y, 936, 205, 38)
      icon(context, row.icon, 94, y + 33, 100, row.color)
      write(context, row.label, 218, y + 22, 30)
      paragraph(context, summaries[i], { x: 218, y: y + 68, width: 746, height: 125 }, { size: 31, minSize: 25, weight: 600, leading: 1.2, highlight: true })
    })
  }

  function tiktokBase(context, position) {
    context.textBaseline = 'top'
    context.fillStyle = colors.paper
    context.fillRect(0, 0, width, height)
    context.fillStyle = colors.lavender
    context.beginPath()
    context.ellipse(70, 1900, 360, 250, -.2, 0, Math.PI * 2)
    context.ellipse(1080, 1800, 250, 330, .4, 0, Math.PI * 2)
    context.fill()
    write(context, 'QG', 88, 174, 56, colors.purple, 700, serif)
    write(context, `FICHE #${number} · ${domain.toLocaleUpperCase('fr')}`, 188, 192, 25, colors.purple)
    drawPageBadge(context, `${position} / ${tiktokSlides.length}`, { x: 752, y: 170, width: 144, height: 62, family: sans })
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
      context.fillStyle = '#7696bd'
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

  function tiktokCard(context, sketch, slide, offset) {
    tiktokBase(context, offset + 1)
    const box = { x: 88, width: 808 }
    pill(context, slide.tag, box.x, 278, colors[slide.color] ?? colors.lavender, 28)
    paragraph(context, slide.heading, { ...box, y: 380, height: slide.kind === 'cover' ? 350 : 250 }, { size: 90, minSize: 58, weight: 800, leading: 1.12, highlight: true })
    if (slide.kind === 'memo') {
      slide.items.forEach((value, i) => {
        const y = 640 + i * 240
        const fill = [colors.mint, colors.blue, colors.pink][i]
        rounded(context, fill, box.x, y, box.width, 230, 36)
        write(context, ['Mécanisme', 'Portée', 'Postérité'][i], 118, y + 20, 28)
        paragraph(context, value, { x: 118, y: y + 67, width: 748, height: 153 }, { size: 36, minSize: 25, leading: 1.18, highlight: true })
      })
      paragraph(context, slide.reference, { x: box.x, y: 1371, width: box.width, height: 130 }, { size: 29, minSize: 25, weight: 500, leading: 1.2 })
      return
    }
    if (slide.kind === 'cover') {
      paragraph(context, title, { ...box, y: 755, height: 130 }, { size: 38, minSize: 30, color: colors.purple, leading: 1.2 })
      topicIllustration(context, sketch, box.x, 905, box.width, 235)
      rounded(context, colors.cream, box.x, 1170, box.width, 360, 40)
      paragraph(context, slide.body, { x: 122, y: 1205, width: 740, height: 290 }, { size: 48, minSize: 36, leading: 1.27, highlight: true })
      return
    }
    const fill = colors[slide.color] ?? colors.lavender
    rounded(context, fill, box.x, 706, box.width, 486, 44)
    paragraph(context, slide.body, { x: 126, y: 751, width: 732, height: 394 }, { size: 55, minSize: 38, leading: 1.3, highlight: true })
    if (slide.caption) {
      context.drawImage(sketch, 96, 1260, 260, 208)
      paragraph(context, slide.caption, { x: 407, y: 1265, width: 489, height: 238 }, { size: 35, minSize: 28, leading: 1.26, color: colors.purple })
    } else if (slide.kind === 'memory') {
      icon(context, 'bulb', 352, 1260, 230, colors.yellow)
      rays(context, 650, 1315, 1.1)
    } else {
      topicIllustration(context, sketch, box.x, 1253, box.width, 260)
    }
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
    const instagramDraw = [
      cover,
      (context, sketch) => detail(context, sketch, { position: 2, heading: 'Comment ça marche ?', value: points[0], tag: 'Le mécanisme', color: colors.mint, symbol: 'branches' }),
      (context, sketch) => detail(context, sketch, { position: 3, heading: 'Pourquoi c’est important ?', value: points[1], tag: 'La portée', color: colors.blue, symbol: 'target' }),
      (context, sketch) => detail(context, sketch, { position: 4, heading: 'Ce que ça change.', value: points[2], tag: 'La postérité', color: colors.pink, symbol: 'leaf' }),
      memory,
      recap,
    ]
    const draw = format === 'tiktok'
      ? tiktokSlides.map((slide, i) => (context, sketch) => tiktokCard(context, sketch, slide, i))
      : instagramDraw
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
    status.textContent = isTikTok ? 'Préparation des cartes TikTok…' : 'Préparation des six cartes pastel…'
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
