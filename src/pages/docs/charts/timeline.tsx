import { firings, now } from '@/demo/data'
import { tiles } from '@/demo/tiles'
import { addDays, daysBetween, monthName, shortDate } from '@/lib/dates'
import { clock } from '@/lib/format'
import { TimelineChart } from '@/ui/charts/timeline'
import type { Page } from '../types'

const colours = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)']
const kilns = [1, 2, 3, 4].map((k) => ({ name: `Kiln ${k}`, bars: firings.filter((f) => f.kiln === k).map((f) => ({ name: tiles[f.tile].name, from: f.start, to: f.end, colour: colours[k - 1] })) }))

const start = '2027-01-01'
const day = (iso: string) => daysBetween(start, iso)
const rebuild = [
  { name: 'Plan', bars: [{ name: 'Drawings', from: day('2027-01-04'), to: day('2027-01-29') }] },
  { name: 'Build', bars: [{ name: 'Floor', from: day('2027-02-01'), to: day('2027-02-19'), colour: colours[1] }, { name: 'Walls and oven', from: day('2027-02-22'), to: day('2027-04-02'), colour: colours[1] }] },
  { name: 'Try it', bars: [{ name: 'Test firings', from: day('2027-03-22'), to: day('2027-04-23'), colour: colours[2] }] },
]
const months = ['2027-01-01', '2027-02-01', '2027-03-01', '2027-04-01']

export const page: Page = {
  when: 'Use it to show what ran when, and where the gaps are. For work that people move and connect, use the timeline in Projects.',
  examples: [
    { show: 'Day', title: 'One day', note: 'A line shows the time now.', wide: true },
    { show: 'Months', title: 'A few months', note: 'Any number can be a day, as long as you say how to write it.', wide: true },
  ],
  options: [
    ['rows', 'A name and bars for each. A bar needs a name, from and to.'],
    ['format', 'Writes a place on the scale, such as 14:00.', 'the number'],
    ['marks', 'Which places to write along the top. Give a name to write something else there.', 'about six'],
    ['now', 'Draws a line, with a name under it.', 'none'],
  ],
}

export function Day() {
  return <TimelineChart label="Kilns today" rows={kilns} range={[6, 24]} marks={[6, 9, 12, 15, 18, 21]} format={clock} now={{ at: now, name: clock(now) }} />
}

export function Months() {
  return <TimelineChart label="Rebuilding kiln 3" rows={rebuild} range={[0, day('2027-05-01')]} marks={months.map((m) => ({ at: day(m), name: monthName(m).slice(0, 3) }))} format={(n) => shortDate(addDays(start, n))} />
}
