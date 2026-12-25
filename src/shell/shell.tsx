import { Dialog } from '@base-ui/react/dialog'
import { GearSixIcon, ListIcon, MoonIcon, SignOutIcon, SunIcon, XIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { brand, Mark, me } from '@/brand'
import { notices } from '@/demo/notices'
import { cx } from '@/lib/cx'
import { useSettings } from '@/lib/settings'
import { initials } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { Menu } from '@/ui/menu'
import { NoticeBell } from '@/ui/notices'
import { nav } from './nav'
import { holds, type NavItem } from './nav-match'
import { NavTop, NavTree } from './nav-parts'
import { Search } from './search'
import { SettingsDialog } from './settings-dialog'
import { CompanyMenu, companyEntries, useCompany } from './company'

const all = nav.flatMap((g) => g.items)
/** Across the top there is less room, so each named group becomes one menu. */
const across = nav.flatMap((g): NavItem[] => (g.label ? [{ label: g.label, children: g.items }] : g.items))

export function Brand({ short }: { short?: boolean }) {
  return (
    <Link to="/" aria-label={`${brand.name}, go to the dashboard`} className="flex h-9 min-w-0 items-center gap-2.5 rounded-lg px-1.5 text-[1.0625rem] font-[620]">
      <Mark />
      {!short && <span className="truncate">{brand.name}</span>}
    </Link>
  )
}

function Rail() {
  return (
    <nav aria-label="Main" className="sticky top-0 flex h-dvh w-16 shrink-0 flex-col items-center gap-1 overflow-y-auto bg-side py-3.5 [scrollbar-width:none]">
      <Brand short />
      <div className="mt-3 grid gap-1">{all.map((item) => <NavTop key={item.label} item={item} icon />)}</div>
    </nav>
  )
}

/** Icons choose a section, and the second column lists what is in it. */
function Columns() {
  const { pathname } = useLocation()
  const here = all.find((i) => holds(i, pathname)) ?? all[0]
  const [chosen, setChosen] = useState(here)
  useEffect(() => setChosen(here), [here])
  return (
    <div className="sticky top-0 flex h-dvh shrink-0 bg-side">
      <nav aria-label="Sections" className="flex w-16 flex-col items-center gap-1 overflow-y-auto border-e border-line py-3.5 [scrollbar-width:none]">
        <Brand short />
        <div className="mt-3 grid gap-1">
          {all.map((item) => {
            const Icon = item.icon
            const on = item === chosen
            return (
              <Button key={item.label} look="quiet" icon aria-label={item.label} title={item.label} aria-pressed={on} onClick={() => setChosen(item)} className={on ? 'bg-fill-strong' : 'text-ink-2'}>
                {Icon && <Icon weight={on ? 'fill' : 'regular'} />}
              </Button>
            )
          })}
        </div>
      </nav>
      <nav aria-label="Main" className="w-52 overflow-y-auto p-3">
        <p className="flex h-9 items-center px-2.5 font-[560]">{chosen?.label}</p>
        {chosen && <NavTree key={chosen.label} groups={[{ items: chosen.children ?? [chosen] }]} />}
      </nav>
    </div>
  )
}

function MobileNav() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger render={<Button look="quiet" icon aria-label="Open menu" className="-ms-2 size-11 lg:hidden" />}>
        <ListIcon />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/35 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-y-0 start-0 z-40 w-72 max-w-[85vw] overflow-y-auto bg-side p-3 outline-none transition-transform duration-200 ease-out data-ending-style:-translate-x-full data-starting-style:-translate-x-full rtl:data-ending-style:translate-x-full rtl:data-starting-style:translate-x-full">
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <div className="mb-3 flex items-center justify-between">
            <Brand />
            <Dialog.Close render={<Button look="quiet" icon aria-label="Close menu" className="size-11" />}>
              <XIcon />
            </Dialog.Close>
          </div>
          <CompanyMenu />
          <nav aria-label="Main">
            <NavTree groups={nav} />
          </nav>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Tools() {
  const [settings, set] = useSettings()
  const [open, setOpen] = useState(false)
  const company = useCompany()
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  return (
    <div className="ms-auto flex items-center gap-1">
      <NoticeBell start={notices} />
      <Button look="quiet" icon className="max-[24rem]:hidden" aria-label={dark ? 'Use light theme' : 'Use dark theme'} onClick={() => set({ theme: dark ? 'light' : 'dark' })}>
        {dark ? <SunIcon /> : <MoonIcon />}
      </Button>
      <Button look="quiet" icon className="max-[26rem]:hidden" aria-label="Layout and preview settings" onClick={() => setOpen(true)}>
        <GearSixIcon />
      </Button>
      <Menu
        align="end"
        entries={[
          // The side menu has its own switch. The other layouts have no room for one.
          ...(settings.layout !== 'side' ? companyEntries(company) : []),
          { label: 'Settings', icon: <GearSixIcon />, run: () => setOpen(true) },
          'line',
          { label: 'Sign out', icon: <SignOutIcon />, to: '/signed-out' },
        ]}
        trigger={
          <button type="button" aria-label={`${initials(me.name)}, account menu for ${me.name}`} className="ms-1 grid size-9 place-items-center rounded-full bg-fill-strong text-[0.8125rem] font-[620]">
            {initials(me.name)}
          </button>
        }
      />
      <SettingsDialog open={open} onOpenChange={setOpen} />
    </div>
  )
}

export function Shell() {
  const [{ layout }] = useSettings()
  const { pathname } = useLocation()
  useEffect(() => {
    // Braces matter: newer browsers return a promise here, and React would call it as clean-up.
    window.scrollTo(0, 0)
  }, [pathname])
  const top = layout === 'top'
  return (
    <div className="flex min-h-dvh">
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }} className="fixed start-3 top-3 z-50 -translate-y-20 rounded-lg bg-act px-4 py-2 text-on-act focus:translate-y-0">
        Skip to content
      </a>
      <div className="hidden lg:contents print:hidden">
        {layout === 'side' && (
          <nav aria-label="Main" className="sticky top-0 h-dvh w-58 shrink-0 overflow-y-auto bg-side p-3">
            <Brand />
            <div className="mt-3">
              <CompanyMenu />
              <NavTree groups={nav} />
            </div>
          </nav>
        )}
        {layout === 'rail' && <Rail />}
        {layout === 'columns' && <Columns />}
      </div>
      <div className="min-w-0 flex-1">
        <header className={cx('print:hidden flex h-16 items-center gap-1 px-4 sm:px-6 lg:px-10', top && 'lg:border-b lg:border-line lg:max-xl:px-6')}>
          <MobileNav />
          <div className={cx('min-w-0', !top && 'lg:hidden')}>
            <Brand />
          </div>
          {top && (
            <nav aria-label="Main" className="ms-2 hidden gap-0.5 lg:flex">
              {across.map((item) => <NavTop key={item.label} item={item} />)}
            </nav>
          )}
          <Search small={top} />
          <Tools />
        </header>
        <main id="main" tabIndex={-1} className="mx-auto max-w-[90rem] px-4 pt-2 pb-16 outline-none sm:px-6 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
