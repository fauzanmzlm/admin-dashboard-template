import { Dialog } from '@base-ui/react/dialog'
import { GearSixIcon, ListIcon, MoonIcon, SidebarSimpleIcon, SignOutIcon, SunIcon, XIcon } from '@phosphor-icons/react'
import { Fragment, useCallback, useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { brand, Mark, me } from '@/brand'
import { change as changeNotices, rightNow, useNotices } from '@/lib/notices'
import { cx } from '@/lib/cx'
import { useSettings } from '@/lib/settings'
import { initials } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { Menu } from '@/ui/menu'
import { NoticeBell } from '@/ui/notices'
import { Tooltip } from '@/ui/tooltip'
import { Guard, PreviewBar } from './access'
import { holds, type NavGroup, type NavItem } from './nav-match'
import { NavTop, NavTree } from './nav-parts'
import { Search } from './search'
import { SettingsDialog } from './settings-dialog'
import { CompanyMenu, companyEntries, useCompany } from './company'
import { useHere, useNav } from './use-nav'

/** Across the top there is less room, so each named group becomes one menu. */
const across = (nav: NavGroup[]) => nav.flatMap((g): NavItem[] => (g.label ? [{ label: g.label, children: g.items }] : g.items))

export function Brand({ short }: { short?: boolean }) {
  return (
    <Link to="/" aria-label={`${brand.name}, go to the dashboard`} className="flex h-9 min-w-0 items-center gap-2.5 rounded-lg px-1.5 text-[1.0625rem] font-[620]">
      <Mark />
      {!short && <span className="truncate">{brand.name}</span>}
    </Link>
  )
}

/** The side menu, with names or as icons only. The page moves over smoothly when it changes. */
function Side({ icons }: { icons: boolean }) {
  const nav = useNav()
  return (
    <div className={cx('sticky top-0 h-dvh shrink-0 overflow-hidden bg-side transition-[width] duration-200 ease-out', icons ? 'w-16' : 'w-58')}>
      {icons ? (
        <nav aria-label="Main" className="flex h-full w-16 flex-col items-center overflow-y-auto py-3 [scrollbar-width:none]">
          <Brand short />
          <div className="mt-3 grid justify-items-center gap-1">
            <CompanyMenu short />
            {nav.map((g, i) => (
              <Fragment key={g.label ?? i}>
                {i > 0 && <hr className="my-1.5 w-6 border-line" />}
                {g.items.map((item) => <NavTop key={item.label} item={item} icon />)}
              </Fragment>
            ))}
          </div>
        </nav>
      ) : (
        <nav aria-label="Main" className="h-full w-58 overflow-y-auto p-3">
          <Brand />
          <div className="mt-3">
            <CompanyMenu />
            <NavTree groups={nav} />
          </div>
        </nav>
      )}
    </div>
  )
}

const mac = /Mac|iP/.test(navigator.userAgent)

/** Turns the side menu into icons and back. Ctrl B does the same, or Cmd B on a Mac. */
function MenuButton({ icons, onChange }: { icons: boolean; onChange: (icons: boolean) => void }) {
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'b' || !(mac ? e.metaKey : e.ctrlKey) || e.shiftKey || e.altKey || e.defaultPrevented) return
      // While someone types, these keys make text bold. On a small screen there is no side menu.
      if ((e.target as Element).closest('input, textarea, [contenteditable]') || !matchMedia('(min-width: 64rem)').matches) return
      e.preventDefault()
      onChange(!icons)
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [icons, onChange])
  const name = icons ? 'Show menu names' : 'Show icons only'
  return (
    <Tooltip side="bottom" text={`${name} (${mac ? '⌘ B' : 'Ctrl B'})`}>
      <Button look="quiet" icon className="-ms-2 me-1 text-ink-2 max-lg:hidden" aria-label={name} aria-keyshortcuts={mac ? 'Meta+B' : 'Control+B'} onClick={() => onChange(!icons)}>
        <SidebarSimpleIcon aria-hidden className="rtl:-scale-x-100" />
      </Button>
    </Tooltip>
  )
}

/** Icons choose a section, and the second column lists what is in it. */
function Columns() {
  const link = useHere()
  const nav = useNav()
  const all = nav.flatMap((g) => g.items)
  const here = (all.find((i) => holds(i, link)) ?? all[0])?.label
  const [name, setName] = useState(here)
  useEffect(() => setName(here), [here])
  const chosen = all.find((i) => i.label === name) ?? all[0]
  return (
    <div className="sticky top-0 flex h-dvh shrink-0 bg-side">
      <nav aria-label="Sections" className="flex w-16 flex-col items-center gap-1 overflow-y-auto border-e border-line py-3.5 [scrollbar-width:none]">
        <Brand short />
        <div className="mt-3 grid gap-1">
          {all.map((item) => {
            const Icon = item.icon
            const on = item === chosen
            return (
              <Button key={item.label} look="quiet" icon aria-label={item.label} title={item.label} aria-pressed={on} onClick={() => setName(item.label)} className={on ? 'bg-fill-strong' : 'text-ink-2'}>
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
  const nav = useNav()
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
      <NoticeBell notices={useNotices()} today={rightNow().day} onChange={changeNotices} all="/notifications" />
      <Button look="quiet" icon className="max-[24rem]:hidden" aria-label={dark ? 'Use light theme' : 'Use dark theme'} onClick={() => set({ theme: dark ? 'light' : 'dark' })}>
        {dark ? <SunIcon /> : <MoonIcon />}
      </Button>
      <Button look="quiet" icon className="max-[26rem]:hidden" aria-label="Layout and preview settings" onClick={() => setOpen(true)}>
        <GearSixIcon />
      </Button>
      <Menu
        align="end"
        entries={[
          // The side menu has its own switch. The other two layouts have no room for one.
          ...(settings.layout === 'top' || settings.layout === 'columns' ? companyEntries(company) : []),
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
  const [{ layout }, set] = useSettings()
  const icons = layout === 'rail'
  const beside = layout === 'side' || icons
  const setIcons = useCallback((on: boolean) => set({ layout: on ? 'rail' : 'side' }), [set])
  const { pathname } = useLocation()
  useEffect(() => {
    // Braces matter: newer browsers return a promise here, and React would call it as clean-up.
    window.scrollTo(0, 0)
  }, [pathname])
  const top = layout === 'top'
  const nav = useNav()
  return (
    <div className="flex min-h-dvh">
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }} className="fixed start-3 top-3 z-50 -translate-y-20 rounded-lg bg-act px-4 py-2 text-on-act focus:translate-y-0">
        Skip to content
      </a>
      <div className="hidden lg:contents print:hidden">
        {beside && <Side icons={icons} />}
        {layout === 'columns' && <Columns />}
      </div>
      <div className="min-w-0 flex-1">
        <PreviewBar />
        <header className={cx('print:hidden flex h-16 items-center gap-1 px-4 sm:px-6 lg:px-10', top && 'lg:border-b lg:border-line lg:max-xl:px-6')}>
          <MobileNav />
          <div className={cx('min-w-0', !top && 'lg:hidden')}>
            <Brand />
          </div>
          {top && (
            <nav aria-label="Main" className="ms-2 hidden gap-0.5 lg:flex">
              {across(nav).map((item) => <NavTop key={item.label} item={item} />)}
            </nav>
          )}
          {beside && <MenuButton icons={icons} onChange={setIcons} />}
          <Search small={top} />
          <Tools />
        </header>
        <main id="main" tabIndex={-1} className="mx-auto max-w-[90rem] px-4 pt-2 pb-16 outline-none sm:px-6 lg:px-10">
          <Guard><Outlet /></Guard>
        </main>
      </div>
    </div>
  )
}
