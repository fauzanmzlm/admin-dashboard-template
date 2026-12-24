/** Colours as lightness (0 to 1), strength and hue, so one can change without the others. This is the OKLCH colour space. */
export type Lch = [light: number, chroma: number, hue: number]

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const toGamma = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)
const linear = (hex: string) => [1, 3, 5].map((i) => toLinear(Number.parseInt(hex.slice(i, i + 2), 16) / 255)) as [number, number, number]

export const isHex = (text: string) => /^#[\da-f]{6}$/i.test(text)

export function fromHex(hex: string): Lch {
  const [r, g, b] = linear(hex)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(x, y), (Math.atan2(y, x) * 180) / Math.PI]
}

/** Takes strength away until a screen can show the colour. */
export function toHex([light, chroma, hue]: Lch): string {
  const angle = (hue * Math.PI) / 180
  for (let c = chroma; ; c = Math.max(0, c - 0.004)) {
    const [x, y] = [c * Math.cos(angle), c * Math.sin(angle)]
    const l = (light + 0.3963377774 * x + 0.2158037573 * y) ** 3
    const m = (light - 0.1055613458 * x - 0.0638541728 * y) ** 3
    const s = (light - 0.0894841775 * x - 1.291485548 * y) ** 3
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    if (c === 0 || rgb.every((v) => v >= -0.0005 && v <= 1.0005)) return `#${rgb.map((v) => Math.round(toGamma(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join('')}`
  }
}

const brightness = (hex: string) => {
  const [r, g, b] = linear(hex)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** From 1 to 21. Text needs 4.5, and the edge of a control needs 3. */
export function contrast(a: string, b: string) {
  const [x, y] = [brightness(a), brightness(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/** Hue (0 to 360), strength and brightness (0 to 1), as the square in a colour picker uses them. */
export type Hsv = [hue: number, strength: number, brightness: number]
export function toHsv(hex: string): Hsv {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
  const [top, low] = [Math.max(r, g, b), Math.min(r, g, b)]
  const gap = top - low
  const hue = !gap ? 0 : top === r ? ((g - b) / gap + 6) % 6 : top === g ? (b - r) / gap + 2 : (r - g) / gap + 4
  return [hue * 60, top ? gap / top : 0, top]
}
export function hsvToHex([hue, strength, brightness]: Hsv) {
  const part = (n: number) => {
    const k = (n + hue / 60) % 6
    const v = brightness * (1 - strength * Math.max(0, Math.min(k, 4 - k, 1)))
    return Math.round(v * 255).toString(16).padStart(2, '0')
  }
  return `#${part(5)}${part(3)}${part(1)}`
}
