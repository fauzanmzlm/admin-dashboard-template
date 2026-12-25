import { zodResolver } from '@hookform/resolvers/zod'
import { UserPlusIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { type Person, teams } from '@/demo/people'
import { useAccess } from '@/lib/access'
import { send, useData } from '@/lib/api'
import { shortDate } from '@/lib/dates'
import { Avatar } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { Dialog, DialogClose } from '@/ui/dialog'
import { TextField } from '@/ui/field'
import { Failed, Waiting } from '@/ui/panel'
import { Select } from '@/ui/select'
import { toast } from '@/ui/toast'

const columns: Column<Person>[] = [
  { id: 'name', header: 'Name', width: 240, value: (p) => p.name, cell: (p) => <span className="flex items-center gap-3"><Avatar name={p.name} size="small" decorative />{p.name}</span> },
  { id: 'email', header: 'Email', width: 240, value: (p) => p.email },
  { id: 'team', header: 'Team', width: 120, value: (p) => p.team },
  { id: 'joined', header: 'Joined', width: 130, value: (p) => p.joined, cell: (p) => shortDate(p.joined) },
]

const answers = z.object({ name: z.string().trim().min(2, 'Enter a name'), email: z.email('Enter an email address, like ana@example.com') })

function AddPerson({ onAdd, disabled }: { onAdd: (person: Person) => void; disabled: boolean }) {
  const [open, setOpen] = useState(false)
  const [team, setTeam] = useState(teams[0] ?? '')
  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof answers>>({ resolver: zodResolver(answers) })
  const save = handleSubmit((typed) => {
    onAdd({ ...typed, id: crypto.randomUUID(), team, joined: new Date().toISOString().slice(0, 10) })
    setOpen(false)
  })
  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) reset() }} trigger={<Button disabled={disabled}><UserPlusIcon aria-hidden />Add person</Button>} title="Add person">
      <form noValidate onSubmit={save} className="grid gap-4 pb-1">
        <TextField label="Name" autoComplete="off" error={errors.name?.message} {...register('name')} />
        <TextField label="Email" type="email" autoComplete="off" error={errors.email?.message} {...register('email')} />
        <Select label="Team" value={team} onChange={setTeam} options={teams.map((t) => ({ value: t, label: t }))} />
        <div className="mt-2 flex justify-end gap-2"><DialogClose render={<Button look="secondary" />}>Cancel</DialogClose><Button type="submit">Add person</Button></div>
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
      toast(`${person.name} added`)
    } catch {
      setPeople((all) => all.filter((p) => p !== person))
      toast(`${person.name} was not added`, { detail: 'Try again in a moment.', bad: true })
    }
  }
  const remove = async (gone: Person[]) => {
    const names = gone.length === 1 ? gone[0]?.name : `${gone.length} people`
    const back = () => setPeople((all) => [...gone, ...all])
    setPeople((all) => all.filter((p) => !gone.includes(p)))
    try {
      await Promise.all(gone.map((p) => send('DELETE', `/people/${p.id}`)))
      toast(`${names} removed`, { undo: () => { back(); for (const p of gone) void send('POST', '/people', p) } })
    } catch {
      back()
      toast(`${names} could not be removed`, { detail: 'Try again in a moment.', bad: true })
    }
  }
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h1>People</h1>{can('list', 'add') && <AddPerson onAdd={(p) => void add(p)} disabled={!data} />}</div>
      {failed ? <Failed what="The people list" retry={reload} /> : !data ? <Waiting what="the people list" className="h-96" /> : (
        <DataTable
          label="People"
          rows={people}
          columns={columns}
          getId={(p) => p.id}
          nameRow={(p) => p.name}
          sort={{ id: 'joined', desc: true }}
          search="Name, email or team"
          file="people"
          empty="Nobody here yet. Add the first person."
          actions={can('list', 'delete') ? (picked, clear) => <Button look="danger" onClick={() => { void remove(picked); clear() }}>Remove</Button> : undefined}
        />
      )}
    </>
  )
}
