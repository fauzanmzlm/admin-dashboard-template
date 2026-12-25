import { DesktopIcon, DeviceMobileIcon, DownloadSimpleIcon } from '@phosphor-icons/react'
import { type FormEvent, useState } from 'react'
import { brand, me } from '@/brand'
import { about, bills, plan } from '@/demo/pages'
import { saveFile } from '@/lib/csv'
import { shortDate } from '@/lib/dates'
import { price } from '@/lib/format'
import { here, tr } from '@/lib/i18n'
import { initials } from '@/ui/avatar'
import { Button, LinkButton } from '@/ui/button'
import { askText } from '@/ui/center-alert'
import { TextArea, TextField } from '@/ui/field'
import { goodPassword, PasswordField, PasswordRules } from '@/ui/password-field'
import { PictureField } from '@/ui/picture-field'
import { Progress } from '@/ui/progress'
import { PlaceFields } from '@/ui/place-fields'
import { Select } from '@/ui/select'
import { toast } from '@/ui/toast'
import { Group } from './frame'
import { Notifications } from './notifications'

export function You() {
  const saved = { ...me, phone: about.phone, about: about.job, photo: '' }
  const [now, setNow] = useState(saved)
  const [last, setLast] = useState(saved)
  const [zone, setZone] = useState(here.country === 'MY' ? 'kl' : 'porto')
  const changed = JSON.stringify(now) !== JSON.stringify(last)
  const set = (key: keyof typeof saved) => (value: string) => setNow({ ...now, [key]: value })
  const save = (e: FormEvent) => {
    e.preventDefault()
    setLast(now)
    toast(tr('Changes saved'))
  }
  return (
    <form onSubmit={save}>
      <Group title={tr('Profile')} words={tr('Your team sees this next to your work.')}>
        <div className="grid gap-4">
          <PictureField label={tr('Photo')} shape="round" width={256} value={now.photo || undefined} onChange={(photo = '') => setNow({ ...now, photo })} empty={<span aria-hidden className="text-xl font-[620] text-ink">{initials(now.name || me.name)}</span>} />
          <TextField label={tr('Name')} autoComplete="name" required value={now.name} onValueChange={set('name')} />
          <TextArea label={tr('What you do')} value={now.about} onChange={set('about')} limit={120} />
        </div>
      </Group>
      <Group title={tr('Contact')} words={tr('Only owners and managers can see your phone number.')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label={tr('Email')} type="email" autoComplete="email" required value={now.email} onValueChange={set('email')} />
          <TextField label={tr('Phone')} type="tel" autoComplete="tel" value={now.phone} onValueChange={set('phone')} />
        </div>
      </Group>
      <Group title={tr('Language and country')} words={tr('The page loads again when you change one, so save your other changes first.')}>
        <PlaceFields />
      </Group>
      <Group title={tr('Time')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label={tr('Time zone')} value={zone} onChange={setZone} options={[{ value: 'porto', label: tr('Porto, Lisbon') }, { value: 'paris', label: 'Paris, Amsterdam' }, { value: 'kl', label: 'Kuala Lumpur' }]} />
        </div>
      </Group>
      <div data-foot className="sticky bottom-0 flex flex-wrap items-center gap-2 bg-bg py-4">
        <p role="status" className="me-auto text-ink-2">{changed ? tr('You have changes to save') : tr('Everything is saved')}</p>
        {changed && <Button look="quiet" onClick={() => setNow(last)}>{tr('Undo changes')}</Button>}
        <Button type="submit" disabled={!changed}>{tr('Save')}</Button>
      </div>
    </form>
  )
}

export function Security() {
  const [old, setOld] = useState('')
  const [fresh, setFresh] = useState('')
  const [error, setError] = useState<{ old?: string; fresh?: string }>({})
  const [devices, setDevices] = useState([
    { id: 'd1', name: 'Mac, Chrome', where: tr('Porto'), seen: tr('This one'), phone: false }, { id: 'd2', name: 'iPhone', where: tr('Porto'), seen: tr('Today, 08:12'), phone: true }, { id: 'd3', name: 'Windows, Edge', where: tr('Lisbon'), seen: tr('2 December'), phone: false },
  ])
  const change = (e: FormEvent) => {
    e.preventDefault()
    const wrong = { old: old ? undefined : tr('Enter the password you use now'), fresh: goodPassword(fresh) ? undefined : tr('This password does not meet the rules yet') }
    setError(wrong)
    if (wrong.old || wrong.fresh) return
    setOld('')
    setFresh('')
    toast(tr('Password changed'))
  }
  return (
    <>
      <Group title={tr('Password')} words={tr('Last changed in March.')}>
        <form noValidate onSubmit={change} className="grid max-w-sm gap-4">
          <input type="email" autoComplete="username" value={me.email} readOnly hidden />
          <PasswordField label={tr('Password now')} autoComplete="current-password" error={error.old} value={old} onValueChange={(v) => { setOld(v); setError({}) }} />
          <div className="grid gap-2.5"><PasswordField label={tr('New password')} autoComplete="new-password" error={error.fresh} value={fresh} onValueChange={(v) => { setFresh(v); setError({}) }} /><PasswordRules typed={fresh} /></div>
          <Button type="submit" className="justify-self-start">{tr('Change password')}</Button>
        </form>
      </Group>
      <Group title={tr('Second step')} words={tr('A code from your phone, after your password.')}>
        <div className="flex flex-wrap items-center gap-4 rounded-xl p-4 ring-1 ring-line soft:bg-panel"><p className="me-auto">{tr('It\'s off. We recommend it for owners.')}</p><LinkButton to="/two-step" look="secondary">{tr('Set it up')}</LinkButton></div>
      </Group>
      <Group title={tr('Where you\'re signed in')} words={tr('Sign out anything you don\'t know.')}>
        <ul>
          {devices.map((d) => (
            <li key={d.id} className="flex items-center gap-3 border-b border-line py-3 first:pt-0 last:border-0">
              <span aria-hidden className="grid size-9 place-items-center rounded-full bg-fill [&_svg]:size-4.5">{d.phone ? <DeviceMobileIcon /> : <DesktopIcon />}</span>
              <div className="min-w-0 flex-1"><p className="font-[560]">{d.name}</p><p className="text-[0.8125rem] text-ink-2">{d.where}, {d.seen.toLowerCase()}</p></div>
              {d.id !== 'd1' && <Button look="quiet" size="small" aria-label={tr('Sign out {name}', { name: d.name })} onClick={() => { setDevices(devices.filter((x) => x.id !== d.id)); toast(tr('{name} is signed out', { name: d.name })) }}>{tr('Sign out')}</Button>}
            </li>
          ))}
        </ul>
      </Group>
    </>
  )
}

const word = brand.name.toLowerCase()

export function Billing() {
  const closeAccount = async () => {
    const typed = await askText(tr('Close the {name} account?', { name: brand.name }), {
      detail: plan.closing, label: tr('Type {word} to confirm', { word }), yes: tr('Close account'), no: tr('Keep it'), danger: true,
      check: (answer) => (answer.toLowerCase() === word ? undefined : tr('Type {word} to go on, or keep the account', { word })),
    })
    if (typed) toast(tr('In a real app, the account would close now'))
  }
  return (
    <>
      <Group title={tr('Your plan')} words={plan.next}>
        <div className="rounded-xl p-5 ring-1 ring-line soft:bg-panel">
          <div className="flex flex-wrap items-start gap-3"><div className="me-auto"><p className="text-lg font-[560]">{plan.name}</p><p className="text-ink-2">{plan.price}</p></div>{plan.to && <LinkButton to={plan.to} look="secondary">{tr('Change plan')}</LinkButton>}</div>
          <div className="mt-5 grid gap-4">{plan.uses.map((u) => <Progress key={u.label} {...u} />)}</div>
        </div>
      </Group>
      <Group title={tr('How you pay')}>
        <div className="flex flex-wrap items-center gap-3 rounded-xl p-4 ring-1 ring-line soft:bg-panel"><div className="me-auto"><p className="font-[560]">{tr('Card ending in 4242')}</p><p className="text-[0.8125rem] text-ink-2">{tr('Works until 08/28')}</p></div><Button look="secondary" onClick={() => toast(tr('Your payment provider opens here'))}>{tr('Change card')}</Button></div>
      </Group>
      <Group title={tr('Bills')} words={plan.bills}>
        <ul>
          {bills.map((b) => (
            <li key={b.id} className="flex items-center gap-3 border-b border-line py-3 first:pt-0 last:border-0">
              <div className="min-w-0 flex-1"><p className="font-[560]">{b.what}</p><p className="text-[0.8125rem] text-ink-2">{b.id}, {shortDate(b.date)}</p></div>
              <span>{price(b.amount)}</span>
              <Button look="quiet" icon aria-label={tr('Download {id}', { id: b.id })} onClick={() => saveFile(`${b.id}.csv`, `Bill,Date,What,Amount\n${b.id},${b.date},"${b.what}",${b.amount}\n`)}><DownloadSimpleIcon aria-hidden /></Button>
            </li>
          ))}
        </ul>
      </Group>
      <Group title={tr('Close the account')} words={tr('We keep your data for 30 days, then delete it.')}>
        <Button look="danger" onClick={() => void closeAccount()}>{tr('Close account')}</Button>
      </Group>
    </>
  )
}

export const pages = { you: You, security: Security, notifications: Notifications, billing: Billing }
