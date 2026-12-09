// Géométrie commune au logo SVG du site et aux PNG des carrousels.
export const palette = Object.freeze({
  ink: '#29143d', paper: '#f6f2ea', apricot: '#ffac78', muted: '#706278',
  lilac: '#c7b5d3', line: '#d9d0dd', white: '#fffdf7',
})

export const logoPaths = [
  'M65 10.36A40 40 0 1 0 73.28 16.72L61.97 28.03A24 24 0 1 1 57 24.22Z',
  'M48 62L84 96H61L36 72Z',
  'M174.64 25A40 40 0 1 0 180 45H140V61H157.89A24 24 0 1 1 160.78 33Z',
]

export const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 184 100" fill="currentColor" aria-hidden="true" focusable="false">${logoPaths.map(d => `<path d="${d}"/>`).join('')}</svg>`

export function drawLogo(context, x, y, width, color = palette.ink) {
  context.save()
  context.translate(x, y)
  context.scale(width / 184, width / 184)
  context.fillStyle = color
  for (const path of logoPaths) context.fill(new Path2D(path))
  context.restore()
}
