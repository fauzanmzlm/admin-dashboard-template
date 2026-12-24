import { PlusIcon, XIcon } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { cx } from '@/lib/cx'

export type Photo = { src: string; name: string }
type Props = { label: string; hint?: string; value: Photo[]; onChange: (value: Photo[]) => void; /** The most photos. */ most?: number; className?: string }

/** Pick or drop photos and see them straight away. The first one is the cover, and pressing another moves it to the front. */
export function PhotoPicker({ label, hint, value, onChange, most = 6, className }: Props) {
  const [over, setOver] = useState(false)
  const [problem, setProblem] = useState<string>()
  const id = useId()
  const add = (files: Iterable<File>) => {
    const all = [...files]
    const good = all.filter((f) => f.type.startsWith('image/'))
    const room = most - value.length
    setProblem(good.length < all.length ? 'Only pictures can be added here.' : good.length > room ? `${most} photos is the most.` : undefined)
    if (good.length) onChange([...value, ...good.slice(0, room).map((f) => ({ src: URL.createObjectURL(f), name: f.name }))])
  }
  return (
    <div role="group" aria-labelledby={id} className={className}>
      <p id={id} className="font-[560]">{label}</p>
      {hint && <p className="mt-0.5 text-[0.8125rem] text-ink-3">{hint}</p>}
      <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-2.5">
        {value.map((p, i) => (
          <li key={p.src} className="relative">
            <button type="button" disabled={i === 0} aria-label={i === 0 ? `${p.name}, the cover` : `Use ${p.name} as the cover`} onClick={() => onChange([p, ...value.filter((x) => x !== p)])} className="block aspect-square w-full overflow-hidden rounded-xl ring-1 ring-line not-disabled:hover:ring-2 not-disabled:hover:ring-act">
              <img src={p.src} alt="" className="size-full object-cover" />
            </button>
            {i === 0 && <span aria-hidden className="absolute start-1.5 bottom-1.5 rounded-md bg-panel px-1.5 py-0.5 text-xs font-[560]">Cover</span>}
            <button type="button" aria-label={`Remove ${p.name}`} onClick={() => onChange(value.filter((x) => x !== p))} className="absolute end-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-panel ring-1 ring-line hover:bg-fill"><XIcon size={12} weight="bold" aria-hidden /></button>
          </li>
        ))}
        {value.length < most && (
          <li>
            <label
              onDragOver={(e) => { e.preventDefault(); setOver(true) }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files) }}
              className={cx('grid aspect-square cursor-pointer place-content-center justify-items-center gap-1 rounded-xl border-[1.5px] border-dashed text-ink-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus', over ? 'border-ink bg-fill' : 'border-edge hover:bg-fill')}
            >
              <PlusIcon aria-hidden className="size-5" />
              <span className="text-[0.8125rem]">Add photos</span>
              <input type="file" multiple accept="image/*" className="sr-only" onChange={(e) => { add(e.target.files ?? []); e.target.value = '' }} />
            </label>
          </li>
        )}
      </ul>
      <p role="status" className="mt-2 text-[0.8125rem] text-bad empty:hidden">{problem}</p>
    </div>
  )
}
