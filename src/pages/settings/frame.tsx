import { BellIcon, CreditCardIcon, ShieldCheckIcon, UserIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { useAccess } from '@/lib/access'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Section } from '@/ui/section'
import { settingsPages } from './list'

const icons = { you: UserIcon, security: ShieldCheckIcon, notifications: BellIcon, billing: CreditCardIcon }

export function SettingsFrame() {
  const { pathname } = useLocation()
  const { opens } = useAccess()
  return (
    <>
      <h1>{tr('Settings')}</h1>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-12">
        <nav aria-label={tr('Settings')} className="flex gap-1 overflow-x-auto max-lg:-mx-4 max-lg:px-4 max-lg:pb-1 lg:flex-col">
          {settingsPages.filter((p) => opens(`/settings/${p.slug}`)).map(({ slug, name }) => {
            const Icon = icons[slug]
            const here = pathname.endsWith(`/${slug}`)
            return <Link key={slug} to={`/settings/${slug}`} aria-current={here ? 'page' : undefined} className={cx('flex h-9 shrink-0 items-center gap-2.5 rounded-lg px-3 -outline-offset-2', here ? 'bg-fill font-[560]' : 'text-ink-2 hover:bg-fill hover:text-ink')}><Icon aria-hidden weight={here ? 'fill' : 'regular'} className="size-4.5" />{name}</Link>
          })}
        </nav>
        <div className="max-w-3xl min-w-0"><Outlet /></div>
      </div>
    </>
  )
}

/** One group of settings, with its name and a line of help at the side. */
export function Group({ title, words, children }: { title: string; words?: string; children: ReactNode }) {
  return <div className="border-b border-line py-7 first:pt-0 last:border-0"><Section look="plain" beside title={title} words={words}>{children}</Section></div>
}
