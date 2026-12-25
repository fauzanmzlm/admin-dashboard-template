import { useMemo } from 'react'
import { useLocation } from 'react-router'
import { useAccess } from '@/lib/access'
import { nav } from './nav'
import { closest, names, only } from './nav-match'

/** The menu for whoever is signed in. */
export function useNav() {
  const { role, opens } = useAccess()
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `opens` only changes with the role.
  return useMemo(() => nav.flatMap((g) => { const items = only(g.items, opens); return items.length ? [{ ...g, items }] : [] }), [role])
}

const all = nav.flatMap((g) => g.items)
/** The menu link that belongs to this page. */
export const useHere = () => closest(all, useLocation().pathname)
/** What the browser tab says for a page in the menu. */
export const useNames = () => names(all, useLocation().pathname)
