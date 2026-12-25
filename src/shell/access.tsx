import { EyeIcon, LockKeyIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { actions, needs, tryRole, useAccess } from '@/lib/access'
import { tr } from '@/lib/i18n'
import { Empty } from '@/ui/bits'
import { LinkButton } from '@/ui/button'

/** Shows the page, or says why this role can't open it. */
export function Guard({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const { role, opens } = useAccess()
  const need = needs(pathname)
  if (!need || opens(pathname)) return children
  const what = need.action === 'see' ? need.area.name : tr('{name} in {name2}', { name: actions.find((a) => a.id === need.action)?.name, name2: need.area.name })
  return (
    <div className="grid min-h-96 place-content-center justify-items-center">
      <h1 className="sr-only">{tr('You can\'t open this page')}</h1>
      <Empty art={<span className="grid size-14 place-items-center rounded-2xl bg-fill"><LockKeyIcon size={26} aria-hidden /></span>} title={tr('You can\'t open this page')} action={<LinkButton look="secondary" to="/">{tr('Go to the dashboard')}</LinkButton>}>
        {role ? tr('Your role, {name}, doesn\'t include “{what}”. An owner can change that.', { name: role.name, what }) : tr('You don\'t have a role yet. An owner can give you one.')}
      </Empty>
    </div>
  )
}

/** Stays in view while someone looks at the app as another role. */
export function PreviewBar() {
  const { role, preview } = useAccess()
  if (!preview || !role) return null
  return (
    <div role="status" data-trying className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-act px-4 py-2 text-on-act sm:px-6 lg:px-10">
      <EyeIcon aria-hidden size={18} className="shrink-0" />
      <span className="me-auto">{tr('You are seeing the app as {name}.', { name: role.name })}</span>
      <Link to={`/team/roles/${role.id}`} onClick={() => tryRole()} className="rounded px-1 font-[560] underline underline-offset-4 outline-offset-2 focus-visible:outline-on-act">{tr('Go back to your own view')}</Link>
    </div>
  )
}
