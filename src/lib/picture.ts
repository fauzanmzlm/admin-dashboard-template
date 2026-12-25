const PAD = 24

/** Draws words where the browser put them, so the page's own font is kept. */
function words(ctx: CanvasRenderingContext2D, node: Text, x0: number, y0: number, style: CSSStyleDeclaration, colour: string) {
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  ctx.fillStyle = colour
  const range = document.createRange()
  for (const found of node.data.matchAll(/\S+/g)) {
    range.setStart(node, found.index)
    range.setEnd(node, found.index + found[0].length)
    const box = range.getBoundingClientRect()
    if (!box.width) continue
    const size = ctx.measureText(found[0])
    const [up, down] = [size.fontBoundingBoxAscent, size.fontBoundingBoxDescent]
    ctx.save()
    if (box.height > box.width && box.height > (up + down) * 1.6) {
      // A name written up the side of a chart.
      ctx.translate(box.left - x0 + (box.width + up - down) / 2, box.bottom - y0)
      ctx.rotate(-Math.PI / 2)
      ctx.fillText(found[0], 0, 0)
    } else ctx.fillText(found[0], box.left - x0, box.top - y0 + (box.height - up - down) / 2 + up)
    ctx.restore()
  }
}

const looks = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'visibility', 'transform', 'transform-origin', 'transform-box']

/** The shapes of an SVG, with the theme's colours written into them. */
async function shapes(svg: SVGSVGElement) {
  const box = svg.getBoundingClientRect()
  const copy = svg.cloneNode(true) as SVGSVGElement
  const [from, to] = [[svg, ...svg.querySelectorAll('*')], [copy, ...copy.querySelectorAll('*')]]
  for (const [i, el] of from.entries()) {
    const style = getComputedStyle(el)
    const twin = to[i] as SVGElement
    if (el.matches('.recharts-tooltip-cursor, .recharts-active-dot')) twin.setAttribute('data-pointing', '')
    twin.removeAttribute('class')
    for (const look of looks) if (i || !look.startsWith('transform')) twin.style.setProperty(look, style.getPropertyValue(look))
  }
  // Names are drawn later with the page's font. What shows only while pointing is left out.
  for (const el of copy.querySelectorAll('text, [data-pointing]')) el.remove()
  copy.setAttribute('width', String(box.width))
  copy.setAttribute('height', String(box.height))
  // A ring that starts at the top is turned with CSS, and so is a chart that reads from the right.
  const matrix = new DOMMatrix(getComputedStyle(svg).transform)
  const size = { w: svg.clientWidth || box.width, h: svg.clientHeight || box.height }
  copy.setAttribute('width', String(size.w * 2))
  copy.setAttribute('height', String(size.h * 2))
  if (!copy.hasAttribute('viewBox')) copy.setAttribute('viewBox', `0 0 ${size.w} ${size.h}`)
  const image = new Image()
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`
  await image.decode()
  return { image, box, matrix, size }
}

/** Draws part of the page, with its colours and font, twice as sharp as the screen. Mark anything to leave out with data-no-picture. */
export async function pictureOf(el: HTMLElement, title: string) {
  await document.fonts.ready
  const area = el.getBoundingClientRect()
  const style = getComputedStyle(el)
  const colour = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const top = PAD + 34
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil((area.width + PAD * 2) * 2)
  canvas.height = Math.ceil((area.height + top + PAD) * 2)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('No canvas')
  ctx.scale(2, 2)
  ctx.fillStyle = colour('--panel')
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = colour('--ink')
  ctx.font = `560 16px ${style.fontFamily}`
  const rtl = style.direction === 'rtl'
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.fillText(title, rtl ? canvas.width / 2 - PAD : PAD, PAD + 14)
  ctx.textAlign = 'left'
  ctx.direction = 'ltr'
  const [x0, y0] = [area.left - PAD, area.top - top]

  const draw = async (node: Element) => {
    if (node instanceof HTMLElement && node.dataset.noPicture !== undefined) return
    const css = getComputedStyle(node)
    const box = node.getBoundingClientRect()
    // Text for screen readers is one pixel wide.
    if (css.visibility === 'hidden' || css.display === 'none' || (css.position === 'absolute' && box.width <= 1)) return
    ctx.save()
    ctx.globalAlpha *= Number(css.opacity)
    if (node instanceof SVGSVGElement) {
      const { image, matrix, size } = await shapes(node)
      ctx.save()
      ctx.translate(box.left - x0 + box.width / 2, box.top - y0 + box.height / 2)
      ctx.transform(matrix.a, matrix.b, matrix.c, matrix.d, 0, 0)
      ctx.drawImage(image, -size.w / 2, -size.h / 2, size.w, size.h)
      ctx.restore()
      for (const text of node.querySelectorAll('text')) {
        const look = getComputedStyle(text)
        const walk = document.createTreeWalker(text, NodeFilter.SHOW_TEXT)
        while (walk.nextNode()) words(ctx, walk.currentNode as Text, x0, y0, look, look.fill)
      }
    } else {
      const rect = [box.left - x0, box.top - y0, box.width, box.height] as const
      ctx.beginPath()
      ctx.roundRect(...rect, Math.min(Number.parseFloat(css.borderTopLeftRadius) || 0, box.width / 2, box.height / 2))
      ctx.fillStyle = css.backgroundColor
      ctx.fill()
      const line = Number.parseFloat(css.borderTopWidth)
      if (line && Number.parseFloat(css.borderLeftWidth)) {
        ctx.strokeStyle = css.borderTopColor
        ctx.lineWidth = line
        ctx.strokeRect(rect[0] + line / 2, rect[1] + line / 2, rect[2] - line, rect[3] - line)
      } else if (line) {
        ctx.strokeStyle = css.borderTopColor
        ctx.lineWidth = line
        ctx.setLineDash(css.borderTopStyle === 'dashed' ? [4, 3] : [])
        ctx.beginPath()
        ctx.moveTo(rect[0], rect[1] + line / 2)
        ctx.lineTo(rect[0] + rect[2], rect[1] + line / 2)
        ctx.stroke()
        ctx.setLineDash([])
      }
      if (css.overflowX !== 'visible') {
        ctx.beginPath()
        ctx.rect(...rect)
        ctx.clip()
      }
      for (const child of node.childNodes) {
        if (child instanceof Text) words(ctx, child, x0, y0, css, css.color)
        else if (child instanceof Element) await draw(child)
      }
    }
    ctx.restore()
  }
  await draw(el)
  return new Promise<Blob>((done, fail) => canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('No picture'))), 'image/png'))
}
