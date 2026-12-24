import { DirectionProvider } from '@base-ui/react/direction-provider'
import { createContext, type ReactNode, use, useEffect, useMemo, useState } from 'react'

export type Settings = {
  theme: 'system' | 'light' | 'dark'
  layout: 'side' | 'rail' | 'top' | 'columns'
  dir: 'ltr' | 'rtl'
}

const KEY = 'azulo-settings'
const defaults: Settings = { theme: 'system', layout: 'side', dir: 'ltr' }

function load(): Settings {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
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
