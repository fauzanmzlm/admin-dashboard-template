import type { Icon } from '@phosphor-icons/react'

export type NavItem = { label: string; to?: string; icon?: Icon; count?: number; children?: NavItem[] }
export type NavGroup = { label?: string; items: NavItem[] }

/** True on the page itself and on the pages below it, such as one customer. */
export const at = (to: string | undefined, path: string) => !!to && (to === path || (to !== '/' && path.startsWith(`${to}/`)))
export const holds = (item: NavItem, path: string): boolean => at(item.to, path) || !!item.children?.some((c) => holds(c, path))
