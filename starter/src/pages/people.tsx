import { zodResolver } from '@hookform/resolvers/zod'
import { TrashIcon, UserPlusIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { tr } from '@/lib/i18n'
import { type Person, teams } from '@/demo/people'
import { useAccess } from '@/lib/access'
import { send, useData } from '@/lib/api'
import { shortDate } from '@/lib/dates'
import { Avatar } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { ask } from '@/ui/center-alert'
import { type Column, DataTable } from '@/ui/data-table'
import { Dialog, DialogClose } from '@/ui/dialog'
import { TextField } from '@/ui/field'
import { Select } from '@/ui/select'
import { RowActions } from '@/ui/table-box'
import { toast } from '@/ui/toast'

const columns: Column<Person>[] = [
  { id: 'name', header: tr('Name'), width: 240, value: (p) => p.name, cell: (p) => <span className="flex items-center gap-3"><Avatar name={p.name} size="small" decorative />{p.name}</span> },
  { id: 'email', header: tr('Email'), width: 240, value: (p) => p.email },
  { id: 'team', header: tr('Team'), width: 120, value: (p) => p.team },
  { id: 'joined', header: tr('Joined'), width: 130, value: (p) => p.joined, cell: (p) => shortDate(p.joined) },
]

const answers = z.object({ name: z.string().trim().min(2, tr('Enter a name')), email: z.email(tr('Enter an email address, like ana@example.com')) })

function AddPerson({ onAdd, disabled }: { onAdd: (person: Person) => void; disabled: boolean }) {
  const [open, setOpen] = useState(false)
  const [team, setTeam] = useState(teams[0] ?? '')
  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof answers>>({ resolver: zodResolver(answers) })
  const save = handleSubmit((typed) => {
    onAdd({ ...typed, id: crypto.randomUUID(), team, joined: new Date().toISOString().slice(0, 10) })
    setOpen(false)
  })
  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) reset() }} trigger={<Button disabled={disabled}><UserPlusIcon aria-hidden />{tr('Add person')}</Button>} title={tr('Add person')}>
      <form noValidate onSubmit={save} className="grid gap-4 pb-1">
        <TextField label={tr('Name')} autoComplete="off" error={errors.name?.message} {...register('name')} />
        <TextField label={tr('Email')} type="email" autoComplete="off" error={errors.email?.message} {...register('email')} />
        <Select label={tr('Team')} value={team} onChange={setTeam} options={teams.map((t) => ({ value: t, label: t }))} />
        <div className="mt-2 flex justify-end gap-2"><DialogClose render={<Button look="secondary" />}>{tr('Cancel')}</DialogClose><Button type="submit">{tr('Add person')}</Button></div>
      </form>
    </Dialog>
  )
}

/** A list with search, export, adding, and removing with undo. Copy it for your own lists. */
export function People() {
  const { data, failed, reload } = useData('/people')
  const { can } = useAccess()
  const [people, setPeople] = useState<Person[]>([])
  useEffect(() => setPeople(data ?? []), [data])

  // The screen changes first, so it feels quick. If the server says no, the change is taken back.
  const add = async (person: Person) => {
    setPeople((all) => [person, ...all])
    try {
      await send('POST', '/people', person)
      toast(tr('{name} added', { name: person.name }))
    } catch {
      setPeople((all) => all.filter((p) => p !== person))
      toast(tr('{name} was not added', { name: person.name }), { detail: tr('Try again in a moment.'), bad: true })
    }
  }
  const remove = async (gone: Person[]) => {
    const names = gone.length === 1 ? gone[0]?.name : tr('{n} people', { n: gone.length })
    const back = () => setPeople((all) => [...gone, ...all])
    setPeople((all) => all.filter((p) => !gone.includes(p)))
    try {
      await Promise.all(gone.map((p) => send('DELETE', `/people/${p.id}`)))
      toast(tr('{names} removed', { names }), { undo: () => { back(); for (const p of gone) void send('POST', '/people', p) } })
    } catch {
      back()
      toast(tr('{names} could not be removed', { names }), { detail: tr('Try again in a moment.'), bad: true })
    }
  }
  const askRemove = async (p: Person) => {
    if (await ask(tr('Remove {name} from the list?', { name: p.name }), { yes: tr('Delete'), danger: true })) void remove([p])
  }
  const buttons: Column<Person> = {
    id: 'do', header: tr('Actions'), width: 120, small: 70, buttons: true, value: () => '',
    cell: (p) => <RowActions of={p.name} items={[{ label: tr('Delete'), icon: <TrashIcon aria-hidden />, danger: true, run: () => void askRemove(p) }]} />,
  }
  return (
    <DataTable
      main title={tr('People')}
      about={tr('Everyone in the company.')}
      add={can('list', 'add') && <AddPerson onAdd={(p) => void add(p)} disabled={!data} />}
      label={tr('People')}
      rows={people}
      waiting={!data && !failed}
      retry={failed ? reload : undefined}
      columns={can('list', 'delete') ? [...columns, buttons] : columns}
      sizes={[10, 25, 50]}
      getId={(p) => p.id}
      nameRow={(p) => p.name}
      sort={{ id: 'joined', desc: true }}
      search={tr('Name, email or team')}
      file="people"
      empty={tr('Nobody here yet. Add the first person.')}
      actions={can('list', 'delete') ? (picked, clear) => <Button look="danger" onClick={() => { void remove(picked); clear() }}>{tr('Remove')}</Button> : undefined}
    />
  )
}
