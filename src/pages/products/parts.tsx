import { CopySimpleIcon, EyeIcon, EyeSlashIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import type { NavigateFunction } from 'react-router'
import { today } from '@/demo/data'
import { Pattern } from '@/demo/pattern'
import { change, type Level, levelOf, type Product, products, sizeFacts, type State } from '@/demo/products'
import type { useAccess } from '@/lib/access'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import type { MenuEntry } from '@/ui/menu'
import type { Binned } from '@/ui/bin'
import { toast } from '@/ui/toast'
import { createStore } from '@/lib/store'

/** The cover photo, or the tile laid as a floor. */
export function Picture({ product: p, across, className, label }: { product: Pick<Product, 'shape' | 'ground' | 'ink' | 'photos' | 'name'>; across?: number; className?: string; label?: string }) {
  const cover = p.photos[0]
  if (cover) return <img src={cover.src} alt={label ?? ''} className={cx('object-cover', className)} />
  const n = across ?? sizeFacts['14 cm'].across
  return <Pattern shape={p.shape} ground={p.ground} ink={p.ink} cols={n} rows={n} label={label} className={className} />
}

const dots: Record<Level, string> = { 'In stock': 'bg-good', 'Running low': 'bg-warn', 'Sold out': 'bg-bad' }
export function StockMark({ product, count }: { product: Product; count?: string }) {
  const level = levelOf(product)
  return <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap', level === 'Sold out' && 'text-bad')}><i aria-hidden className={cx('size-2 rounded-full', dots[level])} />{level === 'In stock' && count ? count : tr(level)}</span>
}

const these = (list: Product[]) => (list.length === 1 ? (list[0]?.name ?? '') : tr('{n} products', { n: list.length }))
export function setState(list: Product[], state: State) {
  const ids = new Set(list.map((p) => p.id))
  const undo = change((all) => all.map((p) => (ids.has(p.id) ? { ...p, state } : p)))
  toast(tr('{list} {x} now {x2}', { list: these(list), x: list.length === 1 ? tr('is') : tr('are'), x2: state === 'Draft' ? tr('a draft') : tr(state).toLowerCase() }), { undo })
}
/** Deleted products wait here, so nothing is lost by a slip. */
export const KEEP = 30
export const bin = createStore<Binned<Product>[]>([])
export function remove(list: Product[]) {
  const ids = new Set(list.map((p) => p.id))
  const undo = change((all) => all.filter((p) => !ids.has(p.id)))
  bin.set((all) => [...list.map((p) => ({ ...p, binned: today })), ...all])
  toast(tr('{list} moved to the bin', { list: these(list) }), { undo: () => { undo(); erase(list) } })
}
export function erase(list: Product[]) {
  const ids = new Set(list.map((p) => p.id))
  bin.set((all) => all.filter((p) => !ids.has(p.id)))
}
export function putBack(list: Binned<Product>[]) {
  change((all) => [...list, ...all])
  erase(list)
  toast(tr('{list} {x} back', { list: these(list), x: list.length === 1 ? tr('is') : tr('are') }))
}
/** The first free address: "alfama-cobalt-2" when "alfama-cobalt" is taken. */
export function freeId(wanted: string) {
  const taken = new Set([...products.get(), ...bin.get()].map((p) => p.id))
  let id = wanted
  for (let n = 2; taken.has(id) || id === 'new' || id === 'bin'; n++) id = `${wanted}-${n}`
  return id
}

export function entriesFor(p: Product, go: NavigateFunction, can: ReturnType<typeof useAccess>['can'], gone?: () => void): MenuEntry[] {
  const erase: MenuEntry = { label: tr('Move to the bin'), icon: <TrashIcon />, danger: true, run: () => { gone?.(); remove([p]) } }
  const copy: MenuEntry = {
    label: tr('Make a copy'), icon: <CopySimpleIcon />,
    run: () => {
      const id = freeId(`${p.id}-copy`)
      change((all) => [{ ...p, id, name: tr('{name}, copy', { name: p.name }), state: 'Draft', added: today, sizes: p.sizes.map((s) => ({ ...s, code: `${s.code}-2`, stock: 0 })) }, ...all])
      void go(can('products', 'change') ? `/products/${id}/edit` : `/products/${id}`)
    },
  }
  const [changes, add, del] = [can('products', 'change'), can('products', 'add'), can('products', 'delete')]
  return [
    ...(changes ? [{ label: tr('Change'), icon: <PencilSimpleIcon />, run: () => void go(`/products/${p.id}/edit`) }] : []),
    ...(add ? [copy] : []),
    ...(changes ? [p.state === 'On sale' ? { label: tr('Hide from the shop'), icon: <EyeSlashIcon />, run: () => setState([p], 'Hidden') } : { label: tr('Put on sale'), icon: <EyeIcon />, run: () => setState([p], 'On sale') }] : []),
    ...(del ? (changes || add ? ['line' as const, erase] : [erase]) : []),
  ]
}
