import { CoinsIcon, HandCoinsIcon, PackageIcon, TruckIcon } from '@phosphor-icons/react'
import { orders, shipped } from '@/demo/data'
import { owed, SALES, SALES_BEFORE } from '@/demo/money'
import { levelOf, products } from '@/demo/products'
import { useAccess } from '@/lib/access'
import { count, money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Change } from '@/ui/change'
import { SummaryCards } from '@/ui/summary-cards'

/** Shows only what the person may open. */
export function FigureCards({ className }: { className?: string }) {
  const { opens } = useAccess()
  const levels = products.use().map(levelOf)
  const [low, gone] = [levels.filter((l) => l === 'Running low').length, levels.filter((l) => l === 'Sold out').length]
  const [before, now] = shipped.slice(-2)
  const cards = [
    { name: tr('Sales in December'), value: money(SALES), note: <Change now={SALES} before={SALES_BEFORE} unit="money" good="up" than={tr('November')} />, icon: <CoinsIcon />, to: '/sales' },
    { name: tr('Tiles shipped'), value: count(now?.tiles ?? 0), note: <Change now={now?.tiles ?? 0} before={before?.tiles ?? 0} good="up" than={tr('November')} />, icon: <TruckIcon />, to: '/orders' },
    { name: tr('Money owed to you'), value: money(owed.reduce((sum, o) => sum + o.total, 0)), note: tr('{n} of {all} orders', { n: owed.length, all: orders.length }), icon: <HandCoinsIcon />, to: '/finance' },
    { name: tr('Running low'), value: tr('{n} products', { n: low }), note: tr('{n} sold out', { n: gone }), icon: <PackageIcon />, to: '/products' },
  ]
  return <SummaryCards label={tr('At a glance')} items={cards.filter((c) => opens(c.to))} className={className} />
}
