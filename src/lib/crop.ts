/** Where a picture sits behind its frame. Distances are in widths of the frame, from its middle. */
export type Crop = { x: number; y: number; zoom: number; /** Quarter turns. */ turn: number }
export type Size = { width: number; height: number }
export const middle: Crop = { x: 0, y: 0, zoom: 1, turn: 0 }

/** How big one pixel of the picture is, in widths of the frame, so that it always covers it. */
export function scaleOf(picture: Size, ratio: number, { zoom, turn }: Crop) {
  const [w, h] = turn % 2 ? [picture.height, picture.width] : [picture.width, picture.height]
  return { scale: Math.max(1 / w, 1 / ratio / h) * zoom, w, h }
}

/** Keeps the frame filled, however far someone drags. */
export function hold(picture: Size, ratio: number, crop: Crop): Crop {
  const { scale, w, h } = scaleOf(picture, ratio, crop)
  const most = (size: number, frame: number) => Math.max(0, (size * scale - frame) / 2)
  const keep = (n: number, m: number) => Math.min(m, Math.max(-m, n)) || 0
  return { ...crop, x: keep(crop.x, most(w, 1)), y: keep(crop.y, most(h, 1 / ratio)) }
}

/** Draws what the frame shows into a new picture. */
export async function cut(image: HTMLImageElement, ratio: number, crop: Crop, width: number, type = 'image/jpeg'): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = Math.round(width / ratio)
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('This browser cannot draw pictures')
  const { scale } = scaleOf({ width: image.naturalWidth, height: image.naturalHeight }, ratio, crop)
  pen.imageSmoothingQuality = 'high'
  pen.translate(width / 2 + crop.x * width, canvas.height / 2 + crop.y * width)
  pen.rotate((crop.turn * Math.PI) / 2)
  pen.scale(scale * width, scale * width)
  pen.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2)
  return new Promise((done, fail) => canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('The picture could not be made'))), type, 0.9))
}
