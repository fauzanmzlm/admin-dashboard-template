import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { cx } from '@/lib/cx'
import { Brand } from '@/shell/brand'
import { OfficialBanner, OfficialFooter } from '@/shell/official'
import { LanguageLinks } from '@/ui/place-fields'
import { authScreens, type AuthSlug } from './list'
import { Side } from './side'

const useCentred = () => useLocation().pathname.endsWith('/centred')

/** Goes to another of these screens, in the same layout. */
export function AuthLink({ to, children }: { to: AuthSlug; children: ReactNode }) {
  return <Link to={`/${to}${useCentred() ? '/centred' : ''}`} className="font-[560] underline underline-offset-3 soft:text-link hover:decoration-2">{children}</Link>
}
export const useAuthPath = () => {
  const centred = useCentred()
  return (slug: AuthSlug) => `/${slug}${centred ? '/centred' : ''}`
}

type Props = {
  title: string
  intro?: ReactNode
  /** A small picture above the title. */
  art?: ReactNode
  children?: ReactNode
  /** The way out, such as a link to sign in. */
  footer?: ReactNode
}

/** Beside a picture. Add /centred to the address for the plain version. */
export function AuthFrame({ title, intro, art, children, footer }: Props) {
  const { pathname } = useLocation()
  const split = !useCentred()
  const start = authScreens.findIndex((s) => pathname.startsWith(`/${s.slug}`))
  return (
    <>
    <OfficialBanner />
    <main className={cx('min-h-dvh', split ? 'grid grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:grid-rows-1' : 'grid place-items-center')}>
      <div className={cx('flex w-full flex-col p-6 sm:p-10', split ? 'max-lg:row-start-2' : 'max-w-md gap-10 soft:sm:rounded-2xl soft:sm:bg-panel soft:sm:ring-1 soft:sm:ring-line')}>
        <div className="flex flex-wrap items-center justify-between gap-3"><Brand /><LanguageLinks /></div>
        <div className={cx('w-full', split && 'my-auto max-w-sm self-center py-8')}>
          {art && <div className="mb-6">{art}</div>}
          <h1>{title}</h1>
          {intro && <p className="mt-1.5 text-ink-2">{intro}</p>}
          {children && <div className="mt-6">{children}</div>}
          {footer && <p className="mt-6 text-ink-2">{footer}</p>}
        </div>
      </div>
      {split && <Side start={Math.max(0, start)} />}
    </main>
    <OfficialFooter />
    </>
  )
}
