import type { ClipboardEvent } from 'react'
import { tr } from '@/lib/i18n'
import { TextField } from './field'
import { RowsField } from './rows-field'

export type Pair = { id: string; name: string; value: string }

type Props = {
  label: string
  pairs: Pair[]
  onChange: (pairs: Pair[]) => void
  /** What one pair is called, such as "setting". */
  one?: string
  /** The two headings. */
  heads?: [name: string, value: string]
  placeholders?: [name: string, value: string]
  move?: boolean
  min?: number
  max?: number
}

export const newPair = (name = '', value = ''): Pair => ({ id: crypto.randomUUID(), name, value })
/** The pairs as an object, without the unnamed ones. */
export const toRecord = (pairs: Pair[]): Record<string, string> => Object.fromEntries(pairs.filter((p) => p.name.trim()).map((p) => [p.name.trim(), p.value]))

/** Reads lines such as `COLOUR=blue` or `Colour: blue`. */
export function readPairs(text: string): [string, string][] {
  return text.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith('#')).flatMap((l) => {
    const found = /^\s*(?:export\s+)?"?([^=:\t"]+?)"?\s*[=:\t]\s*(.*?)\s*,?\s*$/.exec(l)
    return found?.[1] ? [[found[1], (found[2] ?? '').replace(/^(["'])(.*)\1$/, '$2')] as [string, string]] : []
  })
}

/** Names and their values, such as the measurements of a tile. Paste several lines to fill several rows. */
export function PairsField({ label, pairs, onChange, one = 'pair', heads = [tr('Name'), tr('Value')], placeholders = ['', ''], move = true, min = 0, max = 50 }: Props) {
  const paste = (e: ClipboardEvent, at: number) => {
    const found = readPairs(e.clipboardData.getData('text'))
    if (found.length < 2) return
    e.preventDefault()
    const old = pairs[at]
    onChange([...pairs.slice(0, at), ...(old?.name || old?.value ? [old] : []), ...found.map(([n, v]) => newPair(n, v)), ...pairs.slice(at + 1)].slice(0, max))
  }
  return (
    <RowsField<Pair> label={label} one={one} look="table" move={move} min={min} max={max} heads={[[heads[0], '2fr'], [heads[1], '3fr']]} rows={pairs} onChange={onChange} blank={() => newPair()}>
      {(p, set, at) => {
        const twice = p.name.trim() && pairs.slice(0, at).some((x) => x.name.trim().toLowerCase() === p.name.trim().toLowerCase())
        return (
          <>
            <TextField hideLabel className="self-start" label={`${heads[0]} ${at + 1}`} placeholder={placeholders[0]} autoComplete="off" value={p.name} error={twice ? tr('Already used above.') : undefined} onValueChange={(name) => set({ name })} onPaste={(e) => paste(e, at)} />
            <TextField hideLabel className="self-start" label={`${heads[1]} ${at + 1}`} placeholder={placeholders[1]} autoComplete="off" value={p.value} onValueChange={(value) => set({ value })} />
          </>
        )
      }}
    </RowsField>
  )
}
