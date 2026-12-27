// Lists every text in tr() that a language in src/languages has no line for: npm run words
import { readdirSync, readFileSync } from 'node:fs'
import { parseSync } from 'vite'

/** Calls `see` for every part of the code in a file. */
function read(file, see) {
  const { program, errors } = parseSync(file, readFileSync(file, 'utf8'))
  if (errors.length) throw new Error(`${file}: ${errors[0].message}`)
  const walk = (part) => {
    if (!part || typeof part !== 'object') return
    if (part.type) see(part)
    for (const inside of Object.values(part).flat()) walk(inside)
  }
  walk(program)
}

/** The texts something can be: 'a', or both of on ? 'a' : 'b'. */
const texts = (part) =>
  part?.type === 'Literal' && typeof part.value === 'string' ? [part.value]
  : part?.type === 'TemplateLiteral' && !part.expressions.length ? [part.quasis[0].value.cooked]
  : part?.type === 'ConditionalExpression' ? [...texts(part.consequent), ...texts(part.alternate)]
  : []

const gaps = (text) => [...new Set(text.match(/\{\w+\}/g))].sort().join(' ')

const used = new Map()
for (const file of readdirSync('src', { recursive: true })) {
  if (!/\.tsx?$/.test(file) || file.startsWith('languages')) continue
  read(`src/${file}`, (part) => {
    if (part.type !== 'CallExpression' || part.callee.name !== 'tr') return
    for (const text of texts(part.arguments[0])) if (!used.has(text)) used.set(text, `src/${file}`)
  })
}

let wrong = 0
for (const file of readdirSync('src/languages').filter((f) => f.endsWith('.ts'))) {
  const lines = new Map()
  read(`src/languages/${file}`, (part) => {
    if (part.type === 'Property') lines.set(part.key.value ?? part.key.name, texts(part.value)[0] ?? '')
  })
  const missing = [...used].filter(([text]) => !lines.get(text))
  // {name} has to be in both, or the name goes missing on the screen.
  const uneven = [...lines].filter(([text, words]) => words && gaps(text) !== gaps(words))
  wrong += missing.length + uneven.length
  console.log(`src/languages/${file}: ${missing.length ? `${missing.length} missing` : 'nothing missing'} of ${used.size} texts`)
  for (const [text, from] of missing) console.log(`  ${JSON.stringify(text)}  ${from}`)
  for (const [text] of uneven) console.log(`  The {gaps} differ: ${JSON.stringify(text)}`)
}
process.exitCode = wrong ? 1 : 0
