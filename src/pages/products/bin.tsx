import { today } from '@/demo/data'
import { price } from '@/lib/format'
import { cheapest, stockOf } from '@/demo/products'
import { tr } from '@/lib/i18n'
import { Bin } from '@/ui/bin'
import { Breadcrumb } from '@/ui/bits'
import { toast } from '@/ui/toast'
import { bin, erase, KEEP, Picture, putBack } from './parts'

export function ProductsBin() {
  const rows = bin.use()
  return (
    <>
      <Breadcrumb items={[{ label: tr('Products'), to: '/products' }, { label: tr('Bin') }]} />
      <h1 className="mt-2">{tr('Bin')}</h1>
      <p className="mt-1 mb-6 text-ink-2">{tr('Deleted products stay here for {KEEP} days. They are out of the shop until you put them back.', { KEEP })}</p>
      <Bin
        names={[tr('product'), tr('products')]} rows={rows} getId={(p) => p.id} nameOf={(p) => p.name} keep={KEEP} today={today}
        columns={[
          { id: 'name', header: tr('Product'), width: 240, value: (p) => p.name, cell: (p) => <span className="flex items-center gap-3 font-[560]"><Picture product={p} across={1} className="size-9 shrink-0 rounded-md ring-1 ring-line" />{p.name}</span> },
          { id: 'price', header: tr('Price'), width: 100, number: true, value: cheapest, cell: (p) => price(cheapest(p)) },
          { id: 'stock', header: tr('Pieces'), width: 90, number: true, value: stockOf },
        ]}
        onBack={putBack}
        onErase={(list) => { erase(list); toast(tr('{x} deleted for good', { x: list.length === 1 ? list[0]?.name : tr('{n} products', { n: list.length }) })) }}
      />
    </>
  )
}
