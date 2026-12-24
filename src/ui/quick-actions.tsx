import { PlusIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { Button } from './button'
import { Menu, type MenuEntry } from './menu'

/** A round button that stays in the corner while the page scrolls. With `entries`, it opens a short menu. */
export function QuickActions({ label, icon = <PlusIcon aria-hidden weight="bold" />, entries, run, inside }: { label: string; icon?: ReactNode; entries?: MenuEntry[]; run?: () => void; /** Stays in the corner of the nearest box, not of the window. */ inside?: boolean }) {
  const button = <Button icon aria-label={label} title={label} onClick={entries ? undefined : run} className="size-13! rounded-full! shadow-pop [&_svg]:size-5!">{icon}</Button>
  return <div className={cx('end-5 bottom-5 z-20', inside ? 'absolute' : 'fixed')}>{entries ? <Menu align="end" side="top" entries={entries} trigger={button} /> : button}</div>
}
