import { ListIcon, MoonIcon, SunIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { Link } from 'react-router'
import { Tile } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { useSettings } from '@/lib/settings'
import { Button } from '@/ui/button'
import { Offcanvas } from '@/ui/offcanvas'
import { type LandingSlug, landingPages } from './list'

/** Keeps every section on the same left and right edge. */
export const wide = 'mx-auto w-full max-w-6xl px-5 sm:px-8'
/** Large headings for landing pages. */
export const big = 'text-[2rem] leading-[1.1] font-[520] tracking-[-0.03em] text-balance sm:text-[2.75rem]'

type Props = {
  page: LandingSlug
  /** Sections on this page. `id` is the id of the section. */
  links: { id: string; label: string }[]
  /** Buttons at the end of the bar. */
  actions?: ReactNode
  children: ReactNode
}

export function LandingFrame({ page, links, actions, children }: Props) {
  const [open, setOpen] = useState(false)
  const [, change] = useSettings()
  const jump = (className: string) => links.map((l) => <a key={l.id} href={`#${l.id}`} onClick={() => setOpen(false)} className={className}>{l.label}</a>)
  return (
    <div className="min-h-dvh overflow-x-clip text-[0.9375rem]">
      <header className="sticky top-0 z-20 bg-bg">
        <div className={cx(wide, 'flex h-16 items-center gap-2')}>
          <Link to={`/landing/${page}`} className="me-auto flex h-9 items-center gap-2.5 rounded-lg text-lg font-[620] lg:me-6"><Tile id="alfama" size={28} className="rounded-md" />Metadata</Link>
          <nav aria-label={tr('On this page')} className="me-auto flex gap-1 max-lg:hidden">{jump('rounded-lg px-3 py-2 hover:bg-fill')}</nav>
          {actions}
          <Offcanvas title={tr('Menu')} open={open} onOpenChange={setOpen} trigger={<Button look="quiet" icon aria-label={tr('Open menu')} className="lg:hidden"><ListIcon /></Button>}>
            <nav aria-label={tr('Menu')} className="-mx-3 grid text-lg">{jump('rounded-lg px-3 py-2.5 hover:bg-fill')}</nav>
          </Offcanvas>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t border-line">
        <div className={cx(wide, 'grid gap-10 py-12 sm:grid-cols-[1fr_auto_auto] sm:gap-16')}>
          <div>
            <p className="text-lg font-[620]">Metadata</p>
            <p className="mt-1 text-ink-2">{tr('Rua do Forno 18, 4000 Porto')}<br />hello@metadata.example</p>
          </div>
          <nav aria-label={tr('Example pages')} className="grid content-start gap-2">
            {landingPages.map((p) => <Link key={p.slug} to={`/landing/${p.slug}`} aria-current={p.slug === page ? 'page' : undefined} className="rounded underline-offset-4 hover:underline aria-[current]:font-[560]">{p.name}</Link>)}
          </nav>
          <div className="grid content-start justify-items-start gap-2">
            <Link to="/" className="rounded underline-offset-4 hover:underline">{tr('Back to the template')}</Link>
            <button type="button" onClick={() => change({ theme: document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark' })} className="flex items-center gap-2 rounded underline-offset-4 hover:underline">
              <MoonIcon aria-hidden className="dark:hidden" /><SunIcon aria-hidden className="hidden dark:block" />{tr('Light or dark')}
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
