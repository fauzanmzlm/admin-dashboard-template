import { Menu as Base } from '@base-ui/react/menu'
import { CaretRightIcon, DesktopIcon, MoonIcon, PaletteIcon, SignOutIcon, SmileyIcon, SunIcon, TranslateIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { me } from '@/brand'
import { roles, useAccess } from '@/lib/access'
import { cx } from '@/lib/cx'
import { changeLanguage, language, tr } from '@/lib/i18n'
import { languages } from '@/malaysia'
import { Flag } from '@/ui/flag'
import { presence, presences, setPresence } from '@/lib/presence'
import { type Settings, useSettings } from '@/lib/settings'
import { initials } from '@/ui/avatar'
import { Badge } from '@/ui/badge'
import { MenuEntries, type MenuEntry, menuPopup } from '@/ui/menu'
import { companyEntries, useCompany } from './company'
import { account } from './nav'
import type { AccountLink } from './nav-match'

const themes: { value: Settings['theme']; name: string; icon: React.ReactNode }[] = [
  { value: 'light', name: tr('Light'), icon: <SunIcon aria-hidden /> },
  { value: 'dark', name: tr('Dark'), icon: <MoonIcon aria-hidden /> },
  { value: 'system', name: tr('Device'), icon: <DesktopIcon aria-hidden /> },
]

function Picture({ dot, large }: { dot: string; large?: boolean }) {
  return (
    <span aria-hidden className={cx('relative grid shrink-0 place-items-center rounded-full bg-fill-strong font-[620]', large ? 'size-11 text-[0.9375rem]' : 'size-9 text-[0.8125rem]')}>
      {initials(me.name)}
      <i className={cx('absolute end-0 bottom-0 size-2.5 rounded-full outline-2', large ? 'outline-pop' : 'outline-bg', dot)} />
    </span>
  )
}

/** Who is signed in, and what is theirs. The links in it are in nav.ts. */
export function AccountMenu({ onLayout }: { onLayout: () => void }) {
  const [settings, set] = useSettings()
  const { role, preview, opens } = useAccess()
  const own = roles.use().find((r) => r.id === me.role)
  const company = useCompany()
  const id = presence.use()
  const now = presences.find((p) => p.id === id) ?? presences[0]
  if (!now) return
  const links = (list: AccountLink[]) => list.filter((l) => opens(l.to)).map((l): MenuEntry => ({ label: l.label, icon: <l.icon />, to: l.to }))
  return (
    <Base.Root>
      <Base.Trigger render={<button type="button" aria-label={tr('{name}, account menu for {name2}, {name3}', { name: initials(me.name), name2: me.name, name3: now.name.toLowerCase() })} className="ms-1 rounded-full"><Picture dot={now.dot} /></button>} />
      <Base.Portal>
        <Base.Positioner align="end" sideOffset={6} className="z-50 outline-none">
          <Base.Popup className={cx(menuPopup, 'w-72 max-w-[calc(100vw-1.5rem)]')}>
            <Base.LinkItem closeOnClick render={<Link to={account.profile} />} className="flex items-center gap-3 rounded-lg p-2.5 outline-none data-highlighted:bg-fill">
              <Picture large dot={now.dot} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate font-[560]">{me.name}</span>
                  {!preview && own && <Badge>{own.name}</Badge>}
                </span>
                <span className="block truncate text-[0.8125rem] text-ink-2">{me.email}</span>
                {preview && <span className="block truncate text-[0.8125rem] text-ink-2">{tr('Seeing the app as')} {role?.name}</span>}
                <span className="sr-only">{tr(', your profile')}</span>
              </span>
              <CaretRightIcon aria-hidden size={16} className="shrink-0 text-ink-3 rtl:-scale-x-100" />
            </Base.LinkItem>
            <MenuEntries
              entries={[
                { label: tr('Status'), after: now.name, icon: <SmileyIcon />, children: presences.map((p) => ({ label: p.name, icon: <i aria-hidden className={cx('mx-0.5 size-2.5 rounded-full', p.dot)} />, checked: p === now, run: () => setPresence(p.id) })) },
                ...(settings.layout === 'top' || settings.layout === 'columns' ? companyEntries(company) : []),
                'line',
                ...links(account.mine),
                'line',
              ]}
            />
            <Base.RadioGroup aria-label={tr('Theme')} value={settings.theme} onValueChange={(theme: Settings['theme']) => set({ theme })} className="mx-1.5 my-1 flex rounded-lg bg-fill p-0.5">
              {themes.map((t) => (
                <Base.RadioItem key={t.value} value={t.value} closeOnClick={false} className="flex h-8 flex-1 cursor-default items-center justify-center gap-1.5 rounded-md text-[0.8125rem] text-ink-2 outline-none data-checked:bg-panel data-checked:font-[560] data-checked:text-ink data-checked:shadow-[0_1px_2px_rgb(0_0_0/0.14)] data-highlighted:text-ink data-highlighted:ring-2 data-highlighted:ring-focus data-highlighted:ring-inset dark:data-checked:bg-fill-strong [&_svg]:size-4">
                  {t.icon}{t.name}
                </Base.RadioItem>
              ))}
            </Base.RadioGroup>
            <MenuEntries
              entries={[
                { label: tr('Language'), after: languages.find((l) => l.id === language)?.name, icon: <TranslateIcon />, children: languages.map((l) => ({ label: l.name, icon: <Flag of={l.id} />, checked: l.id === language, run: () => l.id !== language && changeLanguage(l.id) })) },
                { label: tr('Layout and preview'), icon: <PaletteIcon />, run: onLayout },
                ...links(account.help),
                'line',
                { label: tr('Sign out'), icon: <SignOutIcon className="rtl:-scale-x-100" />, to: '/signed-out' },
              ]}
            />
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
