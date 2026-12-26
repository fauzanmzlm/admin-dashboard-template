import { PencilSimpleIcon, TrashIcon, UserPlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { shortDate } from '@/lib/dates'
import { Button } from '@/ui/button'
import { ask } from '@/ui/center-alert'
import { type Column, DataTable } from '@/ui/data-table'
import { type ImportField, ImportWindow } from '@/ui/import-window'
import { RowActions, YesNo } from '@/ui/table-box'
import { toast } from '@/ui/toast'
import { flag, type Page, type Values } from '../types'

type Person = { id: string; name: string; email: string; grade: string; unit: string; joined: string; verified: boolean }
const names = ['Aina Yusof', 'Benjamin Teoh', 'Chong Wei Ling', 'Devi Raman', 'Ezra Jalil', 'Fatin Hamzah', 'Gopal Krishnan', 'Hana Zulkifli', 'Irfan Salleh', 'Jasmine Goh', 'Kavita Menon', 'Lokman Hakim', 'Mei Fong Lau', 'Nurul Huda', 'Osman Bakri', 'Puteri Balqis', 'Rajesh Pillai', 'Siti Khadijah', 'Tan Boon Kiat', 'Umar Danish', 'Vimala Nair', 'Wan Syafiq', 'Yasmin Kamal', 'Zainab Idris']
const grades = ['N1', 'N5', 'N9', 'N12']
const units = ['Finance', 'Human resources', 'Front desk', 'Records']
const start = names.map((name, i): Person => ({
  id: `S${String(1041 + i * 7)}`, name, email: `${name.split(' ')[0]?.toLowerCase()}@metadata.example`, grade: grades[(i * 5 + 1) % 4] ?? '', unit: units[(i * 3 + (i >> 2)) % 4] ?? '',
  joined: `${2019 + (i % 8)}-${String(1 + ((i * 5) % 12)).padStart(2, '0')}-${String(1 + ((i * 11) % 28)).padStart(2, '0')}`, verified: i % 5 !== 1,
}))
const email = /^\S+@\S+\.\S+$/
const fields: ImportField[] = [
  { id: 'id', name: 'Staff no.', need: true, same: ['number', 'staff'] },
  { id: 'name', name: 'Name', need: true, same: ['full name'] },
  { id: 'email', name: 'Email', need: true, same: ['mail'], check: (v) => (email.test(v) ? undefined : 'Like aina@example.com.') },
  { id: 'grade', name: 'Grade', need: true, tidy: (v) => v.toUpperCase(), check: (v) => (grades.includes(v) ? undefined : `One of ${grades.join(', ')}.`) },
  { id: 'unit', name: 'Unit', same: ['department'] },
]
const example = `Staff no,Full name,Email,Grade,Department
S2001,Amirul Hafiz,amirul@metadata.example,n5,Records
S2002,Grace Lim,grace@metadata.example,N9,Finance
S2003,Priya Nair,priya.metadata.example,N5,Front desk`

const parts: [name: string, label: string, code: string][] = [
  ['heading', 'Title and description', 'title="Staff"\n  about="Everyone who works here."'],
  ['add', 'Main button', 'add={<Button onClick={addPerson}><UserPlusIcon aria-hidden /> New person</Button>}'],
  ['import', 'Import', 'importer={(button) => <ImportWindow trigger={button} title="Import staff" names={[\'person\', \'people\']} fields={fields} onAdd={addAll} />}'],
  ['export', 'Export', 'file="staff"'],
  ['group', 'Group by', "groups={['grade', 'unit']}"],
  ['search', 'Search', 'search="Name, email or number"'],
  ['filter', 'Filter box', ''],
  ['rules', 'More rules, in the filter box', 'rules'],
  ['columns', 'Choose columns', 'choose'],
  ['tick', 'Tick boxes', 'actions={(rows, clear) => <Button look="danger" onClick={() => { remove(rows); clear() }}>Delete</Button>}'],
  ['buttons', 'Edit and Delete in rows', ''],
  ['pages', 'Rows per page', 'pageSize={5}\n  sizes={[5, 10, 25]}'],
]

function code(v: Values) {
  const f = (kind: string) => (v.filter ? `, filter: '${kind}'` : '')
  const columns = [
    "  { id: 'name', header: 'Name', always: true, value: (p) => p.name },",
    `  { id: 'grade', header: 'Grade', value: (p) => p.grade${f('choice')} },`,
    `  { id: 'unit', header: 'Unit', value: (p) => p.unit${f('choice')} },`,
    `  { id: 'joined', header: 'Joined', value: (p) => p.joined, cell: (p) => shortDate(p.joined)${f('date')} },`,
    "  { id: 'verified', header: 'Verified', value: (p) => (p.verified ? 'Yes' : 'No'), cell: (p) => <YesNo yes={p.verified} /> },",
    ...(v.buttons ? ["  {\n    id: 'do', header: 'Actions', width: 190, small: 110, buttons: true, value: () => '',\n    cell: (p) => <RowActions of={p.name} items={[\n      { label: 'Edit', icon: <PencilSimpleIcon aria-hidden />, run: () => edit(p) },\n      { label: 'Delete', icon: <TrashIcon aria-hidden />, danger: true, run: () => askFirst(p) },\n    ]} />,\n  },"] : []),
  ]
  const on = parts.filter(([name, , line]) => v[name] && line && (name !== 'rules' || v.filter)).map(([, , line]) => `  ${line}\n`)
  return `const columns: Column<Person>[] = [\n${columns.join('\n')}\n]\n\n<DataTable\n  label="Staff"\n  rows={people}\n  columns={columns}\n  getId={(p) => p.id}\n  nameRow={(p) => p.name}\n${on.join('')}/>`
}

export const page: Page = {
  when: 'Start here when a page is mostly one long list, such as staff, applications or stock. Turn off the parts people would never use, because every button is one more thing to read.',
  bench: { wide: true, controls: parts.map(([name, label]) => flag(name, label, true)), show: (v) => <Staff on={v} />, code },
  examples: [],
  options: [
    ['title, about, add', 'The first row: a heading, a line about it, and the main button.'],
    ['importer, file', 'The second row: import and export. Leave both out and the row goes away.'],
    ['groups, search, choose', 'The third row: Group by, Search and Columns.'],
    ['filter', 'On a column: adds a field to the filter box. Use words, number, date or choice.', 'no filter button'],
    ['always', 'On a column: people can’t hide it. Its tick in the column box is grey.'],
    ['rules', 'Adds "More rules" to the filter box, with "and" and "or".'],
    ['actions', 'Adds tick boxes, and returns the buttons for the ticked rows.'],
    ['RowActions', 'Edit, Delete and other buttons at the end of a row. Use look="words" for buttons without a fill.', 'filled'],
    ['sizes', 'Lets people choose how many rows a page holds.'],
  ],
}

function Staff({ on }: { on: Values }) {
  const [people, setPeople] = useState(start)
  const remove = (gone: Person[]) => {
    setPeople(people.filter((p) => !gone.includes(p)))
    toast(gone.length === 1 ? `${gone[0]?.name} deleted` : `${gone.length} people deleted`, { undo: () => setPeople(people) })
  }
  const askFirst = async (p: Person) => {
    if (await ask(`Delete ${p.name}?`, { yes: 'Delete', danger: true })) remove([p])
  }
  const columns: Column<Person>[] = [
    { id: 'id', header: 'Staff no.', width: 100, value: (p) => p.id, hidden: true },
    { id: 'name', header: 'Name', width: 190, always: true, value: (p) => p.name, cell: (p) => <span className="font-[560]">{p.name}</span> },
    { id: 'email', header: 'Email', width: 220, value: (p) => p.email, hidden: true },
    { id: 'grade', header: 'Grade', width: 90, value: (p) => p.grade, filter: on.filter ? 'choice' : undefined },
    { id: 'unit', header: 'Unit', width: 150, value: (p) => p.unit, filter: on.filter ? 'choice' : undefined },
    { id: 'joined', header: 'Joined', width: 120, value: (p) => p.joined, cell: (p) => shortDate(p.joined), filter: on.filter ? 'date' : undefined },
    { id: 'verified', header: 'Verified', width: 100, value: (p) => (p.verified ? 'Yes' : 'No'), cell: (p) => <YesNo yes={p.verified} words={['Verified', 'Not verified']} /> },
    ...(on.buttons ? [{
      id: 'do', header: 'Actions', width: 190, small: 110, buttons: true, value: () => '',
      cell: (p: Person) => (
        <RowActions
          of={p.name}
          items={[
            { label: 'Edit', icon: <PencilSimpleIcon aria-hidden />, run: () => toast(`Open your form for ${p.name} here`) },
            { label: 'Delete', icon: <TrashIcon aria-hidden />, danger: true, run: () => void askFirst(p) },
          ]}
        />
      ),
    }] : []),
  ]
  return (
    <div className="w-full min-w-0">
      <DataTable
        // The columns and the row buttons are read when the table starts, so it starts again when they change.
        key={`${on.filter}${on.buttons}${on.group}${on.pages}`}
        label="Staff" rows={people} columns={columns} getId={(p) => p.id} nameRow={(p) => p.name} sort={{ id: 'name' }}
        title={on.heading ? 'Staff' : undefined}
        about={on.heading ? 'Everyone who works here.' : undefined}
        add={on.add ? <Button onClick={() => toast('Open your form for a new person here')}><UserPlusIcon aria-hidden /> New person</Button> : undefined}
        importer={on.import ? (button) => (
          <ImportWindow
            trigger={button} title="Import staff" names={['person', 'people']} fields={fields} example={example}
            checkRow={(row, others) => (people.some((p) => p.id === row.id) || others.find((o) => o.id === row.id) !== row ? { field: 'id', problem: 'This number is taken.' } : undefined)}
            onAdd={(rows) => {
              setPeople([...people, ...rows.map((r): Person => ({ id: r.id ?? '', name: r.name ?? '', email: r.email ?? '', grade: r.grade ?? '', unit: r.unit ?? '', joined: '2026-12-26', verified: false }))])
              toast(`${rows.length} ${rows.length === 1 ? 'person' : 'people'} added`, { undo: () => setPeople(people) })
            }}
          />
        ) : undefined}
        file={on.export ? 'staff' : undefined}
        groups={on.group ? ['grade', 'unit'] : undefined}
        search={on.search ? 'Name, email or number' : undefined}
        rules={!!on.rules && !!on.filter}
        choose={!!on.columns}
        actions={on.tick ? (rows, clear) => <Button look="danger" onClick={() => { remove(rows); clear() }}>Delete</Button> : undefined}
        pageSize={on.pages ? 5 : 100}
        sizes={on.pages ? [5, 10, 25] : undefined}
      />
    </div>
  )
}
