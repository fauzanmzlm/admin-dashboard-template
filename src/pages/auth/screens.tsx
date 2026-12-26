import { zodResolver } from '@hookform/resolvers/zod'
import { CheckIcon, CopyIcon, EnvelopeSimpleIcon, IdentificationCardIcon, LockSimpleIcon } from '@phosphor-icons/react'
import { type ComponentType, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import { renderSVG } from 'uqr'
import { z } from 'zod'
import { brand, digitalId, me } from '@/brand'
import { tr } from '@/lib/i18n'
import { nextPage, ranOut, session } from '@/lib/session'
import { Alert } from '@/ui/alert'
import { Avatar } from '@/ui/avatar'
import { Button, LinkButton } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { CodeField } from '@/ui/code-field'
import { TextField } from '@/ui/field'
import { goodPassword, PasswordField, PasswordRules } from '@/ui/password-field'
import { StepsDown } from '@/ui/progress'
import { toast } from '@/ui/toast'
import { AuthFrame, AuthLink, useAuthPath } from './frame'
import type { AuthSlug } from './list'

/** Stands in for your server. Swap each call for your own sign-in service. */
const wait = () => new Promise((done) => setTimeout(done, 700))
const demoCode = '482913'

const email = z.email(tr('Enter an email address, like ana@example.com'))
const newPassword = z.string().refine(goodPassword, tr('This password does not meet the rules yet'))
const first = me.name.split(' ')[0]
const mark = (icon: React.ReactNode) => <span aria-hidden className="grid size-12 place-items-center rounded-full bg-fill [&_svg]:size-6">{icon}</span>

/** Stands in for MyDigital ID. With your own agreement, send people to its sign-in page here, and start the session when they come back. */
function DigitalId() {
  return (
    <div className="mt-5 grid gap-5">
      <p className="flex items-center gap-3 text-[0.8125rem] text-ink-2 before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">{tr('or')}</p>
      <Button look="secondary" size="large" className="h-auto! min-h-11 whitespace-normal! py-2" onClick={() => toast(tr('MyDigital ID opens here'), { detail: tr('This button is a design. It works once your server is connected to MyDigital ID.') })}><IdentificationCardIcon aria-hidden />{tr('Continue with MyDigital ID')}</Button>
    </div>
  )
}

const signIn = z.object({ email, password: z.string().min(8, tr('Passwords have at least 8 characters')) })
function SignIn() {
  const go = useNavigate()
  const { search } = useLocation()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof signIn>>({ resolver: zodResolver(signIn) })
  const submit = handleSubmit(async () => {
    await wait()
    session.start()
    await go(nextPage(search))
  })
  return (
    <AuthFrame title={tr('Sign in to {name}', { name: brand.name })} intro={tr('This is a demo. Any email and an 8-character password will do.')} footer={<>{tr('New here?')} <AuthLink to="sign-up">{tr('Create an account')}</AuthLink></>}>
      {ranOut(search) && <div className="mb-5"><Alert title={tr('You were signed out')}>{tr('Nothing happened for a while. Sign in, and you’ll go back to the page you were on.')}</Alert></div>}
      <form onSubmit={submit} noValidate className="grid gap-5">
        <TextField label={tr('Email')} type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <PasswordField label={tr('Password')} autoComplete="current-password" error={errors.password?.message} {...register('password')} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Checkbox defaultChecked>{tr('Keep me signed in')}</Checkbox>
          <AuthLink to="forgot-password">{tr('Forgot password?')}</AuthLink>
        </div>
        <Button type="submit" size="large" busy={isSubmitting}>{tr('Sign in')}</Button>
      </form>
      {digitalId && <DigitalId />}
    </AuthFrame>
  )
}

const signUp = z.object({ name: z.string().trim().min(2, tr('Enter your name')), email, password: newPassword, agree: z.literal(true, tr('Agree to the terms to go on')) })
function SignUp() {
  const go = useNavigate()
  const path = useAuthPath()
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<z.input<typeof signUp>, unknown, z.output<typeof signUp>>({ resolver: zodResolver(signUp), defaultValues: { password: '' } })
  const submit = handleSubmit(async (values) => {
    await wait()
    await go(path('check-email'), { state: { email: values.email, next: 'account' } })
  })
  return (
    <AuthFrame title={tr('Create your account')} intro={tr('Free for 14 days. No card needed.')} footer={<>{tr('Already have an account?')} <AuthLink to="sign-in">{tr('Sign in')}</AuthLink></>}>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <TextField label={tr('Your name')} autoComplete="name" error={errors.name?.message} {...register('name')} />
        <TextField label={tr('Work email')} type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <div className="grid gap-2.5">
          <PasswordField label={tr('Password')} autoComplete="new-password" error={errors.password?.message} {...register('password')} />
          <PasswordRules typed={watch('password')} />
        </div>
        <div>
          <Checkbox checked={!!watch('agree')} aria-describedby={errors.agree ? 'agree-error' : undefined} onCheckedChange={(on) => setValue('agree', on as true, { shouldValidate: !!errors.agree })}>{tr('I agree to the terms and the privacy policy')}</Checkbox>
          {errors.agree && <p id="agree-error" role="alert" className="mt-1.5 text-[0.8125rem] text-bad">{errors.agree.message}</p>}
        </div>
        <Button type="submit" size="large" busy={isSubmitting}>{tr('Create account')}</Button>
      </form>
    </AuthFrame>
  )
}

const forgot = z.object({ email })
function ForgotPassword() {
  const go = useNavigate()
  const path = useAuthPath()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof forgot>>({ resolver: zodResolver(forgot) })
  const submit = handleSubmit(async (values) => {
    await wait()
    await go(path('check-email'), { state: { email: values.email, next: 'password' } })
  })
  return (
    <AuthFrame title={tr('Forgot your password?')} intro={tr('Enter your email, and we\'ll send you a link to choose a new one.')} footer={<AuthLink to="sign-in">{tr('Back to sign in')}</AuthLink>}>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <TextField label={tr('Email')} type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Button type="submit" size="large" busy={isSubmitting}>{tr('Send the link')}</Button>
      </form>
    </AuthFrame>
  )
}

function CheckEmail() {
  const state = useLocation().state as { email?: string; next?: string } | null
  const [left, setLeft] = useState(30)
  useEffect(() => {
    if (!left) return
    const tick = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(tick)
  }, [left])
  const account = state?.next === 'account'
  return (
    <AuthFrame art={mark(<EnvelopeSimpleIcon />)} title={tr('Check your email')} intro={<>{tr('We sent a link to')} <span className="font-[560] break-words text-ink">{state?.email ?? me.email}</span>{tr('. It works for one hour.')}</>} footer={<>{tr('Wrong address?')} <AuthLink to={account ? 'sign-up' : 'forgot-password'}>{tr('Change it')}</AuthLink></>}>
      <div className="grid gap-4">
        <Button look="secondary" size="large" disabled={left > 0} onClick={() => { setLeft(30); toast(tr('Link sent again')) }}>{left ? tr('Send again in {left} seconds', { left }) : tr('Send again')}</Button>
        <p className="text-ink-2">{tr('Nothing there? Look in your spam folder. In this demo,')} <AuthLink to={account ? 'two-step' : 'reset-password'}>{tr('open the link here')}</AuthLink>.</p>
      </div>
    </AuthFrame>
  )
}

const reset = z.object({ password: newPassword, again: z.string() }).refine((v) => v.password === v.again, { path: ['again'], message: tr('The two passwords are different') })
function ResetPassword() {
  const go = useNavigate()
  const path = useAuthPath()
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<z.infer<typeof reset>>({ resolver: zodResolver(reset), defaultValues: { password: '', again: '' } })
  const submit = handleSubmit(async () => {
    await wait()
    toast(tr('Password changed'), { detail: tr('Sign in with the new one.') })
    await go(path('sign-in'))
  })
  return (
    <AuthFrame title={tr('Choose a new password')} intro={tr('You\'ll be signed out on your other devices.')}>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <div className="grid gap-2.5">
          <PasswordField label={tr('New password')} autoComplete="new-password" error={errors.password?.message} {...register('password')} />
          <PasswordRules typed={watch('password')} />
        </div>
        <PasswordField label={tr('New password again')} autoComplete="new-password" error={errors.again?.message} {...register('again')} />
        <Button type="submit" size="large" busy={isSubmitting}>{tr('Save password')}</Button>
      </form>
    </AuthFrame>
  )
}

/** Checks a code as soon as it is full. */
function useCode(done: () => void) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const check = async (typed: string) => {
    setBusy(true)
    await wait()
    setBusy(false)
    if (typed === demoCode) return done()
    setCode('')
    setError(tr('That code is wrong or too old. Try the newest one.'))
  }
  const change = (typed: string) => {
    setCode(typed)
    if (typed) setError(undefined)
  }
  return { busy, field: { value: code, onChange: change, onDone: (typed: string) => void check(typed), error, disabled: busy, hint: busy ? tr('Checking') : tr('For this demo, use {demoCode}', { demoCode }) } }
}

function Code() {
  const go = useNavigate()
  const { field } = useCode(() => {
    session.start()
    void go('/')
  })
  return (
    <AuthFrame title={tr('Enter your code')} intro={tr('Open your authenticator app and type the six digits.')} footer={<>{tr('Lost your phone?')} <button type="button" onClick={() => toast(tr('Use one of the codes you saved'))} className="font-[560] underline underline-offset-3">{tr('Use a backup code')}</button></>}>
      <div className="grid gap-5">
        <CodeField label={tr('Six-digit code')} {...field} />
        <Checkbox>{tr('Don\'t ask again on this device for 30 days')}</Checkbox>
      </div>
    </AuthFrame>
  )
}

const secret = 'JBSWY3DPEHPK3PXP'
const backups = ['4F7K-92QD', 'M3XA-71PL', '8HTC-55RW', 'Q0ZN-38VE', 'B6YJ-14SU', '2GDM-86FO']
function TwoStep() {
  const [at, setAt] = useState(0)
  const { field } = useCode(() => setAt(1))
  // They already opened the link in their email, so this step can wait.
  useEffect(() => session.start(), [])
  const [copied, setCopied] = useState(false)
  const copy = async (text: string, words: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast(words)
      return true
    } catch {
      toast(tr('The browser blocked copying'), { detail: tr('Select it and copy by hand.'), bad: true })
      return false
    }
  }
  // The drawing comes from the text on this page only, so it is safe to insert.
  const qr = renderSVG(`otpauth://totp/${encodeURIComponent(brand.name)}:${me.email}?secret=${secret}&issuer=${encodeURIComponent(brand.name)}`, { border: 2 })
  return (
    <AuthFrame title={tr('Add a second step')} intro={tr('After your password, you\'ll type a code from your phone. It keeps people out even if they have your password.')} footer={at === 0 && <Link to="/" className="font-[560] underline underline-offset-3">{tr('Do this later')}</Link>}>
      <StepsDown
        label={tr('Set up two steps')}
        at={at}
        steps={[
          {
            name: tr('Scan this with an authenticator app'),
            children: (
              <div className="grid gap-5">
                <div role="img" aria-label={tr('Code to scan')} className="size-40 overflow-hidden rounded-lg ring-1 ring-line [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: qr }} />
                <div>
                  <p className="text-ink-2">{tr('Can\'t scan it? Type this key instead.')}</p>
                  <p className="mt-1 flex items-center gap-2"><code className="font-mono">{secret.match(/.{4}/g)?.join(' ')}</code><Button look="quiet" size="small" icon aria-label={tr('Copy the key')} onClick={() => void copy(secret, tr('Key copied'))}><CopyIcon aria-hidden /></Button></p>
                </div>
                <CodeField label={tr('Code from the app')} {...field} />
              </div>
            ),
          },
          {
            name: tr('Save your backup codes'),
            words: tr('Each works once, if you lose your phone.'),
            children: (
              <div className="grid gap-4">
                <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-lg bg-side p-4 font-mono ring-1 ring-line">{backups.map((b) => <li key={b}>{b}</li>)}</ul>
                <div className="flex flex-wrap gap-2">
                  <Button look="secondary" onClick={() => void copy(backups.join('\n'), tr('Codes copied')).then((ok) => ok && setCopied(true))}>{copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}{tr('Copy codes')}</Button>
                  <LinkButton to="/">{tr('I saved them')}</LinkButton>
                </div>
              </div>
            ),
          },
        ]}
      />
    </AuthFrame>
  )
}

function Locked() {
  const go = useNavigate()
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [password, setPassword] = useState('')
  return (
    <AuthFrame art={<Avatar name={me.name} size="large" decorative />} title={tr('Welcome back, {first}', { first })} intro={tr('You were away for a while, so we locked the screen.')} footer={<>{tr('Not')} {first}? <AuthLink to="sign-in">{tr('Use another account')}</AuthLink></>}>
      <form
        noValidate
        className="grid gap-5"
        onSubmit={async (e) => {
          e.preventDefault()
          if (password.length < 8) return setError(tr('Passwords have at least 8 characters'))
          setBusy(true)
          await wait()
          session.start()
          await go('/')
        }}
      >
        <input type="email" autoComplete="username" value={me.email} readOnly hidden />
        <PasswordField label={tr('Password')} autoComplete="current-password" error={error} value={password} onValueChange={(v) => { setPassword(v); setError(undefined) }} />
        <Button type="submit" size="large" busy={busy}><LockSimpleIcon aria-hidden />{tr('Unlock')}</Button>
      </form>
    </AuthFrame>
  )
}

const invite = z.object({ name: z.string().trim().min(2, tr('Enter your name')), password: newPassword })
function Invite() {
  const go = useNavigate()
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<z.infer<typeof invite>>({ resolver: zodResolver(invite), defaultValues: { name: '', password: '' } })
  const submit = handleSubmit(async () => {
    await wait()
    session.start()
    toast(tr('Welcome to the team'))
    await go('/')
  })
  return (
    <AuthFrame art={<div className="flex -space-x-2 rtl:space-x-reverse *:rounded-full *:ring-2 *:ring-bg">{[me.name, 'Suresh Kumar', 'Hafiz Osman'].map((n) => <Avatar key={n} name={n} decorative />)}</div>} title={tr('Join {name}', { name: brand.name })} intro={tr('{name} invited you to the team. Choose a password, and you\'re in.', { name: me.name })} footer={<>{tr('Not expecting this? You can close the page, and nothing happens.')}</>}>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <TextField label={tr('Email')} value={tr("ana@example.com")} readOnly hint={tr('The invite was sent to this address.')} />
        <TextField label={tr('Your name')} autoComplete="name" error={errors.name?.message} {...register('name')} />
        <div className="grid gap-2.5">
          <PasswordField label={tr('Choose a password')} autoComplete="new-password" error={errors.password?.message} {...register('password')} />
          <PasswordRules typed={watch('password')} />
        </div>
        <Button type="submit" size="large" busy={isSubmitting}>{tr('Join the team')}</Button>
      </form>
    </AuthFrame>
  )
}

function SignedOut() {
  useEffect(() => session.end(), [])
  const path = useAuthPath()
  return (
    <AuthFrame art={mark(<CheckIcon />)} title={tr('You\'re signed out')} intro={tr('On a shared computer, close the browser window too.')}>
      <LinkButton to={path('sign-in')} size="large" className="w-full">{tr('Sign in again')}</LinkButton>
    </AuthFrame>
  )
}

export const screens: Record<AuthSlug, ComponentType> = {
  'sign-in': SignIn, 'sign-up': SignUp, 'forgot-password': ForgotPassword, 'check-email': CheckEmail, 'reset-password': ResetPassword,
  code: Code, 'two-step': TwoStep, locked: Locked, invite: Invite, 'signed-out': SignedOut,
}
