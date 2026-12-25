import { DirectionProvider } from '@base-ui/react/direction-provider'
import { createContext, type ReactNode, use, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { brand } from '@/brand'
import { theme } from '@/theme'
import type { Spot } from '@/ui/toast'
import { plain, type Theme, wear } from './theme'

export type Settings = {
  theme: 'system' | 'light' | 'dark'
  layout: 'side' | 'rail' | 'top' | 'columns'
  dir: 'ltr' | 'rtl'
  /** Where messages such as "Order packed" appear. */
  messages: Spot
  /** Tried in the theme maker. Without it, src/theme.ts decides. */
  look?: Theme
  /** Shows or hides the theme button for this person. Without it, src/brand.tsx decides. */
  themeButton?: boolean
}

const KEY = `${brand.name.toLowerCase().replace(/\W+/g, '-')}-settings`
const defaults: Settings = { theme: 'system', layout: 'side', dir: 'ltr', messages: 'bottom-end' }

function load(): Settings {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    // A theme kept by an older version can miss a part.
    return { ...defaults, ...kept, ...(kept.look && { look: { ...plain, ...kept.look } }) }
  } catch {
    return defaults
  }
}

const Context = createContext<[Settings, (patch: Partial<Settings>) => void]>([defaults, () => {}])
export const useSettings = () => use(Context)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings))
    } catch {
      // Private windows can refuse storage. The settings still work until the page closes.
    }
    const root = document.documentElement
    root.dir = settings.dir
    const system = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = settings.theme === 'dark' || (settings.theme === 'system' && system.matches)
      root.dataset.theme = dark ? 'dark' : 'light'
    }
    apply()
    system.addEventListener('change', apply)
    return () => system.removeEventListener('change', apply)
  }, [settings])

  const { look = theme } = settings
  // Before the first paint, so the page never flashes in other colours.
  useLayoutEffect(() => wear(look), [look])

  const value = useMemo(
    () => [settings, (patch: Partial<Settings>) => setSettings((old) => ({ ...old, ...patch }))] as [Settings, (p: Partial<Settings>) => void],
    [settings],
  )
  return (
    <Context value={value}>
      <DirectionProvider direction={settings.dir}>{children}</DirectionProvider>
    </Context>
  )
}
