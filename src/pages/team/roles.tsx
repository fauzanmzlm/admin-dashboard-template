import { CheckIcon, DotsThreeIcon, EyeIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react'
import { type FormEvent, Fragment, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { areas } from '@/access'
import { change as changePeople, people } from '@/demo/team'
import { actions, allows, type Area, inWords, type Rights, type Role, roles, tick, tryRole, useAccess } from '@/lib/access'
import { cx } from '@/lib/cx'
import { AvatarGroup } from '@/ui/avatar'
import { Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { Dialog } from '@/ui/dialog'
import { TextField } from '@/ui/field'
import { useLeaveGuard } from '@/ui/leave-guard'
import { Menu } from '@/ui/menu'
import { Select } from '@/ui/select'
import { Table } from '@/ui/table'
import { toast } from '@/ui/toast'

const groups = [...Map.groupBy(areas, (a) => a.group)]
const has = (id: string) => people.get().filter((p) => p.role === id)
const many = (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`
/** "compare" is a page of its own, so no role can take that address. */
function freeId(name: string) {
  const base = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'role'
  let id = base
  for (let n = 2; id === 'compare' || roles.get().some((r) => r.id === id); n++) id = `${base}-${n}`
  return id
}

/** Makes a role, or changes the name of one. */
function NameRole({ role, close }: { role?: Role; close: () => void }) {
  const all = roles.use()
  const go = useNavigate()
  const [name, setName] = useState(role?.name ?? '')
  const [about, setAbout] = useState(role?.about ?? '')
  const [from, setFrom] = useState('nothing')
  const [tried, setTried] = useState(false)
  const wrong = !name.trim() ? 'Give the role a name.' : all.some((r) => r !== role && r.name.toLowerCase() === name.trim().toLowerCase()) ? 'You already have a role with this name.' : undefined
  const save = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (wrong) return
    const words = { name: name.trim(), about: about.trim() }
    if (role) roles.set((now) => now.map((r) => (r.id === role.id ? { ...r, ...words } : r)))
    else {
      const id = freeId(words.name)
      roles.set((now) => [...now, { id, ...words, rights: structuredClone(now.find((r) => r.id === from)?.rights ?? {}) }])
      void go(`/team/roles/${id}`)
      toast(`${words.name} added`, { detail: 'Choose what it can do, then give it to people.' })
    }
    close()
  }
  return (
    <Dialog open onOpenChange={(open) => !open && close()} title={role ? 'Change the name' : 'New role'}>
      <form noValidate onSubmit={save} className="grid gap-4 pb-1">
        <TextField label="Name" autoComplete="off" placeholder="Packer" value={name} onValueChange={setName} error={tried ? wrong : undefined} />
        <TextField label="What it is for" mark="optional" autoComplete="off" placeholder="Packs orders and prints labels" value={about} onValueChange={setAbout} />
        {!role && <Select label="Start with" value={from} onChange={setFrom} options={[{ value: 'nothing', label: 'Nothing ticked' }, ...all.filter((r) => !r.all).map((r) => ({ value: r.id, label: `The same as ${r.name}` }))]} />}
        <div className="mt-2 flex justify-end gap-2"><Button look="secondary" onClick={close}>Cancel</Button><Button type="submit">{role ? 'Save' : 'Add role'}</Button></div>
      </form>
    </Dialog>
  )
}

/** People can't be left without a role, so they move to another one first. */
function DeleteRole({ role, close }: { role: Role; close: () => void }) {
  const go = useNavigate()
  const others = roles.get().filter((r) => r !== role && !r.all)
  const [to, setTo] = useState(others[0]?.id)
  const moving = has(role.id)
  const erase = () => {
    const before = roles.get()
    const undo = changePeople((all) => all.map((p) => (p.role === role.id && to ? { ...p, role: to } : p)))
    roles.set((all) => all.filter((r) => r.id !== role.id))
    close()
    void go('/team/roles')
    toast(`${role.name} deleted`, { undo: () => { roles.set(() => before); undo() } })
  }
  return (
    <Dialog
      open onOpenChange={(open) => !open && close()} title={`Delete ${role.name}?`}
      intro={moving.length ? `${many(moving.length)} ${moving.length === 1 ? 'has' : 'have'} this role. Choose what they get in its place.` : 'Nobody has this role.'}
      actions={<><Button look="secondary" onClick={close}>Cancel</Button><Button look="danger" disabled={moving.length > 0 && !to} onClick={erase}>Delete role</Button></>}
    >
      {moving.length > 0 && <Select label="New role" value={to} onChange={setTo} options={others.map((r) => ({ value: r.id, label: r.name }))} />}
    </Dialog>
  )
}

function Mark({ on, name }: { on: boolean; name: string }) {
  return <>{on ? <CheckIcon aria-hidden weight="bold" className="mx-auto" /> : <MinusIcon aria-hidden className="mx-auto text-ink-3" />}<span className="sr-only">{name}, {on ? 'yes' : 'no'}</span></>
}

function OneRole({ role }: { role: Role }) {
  const { can } = useAccess()
  const go = useNavigate()
  const [rights, setRights] = useState<Rights>(role.rights)
  const [window, setWindow] = useState<'name' | 'delete'>()
  const everyone = people.use().filter((p) => p.role === role.id)
  const mayChange = can('roles', 'change') && !role.all
  const same = (a: Area) => (rights[a.id] ?? []).join() === (role.rights[a.id] ?? []).join()
  const changed = areas.filter((a) => !same(a)).length
  const { guard } = useLeaveGuard(changed > 0)
  const all = (pick: (a: Area) => Area['actions']) => setRights(Object.fromEntries(areas.map((a) => [a.id, pick(a)])))
  const save = () => {
    const before = role.rights
    const put = (next: Rights) => roles.set((now) => now.map((r) => (r.id === role.id ? { ...r, rights: next } : r)))
    put(rights)
    toast(`${role.name} saved`, { detail: everyone.length ? `${many(everyone.length)} ${everyone.length === 1 ? 'has' : 'have'} it.` : 'Nobody has it yet.', undo: () => { put(before); setRights(before) } })
  }
  return (
    <section aria-labelledby="role">
      {guard}
      <div className="flex flex-wrap items-start gap-x-3 gap-y-4">
        <div className="me-auto min-w-0 max-sm:basis-full"><h2 id="role" className="text-lg [overflow-wrap:anywhere]">{role.name}</h2><p className="mt-0.5 text-ink-2">{role.about || 'No description yet.'}</p></div>
        {!role.all && <Button look="secondary" onClick={() => { void go('/'); tryRole(role.id) }} disabled={changed > 0}><EyeIcon aria-hidden />See the app as {role.name}</Button>}
        {mayChange && (
          <Menu
            align="end"
            trigger={<Button look="secondary" icon aria-label={`More for ${role.name}`}><DotsThreeIcon weight="bold" aria-hidden /></Button>}
            entries={[
              { label: 'Change the name', run: () => setWindow('name') },
              'line',
              { label: 'Tick everything', run: () => all((a) => a.actions) }, { label: 'Only see', run: () => all((a) => a.actions.filter((x) => x === 'see')) }, { label: 'Clear all', run: () => all(() => []) },
              'line',
              { label: 'Delete role', danger: true, run: () => setWindow('delete') },
            ]}
          />
        )}
      </div>
      {everyone.length > 0 && <div className="mt-4 flex items-center gap-3"><AvatarGroup people={everyone} /><p className="min-w-0 text-ink-2">{everyone.length > 3 ? many(everyone.length) : new Intl.ListFormat('en-GB').format(everyone.map((p) => p.name))}</p></div>}
      {role.all ? (
        <p className="mt-8 max-w-prose border-t border-line pt-5">An owner can do everything. This role can't be changed or deleted, so there is always someone who can fix the others.</p>
      ) : (
        <Table caption={`What ${role.name} can do`} dense className="mt-6">
          <thead><tr><th scope="col">Part of the app</th>{actions.map((a) => <th key={a.id} scope="col" className="w-16 text-center!">{a.name}</th>)}</tr></thead>
          {groups.map(([group, list]) => (
            <tbody key={group}>
              <tr className="border-0!"><th scope="rowgroup" colSpan={5} className="pt-6! text-[0.8125rem] font-[450] text-ink-2">{group}</th></tr>
              {list.map((area) => (
                <tr key={area.id}>
                  <th scope="row" className="font-[450]">{area.name}</th>
                  {actions.map((a) => (
                    <td key={a.id} className="text-center align-middle!">
                      {!area.actions.includes(a.id) ? null : mayChange ? (
                        <span className="grid min-h-6 place-items-center"><Checkbox aria-label={`${a.name}, ${area.name}`} checked={!!rights[area.id]?.includes(a.id)} onCheckedChange={(on) => setRights(tick(rights, area, a.id, on))} /></span>
                      ) : <Mark on={allows(role, area.id, a.id)} name={`${a.name}, ${area.name}`} />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </Table>
      )}
      {mayChange && (
        <div className="sticky bottom-0 z-1 flex flex-wrap items-center gap-2 bg-bg py-4">
          <p role="status" className="me-auto text-ink-2">{changed ? `${changed} ${changed === 1 ? 'part' : 'parts'} changed` : 'Everything is saved'}</p>
          {changed > 0 && <Button look="quiet" onClick={() => setRights(role.rights)}>Undo changes</Button>}
          <Button disabled={!changed} onClick={save}>Save</Button>
        </div>
      )}
      {window === 'name' && <NameRole role={role} close={() => setWindow(undefined)} />}
      {window === 'delete' && <DeleteRole role={role} close={() => setWindow(undefined)} />}
    </section>
  )
}

function Compare({ all }: { all: Role[] }) {
  return (
    <section aria-labelledby="compare">
      <h2 id="compare" className="text-lg">Compare roles</h2>
      <p className="mt-0.5 text-ink-2">What each role can do, side by side.</p>
      <Table caption="Every role side by side" dense className="mt-6">
        <thead><tr><th scope="col">Part of the app</th>{all.map((r) => <th key={r.id} scope="col">{r.name}</th>)}</tr></thead>
        <tbody>
          {groups.map(([group, list]) => (
            <Fragment key={group}>
              <tr className="border-0!"><th scope="rowgroup" colSpan={all.length + 1} className="pt-6! text-[0.8125rem] font-[450] text-ink-2">{group}</th></tr>
              {list.map((area) => (
                <tr key={area.id}>
                  <th scope="row" className="font-[450]">{area.name}</th>
                  {all.map((r) => { const words = inWords(r, area); return <td key={r.id} className={cx('min-w-28', words === 'Nothing' && 'text-ink-3')}>{words}</td> })}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </Table>
    </section>
  )
}

export function Roles() {
  const all = roles.use()
  const { can } = useAccess()
  const { id = all[1]?.id ?? all[0]?.id } = useParams()
  const [making, setMaking] = useState(false)
  const role = all.find((r) => r.id === id)
  people.use()
  useEffect(() => {
    // On a phone the roles are a strip, so the chosen one has to be in view.
    document.querySelector('[data-roles] [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [id])
  const row = 'relative flex min-h-10 shrink-0 items-center gap-3 rounded-lg px-3 -outline-offset-2 text-ink-2 hover:bg-fill hover:text-ink aria-[current]:bg-fill aria-[current]:font-[560] aria-[current]:text-ink'
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1>Roles</h1><p className="mt-1 text-ink-2">Each person has one role, and it decides what they see.</p></div>
        <div className="flex gap-2"><LinkButton look="secondary" to="/team">People</LinkButton>{can('roles', 'change') && <Button onClick={() => setMaking(true)}><PlusIcon aria-hidden />New role</Button>}</div>
      </div>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[14rem_minmax(0,46rem)] lg:gap-12">
        <nav data-roles aria-label="Roles" className="flex gap-1 overflow-x-auto max-lg:-mx-4 max-lg:px-4 max-lg:pb-1 lg:flex-col">
          {all.map((r) => <Link key={r.id} to={`/team/roles/${r.id}`} aria-current={r.id === id ? 'page' : undefined} className={row}><span className="min-w-0 flex-1 truncate">{r.name}</span><span className="text-[0.8125rem] font-[450]">{has(r.id).length}<span className="sr-only"> people</span></span></Link>)}
          <Link to="/team/roles/compare" aria-current={id === 'compare' ? 'page' : undefined} className={cx(row, 'lg:mt-3')}>Compare</Link>
        </nav>
        {id === 'compare' ? <Compare all={all} /> : role ? <OneRole key={role.id} role={role} /> : <Empty title="There is no role at this address" action={<LinkButton to="/team/roles" look="secondary">See all roles</LinkButton>}>It may have been deleted.</Empty>}
      </div>
      {making && <NameRole close={() => setMaking(false)} />}
    </>
  )
}
