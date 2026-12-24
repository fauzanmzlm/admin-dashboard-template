/**
 * Cuts one example out of its file, with only the imports and helpers it uses.
 * The code people copy is the code that runs, so the two can't drift apart.
 */
export function snippet(source: string, name: string) {
  const imports = source.match(/^import [\s\S]*?from '[^']+'$/gm) ?? []
  const body = source.slice(imports.reduce((end, i) => Math.max(end, source.indexOf(i) + i.length), 0))
  const blocks = body
    .split(/\n(?=(?:export )?(?:const|(?:async )?function|type) )/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((code) => ({ code, name: /^(?:export )?(?:const|(?:async )?function|type) (\w+)/.exec(code)?.[1] ?? '' }))

  // The page's own types are never part of an example. Hyphens rule out class names such as text-ink.
  const uses = (code: string, word: string) => new RegExp(`(?<![-\\w])${word}(?![-\\w])`).test(code)
  const wanted = new Set([name])
  for (const found of wanted) {
    const block = blocks.find((b) => b.name === found)
    if (block) for (const b of blocks) if (b.name !== 'page' && uses(block.code, b.name)) wanted.add(b.name)
  }
  const kept = blocks.filter((b) => wanted.has(b.name)).map((b) => b.code)
  const code = kept.join('\n\n')

  const needed = imports.flatMap((line) => {
    const [, type = '', names, from] = /^import (type )?([\s\S]*?) from ('[^']+')$/.exec(line) ?? []
    if (!names || !from || from === "'../types'") return []
    const listed = /\{([\s\S]*)\}/.exec(names)?.[1]
    if (listed === undefined) return uses(code, names) ? [line] : []
    const used = listed.split(',').map((n) => n.trim()).filter((n) => n && uses(code, n.replace(/^type /, '')))
    return used.length ? [`import ${type}{ ${used.join(', ')} } from ${from}`] : []
  })
  return `${needed.join('\n')}${needed.length ? '\n\n' : ''}${code}`
}
