import { tr } from '@/lib/i18n'
import { pretendOffline } from '@/lib/online'
import { newVersion } from '@/lib/version'
import { tryAway } from '@/shell/away'
import { Button, LinkButton } from '@/ui/button'

type Line = { code?: number; name: string; when: string } & ({ to: string } | { run: () => void })

const pages: Line[] = [
  { code: 401, name: tr('Signed out'), when: tr('Someone was away too long. They sign in and go back to the same page.'), to: '/sign-in?why=time&next=/errors' },
  { code: 403, name: tr('No access'), when: tr('Their role can’t open the page. They can ask for access.'), to: '/403' },
  { code: 404, name: tr('Not found'), when: tr('The address is wrong, or the page is gone.'), to: '/404' },
  { code: 410, name: tr('Link expired'), when: tr('An old invite, password link or shared file.'), to: '/410' },
  { code: 429, name: tr('Too many tries'), when: tr('Too many requests in a short time. The button waits, then works again.'), to: '/429' },
  { code: 500, name: tr('Server error'), when: tr('Your server broke. The reference helps support find out why.'), to: '/500' },
  { code: 503, name: tr('Maintenance'), when: tr('You closed the app for work.'), to: '/maintenance' },
  { name: tr('No internet'), when: tr('The app can’t start without a connection.'), to: '/offline' },
  { name: tr('Coming soon'), when: tr('Something new opens on a set day.'), to: '/coming-soon' },
]

const live: Line[] = [
  { name: tr('Connection lost'), when: tr('A bar at the top until the internet is back. This one lasts six seconds.'), run: () => pretendOffline(6) },
  { name: tr('About to be signed out'), when: tr('A warning with a countdown. Set the minutes in src/brand.tsx.'), run: tryAway },
  { name: tr('New version'), when: tr('You updated the app while someone had it open.'), run: newVersion },
  { name: tr('A page that breaks'), when: tr('Only that page stops. The menu still works.'), to: '/breaks' },
]

function List({ title, lines }: { title: string; lines: Line[] }) {
  return (
    <section aria-label={title} className="mt-10">
      <h2>{title}</h2>
      <ul className="mt-3 divide-y divide-line rounded-xl bg-panel ring-1 ring-line">
        {lines.map((l) => (
          <li key={l.name} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-5">
            {l.code && <span className="w-10 text-ink-2 tabular-nums">{l.code}</span>}
            <div className="min-w-0 flex-1 basis-48"><p className="font-[560]">{l.name}</p><p className="text-ink-2">{l.when}</p></div>
            {'to' in l ? <LinkButton look="secondary" size="small" to={l.to} aria-label={tr('Open {name}', { name: l.name })}>{tr('Open')}</LinkButton> : <Button look="secondary" size="small" onClick={l.run} aria-label={tr('Try it, {name}', { name: l.name })}>{tr('Try it')}</Button>}
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Every error design in one place, so you can look at each without causing it. */
export function ErrorPages() {
  return (
    <div className="max-w-3xl">
      <h1>{tr('Error pages')}</h1>
      <p className="mt-1.5 text-ink-2">{tr('What people see when something goes wrong, and what they can do about it.')}</p>
      <List title={tr('Full pages')} lines={pages} />
      <List title={tr('While people work')} lines={live} />
    </div>
  )
}
