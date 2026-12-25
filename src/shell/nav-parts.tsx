import { CaretDownIcon } from '@phosphor-icons/react'
import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router'
import { cx } from '@/lib/cx'
import { deeps } from '@/lib/pastels'
import { Button, LinkButton } from '@/ui/button'
import { Menu, type MenuEntry } from '@/ui/menu'
import { Tooltip } from '@/ui/tooltip'
import { type NavGroup, type NavItem, holds } from './nav-match'
import { useHere } from './use-nav'

const row = 'flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-start text-ink-2 hover:bg-fill hover:text-ink pointer-coarse:min-h-11'

function Branch({ item, depth, tint = 0 }: { item: NavItem; depth: number; /** Which pastel its icon takes in the soft mood. */ tint?: number }) {
  const inside = holds(item, useHere())
  const [open, setOpen] = useState(inside)
  const id = useId()
  useEffect(() => {
    if (inside) setOpen(true)
  }, [inside])

  const indent = { paddingInlineStart: depth ? `${1.375 + depth * 1}rem` : undefined }
  const Icon = item.icon
  if (item.to)
    return (
      <li>
        <Link to={item.to} aria-current={inside ? 'page' : undefined} style={indent} className={cx(row, inside && 'bg-fill-strong font-[560] text-ink')}>
          {Icon && <Icon size={18} weight={inside ? 'fill' : 'regular'} aria-hidden className={deeps[tint % 4]} />}
          <span className="flex-1">{item.label}</span>
          {item.count && <span className="text-[0.8125rem]">{item.count}</span>}
        </Link>
      </li>
    )
  return (
    <li>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} style={indent} className={cx(row, inside && 'text-ink')}>
        {Icon && <Icon size={18} aria-hidden className={deeps[tint % 4]} />}
        <span className="flex-1">{item.label}</span>
        <CaretDownIcon size={14} aria-hidden className={cx('transition-transform duration-150', !open && '-rotate-90 rtl:rotate-90')} />
      </button>
      <ul id={id} hidden={!open} className="mt-0.5 grid gap-0.5">
        {item.children?.map((c) => <Branch key={c.label} item={c} depth={depth + 1} />)}
      </ul>
    </li>
  )
}

export function NavTree({ groups }: { groups: NavGroup[] }) {
  return groups.map((g, i) => (
    <div key={g.label ?? i} className={i ? 'mt-5' : undefined}>
      {g.label && <p className="px-2.5 pb-1.5 text-[0.8125rem] text-ink-3">{g.label}</p>}
      <ul className="grid gap-0.5">{g.items.map((item, n) => <Branch key={item.label} item={item} depth={0} tint={n} />)}</ul>
    </div>
  ))
}

const toEntries = (items: NavItem[]): MenuEntry[] =>
  items.map((i) => ({ label: i.label, to: i.to, children: i.children && toEntries(i.children) }))

/** One top item as an icon (rail) or as text (top menu). Groups open a nested menu. */
export function NavTop({ item, icon, tint = 0 }: { item: NavItem; icon?: boolean; tint?: number }) {
  const inside = holds(item, useHere())
  const Icon = item.icon
  const look = cx(inside ? 'bg-fill-strong text-ink' : 'font-[450] text-ink-2')
  const content = icon ? Icon && <Icon weight={inside ? 'fill' : 'regular'} className={deeps[tint % 4]} /> : item.label
  if (item.to) {
    const link = (
      <LinkButton to={item.to} look="quiet" icon={icon} className={look} aria-label={icon ? item.label : undefined} aria-current={inside ? 'page' : undefined}>
        {content}
      </LinkButton>
    )
    return icon ? <Tooltip side="inline-end" text={item.label}>{link}</Tooltip> : link
  }
  return (
    <Menu
      side={icon ? 'inline-end' : 'bottom'}
      entries={toEntries(item.children ?? [])}
      trigger={
        <Button look="quiet" icon={icon} className={look} aria-label={icon ? item.label : undefined} title={icon ? item.label : undefined}>
          {content}
          {!icon && <CaretDownIcon aria-hidden className="text-ink-3" />}
        </Button>
      }
    />
  )
}
