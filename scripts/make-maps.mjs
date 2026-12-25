/**
 * Draws the maps in src/demo/maps. You only need this to change their shape or detail.
 * Outlines come from Natural Earth, which is in the public domain.
 *
 *   npm install --no-save world-atlas topojson-client d3-geo
 *   node scripts/make-maps.mjs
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
  const world = atlas(detail)
  const { features } = feature(world, world.objects.countries)
  const path = geo.geoPath(projection.clipExtent([[0, 0], [width, height]])).digits(digits)
  const shapes = {}
  for (const f of features.filter(keep)) {
    const d = path(f)
    if (!d || path.centroid(f).some(Number.isNaN)) continue
    // Dots go in the middle of the largest piece, so France's sits in Europe.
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
draw('europe', '50m', geo.geoConicConformal().parallels([40, 60]).rotate([-8, 0]).center([0, 52.5]).scale(870).translate([270, 290]), [560, 560], everywhere, 0)
draw('asia', '50m', geo.geoMercator().center([116, 12]).scale(640).translate([280, 280]), [560, 560], everywhere, 0)
// The map people can move around. Its numbers must match the ones in src/lib/place.ts.
draw('europe-wide', '50m', geo.geoConicConformal().parallels([40, 60]).rotate([-8, 0]).center([0, 52.5]).scale(870).translate([520, 310]), [1100, 660], everywhere, 1)
