import { theme as saved } from '@/theme'
import { sameLook } from './looks'
import { useSettings } from './settings'
import type { Theme } from './theme'

/** The theme on screen, and a way to try another. Only this person sees it until it is saved in src/theme.ts. */
export function useLook() {
  const [{ look = saved }, set] = useSettings()
  const wear = (next?: Theme) => set({ look: !next || sameLook(next, saved) ? undefined : next })
  return { look, changed: !sameLook(look, saved), wear, change: (part: Partial<Theme>) => wear({ ...look, ...part }) }
}
