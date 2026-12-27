import { CircleHalfIcon, CornersInIcon, CornersOutIcon, MagnifyingGlassIcon, SignOutIcon, TextAlignRightIcon } from '@phosphor-icons/react'
import { lazy, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { cx } from '@/lib/cx'
import { canFill, toggleFullScreen, useFullScreen } from '@/lib/full-screen'
import { tr } from '@/lib/i18n'
import { useSettings } from '@/lib/settings'
import type { Command } from '@/ui/command'
import { Later } from '@/ui/later'
import type { NavItem } from './nav-match'
import { useNav } from './use-nav'

const load = () => import('@/ui/command')
const CommandPalette = lazy(async () => ({ default: (await load()).CommandPalette }))

type Place = { label: string; to: string; group: string; icon?: NavItem['icon'] }
const places = (items: NavItem[], group: string, icon?: NavItem['icon']): Place[] =>
  items.flatMap((i) => (i.to ? [{ label: i.label, to: i.to, group, icon: i.icon ?? icon }] : places(i.children ?? [], i.label, i.icon ?? icon)))

/** Finds any page in the menu, and a few actions. Opens with Ctrl K, or Cmd K on a Mac. */
export function Search({ small }: { small?: boolean }) {
  const [open, setOpen] = useState(false)
  const [settings, set] = useSettings()
  const go = useNavigate()
  const nav = useNav()
  const full = useFullScreen()
  const mac = /Mac|iP/.test(navigator.userAgent)

  // Fetched soon after the page shows, so the first letters someone types are never lost.
  useEffect(() => {
    const wait = setTimeout(() => void load(), 600)
    return () => clearTimeout(wait)
  }, [])
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || !(mac ? e.metaKey : e.ctrlKey) || e.shiftKey || e.altKey) return
      e.preventDefault()
      setOpen((o) => !o)
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [mac])

  const commands = useMemo<Command[]>(
    () => [
      ...nav.flatMap((g) => places(g.items, g.label ?? tr('Go to'))).map(({ label, to, group, icon: Icon }) => ({ label, group, icon: Icon && <Icon aria-hidden />, run: () => void go(to) })),
      { label: tr('Switch between light and dark'), group: tr('Actions'), words: tr('theme night'), icon: <CircleHalfIcon aria-hidden />, run: () => set({ theme: document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark' }) },
      { label: tr('Switch reading direction'), group: tr('Actions'), words: tr('rtl arabic hebrew'), icon: <TextAlignRightIcon aria-hidden />, run: () => set({ dir: settings.dir === 'rtl' ? 'ltr' : 'rtl' }) },
      ...(canFill() ? [{ label: full ? tr('Leave full screen') : tr('Full screen'), group: tr('Actions'), words: tr('fullscreen whole maximise'), icon: full ? <CornersInIcon aria-hidden /> : <CornersOutIcon aria-hidden />, run: () => void toggleFullScreen() }] : []),
      { label: tr('Sign out'), group: tr('Actions'), icon: <SignOutIcon aria-hidden />, run: () => void go('/signed-out') },
    ],
    [full, go, nav, set, settings.dir],
  )
  return (
    <>
      <button type="button" aria-keyshortcuts={mac ? 'Meta+K' : 'Control+K'} onPointerEnter={() => void load()} onFocus={() => void load()} onClick={() => setOpen(true)} className={cx('flex h-(--medium) items-center gap-2.5 rounded-lg px-2.5 text-ink-2 hover:bg-fill hover:text-ink', !small && 'sm:w-56 sm:ring-1 sm:ring-line sm:ring-inset')}>
        <MagnifyingGlassIcon aria-hidden className={small ? 'size-4.5' : 'size-4.5 sm:size-4'} />
        <span className={small ? 'sr-only' : 'flex-1 text-start max-sm:sr-only'}>{tr('Search')}</span>
        {!small && <kbd className="text-xs max-sm:hidden">{mac ? '⌘ K' : 'Ctrl K'}</kbd>}
      </button>
      <Later when={open}><CommandPalette open={open} onOpenChange={setOpen} commands={commands} /></Later>
    </>
  )
}
