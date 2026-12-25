import { EnvelopeSimpleIcon, MapPinIcon, PencilSimpleIcon } from '@phosphor-icons/react'
import { useParams } from 'react-router'
import { today } from '@/demo/data'
import { Tile, tiles } from '@/demo/tiles'
import { happenings, projects, team, upcoming } from '@/demo/widgets'
import { shortDate } from '@/lib/dates'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Avatar } from '@/ui/avatar'
import { Button, LinkButton } from '@/ui/button'
import { Progress } from '@/ui/progress'
import { Tabs } from '@/ui/tabs'
import { Timeline } from '@/ui/timeline'
import { toast } from '@/ui/toast'

export function Profile() {
  const { name } = useParams()
  const person = team.find((p) => p.name.toLowerCase().split(' ')[0] === name) ?? team[0]
  if (!person) return null
  const you = person.name === tr('Inês Matos')
  const next = upcoming.filter((u) => u.people.includes(person.name))
  const first = person.name.split(' ')[0]
  return (
    <>
      <div aria-hidden className="h-32 overflow-hidden rounded-2xl" style={{ background: tiles.alfama.ground }}>
        <svg width="100%" height="128">
          <defs>
            <pattern id="banner" width="256" height="128" patternUnits="userSpaceOnUse">
              {[0, 3, 2, 1, 2, 1, 0, 3].map((turn, i) => <g key={i} transform={`translate(${(i % 4) * 64} ${i > 3 ? 64 : 0}) scale(1.6) rotate(${turn * 90} 20 20)`}>{tiles.alfama.art}</g>)}
            </pattern>
          </defs>
          <rect width="100%" height="128" fill="url(#banner)" />
        </svg>
      </div>
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3 px-1 sm:px-5">
        <span className="relative -mt-9 grid size-24 place-items-center rounded-full bg-fill-strong text-3xl font-[560] ring-4 ring-bg" aria-hidden>{person.name.split(' ').map((w) => w[0]).filter((_, i, all) => !i || i === all.length - 1).join('').toUpperCase()}</span>
        <div className="me-auto pt-3"><h1>{person.name}</h1><p className="text-ink-2">{person.role}</p></div>
        {you ? <LinkButton to="/settings/you" look="secondary"><PencilSimpleIcon aria-hidden />{tr('Edit profile')}</LinkButton> : <Button onClick={() => toast(tr('Message to {first} opens here', { first }))}><EnvelopeSimpleIcon aria-hidden />{tr('Write to')} {first}</Button>}
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <aside aria-label={tr('About')} className="sm:px-5 lg:pe-0">
          <p>{person.does}</p>
          <dl className="mt-5 grid grid-cols-[6rem_minmax(0,1fr)] gap-y-2 [&_dt]:text-ink-2">
            <dt>{tr('Place')}</dt><dd className="flex items-center gap-1.5"><MapPinIcon aria-hidden />{person.place}</dd>
            <dt>{tr('Since')}</dt><dd>{tr('{since}, {today} years', { since: person.since, today: Number(today.slice(0, 4)) - person.since })}</dd>
            <dt>{tr('Now')}</dt><dd>{person.online ? tr('Online') : tr('Away')}</dd>
          </dl>
          <h2 className="mt-8">{tr('Works with')}</h2>
          <ul className="mt-3 grid gap-3">{team.filter((p) => p !== person).slice(0, 4).map((p) => <li key={p.name} className="flex items-center gap-3"><Avatar name={p.name} decorative /><div><p className="font-[560]">{p.name}</p><p className="text-[0.8125rem] text-ink-2">{p.role}</p></div></li>)}</ul>
        </aside>
        <div className="min-w-0">
          <Tabs
            key={person.name}
            label={tr('Profile')}
            tabs={[
              { value: 'work', label: tr('Work'), panel: <ul className="mt-5 grid gap-4 sm:grid-cols-2">{projects.map((p) => { const all = p.done + p.firing + p.waiting; return <li key={p.name} className="rounded-xl p-4 ring-1 ring-line soft:bg-panel"><div className="mb-4 flex items-center gap-3"><Tile id={p.tile} size={40} className="rounded-md" /><div><p className="font-[560]">{p.name}</p><p className="text-[0.8125rem] text-ink-2">{tr('Due {due}', { due: shortDate(p.due) })}</p></div></div><Progress label={tr('Tiles ready')} value={(p.done / all) * 100} detail={tr('{done} of {all}', { done: count(p.done), all: count(all) })} /></li> })}</ul> },
              { value: 'next', label: tr('Coming up'), count: next.length, panel: <div className="mt-6">{next.length ? <Timeline label={tr('Coming up')} moments={next.map((n) => ({ title: n.title, when: `${shortDate(n.date)}, ${n.time}` }))} /> : <p className="py-8 text-center text-ink-2">{tr('Nothing planned.')}</p>}</div> },
              { value: 'past', label: tr('Lately'), panel: <div className="mt-6"><Timeline label={tr('Lately')} moments={happenings.map((h) => ({ title: h.title, when: h.when, children: h.words }))} /></div> },
            ]}
          />
        </div>
      </div>
    </>
  )
}
