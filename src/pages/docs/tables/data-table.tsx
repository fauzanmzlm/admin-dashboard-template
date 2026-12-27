import { CaretLeftIcon, CaretRightIcon, EyeIcon, PackageIcon, PencilSimpleIcon, TrashIcon, TruckIcon, UserPlusIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { type Order, orders, type Status, statuses } from '@/demo/data'
import { StatusMark } from '@/demo/status'
import { tiles } from '@/demo/tiles'
import { day, money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { ask } from '@/ui/center-alert'
import { type Column, DataTable } from '@/ui/data-table'
import { Details } from '@/ui/details'
import { Dialog, DialogClose } from '@/ui/dialog'
import { TextField } from '@/ui/field'
import { type ImportField, ImportWindow } from '@/ui/import-window'
import { Offcanvas } from '@/ui/offcanvas'
import { Select } from '@/ui/select'
import { Switch } from '@/ui/switch'
import { RowActions, YesNo } from '@/ui/table-box'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

const columns: Column<Order>[] = [
  { id: 'customer', header: 'Customer', width: 210, value: (o) => o.customer, cell: (o) => <span className="font-[560]">{o.customer}</span> },
  { id: 'order', header: 'Order', width: 90, value: (o) => o.id },
  { id: 'city', header: 'City', width: 120, value: (o) => o.city, hidden: true },
  { id: 'tile', header: 'Tile', width: 120, value: (o) => tiles[o.tile].name },
  { id: 'placed', header: 'Placed', width: 100, value: (o) => o.placed, cell: (o) => day(o.placed) },
  { id: 'pieces', header: 'Pieces', width: 90, value: (o) => o.pieces, number: true, hidden: true },
  { id: 'total', header: 'Total', width: 100, value: (o) => o.total, cell: (o) => money(o.total), number: true },
  { id: 'status', header: 'Status', width: 140, value: (o) => o.status, cell: (o) => <StatusMark status={o.status} /> },
]

export const page: Page = {
  when: 'Use it for a list people work through: finding, sorting and changing many rows. For fewer than about ten rows, a plain table is enough.',
  examples: [
    { show: 'Users', title: 'Title, tools and row buttons', note: 'Delete asks first, and can be undone.', wide: true },
    { show: 'MyTable', title: 'Your own table', note: 'A copy of the table above to change as you like, with import and export beside the search.', wide: true },
    { show: 'Everything', title: 'Search, filter, sort and select', note: 'Tick a few rows to see what can be done with them. Export then offers only those.', wide: true },
    { show: 'Small', title: 'Only what you need', note: 'Leave an option out and its part goes away.', wide: true },
    { show: 'NothingYet', title: 'Nothing yet', wide: true },
    { show: 'OnTheWay', title: 'Loading, and when it fails', note: 'Load it again and it fails the first time, so you can see both.', wide: true },
  ],
  options: [
    ['title, about, add', 'A heading in the box, a line about it, and the main button.'],
    ['main', 'Makes the title the heading of the page, for a page that is one table.'],
    ['columns', 'Each has an id, a header and a value to sort by. cell draws it another way.'],
    ['rows, getId', 'The data, and what makes each row unique.'],
    ['buttons', 'On a column: it holds buttons, such as RowActions, so it can’t be sorted.'],
    ['groups', 'The columns people can group by.'],
    ['filter', 'On a column: adds a field to the filter box. Use words, number, date or choice.', 'no filter button'],
    ['search', 'Adds a search box, and sets its hint.', 'no search'],
    ['sort', 'The column to sort by at first.', 'the order you give'],
    ['actions', 'Adds tick boxes, and returns the buttons for the ticked rows.', 'no tick boxes'],
    ['choose', 'Adds a box to hide and show columns.'],
    ['always', 'On a column: people can’t hide it. Its tick in the box is grey.'],
    ['file', 'Adds an export button, and names the file. People choose Excel, CSV, PDF or a copy, and which columns.'],
    ['importer', 'Adds an import button. Hand the button it gives you to an ImportWindow.'],
    ['fileButtons', 'How import and export look: icons, or words for an icon with its word.', 'icons'],
    ['filePlace', 'Where import and export sit: row for a row of their own, or tools for the row with the search.', 'row'],
    ['filters', 'Your own filters, beside the search.'],
    ['pageSize', 'Rows on each page.', '10'],
    ['sizes', 'Lets people choose how many rows a page holds.'],
    ['tint', 'Colours rows that need someone: bad, warn or good.'],
    ['waiting', 'Shows grey lines while the rows are on their way.'],
    ['retry', 'Shows an error, and runs when someone asks to try again.'],
  ],
}

type User = { name: string; email: string; team: string; verified: boolean }
const names = ['Aina Yusof', 'Benjamin Teoh', 'Chong Wei Ling', 'Devi Raman', 'Ezra Jalil', 'Fatin Hamzah', 'Gopal Krishnan', 'Hana Zulkifli', 'Irfan Salleh', 'Jasmine Goh', 'Kavita Menon', 'Lokman Hakim']
const everyone = names.map((name, i): User => ({ name, email: `${name.split(' ')[0]?.toLowerCase()}@meta.example`, team: ['Shop', 'Kiln', 'Office'][i % 3] ?? '', verified: i % 4 !== 1 }))

export function Users() {
  const [users, setUsers] = useState(everyone)
  const remove = (gone: User[]) => {
    setUsers(users.filter((u) => !gone.includes(u)))
    toast(gone.length === 1 ? `${gone[0]?.name} deleted` : `${gone.length} users deleted`, { undo: () => setUsers(users) })
  }
  const askFirst = async (u: User) => {
    if (await ask(`Delete ${u.name}`, { yes: 'Delete', danger: true })) remove([u])
  }
  const columns: Column<User>[] = [
    { id: 'name', header: 'Name', width: 146, always: true, value: (u) => u.name },
    { id: 'email', header: 'Email address', width: 229, value: (u) => u.email },
    { id: 'team', header: 'Team', width: 100, value: (u) => u.team, filter: 'choice', hidden: true },
    { id: 'verified', header: 'Verified', width: 95, value: (u) => (u.verified ? 'Yes' : 'No'), cell: (u) => <YesNo yes={u.verified} words={['Verified', 'Not verified']} />, filter: 'choice' },
    {
      id: 'do', header: 'Actions', width: 186, small: 110, buttons: true, value: () => '',
      cell: (u) => (
        <RowActions
          of={u.name}
          items={[
            { label: 'Edit', icon: <PencilSimpleIcon aria-hidden />, run: () => toast(`Open your form for ${u.name} here`) },
            { label: 'Delete', icon: <TrashIcon aria-hidden />, danger: true, run: () => void askFirst(u) },
          ]}
        />
      ),
    },
  ]
  return (
    <DataTable
      title="Users"
      about="Everyone who has signed up for the app."
      add={<Button onClick={() => toast('Open your form for a new user here')}><UserPlusIcon aria-hidden /> New user</Button>}
      label="Users"
      rows={users}
      columns={columns}
      getId={(u) => u.email}
      nameRow={(u) => u.name}
      sort={{ id: 'name' }}
      pageSize={5}
      sizes={[5, 10, 25]}
      groups={['team', 'verified']}
      search="Search"
      choose
      actions={(rows, clear) => <Button look="danger" onClick={() => { remove(rows); clear() }}>Delete</Button>}
    />
  )
}

const teams = ['Shop', 'Kiln', 'Office']
const userFields: ImportField[] = [
  { id: 'name', name: tr('Name'), need: true, same: ['full name'] },
  { id: 'email', name: tr('Email'), need: true, same: ['email address', 'mail', tr('Email address')], tidy: (v) => v.toLowerCase(), check: (v) => (/^\S+@\S+\.\S+$/.test(v) ? undefined : tr('Like aina@example.com.')) },
  // A file may name the team in either language. It is kept in English, and shown in the chosen one.
  { id: 'team', name: tr('Team'), tidy: (v) => teams.find((t) => tr(t).toLowerCase() === v.toLowerCase()) ?? v, check: (v) => (teams.includes(v) ? undefined : tr('One of {names}.', { names: teams.map((t) => tr(t)).join(', ') })) },
]
const userExample = `Full name,Email address,Team
Amirul Hafiz,amirul@metadata.example,Kiln
Grace Lim,grace@metadata.example,Shop
Priya Nair,priya.metadata.example,Office`

// 120 people, so every choice of rows per page has something to show.
const sample: [string, string[]][] = [
  ['Adam Aina Amir Anis Azlan Balqis Danish Farah Fatin Hafiz Hana Haziq Idris Iman Irfan Izzah Khairul Laila Lokman Nadia Najwa Nurul Osman Puteri Rahim Rosli Sofea Umar Yasmin Zainab', ['Yusof', 'Hamzah']],
  ['Alvin Benjamin Chloe Daniel Elaine Grace Jasmine Jason Kelvin Michelle Nicole Ryan Shirley Vincent Wendy', ['Teoh', 'Goh']],
  ['Anand Deepa Devi Ganesh Gopal Kavita Kumar Meena Priya Rajesh Ravi Shanti Suresh Uma Vimala', ['Raman', 'Menon']],
]
const people = sample.flatMap(([first, last]) => last.flatMap((l, j) => first.split(' ').map((f, i): User => ({
  name: `${f} ${l}`, email: `${f.toLowerCase()}${j || ''}@meta.example`, team: teams[(i + j) % 3] ?? '', verified: (i + j) % 4 !== 2,
}))))

// Change anything in here. Words inside tr() change with the language: add their Malay to src/languages/ms.ts. The experiment page shows this table too, and no other page does.
export function MyTable() {
  const [users, setUsers] = useState(people)
  // Who the panel shows, and the list it steps through.
  const [viewing, setViewing] = useState<{ email: string; list: User[] }>()
  const [open, setOpen] = useState(false)
  // Who the form changes. Nobody means a new user. `n` starts a fresh form each time.
  const [form, setForm] = useState<{ user?: User; open: boolean; n: number }>({ open: false, n: 0 })
  const openForm = (user?: User) => setForm({ user, open: true, n: form.n + 1 })
  const save = (next: User) => {
    setUsers(form.user ? users.map((u) => (u === form.user ? next : u)) : [...users, next])
    setForm({ ...form, open: false })
    toast(form.user ? tr('{name} saved', { name: next.name }) : tr('{name} added', { name: next.name }), { undo: () => setUsers(users) })
  }
  const remove = (gone: User[]) => {
    setUsers(users.filter((u) => !gone.includes(u)))
    toast(gone.length === 1 ? tr('{name} deleted', { name: gone[0]?.name ?? '' }) : tr('{n} users deleted', { n: gone.length }), { undo: () => setUsers(users) })
  }
  const askFirst = async (u: User) => {
    if (await ask(tr('Delete {name}', { name: u.name }), { yes: tr('Delete'), danger: true })) remove([u])
  }
  const askAll = async (list: User[]) => {
    const yes = await ask(list.length === 1 ? tr('Delete {name}', { name: list[0]?.name ?? '' }) : tr('Delete {n} users', { n: list.length }), { yes: tr('Delete'), danger: true })
    if (yes) remove(list)
    return yes
  }
  const columns: Column<User>[] = [
    { id: 'name', header: tr('Name'), width: 134, always: true, value: (u) => u.name },
    { id: 'email', header: tr('Email address'), width: 180, value: (u) => u.email },
    { id: 'team', header: tr('Team'), width: 100, value: (u) => tr(u.team), filter: 'choice', hidden: true },
    { id: 'verified', header: tr('Verified'), width: 90, value: (u) => (u.verified ? tr('Yes') : tr('No')), cell: (u) => <YesNo yes={u.verified} words={[tr('Verified'), tr('Not verified')]} />, filter: 'choice' },
    {
      id: 'do', header: tr('Actions'), width: 282, small: 152, buttons: true, value: () => '',
      cell: (u, inOrder) => (
        <RowActions
          of={u.name}
          items={[
            { label: tr('View'), icon: <EyeIcon aria-hidden />, look: 'info', run: () => { setViewing({ email: u.email, list: inOrder() }); setOpen(true) } },
            { label: tr('Edit'), icon: <PencilSimpleIcon aria-hidden />, look: 'warning', run: () => openForm(u) },
            { label: tr('Delete'), icon: <TrashIcon aria-hidden />, danger: true, run: () => void askFirst(u) },
          ]}
        />
      ),
    },
  ]
  return (
    <>
      <DataTable
        title={tr('Users')}
        about={tr('Everyone who has signed up for the app.')}
        add={<Button onClick={() => openForm()}><UserPlusIcon aria-hidden /> {tr('New user')}</Button>}
        label={tr('My users')}
        rows={users}
        columns={columns}
        getId={(u) => u.email}
        nameRow={(u) => u.name}
        sort={{ id: 'name' }}
        sizes={[10, 25, 50, 100]}
        search={tr('Search')}
        choose
        file="users"
        fileButtons="words"
        filePlace="tools"
        importer={(button) => (
          <ImportWindow
            trigger={button} title={tr('Import users')} names={[tr('user'), tr('users')]} fields={userFields} example={userExample}
            checkRow={(row, others) => (users.some((u) => u.email === row.email) || others.find((o) => o.email === row.email) !== row ? { field: 'email', problem: tr('This email is taken.') } : undefined)}
            onAdd={(rows) => {
              setUsers([...users, ...rows.map((r): User => ({ name: r.name ?? '', email: r.email ?? '', team: r.team || 'Office', verified: false }))])
              toast(rows.length === 1 ? tr('1 user added') : tr('{n} users added', { n: rows.length }), { undo: () => setUsers(users) })
            }}
          />
        )}
        actions={(rows, clear) => <Button look="danger" onClick={() => void askAll(rows).then((yes) => yes && clear())}>{tr('Delete')}</Button>}
      />
      {viewing && (
        <UserPanel
          {...viewing} open={open} onOpenChange={setOpen} onStep={(email) => setViewing({ ...viewing, email })}
          onEdit={(u) => { setOpen(false); openForm(u) }}
          onDelete={(u) => { setOpen(false); void askFirst(u) }}
        />
      )}
      <UserForm key={form.n} user={form.user} open={form.open} onOpenChange={(o) => setForm({ ...form, open: o })} taken={(email) => users.some((u) => u !== form.user && u.email === email)} onSave={save} />
    </>
  )
}

type FormProps = { user?: User; open: boolean; onOpenChange: (open: boolean) => void; taken: (email: string) => boolean; onSave: (user: User) => void }

// What "New user" and "Edit" open. For another field, add it to User and to the form below.
function UserForm({ user, open, onOpenChange, taken, onSave }: FormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { name: user?.name ?? '', email: user?.email ?? '' } })
  const [team, setTeam] = useState(user?.team ?? teams[0] ?? '')
  const [verified, setVerified] = useState(user?.verified ?? false)
  const save = handleSubmit((typed) => onSave({ name: typed.name.trim(), email: typed.email.trim().toLowerCase(), team, verified }))
  const checkEmail = (typed: string) => {
    const email = typed.trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(email)) return tr('Enter an email address, like aisyah@metadata.example')
    return taken(email) ? tr('This email is taken.') : true
  }
  return (
    <Dialog
      open={open} onOpenChange={onOpenChange} title={user ? tr('Edit {name}', { name: user.name }) : tr('New user')}
      actions={<><DialogClose render={<Button look="secondary" />}>{tr('Cancel')}</DialogClose><Button type="submit" form="user-form">{user ? tr('Save changes') : tr('Add user')}</Button></>}
    >
      <form id="user-form" noValidate onSubmit={save} className="grid gap-4">
        <TextField label={tr('Name')} autoComplete="off" error={errors.name?.message} {...register('name', { validate: (v) => !!v.trim() || tr('Enter a name') })} />
        <TextField label={tr('Email address')} type="email" autoComplete="off" error={errors.email?.message} {...register('email', { validate: checkEmail })} />
        <Select label={tr('Team')} value={team} onChange={setTeam} options={teams.map((t) => ({ value: t, label: tr(t) }))} />
        <Switch checked={verified} onCheckedChange={setVerified} hint={tr('They have confirmed their email address.')}>{tr('Verified')}</Switch>
      </form>
    </Dialog>
  )
}

type PanelProps = { email: string; list: User[]; open: boolean; onOpenChange: (open: boolean) => void; onStep: (email: string) => void; onEdit: (u: User) => void; onDelete: (u: User) => void }

// What "View" opens. Add a line to `items` for anything else you keep about a person.
function UserPanel({ email, list, open, onOpenChange, onStep, onEdit, onDelete }: PanelProps) {
  const at = list.findIndex((u) => u.email === email)
  const [user, before, after] = [list[at], list[at - 1], list[at + 1]]
  if (!user) return null
  return (
    <Offcanvas
      open={open} onOpenChange={onOpenChange} title={user.name}
      actions={
        <>
          <span className="me-auto flex items-center gap-1">
            <Button look="quiet" icon aria-label={tr('Previous person')} title={tr('Previous person')} disabled={!before} onClick={() => before && onStep(before.email)}><CaretLeftIcon aria-hidden className="rtl:rotate-180" /></Button>
            <span role="status" className="whitespace-nowrap text-ink-2 tabular-nums"><bdi aria-hidden>{at + 1} / {list.length}</bdi><span className="sr-only">{tr('{n} of {total}', { n: at + 1, total: list.length })}</span></span>
            <Button look="quiet" icon aria-label={tr('Next person')} title={tr('Next person')} disabled={!after} onClick={() => after && onStep(after.email)}><CaretRightIcon aria-hidden className="rtl:rotate-180" /></Button>
          </span>
          <Button look="danger" onClick={() => onDelete(user)}>{tr('Delete')}</Button>
          <Button look="warning" onClick={() => onEdit(user)}>{tr('Edit')}</Button>
        </>
      }
    >
      <Details
        look="above"
        items={[
          { name: tr('Email address'), value: user.email, copy: user.email, wide: true },
          { name: tr('Team'), value: tr(user.team) },
          { name: tr('Verified'), value: <span className="flex items-center gap-2"><span aria-hidden className="flex"><YesNo yes={user.verified} /></span>{user.verified ? tr('Yes') : tr('Not yet')}</span> },
        ]}
      />
    </Offcanvas>
  )
}

export function Everything() {
  const [list, setList] = useState(orders)
  const [status, setStatus] = useState<'any' | Status>('any')
  const move = (rows: Order[], to: Status, clear: () => void) => {
    const ids = new Set(rows.map((r) => r.id))
    setList((all) => all.map((o) => (ids.has(o.id) ? { ...o, status: to } : o)))
    clear()
    toast(`${rows.length} moved to ${to}`, { undo: () => setList(list) })
  }
  return (
    <DataTable
      label="Orders"
      rows={status === 'any' ? list : list.filter((o) => o.status === status)}
      columns={columns}
      getId={(o) => o.id}
      nameRow={(o) => `order ${o.id}`}
      sort={{ id: 'order', desc: true }}
      search="Customer, city or number"
      sizes={[10, 25, 50]}
      choose
      file="orders"
      filters={<Select hideLabel label="Status" className="w-40" value={status} onChange={setStatus} options={[{ value: 'any', label: 'Any status' }, ...statuses.map((s) => ({ value: s, label: s }))]} />}
      actions={(rows, clear) => (
        <>
          <Button look="secondary" onClick={() => move(rows, 'Packing', clear)}><PackageIcon aria-hidden /> Start packing</Button>
          <Button look="secondary" onClick={() => move(rows, 'Shipped', clear)}><TruckIcon aria-hidden /> Mark as shipped</Button>
        </>
      )}
    />
  )
}

export function Small() {
  return <DataTable label="Large orders" rows={orders.filter((o) => o.total > 12_000)} columns={columns.filter((c) => ['customer', 'tile', 'total'].includes(c.id))} getId={(o) => o.id} pageSize={5} sort={{ id: 'total', desc: true }} />
}

export function NothingYet() {
  return <DataTable label="Returns" rows={[] as Order[]} columns={columns} getId={(o) => o.id} empty="No returns. They show up here as soon as a customer asks for one." />
}

export function OnTheWay() {
  const [step, setStep] = useState<'waiting' | 'failed' | 'here'>('here')
  const [tries, setTries] = useState(0)
  useEffect(() => {
    if (step !== 'waiting') return
    const timer = setTimeout(() => setStep(tries % 2 ? 'failed' : 'here'), 1200)
    return () => clearTimeout(timer)
  }, [step, tries])
  const load = () => {
    setTries((n) => n + 1)
    setStep('waiting')
  }
  return (
    <>
      <div className="pb-4"><Button look="secondary" busy={step === 'waiting'} onClick={load}>Load again</Button></div>
      <DataTable label="Newest orders" rows={step === 'here' ? orders.slice(0, 5) : []} columns={columns} getId={(o) => o.id} pageSize={5} waiting={step === 'waiting'} retry={step === 'failed' ? load : undefined} />
    </>
  )
}
