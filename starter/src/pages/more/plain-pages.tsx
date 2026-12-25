import type { ReactNode } from 'react'
import { Mark } from '@/brand'
import { tr } from '@/lib/i18n'
import { Button, LinkButton } from '@/ui/button'

function Plain({ title, children, actions }: { title: string; children: ReactNode; actions: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-3 p-6 text-center">
      <Mark size={48} />
      <h1 className="mt-3">{title}</h1>
      <p className="max-w-sm text-ink-2">{children}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">{actions}</div>
    </main>
  )
}

export const NotFound = () => <Plain title={tr('This page isn\'t here')} actions={<LinkButton to="/">{tr('Go to the home page')}</LinkButton>}>{tr('The link may be old, or the address may have a typo.')}</Plain>

export const NoAccess = () => <Plain title={tr('You can\'t open this page')} actions={<LinkButton to="/">{tr('Go to the home page')}</LinkButton>}>{tr('Ask an owner or manager to change what you can see.')}</Plain>

export const Broken = () => <Plain title={tr('Something broke on our side')} actions={<Button onClick={() => location.reload()}>{tr('Try again')}</Button>}>{tr('It usually takes a few minutes to put right.')}</Plain>
