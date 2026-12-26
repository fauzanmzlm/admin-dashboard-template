import { EnvelopeSimpleIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import type { Person } from '@/demo/widgets'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Avatar } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { Fetched } from '@/ui/fetched'
import { TextField } from '@/ui/field'
import { toast } from '@/ui/toast'

/** Ignores accents, so "aisyah" finds Aisyah. */
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

function Search({ team }: { team: Person[] }) {
  const [words, setWords] = useState('')
  const [chosen, setChosen] = useState(team[0]?.name)
  const found = team.filter((p) => plain(`${p.name} ${p.role} ${p.place}`).includes(plain(words.trim())))
  const person = found.find((p) => p.name === chosen) ?? found[0]
  return (
    <div className="grid h-full sm:grid-cols-2">
      <div className="min-w-0 p-4">
        <TextField hideLabel label={tr('Search the team')} placeholder={tr('Search by name or role')} before={<MagnifyingGlassIcon aria-hidden />} value={words} onValueChange={setWords} />
        <ul aria-label={tr('Team')} className="mt-2 min-h-84">
          {found.map((p) => (
            <li key={p.name}>
              <button type="button" aria-pressed={p === person} onClick={() => setChosen(p.name)} className={cx('flex h-12 w-full items-center gap-3 rounded-lg px-2 text-start', p === person ? 'bg-fill' : 'hover:bg-side')}>
                <Avatar name={p.name} decorative />
                <span className="min-w-0">
                  <span className="block truncate font-[560]">{p.name}</span>
                  <span className="block truncate text-[0.8125rem] text-ink-2">{p.role}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p role="status" className={found.length ? 'sr-only' : '-mt-80 px-2 text-ink-2'}>{found.length ? tr('{n} found', { n: found.length }) : tr('Nobody matches. Try a first name or a job.')}</p>
      </div>
      <div className="border-line p-6 max-sm:border-t sm:border-s">
        {person && (
          <div className="grid h-full content-center justify-items-center text-center">
            <Avatar name={person.name} size="large" online={person.online} />
            <h2 className="mt-3">{person.name}</h2>
            <p className="text-ink-2">{person.role}, {person.place}</p>
            <p className="mt-3 max-w-56 text-balance">{person.does}</p>
            <p className="mt-1 text-[0.8125rem] text-ink-3">{tr('Here since {since}', { since: person.since })}</p>
            <Button look="secondary" className="mt-4" onClick={() => toast(tr('New message to {name}', { name: person.name }))}><EnvelopeSimpleIcon aria-hidden /> {tr('Message')}</Button>
          </div>
        )}
      </div>
    </div>
  )
}

export function PeopleSearch() {
  return (
    <section aria-label={tr('Team')} className="h-full overflow-hidden rounded-xl bg-panel ring-1 ring-line">
      <Fetched path="/team" what={tr('The team')} empty={tr('People you invite show up here.')} className="h-80">
        {(team) => <Search team={team} />}
      </Fetched>
    </section>
  )
}
