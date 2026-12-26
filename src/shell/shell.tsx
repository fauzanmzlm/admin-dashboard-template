import { Dialog } from '@base-ui/react/dialog'
import { CornersInIcon, CornersOutIcon, GearSixIcon, ListIcon, MoonIcon, SidebarSimpleIcon, SunIcon, XIcon } from '@phosphor-icons/react'
import { Fragment, lazy, useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { Outlet, useLocation } from 'react-router'
import { change as changeNotices, rightNow, useNotices } from '@/lib/notices'
import { cx } from '@/lib/cx'
import { canFill, toggleFullScreen, useFullScreen } from '@/lib/full-screen'
import { tr } from '@/lib/i18n'
import { deeps } from '@/lib/pastels'
import { useSettings } from '@/lib/settings'
import { Button } from '@/ui/button'
import { PageName } from '@/lib/page-name'
import { Later } from '@/ui/later'
import { NoticeBell } from '@/ui/notices'
import { watchVersion } from '@/lib/version'
import { Tooltip } from '@/ui/tooltip'
import { Guard, PreviewBar } from './access'
import { holds, type NavGroup, type NavItem } from './nav-match'
import { NavTop, NavTree } from './nav-parts'
import { Search } from './search'
import { Brand } from './brand'
import { AccountMenu } from './account-menu'
import { Away } from './away'
import { OfflineBar } from './offline-bar'
import { CompanyMenu } from './company'
import { ThemeButton } from './theme-button'
import { useHere, useNames, useNav } from './use-nav'

const SettingsDialog = lazy(async () => ({ default: (await import('./settings-dialog')).SettingsDialog }))

/** Across the top there is less room, so each named group becomes one menu. */
const across = (nav: NavGroup[]) => nav.flatMap((g): NavItem[] => (g.label ? [{ label: g.label, children: g.items }] : g.items))

/** The side menu, with names or as icons only. The page moves over smoothly when it changes. */
function Side({ icons }: { icons: boolean }) {
  const nav = useNav()
  return (
    <div className={cx('sticky top-0 h-dvh shrink-0 overflow-hidden bg-side transition-[width] duration-200 ease-out', icons ? 'w-16' : 'w-58')}>
      {icons ? (
        <nav aria-label={tr('Main')} className="flex h-full w-16 flex-col items-center overflow-y-auto py-3 [scrollbar-width:none]">
          <Brand short />
          <div className="mt-3 grid justify-items-center gap-1">
            <CompanyMenu short />
            {nav.map((g, i) => (
              <Fragment key={g.label ?? i}>
                {i > 0 && <hr className="my-1.5 w-6 border-line" />}
                {g.items.map((item, n) => <NavTop key={item.label} item={item} icon tint={n} />)}
              </Fragment>
            ))}
          </div>
        </nav>
      ) : (
        <nav aria-label={tr('Main')} className="h-full w-58 overflow-y-auto p-3">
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
  const name = icons ? tr('Show menu names') : tr('Show icons only')
  return (
    <Tooltip side="bottom" text={`${name} (${mac ? '⌘ B' : tr('Ctrl B')})`}>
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
      <nav aria-label={tr('Sections')} className="flex w-16 flex-col items-center gap-1 overflow-y-auto border-e border-line py-3.5 [scrollbar-width:none]">
        <Brand short />
        <div className="mt-3 grid gap-1">
          {all.map((item, n) => {
            const Icon = item.icon
            const on = item === chosen
            return (
              <Button key={item.label} look="quiet" icon aria-label={item.label} title={item.label} aria-pressed={on} onClick={() => setName(item.label)} className={on ? 'bg-fill-strong' : 'text-ink-2'}>
                {Icon && <Icon weight={on ? 'fill' : 'regular'} className={deeps[n % 4]} />}
              </Button>
            )
          })}
        </div>
      </nav>
      <nav aria-label={tr('Main')} className="w-52 overflow-y-auto p-3">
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
      <Dialog.Trigger render={<Button look="quiet" icon aria-label={tr('Open menu')} className="-ms-2 size-11 lg:hidden" />}>
        <ListIcon />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/35 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-y-0 start-0 z-40 w-72 max-w-[85vw] overflow-y-auto bg-side p-3 outline-none transition-transform duration-200 ease-out data-ending-style:-translate-x-full data-starting-style:-translate-x-full rtl:data-ending-style:translate-x-full rtl:data-starting-style:translate-x-full">
          <Dialog.Title className="sr-only">{tr('Menu')}</Dialog.Title>
          <div className="mb-3 flex items-center justify-between">
            <Brand />
            <Dialog.Close render={<Button look="quiet" icon aria-label={tr('Close menu')} className="size-11" />}>
              <XIcon />
            </Dialog.Close>
          </div>
          <CompanyMenu />
          <nav aria-label={tr('Main')}>
            <NavTree groups={nav} />
          </nav>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** Left out where the bar has no room for it. Search still offers it there. */
function FullScreenButton({ tight }: { tight: boolean }) {
  const on = useFullScreen()
  const name = on ? tr('Leave full screen') : tr('Full screen')
  if (!canFill()) return null
  return (
    <Tooltip side="bottom" text={name}>
      <Button look="quiet" icon className={cx('max-md:hidden', tight && 'lg:max-xl:hidden')} aria-label={name} onClick={() => void toggleFullScreen()}>
        {on ? <CornersInIcon /> : <CornersOutIcon />}
      </Button>
    </Tooltip>
  )
}

function Tools({ tight }: { tight: boolean }) {
  const [settings, set] = useSettings()
  const [open, setOpen] = useState(false)
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  return (
    <div className="ms-auto flex items-center gap-1">
      <NoticeBell notices={useNotices()} today={rightNow().day} onChange={changeNotices} all="/notifications" />
      <FullScreenButton tight={tight} />
      <Button look="quiet" icon className="max-[24rem]:hidden" aria-label={dark ? tr('Use light theme') : tr('Use dark theme')} onClick={() => set({ theme: dark ? 'light' : 'dark' })}>
        {dark ? <SunIcon /> : <MoonIcon />}
      </Button>
      <Button look="quiet" icon className="max-[26rem]:hidden" aria-label={tr('Layout and preview settings')} onClick={() => setOpen(true)}>
        <GearSixIcon />
      </Button>
      <AccountMenu onLayout={() => setOpen(true)} />
      <Later when={open}><SettingsDialog open={open} onOpenChange={setOpen} /></Later>
    </div>
  )
}

const onScroll = (tell: () => void) => {
  addEventListener('scroll', tell, { passive: true })
  return () => removeEventListener('scroll', tell)
}

/** Stays in place while the page scrolls under it. The line only shows once something has. Its height is --bar, in styles.css. */
function TopBar({ icons }: { icons: boolean }) {
  const [{ layout }, set] = useSettings()
  const nav = useNav()
  const top = layout === 'top'
  const scrolled = useSyncExternalStore(onScroll, () => scrollY > 0)
  const setIcons = useCallback((on: boolean) => set({ layout: on ? 'rail' : 'side' }), [set])
  return (
    <div data-bar className="sticky top-0 z-20 bg-bg [@media(max-height:30rem)]:static print:hidden">
      <OfflineBar />
      <PreviewBar />
      <header className={cx('flex h-16 items-center gap-1 px-4 transition-shadow duration-150 sm:px-6 lg:px-10', scrolled && 'shadow-[0_1px_0_var(--line)]', top && 'lg:shadow-[0_1px_0_var(--line)] lg:max-xl:px-6')}>
        <MobileNav />
        <div className={cx('min-w-0', !top && 'lg:hidden')}>
          <Brand />
        </div>
        {top && (
          <nav aria-label={tr('Main')} className="ms-2 hidden gap-0.5 lg:flex">
            {across(nav).map((item) => <NavTop key={item.label} item={item} />)}
          </nav>
        )}
        {(layout === 'side' || icons) && <MenuButton icons={icons} onChange={setIcons} />}
        <Search small={top} />
        <Tools tight={top} />
      </header>
    </div>
  )
}

export function Shell() {
  const [{ layout }] = useSettings()
  const icons = layout === 'rail'
  const { pathname } = useLocation()
  useEffect(() => {
    // Braces matter: newer browsers return a promise here, and React would call it as clean-up.
    window.scrollTo(0, 0)
  }, [pathname])
  useEffect(() => watchVersion(), [])
  return (
    <>
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }} className="print:hidden fixed start-3 top-3 z-50 -translate-y-20 rounded-lg bg-act px-4 py-2 text-on-act focus:translate-y-0">
        {tr('Skip to content')}
      </a>
      <div className="flex min-h-dvh">
        <div className="hidden lg:contents print:hidden">
          {(layout === 'side' || icons) && <Side icons={icons} />}
          {layout === 'columns' && <Columns />}
        </div>
        <div className="min-w-0 flex-1">
          <TopBar icons={icons} />
          <main id="main" tabIndex={-1} className="mx-auto max-w-[90rem] px-4 pt-2 pb-16 outline-none sm:px-6 lg:px-10">
            <Guard><Outlet /></Guard>
          </main>
          <ThemeButton />
          <Away />
          <PageName known={useNames()} />
        </div>
      </div>
    </>
  )
}
