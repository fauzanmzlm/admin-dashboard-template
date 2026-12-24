import { BellIcon, CreditCardIcon, ShieldCheckIcon, UserIcon, UsersIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { cx } from '@/lib/cx'
import { settingsPages } from './list'

const icons = { you: UserIcon, security: ShieldCheckIcon, notifications: BellIcon, team: UsersIcon, billing: CreditCardIcon }

export function SettingsFrame() {
  const { pathname } = useLocation()
  return (
    <>
      <h1>Settings</h1>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-12">
        <nav aria-label="Settings" className="flex gap-1 overflow-x-auto max-lg:-mx-4 max-lg:px-4 max-lg:pb-1 lg:flex-col">
          {settingsPages.map(({ slug, name }) => {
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
  return (
    <section aria-label={title} className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-4 border-b border-line py-7 first:pt-0 last:border-0 md:grid-cols-[13rem_minmax(0,1fr)]">
      <div><h2>{title}</h2>{words && <p className="mt-1 text-ink-2">{words}</p>}</div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}
