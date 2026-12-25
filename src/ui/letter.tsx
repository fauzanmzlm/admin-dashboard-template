import type { ReactNode } from 'react'
import { brand, Mark, official } from '@/brand'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'

export type Signer = { /** What this person does here, such as "Checked by". */ as: string; name?: string; job?: string; /** Leave it out for a line to write on. */ day?: string }

type Props = {
  /** Read out as the name of the paper. */
  label: string
  title: ReactNode
  /** Lines at the top, such as a number and a date. */
  facts?: [name: string, value: string][]
  letterhead?: boolean
  sender?: { name: string; address: string }
  signers?: Signer[]
  /** Said at the very end, such as "Printed from Metadata". */
  end?: string
  children: ReactNode
}

/** A page of paper: letterhead, text and room for signatures. It looks the same on screen and printed, on A4. */
export function Letter({ label, title, facts = [], letterhead = true, sender, signers = [], end, children }: Props) {
  const from = sender ?? { name: official.on ? official.owner : brand.name, address: official.on ? official.address : tr('Rua do Forno 18, 4000 Porto') }
  return (
    <article aria-label={label} className="letter mx-auto w-full max-w-[50rem] rounded-xl bg-panel p-6 ring-1 ring-line sm:p-12 print:max-w-none print:rounded-none print:p-0 print:ring-0">
      {letterhead && (
        <header className="mb-8 flex items-center gap-3.5 border-b-2 border-ink pb-4">
          <Mark size={48} />
          <div className="min-w-0"><p className="text-lg font-[620]">{from.name}</p><p className="text-ink-2">{from.address}</p></div>
        </header>
      )}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-x-10 gap-y-4">
        <h2 className="max-w-md text-xl font-[560] text-balance">{title}</h2>
        {facts.length > 0 && <dl className="grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 text-[0.8125rem]">{facts.map(([name, value]) => <div key={name} className="contents"><dt className="text-ink-2">{name}</dt><dd>{value}</dd></div>)}</dl>}
      </div>
      {children}
      {signers.length > 0 && (
        <ul aria-label={tr('Signatures')} className={cx('mt-14 print:mt-8 grid gap-x-10 gap-y-12 break-inside-avoid', signers.length > 1 && 'sm:grid-cols-2 print:grid-cols-2', signers.length > 2 && 'md:grid-cols-3 print:grid-cols-3')}>
          {signers.map((s) => (
            <li key={s.as} className="text-[0.8125rem]">
              <p>{s.as}</p>
              <p aria-hidden className="mt-12 border-b border-dotted border-ink" />
              <p className="mt-2 font-[560]">{s.name ?? <span className="font-[450] text-ink-2">{tr('Name:')}</span>}</p>
              <p className="text-ink-2">{s.job ?? tr('Position:')}</p>
              <p className="text-ink-2">{tr('Date:')} {s.day}</p>
            </li>
          ))}
        </ul>
      )}
      {end && <p className="mt-10 border-t border-line pt-3 print:mt-5 text-[0.8125rem] text-ink-2">{end}</p>}
    </article>
  )
}
