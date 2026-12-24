import { zodResolver } from '@hookform/resolvers/zod'
import { CheckIcon, CopyIcon, EnvelopeSimpleIcon, LockSimpleIcon } from '@phosphor-icons/react'
import { type ComponentType, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import { renderSVG } from 'uqr'
import { z } from 'zod'
import { brand, me } from '@/brand'
import { session } from '@/lib/session'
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

const email = z.email('Enter an email address, like ana@example.com')
const newPassword = z.string().refine(goodPassword, 'This password does not meet the rules yet')
const first = me.name.split(' ')[0]
const mark = (icon: React.ReactNode) => <span aria-hidden className="grid size-12 place-items-center rounded-full bg-fill [&_svg]:size-6">{icon}</span>

const signIn = z.object({ email, password: z.string().min(8, 'Passwords have at least 8 characters') })
function SignIn() {
  const go = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof signIn>>({ resolver: zodResolver(signIn) })
  const submit = handleSubmit(async () => {
    await wait()
    session.start()
    await go('/')
  })
  return (
    <AuthFrame title={`Sign in to ${brand.name}`} intro="This is a demo. Any email and an 8-character password will do." footer={<>New here? <AuthLink to="sign-up">Create an account</AuthLink></>}>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <PasswordField label="Password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Checkbox defaultChecked>Keep me signed in</Checkbox>
          <AuthLink to="forgot-password">Forgot password?</AuthLink>
        </div>
        <Button type="submit" size="large" busy={isSubmitting}>Sign in</Button>
      </form>
    </AuthFrame>
  )
}

const signUp = z.object({ name: z.string().trim().min(2, 'Enter your name'), email, password: newPassword, agree: z.literal(true, 'Agree to the terms to go on') })
function SignUp() {
  const go = useNavigate()
  const path = useAuthPath()
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<z.input<typeof signUp>, unknown, z.output<typeof signUp>>({ resolver: zodResolver(signUp), defaultValues: { password: '' } })
  const submit = handleSubmit(async (values) => {
    await wait()
    await go(path('check-email'), { state: { email: values.email, next: 'account' } })
  })
  return (
    <AuthFrame title="Create your account" intro="Free for 14 days. No card needed." footer={<>Already have an account? <AuthLink to="sign-in">Sign in</AuthLink></>}>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <TextField label="Your name" autoComplete="name" error={errors.name?.message} {...register('name')} />
        <TextField label="Work email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <div className="grid gap-2.5">
          <PasswordField label="Password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
          <PasswordRules typed={watch('password')} />
        </div>
        <div>
          <Checkbox checked={!!watch('agree')} aria-describedby={errors.agree ? 'agree-error' : undefined} onCheckedChange={(on) => setValue('agree', on as true, { shouldValidate: !!errors.agree })}>I agree to the terms and the privacy policy</Checkbox>
          {errors.agree && <p id="agree-error" role="alert" className="mt-1.5 text-[0.8125rem] text-bad">{errors.agree.message}</p>}
        </div>
        <Button type="submit" size="large" busy={isSubmitting}>Create account</Button>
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
    <AuthFrame title="Forgot your password?" intro="Enter your email, and we'll send you a link to choose a new one." footer={<AuthLink to="sign-in">Back to sign in</AuthLink>}>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Button type="submit" size="large" busy={isSubmitting}>Send the link</Button>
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
    <AuthFrame art={mark(<EnvelopeSimpleIcon />)} title="Check your email" intro={<>We sent a link to <span className="font-[560] break-words text-ink">{state?.email ?? me.email}</span>. It works for one hour.</>} footer={<>Wrong address? <AuthLink to={account ? 'sign-up' : 'forgot-password'}>Change it</AuthLink></>}>
      <div className="grid gap-4">
        <Button look="secondary" size="large" disabled={left > 0} onClick={() => { setLeft(30); toast('Link sent again') }}>{left ? `Send again in ${left} seconds` : 'Send again'}</Button>
        <p className="text-ink-2">Nothing there? Look in your spam folder. In this demo, <AuthLink to={account ? 'two-step' : 'reset-password'}>open the link here</AuthLink>.</p>
      </div>
    </AuthFrame>
  )
}

const reset = z.object({ password: newPassword, again: z.string() }).refine((v) => v.password === v.again, { path: ['again'], message: 'The two passwords are different' })
function ResetPassword() {
  const go = useNavigate()
  const path = useAuthPath()
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<z.infer<typeof reset>>({ resolver: zodResolver(reset), defaultValues: { password: '', again: '' } })
  const submit = handleSubmit(async () => {
    await wait()
    toast('Password changed', { detail: 'Sign in with the new one.' })
    await go(path('sign-in'))
  })
  return (
    <AuthFrame title="Choose a new password" intro="You'll be signed out on your other devices.">
      <form onSubmit={submit} noValidate className="grid gap-5">
        <div className="grid gap-2.5">
          <PasswordField label="New password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
          <PasswordRules typed={watch('password')} />
        </div>
        <PasswordField label="New password again" autoComplete="new-password" error={errors.again?.message} {...register('again')} />
        <Button type="submit" size="large" busy={isSubmitting}>Save password</Button>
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
    setError('That code is wrong or too old. Try the newest one.')
  }
  const change = (typed: string) => {
    setCode(typed)
    if (typed) setError(undefined)
  }
  return { busy, field: { value: code, onChange: change, onDone: (typed: string) => void check(typed), error, disabled: busy, hint: busy ? 'Checking' : `For this demo, use ${demoCode}` } }
}

function Code() {
  const go = useNavigate()
  const { field } = useCode(() => {
    session.start()
    void go('/')
  })
  return (
    <AuthFrame title="Enter your code" intro="Open your authenticator app and type the six digits." footer={<>Lost your phone? <button type="button" onClick={() => toast('Use one of the codes you saved')} className="font-[560] underline underline-offset-3">Use a backup code</button></>}>
      <div className="grid gap-5">
        <CodeField label="Six-digit code" {...field} />
        <Checkbox>Don't ask again on this device for 30 days</Checkbox>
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
      toast('The browser blocked copying', { detail: 'Select it and copy by hand.', bad: true })
      return false
    }
  }
  // The drawing comes from the text on this page only, so it is safe to insert.
  const qr = renderSVG(`otpauth://totp/${encodeURIComponent(brand.name)}:${me.email}?secret=${secret}&issuer=${encodeURIComponent(brand.name)}`, { border: 2 })
  return (
    <AuthFrame title="Add a second step" intro="After your password, you'll type a code from your phone. It keeps people out even if they have your password." footer={at === 0 && <Link to="/" className="font-[560] underline underline-offset-3">Do this later</Link>}>
      <StepsDown
        label="Set up two steps"
        at={at}
        steps={[
          {
            name: 'Scan this with an authenticator app',
            children: (
              <div className="grid gap-5">
                <div role="img" aria-label="Code to scan" className="size-40 overflow-hidden rounded-lg ring-1 ring-line [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: qr }} />
                <div>
                  <p className="text-ink-2">Can't scan it? Type this key instead.</p>
                  <p className="mt-1 flex items-center gap-2"><code className="font-mono">{secret.match(/.{4}/g)?.join(' ')}</code><Button look="quiet" size="small" icon aria-label="Copy the key" onClick={() => void copy(secret, 'Key copied')}><CopyIcon aria-hidden /></Button></p>
                </div>
                <CodeField label="Code from the app" {...field} />
              </div>
            ),
          },
          {
            name: 'Save your backup codes',
            words: 'Each works once, if you lose your phone.',
            children: (
              <div className="grid gap-4">
                <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-lg bg-side p-4 font-mono ring-1 ring-line">{backups.map((b) => <li key={b}>{b}</li>)}</ul>
                <div className="flex flex-wrap gap-2">
                  <Button look="secondary" onClick={() => void copy(backups.join('\n'), 'Codes copied').then((ok) => ok && setCopied(true))}>{copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}Copy codes</Button>
                  <LinkButton to="/">I saved them</LinkButton>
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
    <AuthFrame art={<Avatar name={me.name} size="large" decorative />} title={`Welcome back, ${first}`} intro="You were away for a while, so we locked the screen." footer={<>Not {first}? <AuthLink to="sign-in">Use another account</AuthLink></>}>
      <form
        noValidate
        className="grid gap-5"
        onSubmit={async (e) => {
          e.preventDefault()
          if (password.length < 8) return setError('Passwords have at least 8 characters')
          setBusy(true)
          await wait()
          session.start()
          await go('/')
        }}
      >
        <input type="email" autoComplete="username" value={me.email} readOnly hidden />
        <PasswordField label="Password" autoComplete="current-password" error={error} value={password} onValueChange={(v) => { setPassword(v); setError(undefined) }} />
        <Button type="submit" size="large" busy={busy}><LockSimpleIcon aria-hidden />Unlock</Button>
      </form>
    </AuthFrame>
  )
}

const invite = z.object({ name: z.string().trim().min(2, 'Enter your name'), password: newPassword })
function Invite() {
  const go = useNavigate()
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<z.infer<typeof invite>>({ resolver: zodResolver(invite), defaultValues: { name: '', password: '' } })
  const submit = handleSubmit(async () => {
    await wait()
    session.start()
    toast('Welcome to the team')
    await go('/')
  })
  return (
    <AuthFrame art={<div className="flex -space-x-2 rtl:space-x-reverse *:rounded-full *:ring-2 *:ring-bg">{[me.name, 'Joost van Rijn', 'Rui Teles'].map((n) => <Avatar key={n} name={n} decorative />)}</div>} title={`Join ${brand.name}`} intro={`${me.name} invited you to the team. Choose a password, and you're in.`} footer={<>Not expecting this? You can close the page, and nothing happens.</>}>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <TextField label="Email" value="ana@example.com" readOnly hint="The invite was sent to this address." />
        <TextField label="Your name" autoComplete="name" error={errors.name?.message} {...register('name')} />
        <div className="grid gap-2.5">
          <PasswordField label="Choose a password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
          <PasswordRules typed={watch('password')} />
        </div>
        <Button type="submit" size="large" busy={isSubmitting}>Join the team</Button>
      </form>
    </AuthFrame>
  )
}

function SignedOut() {
  useEffect(() => session.end(), [])
  const path = useAuthPath()
  return (
    <AuthFrame art={mark(<CheckIcon />)} title="You're signed out" intro="On a shared computer, close the browser window too.">
      <LinkButton to={path('sign-in')} size="large" className="w-full">Sign in again</LinkButton>
    </AuthFrame>
  )
}

export const screens: Record<AuthSlug, ComponentType> = {
  'sign-in': SignIn, 'sign-up': SignUp, 'forgot-password': ForgotPassword, 'check-email': CheckEmail, 'reset-password': ResetPassword,
  code: Code, 'two-step': TwoStep, locked: Locked, invite: Invite, 'signed-out': SignedOut,
}
