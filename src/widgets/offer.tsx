import { Tile, type TileId } from '@/demo/tiles'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { toast } from '@/ui/toast'

const box: { id: TileId; turn: number }[] = [
  { id: 'belem', turn: 0 }, { id: 'alfama', turn: 1 }, { id: 'tejo', turn: 1 },
  { id: 'forno', turn: 2 }, { id: 'rossio', turn: 0 }, { id: 'alfama', turn: 2 },
]

export function Offer() {
  return (
    <section aria-label={tr('Offer')} className="flex h-full flex-col overflow-hidden rounded-xl bg-panel ring-1 ring-line">
      <div aria-hidden className="grid grid-cols-6 overflow-hidden">
        {box.map((t, i) => <Tile key={i} id={t.id} turn={t.turn} className="block w-full" />)}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2>{tr('Free sample box')}</h2>
        <p className="mt-1 mb-5 text-ink-2">{tr('Six tiles to try at home, posted to you. Order by 6 January.')}</p>
        <Button className="mt-auto self-start" onClick={() => toast(tr('Sample box on its way'))}>{tr('Send me a box')}</Button>
      </div>
    </section>
  )
}
