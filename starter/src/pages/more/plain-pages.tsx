import type { ReactNode } from 'react'
import { Mark } from '@/brand'
import { tr } from '@/lib/i18n'
import { Button, LinkButton } from '@/ui/button'
import { Trace } from '@/ui/trace'
import { WaitButton } from '@/ui/wait-button'

function Plain({ title, children, actions, code }: { title: string; children: ReactNode; actions: ReactNode; code?: number }) {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-3 p-6 text-center">
      <Mark size={48} />
      <h1 className="mt-3">{title}</h1>
      <p className="max-w-sm text-ink-2">{children}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">{actions}</div>
      {code && <Trace code={code} />}
    </main>
  )
}

export const NotFound = () => <Plain code={404} title={tr('This page isn\'t here')} actions={<LinkButton to="/">{tr('Go to the home page')}</LinkButton>}>{tr('The link may be old, or the address may have a typo.')}</Plain>

export const NoAccess = () => <Plain code={403} title={tr('You can\'t open this page')} actions={<LinkButton to="/">{tr('Go to the home page')}</LinkButton>}>{tr('Ask an owner or manager to change what you can see.')}</Plain>

export const Broken = () => <Plain code={500} title={tr('Something broke on our side')} actions={<Button onClick={() => location.reload()}>{tr('Try again')}</Button>}>{tr('It usually takes a few minutes to put right.')}</Plain>

export const LinkExpired = () => <Plain code={410} title={tr('This link has expired')} actions={<LinkButton to="/sign-in">{tr('Go to sign in')}</LinkButton>}>{tr('Ask the person who sent it for a new one.')}</Plain>

export const TooMany = () => <Plain code={429} title={tr('That was a lot of tries')} actions={<WaitButton seconds={30} onClick={() => location.reload()}>{tr('Try again')}</WaitButton>}>{tr('Wait a moment, then try again. Nothing is lost, and your account is fine.')}</Plain>

export const Offline = () => <Plain title={tr('No internet connection')} actions={<Button onClick={() => location.reload()}>{tr('Try again')}</Button>}>{tr('Check your Wi-Fi or cable, then try again.')}</Plain>
