import { CaretDownIcon, LockSimpleIcon, SealCheckIcon } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link } from 'react-router'
import { official } from '@/brand'
import { tr } from '@/lib/i18n'
import { useSettings } from '@/lib/settings'

/** On for everyone, or only tried on this device from Settings. Then it says that it is an example. */
export function useOfficial() {
  const [{ official: tried }] = useSettings()
  return official.on ? 'real' : tried ? 'example' : undefined
}

/** Says that this is a government site, and how to check it. Turn it on in src/brand.tsx, and only on a real government site. */
export function OfficialBanner() {
  const state = useOfficial()
  const [open, setOpen] = useState(false)
  const id = useId()
  if (!state) return null
  return (
    <section aria-label={tr('Official site')} className="border-b border-line bg-fill text-[0.8125rem] print:hidden">
      <div className="mx-auto flex max-w-[106rem] gap-2 px-4 py-1.5 sm:px-6">
        <SealCheckIcon aria-hidden size={18} className="mt-0.5 shrink-0 text-link" />
        <div className="flex min-w-0 flex-wrap items-center gap-x-2">
        <p>{state === 'example' && <span className="font-[560]">{tr('Example:')} </span>}{official.words}</p>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex min-h-6 items-center gap-1 rounded font-[560] underline-offset-4 hover:underline">
          {tr('How to check')}<CaretDownIcon aria-hidden size={12} weight="bold" className={open ? 'rotate-180' : ''} />
        </button>
        </div>
      </div>
      <div id={id} hidden={!open}>
        <div className="mx-auto grid max-w-[106rem] gap-x-10 gap-y-3 px-4 pt-1 pb-4 sm:grid-cols-2 sm:px-6">
          <p className="flex gap-2.5"><SealCheckIcon aria-hidden size={18} className="mt-0.5 shrink-0 text-good" /><span><b className="block font-[560]">{tr('The address ends in {ending}', { ending: official.ending })}</b>{tr('Only government bodies can have such an address. If it ends in anything else, close the page.')}</span></p>
          <p className="flex gap-2.5"><LockSimpleIcon aria-hidden size={18} className="mt-0.5 shrink-0 text-good" /><span><b className="block font-[560]">{tr('The address starts with https://')}</b>{tr('Your connection is then encrypted. If it is missing, don’t share anything private.')}</span></p>
        </div>
      </div>
    </section>
  )
}

/** Who runs the site, how to reach them, and the pages that a government site must have. */
export function OfficialFooter() {
  const state = useOfficial()
  if (!state) return null
  return (
    <footer className="border-t border-line px-4 py-6 text-[0.8125rem] text-ink-2 sm:px-6 lg:px-10 print:hidden">
      <div className="mx-auto flex max-w-[82.5rem] flex-wrap justify-between gap-x-10 gap-y-5">
        <address className="max-w-sm not-italic"><p className="font-[560] text-ink">{official.owner}</p><p>{official.address}</p></address>
        <ul className="flex flex-wrap content-start gap-x-5 gap-y-1">
          {official.links.map((l) => <li key={l.name}><Link to={l.to} className="flex min-h-6 items-center rounded underline-offset-4 hover:underline">{l.name}</Link></li>)}
        </ul>
      </div>
      <p className="mx-auto mt-5 max-w-[82.5rem]">{tr('© {year} {owner}. Last updated {day}.', { year: official.updated.slice(-4), owner: official.owner, day: official.updated })}</p>
    </footer>
  )
}
