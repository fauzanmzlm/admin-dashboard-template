import { DotsThreeIcon, EyeIcon, PauseIcon, PencilSimpleIcon, TrashIcon, UserPlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { me } from '@/brand'
import { plan } from '@/demo/pages'
import { type Person, people } from '@/demo/team'
import { inWords, roles, useAccess } from '@/lib/access'
import { areas } from '@/access'
import { shortDate } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { Alert } from '@/ui/alert'
import { Avatar } from '@/ui/avatar'
import { Button, LinkButton } from '@/ui/button'
import { ask } from '@/ui/center-alert'
import { type Column, DataTable } from '@/ui/data-table'
import { Details } from '@/ui/details'
import { Dialog, DialogClose } from '@/ui/dialog'
import { Menu, type MenuEntry } from '@/ui/menu'
import { Offcanvas } from '@/ui/offcanvas'
import { Section } from '@/ui/section'
import { Select } from '@/ui/select'
import { RowActions, YesNo } from '@/ui/table-box'
import { TagField } from '@/ui/tag-field'
import { TextLink } from '@/ui/text-link'
import { fixed, giveRole, invite, inviteAgain, pause, remove, roleName, signOut, StateMark, taken } from './parts'

/** The owner's role can't be given away here, so it is not on the list. */
const giving = () => roles.get().filter((r) => !r.all).map((r) => ({ value: r.id, label: r.name }))

function RoleCell({ person: p }: { person: Person }) {
  const { can } = useAccess()
  roles.use()
  if (fixed(p) || !can('people', 'change')) return roleName(p.role)
  return <Select hideLabel size="small" className="w-full" label={tr('Role, {name}', { name: p.name })} value={p.role} onChange={(role) => giveRole([p], role)} options={giving()} />
}

function InvitePeople() {
  const [open, setOpen] = useState(false)
  const [emails, setEmails] = useState<string[]>([])
  const choices = roles.use().filter((r) => !r.all)
  const [chosen, setRole] = useState('')
  // Whoever is unsure gives the role that can do least.
  const role = choices.find((r) => r.id === chosen) ?? choices.find((r) => r.id === 'viewer') ?? choices[0]
  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={<Button><UserPlusIcon aria-hidden />{tr('Invite people')}</Button>}
      title={tr('Invite people')}
      intro={tr('They get an email with a link that works for seven days.')}
      actions={
        <>
          <DialogClose render={<Button look="secondary" />}>{tr('Cancel')}</DialogClose>
          <Button disabled={!emails.length || !role} onClick={() => { if (!role) return; invite(emails, role.id); setEmails([]); setOpen(false) }}>{tr('Send {x}', { x: emails.length > 1 ? tr('{n} invites', { n: emails.length }) : tr('invite') })}</Button>
        </>
      }
    >
      <div className="grid gap-4">
        <TagField label={tr('Email addresses')} hint={tr('Press Enter after each, or paste a list.')} value={emails} onChange={setEmails} check={(t) => (!/^\S+@\S+\.\S+$/.test(t) ? tr('{t} is not an email address', { t }) : taken(t) ? tr('{t} is on the team already', { t }) : undefined)} />
        <Select label={tr('Role')} value={role?.id} onChange={setRole} hint={role?.about} options={choices.map((r) => ({ value: r.id, label: r.name }))} />
      </div>
    </Dialog>
  )
}

/** One person, beside the list. */
function About({ person: p, close }: { person: Person; close: () => void }) {
  const { can } = useAccess()
  const role = roles.use().find((r) => r.id === p.role)
  const mayChange = can('people', 'change') && !fixed(p)
  return (
    <Offcanvas
      open onOpenChange={(open) => !open && close()} title={p.name} intro={p.email}
      actions={mayChange && (p.state === 'Invited' ? <Button look="secondary" onClick={() => inviteAgain(p)}>{tr('Send the invite again')}</Button> : <Button look="secondary" onClick={() => pause([p], p.state === 'Active')}>{p.state === 'Active' ? tr('Pause') : tr('Let them back in')}</Button>)}
    >
      <Details items={[
        { name: tr('Status'), value: <StateMark state={p.state} /> },
        { name: tr('Last seen'), value: p.seen },
        { name: p.state === 'Invited' ? tr('Invited') : tr('Joined'), value: shortDate(p.joined) },
        { name: tr('Code at sign-in'), value: p.code ? tr('On') : <span className="text-warn">{tr('Off')}</span> },
      ]} />
      <Section look="plain" level={3} title={tr('Role')} className="mt-7">
        <RoleCell person={p} />
        {role && <p className="mt-2 text-ink-2">{role.about}</p>}
      </Section>
      {role && (
        <Section look="plain" level={3} title={tr('What they can do')} className="mt-7" fold="closed">
          {role.all ? <p className="text-ink-2">{tr('Everything, everywhere.')}</p> : <Details look="lines" items={areas.map((a) => ({ name: a.name, value: inWords(role, a) === 'Nothing' ? <span className="text-ink-3">{tr('Nothing')}</span> : inWords(role, a) }))} />}
          {can('roles') && <p className="mt-4"><TextLink to={`/team/roles/${role.id}`}>{tr('See the {name} role', { name: role.name })}</TextLink></p>}
        </Section>
      )}
      <Section look="plain" level={3} title={tr('Signed in on')} className="mt-7">
        {p.devices.length ? (
          <ul className="divide-y divide-line">
            {p.devices.map((d) => (
              <li key={d.id} className="flex items-center gap-3 py-2.5 first:pt-0">
                <div className="min-w-0 flex-1"><p className="truncate">{d.name}</p><p className="truncate text-[0.8125rem] text-ink-2">{d.where}, {d.seen === 'Now' ? tr('now') : d.seen}</p></div>
                {mayChange && <Button look="secondary" size="small" aria-label={tr('Sign out, {name}', { name: d.name })} onClick={() => signOut(p, d.id)}>{tr('Sign out')}</Button>}
              </li>
            ))}
          </ul>
        ) : <p className="text-ink-2">{tr('Nowhere right now.')}</p>}
      </Section>
    </Offcanvas>
  )
}

export function People() {
  const all = people.use()
  const { can } = useAccess()
  roles.use()
  const [open, setOpen] = useState<string>()
  const shown = all.find((p) => p.email === open)
  const [change, erase] = [can('people', 'change'), can('people', 'delete')]
  const askRemove = async (p: Person) => {
    if (await ask(tr('Remove {name} from the team?', { name: p.name }), { detail: tr('They lose access straight away.'), yes: tr('Delete'), danger: true })) remove([p])
  }
  const entries = (p: Person): MenuEntry[] => [
    { label: tr('See details'), run: () => setOpen(p.email) },
    ...(change && !fixed(p) ? [p.state === 'Invited' ? { label: tr('Send the invite again'), run: () => inviteAgain(p) } : { label: p.state === 'Active' ? tr('Pause') : tr('Let them back in'), run: () => pause([p], p.state === 'Active') }] : []),
    ...(erase && !fixed(p) ? ['line' as const, { label: tr('Remove from team'), danger: true, run: () => void askRemove(p) }] : []),
  ]
  const columns: Column<Person>[] = [
    {
      id: 'name', header: tr('Name'), width: 220, always: true, value: (p) => `${p.name} ${p.email}`,
      cell: (p) => (
        <span className="flex items-center gap-3">
          <Avatar name={p.name} decorative />
          <span className="min-w-0">
            <button type="button" onClick={() => setOpen(p.email)} className="block max-w-full truncate rounded font-[560] underline-offset-4 hover:underline">{p.name}{p.email === me.email && <span className="font-[450] text-ink-2"> {tr('(you)')}</span>}</button>
            <span className="block truncate text-[0.8125rem] text-ink-2">{p.email}</span>
          </span>
        </span>
      ),
    },
    { id: 'role', header: tr('Role'), width: 130, value: (p) => roleName(p.role), cell: (p) => <RoleCell person={p} />, filter: 'choice' },
    { id: 'state', header: tr('Status'), width: 115, value: (p) => p.state, cell: (p) => <StateMark state={p.state} />, filter: 'choice' },
    { id: 'seen', header: tr('Last seen'), width: 157, value: (p) => p.seen },
    { id: 'code', header: tr('Code'), width: 80, value: (p) => (p.code ? tr('On') : tr('Off')), cell: (p) => <YesNo yes={p.code} words={[tr('On'), tr('Off')]} />, filter: 'choice' },
    { id: 'joined', header: tr('Joined'), width: 120, value: (p) => p.joined, cell: (p) => shortDate(p.joined), hidden: true },
    {
      id: 'do', header: tr('Actions'), width: 198, small: 110, buttons: true, value: () => '',
      cell: (p) => (
        <RowActions
          of={p.name}
          items={[
            change && !fixed(p) ? { label: tr('Edit'), icon: <PencilSimpleIcon aria-hidden />, run: () => setOpen(p.email) } : { label: tr('See'), quiet: true, icon: <EyeIcon aria-hidden />, run: () => setOpen(p.email) },
            ...(erase && !fixed(p) ? [{ label: tr('Delete'), icon: <TrashIcon aria-hidden />, danger: true, run: () => void askRemove(p) }] : []),
          ]}
        />
      ),
    },
  ]
  const unsafe = all.filter((p) => !p.code && p.state === 'Active')
  const line = (p: Person) => <div className="flex items-center gap-3"><Avatar name={p.name} decorative /><div className="min-w-0 flex-1"><button type="button" onClick={() => setOpen(p.email)} className="block max-w-full truncate rounded font-[560]">{p.name}</button><p className="truncate text-[0.8125rem] text-ink-2">{roleName(p.role)}{p.state !== 'Active' && `, ${p.state.toLowerCase()}`}</p></div><Menu align="end" trigger={<Button look="quiet" icon aria-label={tr('More for {name}', { name: p.name })}><DotsThreeIcon weight="bold" aria-hidden /></Button>} entries={entries(p)} /></div>
  return (
    <>
      {change && unsafe.length > 0 && <div className="mb-6"><Alert title={tr('{unsafe} {x} in with only a password', { unsafe: unsafe.map((p) => p.name).join(` ${tr('and')} `), x: unsafe.length === 1 ? tr('signs') : tr('sign') })}>{tr('A code from their phone keeps others out, even if they know it.')}</Alert></div>}
      <DataTable
        main title={tr('People')}
        about={tr('{n} of {people} people on the {name} plan.', { n: all.length, people: plan.people, name: plan.name })}
        add={<div className="flex gap-2">
          {can('roles') && <LinkButton look="secondary" to="/team/roles">{tr('Roles')}</LinkButton>}
          {can('people', 'add') && <InvitePeople />}
        </div>}
        label={tr('People')} rows={all} columns={columns} getId={(p) => p.email} nameRow={(p) => p.name} search={tr('Name, email or role')} rules choose file="people" groups={['role', 'state']}
        line={line}
        actions={change || erase ? (picked, done) => (
          <>
            {change && <Menu trigger={<Button look="secondary">{tr('Change role')}</Button>} entries={giving().map((r) => ({ label: r.label, run: () => { giveRole(picked, r.value); done() } }))} />}
            {change && <Button look="secondary" onClick={() => { pause(picked, true); done() }}><PauseIcon aria-hidden />{tr('Pause')}</Button>}
            {erase && <Button look="danger" onClick={() => { remove(picked); done() }}>{tr('Remove')}</Button>}
          </>
        ) : undefined}
      />
      {shown && <About person={shown} close={() => setOpen(undefined)} />}
    </>
  )
}
