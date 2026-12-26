/**
 * Draws the maps in src/demo/maps. You only need this to change their shape or detail.
 * Outlines come from Natural Earth, which is in the public domain.
 *
 *   npm install --no-save world-atlas topojson-client d3-geo
 *   node scripts/make-maps.mjs
 *
 * The states of Malaysia come from a larger file of Natural Earth, about 40 MB, which it downloads.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const need = createRequire(join(process.cwd(), 'x.js'))
const geo = await import(pathToFileURL(need.resolve('d3-geo')).href).catch(() => import('d3-geo'))
const { feature } = need('topojson-client')
const out = new URL('../src/demo/maps/', import.meta.url)
const atlas = (detail) => JSON.parse(readFileSync(need.resolve(`world-atlas/countries-${detail}.json`), 'utf8'))

function draw(name, detail, projection, [width, height], keep, digits) {
  const world = typeof detail === 'string' ? atlas(detail) : undefined
  const features = world ? feature(world, world.objects.countries).features : detail
  const path = geo.geoPath(projection.clipExtent([[0, 0], [width, height]])).digits(digits)
  const shapes = {}
  for (const f of features.filter(keep)) {
    const d = path(f)
    if (!d || path.centroid(f).some(Number.isNaN)) continue
    // Dots go in the middle of the largest piece, so Malaysia's sits on one side of the sea.
    const pieces = f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.map((coordinates) => ({ type: 'Polygon', coordinates })) : [f.geometry]
    const main = pieces.sort((a, b) => geo.geoArea(b) - geo.geoArea(a))[0]
    const [[left], [right]] = path.bounds(main)
    shapes[f.properties.name] = { d, at: path.centroid(main).map((n) => Math.round(n)), wide: Math.round(right - left) }
  }
  writeFileSync(new URL(`${name}.json`, out), `${JSON.stringify({ width, height, shapes })}\n`)
  console.log(name, Object.keys(shapes).length, 'countries')
}

const everywhere = (f) => f.properties.name !== 'Antarctica'
draw('world', '110m', geo.geoNaturalEarth1().scale(152).translate([385, 232]), [800, 400], everywhere, 1)
draw('asia', '50m', geo.geoMercator().center([116, 12]).scale(640).translate([280, 280]), [560, 560], everywhere, 0)
// The map people can move around. Its numbers must match the ones in src/lib/place.ts.
const states = await fetch('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson').then((r) => r.json())
const far = atlas('10m')
const neighbours = feature(far, far.objects.countries).features.filter((f) => !['Malaysia', 'Maldives', 'Spratly Is.'].includes(f.properties.name))
draw('malaysia', [...neighbours, ...states.features.filter((f) => f.properties.adm0_a3 === 'MYS')], geo.geoMercator().center([109.3, 4]).scale(2100).translate([550, 330]), [1100, 660], () => true, 1)
