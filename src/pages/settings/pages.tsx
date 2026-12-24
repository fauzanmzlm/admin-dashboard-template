import { DesktopIcon, DeviceMobileIcon, DotsThreeIcon, DownloadSimpleIcon, UserPlusIcon } from '@phosphor-icons/react'
import { type FormEvent, useState } from 'react'
import { bills, type Member, members, type Role, roles } from '@/demo/pages'
import { saveFile } from '@/lib/csv'
import { shortDate } from '@/lib/dates'
import { price } from '@/lib/format'
import { Avatar } from '@/ui/avatar'
import { Badge } from '@/ui/badge'
import { Button, LinkButton } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { Dialog, DialogClose } from '@/ui/dialog'
import { TextArea, TextField } from '@/ui/field'
import { Menu } from '@/ui/menu'
import { goodPassword, PasswordField, PasswordRules } from '@/ui/password-field'
import { Progress } from '@/ui/progress'
import { Select } from '@/ui/select'
import { Switch } from '@/ui/switch'
import { TagField } from '@/ui/tag-field'
import { toast } from '@/ui/toast'
import { Group } from './frame'

export function You() {
  const saved = { name: 'Inês Matos', email: 'ines@azulo.example', phone: '+351 220 000 118', about: 'I plan every firing and keep orders on time.' }
  const [now, setNow] = useState(saved)
  const [last, setLast] = useState(saved)
  const [language, setLanguage] = useState('en')
  const [zone, setZone] = useState('porto')
  const changed = JSON.stringify(now) !== JSON.stringify(last)
  const set = (key: keyof typeof saved) => (value: string) => setNow({ ...now, [key]: value })
  const save = (e: FormEvent) => {
    e.preventDefault()
    setLast(now)
    toast('Changes saved')
  }
  return (
    <form onSubmit={save}>
      <Group title="Profile" words="Your team sees this next to your work.">
        <div className="grid gap-4">
          <div className="flex items-center gap-4"><Avatar name={now.name || 'Inês Matos'} size="large" decorative /><Button look="secondary" size="small" onClick={() => toast('Connect your own file upload here')}>Add a photo</Button></div>
          <TextField label="Name" autoComplete="name" required value={now.name} onValueChange={set('name')} />
          <TextArea label="What you do" value={now.about} onChange={set('about')} limit={120} />
        </div>
      </Group>
      <Group title="Contact" words="Only owners and managers can see your phone number.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Email" type="email" autoComplete="email" required value={now.email} onValueChange={set('email')} />
          <TextField label="Phone" type="tel" autoComplete="tel" value={now.phone} onValueChange={set('phone')} />
        </div>
      </Group>
      <Group title="Language and time">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Language" value={language} onChange={setLanguage} options={[{ value: 'en', label: 'English' }, { value: 'pt', label: 'Português' }, { value: 'nl', label: 'Nederlands' }]} />
          <Select label="Time zone" value={zone} onChange={setZone} options={[{ value: 'porto', label: 'Porto, Lisbon' }, { value: 'paris', label: 'Paris, Amsterdam' }, { value: 'kl', label: 'Kuala Lumpur' }]} />
        </div>
      </Group>
      <div className="sticky bottom-0 flex flex-wrap items-center gap-2 bg-bg py-4">
        <p role="status" className="me-auto text-ink-2">{changed ? 'You have changes to save' : 'Everything is saved'}</p>
        {changed && <Button look="quiet" onClick={() => setNow(last)}>Undo changes</Button>}
        <Button type="submit" disabled={!changed}>Save</Button>
      </div>
    </form>
  )
}

export function Security() {
  const [old, setOld] = useState('')
  const [fresh, setFresh] = useState('')
  const [error, setError] = useState<{ old?: string; fresh?: string }>({})
  const [devices, setDevices] = useState([
    { id: 'd1', name: 'Mac, Chrome', where: 'Porto', seen: 'This one', phone: false }, { id: 'd2', name: 'iPhone', where: 'Porto', seen: 'Today, 08:12', phone: true }, { id: 'd3', name: 'Windows, Edge', where: 'Lisbon', seen: '2 December', phone: false },
  ])
  const change = (e: FormEvent) => {
    e.preventDefault()
    const wrong = { old: old ? undefined : 'Enter the password you use now', fresh: goodPassword(fresh) ? undefined : 'This password does not meet the rules yet' }
    setError(wrong)
    if (wrong.old || wrong.fresh) return
    setOld('')
    setFresh('')
    toast('Password changed')
  }
  return (
    <>
      <Group title="Password" words="Last changed in March.">
        <form noValidate onSubmit={change} className="grid max-w-sm gap-4">
          <input type="email" autoComplete="username" value="ines@azulo.example" readOnly hidden />
          <PasswordField label="Password now" autoComplete="current-password" error={error.old} value={old} onValueChange={(v) => { setOld(v); setError({}) }} />
          <div className="grid gap-2.5"><PasswordField label="New password" autoComplete="new-password" error={error.fresh} value={fresh} onValueChange={(v) => { setFresh(v); setError({}) }} /><PasswordRules typed={fresh} /></div>
          <Button type="submit" className="justify-self-start">Change password</Button>
        </form>
      </Group>
      <Group title="Second step" words="A code from your phone, after your password.">
        <div className="flex flex-wrap items-center gap-4 rounded-xl p-4 ring-1 ring-line"><p className="me-auto">It's off. We recommend it for owners.</p><LinkButton to="/two-step" look="secondary">Set it up</LinkButton></div>
      </Group>
      <Group title="Where you're signed in" words="Sign out anything you don't know.">
        <ul>
          {devices.map((d) => (
            <li key={d.id} className="flex items-center gap-3 border-b border-line py-3 first:pt-0 last:border-0">
              <span aria-hidden className="grid size-9 place-items-center rounded-full bg-fill [&_svg]:size-4.5">{d.phone ? <DeviceMobileIcon /> : <DesktopIcon />}</span>
              <div className="min-w-0 flex-1"><p className="font-[560]">{d.name}</p><p className="text-[0.8125rem] text-ink-2">{d.where}, {d.seen.toLowerCase()}</p></div>
              {d.id !== 'd1' && <Button look="quiet" size="small" aria-label={`Sign out ${d.name}`} onClick={() => { setDevices(devices.filter((x) => x.id !== d.id)); toast(`${d.name} is signed out`) }}>Sign out</Button>}
            </li>
          ))}
        </ul>
      </Group>
    </>
  )
}

const events = [
  { name: 'New orders', email: true, app: true }, { name: 'Payments that fail', email: true, app: true }, { name: 'A kiln finishes', email: false, app: true }, { name: 'Someone mentions you', email: true, app: true }, { name: 'Weekly summary', email: true, app: false },
]
export function Notifications() {
  const [rows, setRows] = useState(events)
  const [quiet, setQuiet] = useState(true)
  return (
    <>
      <Group title="What we tell you" words="Changes are saved as you make them.">
        <table className="w-full">
          <caption className="sr-only">Notifications by event</caption>
          <thead className="text-[0.8125rem] text-ink-2"><tr><th scope="col" className="pb-2 text-start font-[450]">When this happens</th><th scope="col" className="w-16 pb-2 font-[450]">Email</th><th scope="col" className="w-16 pb-2 font-[450]">App</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-t border-line">
                <th scope="row" className="py-3 text-start font-[450]">{r.name}</th>
                {(['email', 'app'] as const).map((k) => <td key={k}><span className="flex justify-center"><Checkbox aria-label={`${r.name}, ${k}`} checked={r[k]} onCheckedChange={(on) => setRows(rows.map((x) => (x.name === r.name ? { ...x, [k]: on } : x)))} /></span></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </Group>
      <Group title="Quiet hours" words="Kiln alarms always come through."><Switch checked={quiet} onCheckedChange={setQuiet} hint="From 19:00 to 07:30, and on Sundays">Hold everything else until morning</Switch></Group>
    </>
  )
}

export function Team() {
  const [people, setPeople] = useState<Member[]>(members)
  const [open, setOpen] = useState(false)
  const [emails, setEmails] = useState<string[]>([])
  const [role, setRole] = useState<Role>('Maker')
  const remove = (m: Member) => {
    setPeople(people.filter((p) => p !== m))
    toast(`${m.name} was removed`, { undo: () => setPeople(people) })
  }
  const invite = () => {
    setPeople([...people, ...emails.map((email) => ({ name: email.split('@')[0] ?? email, email, role, seen: 'Invited today', waiting: true }))])
    toast(emails.length === 1 ? 'Invite sent' : `${emails.length} invites sent`)
    setEmails([])
    setOpen(false)
  }
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="me-auto"><h2>Team</h2><p className="text-ink-2">{people.length} of 10 people on the Workshop plan</p></div>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          trigger={<Button><UserPlusIcon aria-hidden />Invite people</Button>}
          title="Invite people"
          intro="They get an email with a link that works for seven days."
          actions={<><DialogClose render={<Button look="secondary" />}>Cancel</DialogClose><Button disabled={!emails.length} onClick={invite}>Send {emails.length > 1 ? `${emails.length} invites` : 'invite'}</Button></>}
        >
          <div className="grid gap-4">
            <TagField label="Email addresses" hint="Press Enter after each, or paste a list." value={emails} onChange={setEmails} check={(t) => (/^\S+@\S+\.\S+$/.test(t) ? undefined : `${t} is not an email address`)} />
            <Select label="Role" value={role} onChange={setRole} options={roles} />
            <p className="text-[0.8125rem] text-ink-2">{roles.find((r) => r.value === role)?.can}</p>
          </div>
        </Dialog>
      </div>
      <ul className="border-t border-line">
        {people.map((m) => (
          <li key={m.email} className="flex items-center gap-3 border-b border-line py-3">
            <Avatar name={m.name} decorative />
            <div className="min-w-0 flex-1"><p className="flex items-center gap-2 font-[560]"><span className="truncate">{m.name}</span>{m.waiting && <Badge>Waiting</Badge>}</p><p className="truncate text-[0.8125rem] text-ink-2">{m.email}</p></div>
            <p className="w-28 text-[0.8125rem] text-ink-2 max-md:hidden">{m.seen}</p>
            <Select hideLabel label={`Role of ${m.name}`} className="w-28 shrink-0 sm:w-32" disabled={m.role === 'Owner'} value={m.role} onChange={(r) => { setPeople(people.map((p) => (p === m ? { ...p, role: r } : p))); toast(`${m.name} is now ${r.toLowerCase()}`) }} options={m.role === 'Owner' ? roles : roles.slice(1)} />
            <Menu align="end" trigger={<Button look="quiet" icon aria-label={`More for ${m.name}`} disabled={m.role === 'Owner'}><DotsThreeIcon weight="bold" aria-hidden /></Button>} entries={[...(m.waiting ? [{ label: 'Send the invite again', run: () => toast('Invite sent again') }] : []), { label: 'Remove from team', danger: true, run: () => remove(m) }]} />
          </li>
        ))}
      </ul>
      <dl className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">{roles.map((r) => <div key={r.value}><dt className="font-[560]">{r.label}</dt><dd className="text-ink-2">{r.can}</dd></div>)}</dl>
    </>
  )
}

export function Billing() {
  const [sure, setSure] = useState('')
  return (
    <>
      <Group title="Your plan" words="Next bill on 1 January.">
        <div className="rounded-xl p-5 ring-1 ring-line">
          <div className="flex flex-wrap items-start gap-3"><div className="me-auto"><p className="text-lg font-[560]">Workshop</p><p className="text-ink-2">€39 a month, without VAT</p></div><LinkButton to="/pricing" look="secondary">Change plan</LinkButton></div>
          <div className="mt-5 grid gap-4"><Progress label="Kilns" value={100} detail="4 of 4" /><Progress label="People" value={70} detail="7 of 10" /></div>
        </div>
      </Group>
      <Group title="How you pay">
        <div className="flex flex-wrap items-center gap-3 rounded-xl p-4 ring-1 ring-line"><div className="me-auto"><p className="font-[560]">Card ending in 4242</p><p className="text-[0.8125rem] text-ink-2">Works until 08/28</p></div><Button look="secondary" onClick={() => toast('Your payment provider opens here')}>Change card</Button></div>
      </Group>
      <Group title="Bills" words="We also send them to nuno@azulo.example.">
        <ul>
          {bills.map((b) => (
            <li key={b.id} className="flex items-center gap-3 border-b border-line py-3 first:pt-0 last:border-0">
              <div className="min-w-0 flex-1"><p className="font-[560]">{b.what}</p><p className="text-[0.8125rem] text-ink-2">{b.id}, {shortDate(b.date)}</p></div>
              <span>{price(b.amount)}</span>
              <Button look="quiet" icon aria-label={`Download ${b.id}`} onClick={() => saveFile(`${b.id}.csv`, `Bill,Date,What,Amount\n${b.id},${b.date},"${b.what}",${b.amount}\n`)}><DownloadSimpleIcon aria-hidden /></Button>
            </li>
          ))}
        </ul>
      </Group>
      <Group title="Close the account" words="We keep your data for 30 days, then delete it.">
        <Dialog
          trigger={<Button look="danger">Close account</Button>}
          title="Close the Azulo account?"
          intro="Seven people lose access today. After 30 days, orders, customers and firings are deleted for good."
          onOpenChange={() => setSure('')}
          actions={<><DialogClose render={<Button look="secondary" />}>Keep it</DialogClose><DialogClose render={<Button look="danger" disabled={sure !== 'azulo'} />} onClick={() => toast('In a real app, the account would close now')}>Close account</DialogClose></>}
        >
          <TextField label="Type azulo to confirm" autoComplete="off" autoCapitalize="none" value={sure} onValueChange={setSure} />
        </Dialog>
      </Group>
    </>
  )
}

export const pages = { you: You, security: Security, notifications: Notifications, team: Team, billing: Billing }
