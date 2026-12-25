import type { Icon } from '@phosphor-icons/react'

export type NavItem = { label: string; to?: string; icon?: Icon; count?: number; children?: NavItem[] }
export type NavGroup = { label?: string; items: NavItem[] }

const links = (items: NavItem[]): string[] => items.flatMap((i) => (i.to ? [i.to] : links(i.children ?? [])))
/** The menu link for an address: the page itself, or the closest one above it, such as Customers for one customer. */
export const closest = (items: NavItem[], path: string) =>
  links(items).filter((to) => to === path || (to !== '/' && path.startsWith(`${to}/`))).sort((a, b) => b.length - a.length)[0]
export const holds = (item: NavItem, here: string | undefined): boolean => (item.to ? item.to === here : !!item.children?.some((c) => holds(c, here)))

/** The names on the way to a page in the menu, the page first: Stock, Products. Nothing for a page that is not in it. */
export const names = (items: NavItem[], path: string): string[] => {
  for (const i of items) {
    if (i.to === path) return [i.label]
    const inside = names(i.children ?? [], path)
    if (inside.length) return [...inside, i.label]
  }
  return []
}

/** The menu without the pages someone can't open, and without groups that have nothing left. */
export const only = (items: NavItem[], opens: (path: string) => boolean): NavItem[] =>
  items.flatMap((item) => {
    if (item.to) return opens(item.to) ? [item] : []
    const children = only(item.children ?? [], opens)
    return children.length ? [{ ...item, children }] : []
  })

/** A line in the account menu. */
export type AccountLink = { label: string; icon: Icon; to: string }
