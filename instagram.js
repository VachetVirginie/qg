(() => {
  const trigger = document.querySelector('[data-instagram]')
  const dialog = document.querySelector('.instagram-dialog')
  const article = document.querySelector('[data-fiche-number]')
  if (!trigger || !dialog?.showModal || !article) return

  const width = 1080
  const height = 1350
  const margin = 72
  let serif = '"Cormorant Garamond", Georgia, serif'
  let sans = '"Plus Jakarta Sans", Arial, sans-serif'
  const colors = {
    ink: '#29143d', paper: '#fffdf7', purple: '#7040a0', lavender: '#ecdafa',
    mint: '#e3f2e7', blue: '#e3edfb', pink: '#fbe5ed', yellow: '#ffe78a', cream: '#fff5d9',
  }
  const descriptions = ['L’essentiel', 'Le mécanisme', 'La portée', 'La postérité', 'L’anecdote', 'À retenir']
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
    write(context, 'VACHETVIRGINIE.GITHUB.IO/QG', margin, 1253, 21, colors.purple)
    rounded(context, colors.purple, 864, 1228, 144, 65, 32)
    write(context, `${position} / ${descriptions.length}`, 891, 1241, 29, colors.paper)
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

  async function loadSketch() {
    const svg = article.querySelector('.sketch svg').cloneNode(true)
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    svg.setAttribute('stroke', colors.purple)
    const illustration = new Image()
    illustration.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML)
    await illustration.decode()
    return illustration
  }

  async function renderSlides() {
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
    const draw = [
      cover,
      (context, sketch) => detail(context, sketch, { position: 2, heading: 'Comment ça marche ?', value: points[0], tag: 'Le mécanisme', color: colors.mint, symbol: 'branches' }),
      (context, sketch) => detail(context, sketch, { position: 3, heading: 'Pourquoi c’est important ?', value: points[1], tag: 'La portée', color: colors.blue, symbol: 'target' }),
      (context, sketch) => detail(context, sketch, { position: 4, heading: 'Ce que ça change.', value: points[2], tag: 'La postérité', color: colors.pink, symbol: 'leaf' }),
      memory,
      recap,
    ]
    const files = []
    for (const [offset, render] of draw.entries()) {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      render(canvas.getContext('2d'), sketch)
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw new Error('Le navigateur ne peut pas exporter cette image.')
      files.push(new File([blob], `qg-${number}-0${offset + 1}.png`, { type: 'image/png' }))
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
    transcript.textContent = slideText[index]
    download.href = slide.url
    download.download = slide.file.name
  }

  trigger.addEventListener('click', async () => {
    dialog.showModal()
    if (images || generating) return
    generating = true
    status.textContent = 'Préparation des six cartes pastel…'
    try {
      const files = await renderSlides()
      zip.href = URL.createObjectURL(await createZip(files))
      zip.download = `qg-${number}-carrousel.zip`
      images = files.map(file => ({ file, url: URL.createObjectURL(file) }))
      share.hidden = !navigator.canShare?.({ files })
      showSlide(0)
      status.textContent = ''
      preview.hidden = false
    } catch {
      status.textContent = 'L’export a échoué. Ferme cette fenêtre et réessaie.'
    } finally {
      generating = false
    }
  })
  dialog.addEventListener('close', () => trigger.focus())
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
})()
