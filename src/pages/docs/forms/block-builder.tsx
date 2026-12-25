import { CursorClickIcon, ImageIcon, QuotesIcon, TextAlignLeftIcon, TextHIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Floor } from '@/demo/floor'
import { type TileId, tileIds, tiles } from '@/demo/tiles'
import { type BlockKind, BlocksField } from '@/ui/blocks-field'
import { Button } from '@/ui/button'
import { TextArea, TextField } from '@/ui/field'
import { Markdown } from '@/ui/markdown'
import { MarkdownField } from '@/ui/markdown-field'
import { Select } from '@/ui/select'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for pages that people put together themselves, such as news, product stories and emails. When every page has the same parts, plain fields are clearer.',
  examples: [{ show: 'Story', title: 'A product story', note: 'Add blocks, drag them into order, then press Preview. Save it to see what is missing.', wide: true }],
  keys: [[['Enter'], 'On a name, opens or folds the block'], [['Space'], 'On the dots, picks a block up or drops it'], [['↑', '↓'], 'Moves the block that is picked up']],
  options: [
    ['kinds', 'What people can add. Each says how to start, how to edit it and how to show it.'],
    ['blocks, onChange', 'A list of plain data, ready to store.'],
    ['about', 'On a kind: a few words for when the block is folded.'],
    ['wrong, check', 'How many answers a block misses, and when to start saying so.'],
    ['max', 'The most blocks.', '40'],
  ],
}

type Block =
  | { id: string; kind: 'heading'; text: string }
  | { id: string; kind: 'text'; text: string }
  | { id: string; kind: 'picture'; tile: TileId; about: string }
  | { id: string; kind: 'quote'; text: string; who: string }
  | { id: string; kind: 'button'; text: string; link: string }
type Of<K extends Block['kind']> = Extract<Block, { kind: K }>

const heading: BlockKind<Of<'heading'>> = {
  label: 'Heading', icon: <TextHIcon aria-hidden />, blank: () => ({ text: '' }), about: (b) => b.text, wrong: (b) => Number(!b.text.trim()),
  edit: (b, set) => <TextField label="Heading" autoComplete="off" value={b.text} onValueChange={(text) => set({ text })} />,
  show: (b) => <h3 className="text-xl font-[560] tracking-tight">{b.text}</h3>,
}
const text: BlockKind<Of<'text'>> = {
  label: 'Text', icon: <TextAlignLeftIcon aria-hidden />, blank: () => ({ text: '' }), about: (b) => b.text.slice(0, 60), wrong: (b) => Number(!b.text.trim()),
  edit: (b, set) => <MarkdownField hideLabel label="Text" rows={3} value={b.text} onChange={(text) => set({ text })} />,
  show: (b) => <Markdown top={4}>{b.text}</Markdown>,
}
const picture: BlockKind<Of<'picture'>> = {
  label: 'Picture', icon: <ImageIcon aria-hidden />, blank: () => ({ tile: 'tejo', about: '' }), about: (b) => b.about || tiles[b.tile].name, wrong: (b) => Number(!b.about.trim()),
  edit: (b, set) => (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <Select label="Tile" value={b.tile} onChange={(tile) => set({ tile })} options={tileIds.map((id) => ({ value: id, label: tiles[id].name }))} />
      <TextField label="Say what it shows" hint="For people who can’t see it" autoComplete="off" value={b.about} onValueChange={(about) => set({ about })} />
    </div>
  ),
  show: (b) => <div role="img" aria-label={b.about || tiles[b.tile].name} className="aspect-[5/2] overflow-hidden rounded-xl"><Floor tile={b.tile} cols={15} rows={6} className="size-full" /></div>,
}
const quote: BlockKind<Of<'quote'>> = {
  label: 'Quote', icon: <QuotesIcon aria-hidden />, blank: () => ({ text: '', who: '' }), about: (b) => b.who, wrong: (b) => Number(!b.text.trim()) + Number(!b.who.trim()),
  edit: (b, set) => (
    <div className="grid gap-4">
      <TextArea label="What they said" rows={2} value={b.text} onChange={(text) => set({ text })} />
      <TextField label="Who said it" autoComplete="off" value={b.who} onValueChange={(who) => set({ who })} />
    </div>
  ),
  show: (b) => <figure className="border-s-2 border-ink ps-4"><blockquote className="text-lg">{b.text}</blockquote><figcaption className="mt-1.5 text-ink-2">{b.who}</figcaption></figure>,
}
const button: BlockKind<Of<'button'>> = {
  label: 'Button', icon: <CursorClickIcon aria-hidden />, blank: () => ({ text: '', link: '' }), about: (b) => b.text, wrong: (b) => Number(!b.text.trim()) + Number(!b.link.trim()),
  edit: (b, set) => (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <TextField label="Words on the button" autoComplete="off" value={b.text} onValueChange={(text) => set({ text })} />
      <TextField label="Where it goes" placeholder="/products" autoComplete="off" value={b.link} onValueChange={(link) => set({ link })} />
    </div>
  ),
  show: (b) => <Button onClick={() => toast(`This goes to ${b.link || 'nowhere yet'}`)}>{b.text || 'Button'}</Button>,
}

export function Story() {
  const [blocks, setBlocks] = useState<Block[]>([
    { id: 'a', kind: 'heading', text: 'The tile from the kitchen in Alfama' },
    { id: 'b', kind: 'text', text: 'Teresa found the pattern under **four layers** of paint. We copied it by hand, arc by arc.' },
    { id: 'c', kind: 'picture', tile: 'alfama', about: 'A floor of blue arcs that meet in waves' },
    { id: 'd', kind: 'quote', text: 'You can turn each one and get a new floor.', who: 'Teresa Quintela, painter' },
  ])
  const [check, setCheck] = useState(false)
  const save = () => {
    setCheck(true)
    const missing = blocks.some((b) => ('text' in b && !b.text.trim()) || ('who' in b && !b.who.trim()) || ('about' in b && !b.about.trim()) || ('link' in b && !b.link.trim()))
    if (!missing) toast('Story saved')
  }
  return (
    <div className="grid gap-5">
      <BlocksField<Block> label="Product story" kinds={{ heading, text, picture, quote, button }} blocks={blocks} onChange={setBlocks} check={check} />
      <Button className="justify-self-start" onClick={save}>Save</Button>
    </div>
  )
}
