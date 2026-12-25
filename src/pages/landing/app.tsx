import { type ReactNode, useState } from 'react'
import { firings as today, now, type Firing } from '@/demo/data'
import { pricingQuestions } from '@/demo/pages'
import { Floor } from '@/demo/floor'
import { tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Plans } from '@/pages/more/pricing'
import { BookFiring } from '@/pages/production/book'
import { Kilns } from '@/pages/production/kilns'
import { headline, nextGap } from '@/pages/production/schedule'
import { Accordion } from '@/ui/accordion'
import { LinkButton } from '@/ui/button'
import { toast } from '@/ui/toast'
import { ProjectProgress } from '@/widgets/project-progress'
import { StockRing } from '@/widgets/stock-ring'
import { Tasks } from '@/widgets/tasks'
import { big, LandingFrame, wide } from './frame'

/** The schedule from the dashboard, working. */
function LiveSchedule() {
  const [firings, setFirings] = useState(today)
  const remove = (f: Firing) => setFirings((all) => all.filter((x) => x.id !== f.id))
  const put = (f: Firing) => setFirings((all) => [...all, f])
  return (
    <section aria-label={tr('Try the schedule')} className="rounded-2xl p-4 ring-1 ring-line soft:bg-panel sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="text-xl">{headline(firings, now)}</h2><p className="text-ink-2">{nextGap(firings, now)}</p></div>
        <BookFiring firings={firings} add={(f) => { put(f); toast(tr('{name} scheduled in kiln {kiln}', { name: tiles[f.tile].name, kiln: f.kiln }), { undo: () => remove(f) }) }} />
      </div>
      <Kilns firings={firings} cancel={(f) => { remove(f); toast(tr('{name} firing cancelled', { name: tiles[f.tile].name }), { undo: () => put(f) }) }} />
    </section>
  )
}

function Point({ title, words, children, flip }: { title: string; words: string; children: ReactNode; flip?: boolean }) {
  return (
    <section className={cx(wide, 'grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-2 lg:gap-20')}>
      <div className={flip ? 'lg:order-2' : ''}>
        <h2 className={big}>{title}</h2>
        <p className="mt-4 max-w-md text-lg leading-snug text-ink-2">{words}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

export function AppLanding() {
  return (
    <LandingFrame page="app" links={[{ id: 'does', label: tr('What it does') }, { id: 'prices', label: tr('Prices') }, { id: 'questions', label: tr('Questions') }]} actions={<><LinkButton to="/sign-in" look="quiet" className="max-sm:hidden">{tr('Sign in')}</LinkButton><LinkButton to="/sign-up">{tr('Try it')}</LinkButton></>}>
      <div className={cx(wide, 'pt-10 sm:pt-16')}>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <h1 className="text-[2.5rem] leading-[1.04] font-[520] tracking-[-0.035em] text-balance sm:text-6xl">{tr('Know what every kiln is doing')}</h1>
          <div>
            <p className="text-lg leading-snug text-ink-2">{tr('Metadata plans firings, follows orders and counts stock for tile and pottery workshops.')}</p>
            <div className="mt-5 flex flex-wrap gap-3"><LinkButton to="/sign-up" size="large">{tr('Try it for 14 days')}</LinkButton><LinkButton to="/" look="secondary" size="large">{tr('See the dashboard')}</LinkButton></div>
          </div>
        </div>
        <div className="mt-12"><LiveSchedule /></div>
        <p className="mt-3 text-ink-2">{tr('This is the real schedule. Press a firing, or book one.')}</p>
      </div>

      <div id="does" className="scroll-mt-16 pt-16">
        <Point title={tr('See if an order will be on time')} words={tr('Each order shows what is done, what is in the kiln and what still waits. You can tell a customer the truth in one look.')}><div className="[&_.grid]:lg:grid-cols-1! [&_section:nth-child(n+3)]:hidden"><ProjectProgress /></div></Point>
        <Point flip title={tr('Count tiles without walking')} words={tr('Stock goes up when a kiln is unloaded and down when a box is shipped. Point at the ring to see what each tile is worth.')}><StockRing /></Point>
        <Point title={tr('Leave the list where everyone sees it')} words={tr('Whoever comes in first knows what to do. Tick one off, or add your own.')}><Tasks /></Point>
      </div>

      <section id="prices" className={cx(wide, 'scroll-mt-16 py-16 sm:py-24')}>
        <h2 className={cx(big, 'mb-8 text-center')}>{tr('Pay for kilns, not for clicks')}</h2>
        <Plans />
      </section>
      <section id="questions" className={cx(wide, 'grid scroll-mt-16 gap-8 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]')}>
        <h2 className={big}>{tr('Questions people ask')}</h2>
        <Accordion items={pricingQuestions} />
      </section>
      <section className={cx(wide, 'pt-8 pb-20')}>
        <div className="grid overflow-hidden rounded-2xl bg-side md:grid-cols-2">
          <div className="p-8 sm:p-12">
            <h2 className={big}>{tr('Plan tomorrow\'s firing tonight')}</h2>
            <p className="mt-3 text-lg text-ink-2">{tr('Setting up takes about ten minutes. No card needed.')}</p>
            <LinkButton to="/sign-up" size="large" className="mt-6">{tr('Try it for 14 days')}</LinkButton>
          </div>
          <Floor tile="forno" cols={8} rows={5} className="size-full min-h-48" />
        </div>
      </section>
    </LandingFrame>
  )
}
