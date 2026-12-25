import { DesktopIcon, DeviceMobileIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { RowsField } from './rows-field'
import { Segments } from './segments'

type Block = { id: string; kind: string }
type Of<B extends Block, K> = Extract<B, { kind: K }>

export type BlockKind<B extends Block> = {
  label: string
  icon?: ReactNode
  blank: () => Omit<B, 'id' | 'kind'>
  /** The fields that change it. */
  edit: (block: B, set: (part: Partial<B>) => void) => ReactNode
  /** How it looks on the finished page. */
  show: (block: B) => ReactNode
  /** A few words about it, for when it is folded. */
  about?: (block: B) => string
  /** How many answers are missing. */
  wrong?: (block: B) => number
}

type Props<B extends Block> = {
  label: string
  /** What can be added. The key is the block's `kind`. */
  kinds: { [K in B['kind']]: BlockKind<Of<B, K>> }
  blocks: B[]
  onChange: (blocks: B[]) => void
  max?: number
  /** Marks what is missing. Turn it on after someone tries to save. */
  check?: boolean
}

/** A page made of blocks, with a look at the result. The blocks are plain data, so you can store them and draw them anywhere. */
export function BlocksField<B extends Block>({ label, kinds, blocks, onChange, max = 40, check }: Props<B>) {
  const [view, setView] = useState<'edit' | 'preview'>('edit')
  const [width, setWidth] = useState<'wide' | 'phone'>('wide')
  // Each block only meets the functions of its own kind, which TypeScript can't follow through a lookup.
  const of = (b: Block) => kinds[b.kind as B['kind']] as unknown as BlockKind<Block>
  const adds = (Object.entries(kinds) as [string, BlockKind<Block>][]).map(([kind, k]) => ({ label: k.label, icon: k.icon, blank: () => ({ ...k.blank(), id: crypto.randomUUID(), kind }) as unknown as B }))
  return (
    <div role="group" aria-label={label} className="grid w-full grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segments label={tr('View')} value={view} onChange={setView} options={[{ value: 'edit', label: tr('Edit') }, { value: 'preview', label: tr('Preview') }]} />
        {view === 'preview' && <Segments icons label={tr('Width')} value={width} onChange={setWidth} options={[{ value: 'wide', label: tr('Computer'), icon: <DesktopIcon aria-hidden /> }, { value: 'phone', label: tr('Phone'), icon: <DeviceMobileIcon aria-hidden /> }]} />}
      </div>
      <div hidden={view !== 'edit'}>
        <RowsField<B>
          label={tr('Blocks')} one="block" look="cards" move copy fold="closed" min={0} max={max}
          rows={blocks} onChange={onChange} kinds={adds} blank={adds[0]?.blank ?? (() => blocks[0] as B)}
          nameOf={(b) => [of(b).label, of(b).about?.(b)].filter(Boolean).join(': ')}
          wrong={(b) => (check ? (of(b).wrong?.(b) ?? 0) : 0)}
        >
          {(b, set) => of(b).edit(b, set as (part: Partial<Block>) => void)}
        </RowsField>
      </div>
      {view === 'preview' && (
        <div className="rounded-xl bg-fill p-3 sm:p-5">
          <div className={cx('@container mx-auto min-h-40 rounded-xl bg-panel p-5 ring-1 ring-line sm:p-8', width === 'phone' ? 'max-w-90' : 'max-w-3xl')}>
            {blocks.length ? <div className="grid gap-5">{blocks.map((b) => <div key={b.id} className="min-w-0">{of(b).show(b)}</div>)}</div> : <p className="py-8 text-center text-ink-2">{tr('Nothing here yet. Go back to Edit and add a block.')}</p>}
          </div>
        </div>
      )}
    </div>
  )
}
