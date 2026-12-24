export type Piece = { text: string; kind?: 'word' | 'text' | 'note' | 'tag' | 'number' }

/** Finds comments, strings, tags, keywords and numbers. Enough for reading short examples in TypeScript, JSX, CSS or JSON. */
const parts = /((?<!:)\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(<\/?[A-Za-z][\w.]*|\/>)|\b(import|from|export|const|let|function|return|if|else|for|of|in|async|await|new|type|interface|extends|default|true|false|null|undefined|as|typeof)\b|\b(\d[\d_.]*)\b/g
const kinds = ['note', 'text', 'tag', 'word', 'number'] as const

export function highlight(code: string): Piece[] {
  const out: Piece[] = []
  let last = 0
  for (const found of code.matchAll(parts)) {
    if (found.index > last) out.push({ text: code.slice(last, found.index) })
    out.push({ text: found[0], kind: kinds[found.slice(1).findIndex((g) => g !== undefined)] })
    last = found.index + found[0].length
  }
  if (last < code.length) out.push({ text: code.slice(last) })
  return out
}
