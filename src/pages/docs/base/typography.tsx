import { useState } from 'react'
import { Button } from '@/ui/button'
import { type Page, pick, props, text } from '../types'

const sizes: Record<string, string> = { small: 'text-[0.8125rem]', body: 'text-sm', large: 'text-lg', title: 'text-[1.75rem] leading-tight tracking-[-0.022em]', display: 'text-[2.75rem] leading-[1.05] tracking-[-0.03em]' }
const weights: Record<string, string> = { regular: 'font-[450]', medium: 'font-[560]', strong: 'font-[620]' }

export const page: Page = {
  when: 'Pick from this scale before inventing a size. Use weight before size to show what matters, and keep lines of text under about 70 characters.',
  bench: {
    controls: [text('words', 'Text', 'Glazed by hand in Ipoh'), pick('size', 'Size', Object.keys(sizes), 'title'), pick('weight', 'Weight', Object.keys(weights), 'medium')],
    show: (v) => <p className={`${sizes[String(v.size)]} ${weights[String(v.weight)]} text-center text-balance`}>{v.words}</p>,
    code: (v) => `<p${props({ className: `${sizes[String(v.size)]} ${weights[String(v.weight)]}` })}>\n  ${v.words}\n</p>`,
  },
  examples: [
    { show: 'Scale', title: 'Scale', wide: true },
    { show: 'LongText', title: 'Long text', note: 'Headings, paragraphs, lists and a quote, for help pages and articles.', wide: true },
    { show: 'Numbers', title: 'Numbers', note: 'In tables, digits share one width, so columns line up.', wide: true },
    { show: 'CutOff', title: 'Cutting off long text', wide: true },
  ],
}

export function Scale() {
  const rows = [
    ['Display', 'text-[2.75rem] leading-[1.05] font-[520] tracking-[-0.03em]'],
    ['Page title', 'text-[1.75rem] leading-tight font-[520] tracking-[-0.022em]'],
    ['Dialog title', 'text-lg font-[560]'],
    ['Section', 'text-base font-[560]'],
    ['Body', 'text-sm'],
    ['Small', 'text-[0.8125rem] text-ink-2'],
  ] as const
  return (
    <dl className="grid gap-5">
      {rows.map(([name, look]) => (
        <div key={name} className="grid items-baseline gap-x-6 sm:grid-cols-[7rem_minmax(0,1fr)]">
          <dt className="text-[0.8125rem] text-ink-3">{name}</dt>
          <dd className={look}>Fired once, kept for life</dd>
        </div>
      ))}
    </dl>
  )
}

export function LongText() {
  return (
    <article className="max-w-[65ch] text-[0.9375rem] leading-relaxed text-ink-2 [&_h3]:mt-6 [&_h3]:mb-1.5 [&_h3]:text-base [&_h3]:font-[560] [&_h3]:text-ink [&_li]:mt-1 [&_p+p]:mt-3 [&_strong]:font-[600] [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:ps-5">
      <p>
        A glaze is powdered glass in water. It goes on dull and chalky, and only shows its colour after the kiln passes <strong>900 °C</strong>.
      </p>
      <h3>Before you order</h3>
      <p>Colours shift a little between firings, so order everything for one room together.</p>
      <ul>
        <li>Add one tile in ten for cuts and breakages.</li>
        <li>Lay a few boxes out dry and mix them before you start.</li>
      </ul>
      <blockquote className="mt-6 border-s-2 border-ink ps-4 text-lg leading-snug text-ink">
        Nobody notices a perfect floor. They notice that the room feels finished.
        <footer className="mt-1.5 text-[0.8125rem] text-ink-2">Aisyah Rahman, workshop lead</footer>
      </blockquote>
    </article>
  )
}

export function Numbers() {
  const rows = [['October', '49,000', 'RM268,120'], ['November', '58,000', 'RM317,411'], ['December', '61,000', 'RM331,874']] as const
  return (
    <table className="w-full max-w-md">
      <caption className="sr-only">Tiles sold by month</caption>
      <thead className="text-[0.8125rem] text-ink-2">
        <tr>
          <th className="pb-1.5 text-start font-[450]">Month</th>
          <th className="pb-1.5 text-end font-[450]">Tiles</th>
          <th className="pb-1.5 text-end font-[450]">Sales</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([month, sold, sales]) => (
          <tr key={month} className="border-t border-line">
            <td className="py-2">{month}</td>
            <td className="py-2 text-end tabular-nums">{sold}</td>
            <td className="py-2 text-end tabular-nums">{sales}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function CutOff() {
  const [open, setOpen] = useState(false)
  return (
    <div className="grid max-w-sm gap-4">
      <p className="truncate" title="Restaurante Kopitiam Dataran e Filhos, Melaka">Restaurante Kopitiam Dataran e Filhos, Melaka</p>
      <div>
        <p className={open ? undefined : 'line-clamp-2'}>
          Please leave the pallets by the side door. The front step was tiled last week and is still setting, so nothing heavy can go over it until Monday. Ring twice, as the workshop is noisy.
        </p>
        <Button look="quiet" size="small" aria-expanded={open} className="-ms-2.5 mt-1" onClick={() => setOpen(!open)}>
          {open ? 'Show less' : 'Show all'}
        </Button>
      </div>
    </div>
  )
}
