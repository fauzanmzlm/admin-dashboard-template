import { useState } from 'react'
import { CheckboxList } from '@/ui/checkbox-list'
import { flag, type Page, pick, props, text } from '../types'

const cities = Object.entries({
  North: ['Ipoh', 'George Town', 'Alor Setar', 'Kangar', 'Langkawi'],
  Centre: ['Kuala Lumpur', 'Shah Alam', 'Petaling Jaya', 'Putrajaya', 'Seremban'],
  South: ['Melaka', 'Johor Bahru', 'Muar'],
  'East Coast': ['Kuantan', 'Kuala Terengganu', 'Kota Bharu'],
  'Sabah and Sarawak': ['Kota Kinabalu', 'Kuching', 'Miri', 'Sibu'],
}).flatMap(([group, names]) => names.map((n) => ({ value: n, label: n, group })))
const rooms = ['Bathroom', 'Entrance', 'Kitchen', 'Pool', 'Stairs', 'Terrace'].map((r) => ({ value: r, label: r }))

function Rooms({ columns, ...rest }: { columns: string; search: boolean; all: boolean; disabled: boolean; error: string }) {
  const [on, setOn] = useState(['Kitchen'])
  return <CheckboxList className="w-full max-w-md" label="Rooms" options={rooms} value={on} onChange={setOn} columns={Number(columns) as 1} {...rest} error={rest.error || undefined} />
}

export const page: Page = {
  when: 'Use it when people should see every choice before they pick, such as what someone may do. For a very long list, or a small space, use Select2 with several choices.',
  bench: {
    controls: [pick('columns', 'Columns', ['1', '2', '3'], '2'), flag('search', 'Search'), flag('all', 'Choose all'), text('error', 'Error', ''), flag('disabled', 'Disabled')],
    show: (v) => <Rooms columns={String(v.columns)} search={!!v.search} all={!!v.all} disabled={!!v.disabled} error={String(v.error)} />,
    code: ({ columns, ...v }) => `<CheckboxList label="Rooms"${columns === '1' ? '' : ` columns={${columns}}`}${props(v)} options={rooms} value={rooms} onChange={setRooms} />`,
  },
  examples: [
    { show: 'Cities', title: 'Many, with headings', note: 'Type “por”, then tick “All that match”. What you ticked before stays ticked.' },
    { show: 'Rights', title: 'With a line of help', note: 'One of them can’t be changed.' },
  ],
  keys: [[['Tab'], 'Moves to the search, then through the ticks'], [['Space'], 'Ticks it, or takes the tick away']],
  options: [
    ['options', 'Each has a value and label, and can have a note, a group, or be disabled.'],
    ['value, onChange', 'What is ticked, always in the order of the list.'],
    ['search', 'Adds a search box.', 'only when there are more than ten'],
    ['all', 'Adds a tick for everything in view.'],
    ['columns', '1, 2 or 3. Narrow spaces get fewer.', '1'],
    ['hint, error', 'The same as on a text field.'],
  ],
}

export function Cities() {
  const [on, setOn] = useState(['Ipoh', 'Kuala Lumpur'])
  return <CheckboxList all className="w-full max-w-sm" label="Deliver to" options={cities} value={on} onChange={setOn} />
}

export function Rights() {
  const [on, setOn] = useState(['see', 'orders'])
  return (
    <CheckboxList
      className="w-full max-w-sm"
      label="What Suresh can do"
      hint="Owners can always do everything."
      value={on}
      onChange={setOn}
      options={[
        { value: 'see', label: 'See orders', note: 'Everyone on the team can', disabled: true },
        { value: 'orders', label: 'Change orders', note: 'Dates, amounts and addresses' },
        { value: 'money', label: 'Give money back', note: 'Up to RM500 without asking' },
        { value: 'people', label: 'Invite people' },
      ]}
    />
  )
}
