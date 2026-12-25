import { quiet as always } from '@/demo/pages'
import { cx } from '@/lib/cx'
import { addDays, dayName } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { kinds, type Often, quiet, type Quiet, wish, wishes } from '@/lib/notices'
import { Checkbox } from '@/ui/checkbox'
import { Select } from '@/ui/select'
import { Switch } from '@/ui/switch'
import { TimeField } from '@/ui/time-field'
import { Group } from './frame'

const ways = [['app', tr('App')], ['email', tr('Email')], ['phone', tr('Phone')]] as const
const often: { value: Often; label: string }[] = [{ value: 'now', label: tr('Straight away') }, { value: 'daily', label: tr('Once a day') }, { value: 'never', label: tr('Never') }]
// 5 January 2026 was a Monday.
const days = Array.from({ length: 7 }, (_, i) => dayName(addDays('2026-01-05', i)))

export function Notifications() {
  const wanted = wishes.use()
  const now = quiet.use()
  const set = (patch: Partial<Quiet>) => quiet.set((q) => ({ ...q, ...patch }))
  return (
    <>
      <Group title={tr('What we tell you')} words={tr('Changes are saved as you make them. Once a day means one summary in the morning.')}>
        <ul>
          {kinds.map((k) => {
            const want = wanted[k.id] ?? { ...k.ways, often: k.often }
            const off = k.always || want.often === 'never'
            return (
              <li key={k.id} className="border-b border-line py-3.5 first:pt-0 last:border-0">
                <div role="group" aria-label={k.name} className="grid items-center gap-x-4 gap-y-3 sm:grid-cols-[minmax(0,1fr)_8.75rem]">
                  <div>
                    <p className="font-[560]">{k.name}</p>
                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
                      {ways.map(([id, name]) => <Checkbox key={id} disabled={off} checked={want[id] && want.often !== 'never'} onCheckedChange={(on) => { wish(k.id, { [id]: on }) }}>{name}</Checkbox>)}
                    </div>
                  </div>
                  {k.always ? <p className="text-[0.8125rem] text-ink-2">{tr('Can’t be turned off')}</p> : <Select hideLabel label={tr('How often: {name}', { name: k.name })} value={want.often} onChange={(to) => { wish(k.id, { often: to }) }} options={often} />}
                </div>
              </li>
            )
          })}
        </ul>
      </Group>
      <Group title={tr('Quiet hours')} words={always}>
        <Switch checked={now.on} onCheckedChange={(on) => set({ on })} hint={tr('They wait in the list, without a message, an email or a sound')}>{tr('Hold everything until later')}</Switch>
        {now.on && (
          <div className="mt-5 grid gap-5">
            <div className="grid grid-cols-2 gap-4 sm:max-w-sm">
              <TimeField label={tr('From')} value={now.from} onChange={(from) => from && set({ from })} />
              <TimeField label={tr('To')} value={now.to} onChange={(to) => to && set({ to })} />
            </div>
            <fieldset>
              <legend className="font-[560]">{tr('Quiet all day')}</legend>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {days.map((name, i) => {
                  const on = now.days.includes(i)
                  return <button key={name} type="button" aria-pressed={on} onClick={() => set({ days: on ? now.days.filter((d) => d !== i) : [...now.days, i] })} className={cx('relative h-9 min-w-12 rounded-lg px-2.5', on ? 'bg-act font-[560] text-on-act' : 'ring-1 ring-inset ring-line hover:bg-fill')}>{name.slice(0, 3)}<span className="sr-only">{name.slice(3)}</span></button>
                })}
              </div>
            </fieldset>
          </div>
        )}
      </Group>
    </>
  )
}
