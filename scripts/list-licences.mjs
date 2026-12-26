// Writes THIRD-PARTY.json: every package the built app uses, with its licence. The guide shows it.
// Run it with `npm run licences` after you add or update a package.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const fine = /^(MIT|ISC|0BSD|BSD|BSD-[23]-Clause|Apache-2\.0|OFL-1\.1|PSF-2\.0|MIT AND ISC AND BSD-3-Clause|\(MIT AND Zlib\)|\(MIT OR [\w.-]+\))$/
const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const found = new Map()
/** Looks where Node would: beside the package that asks, then in each folder above. */
function find(name, from) {
  for (let at = from; ; at = dirname(at)) {
    const path = join(at, 'node_modules', name, 'package.json')
    if (existsSync(path)) return path
    if (at === dirname(at)) return
  }
}
function visit(name, from) {
  const path = find(name, from)
  if (!path || found.has(path)) return
  const p = read(path)
  found.set(path, { name, version: p.version, licence: p.license ?? 'Unknown', url: `https://www.npmjs.com/package/${name}` })
  for (const next of Object.keys(p.dependencies ?? {})) visit(next, dirname(path))
}
for (const name of Object.keys(read('package.json').dependencies)) visit(name, process.cwd())
const list = [...found.values()].filter((p) => !p.name.startsWith('@types/')).sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version))
writeFileSync('THIRD-PARTY.json', `${JSON.stringify(list, null, 1)}\n`)
const odd = list.filter((p) => !fine.test(p.licence))
console.log(`${list.length} packages. ${odd.length ? `Check these: ${odd.map((p) => `${p.name} (${p.licence})`).join(', ')}` : 'All of them allow resale inside a product.'}`)
process.exitCode = odd.length ? 1 : 0
