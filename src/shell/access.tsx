import { EyeIcon, LockKeyIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { actions, needs, tryRole, useAccess } from '@/lib/access'
import { Empty } from '@/ui/bits'
import { LinkButton } from '@/ui/button'

/** Shows the page, or says why this role can't open it. */
export function Guard({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const { role, opens } = useAccess()
  const need = needs(pathname)
  if (!need || opens(pathname)) return children
  const what = need.action === 'see' ? need.area.name : `${actions.find((a) => a.id === need.action)?.name} in ${need.area.name}`
  return (
    <div className="grid min-h-96 place-content-center justify-items-center">
      <h1 className="sr-only">You can't open this page</h1>
      <Empty art={<span className="grid size-14 place-items-center rounded-2xl bg-fill"><LockKeyIcon size={26} aria-hidden /></span>} title="You can't open this page" action={<LinkButton look="secondary" to="/">Go to the dashboard</LinkButton>}>
        {role ? `Your role, ${role.name}, doesn't include “${what}”. An owner can change that.` : "You don't have a role yet. An owner can give you one."}
      </Empty>
    </div>
  )
}

/** Stays in view while someone looks at the app as another role. */
export function PreviewBar() {
  const { role, preview } = useAccess()
  if (!preview || !role) return null
  return (
    <div role="status" className="sticky top-0 z-20 flex flex-wrap items-center gap-x-3 gap-y-1 bg-act px-4 py-2 text-on-act sm:px-6 lg:px-10 print:hidden">
      <EyeIcon aria-hidden size={18} className="shrink-0" />
      <span className="me-auto">You are seeing the app as {role.name}.</span>
      <Link to={`/team/roles/${role.id}`} onClick={() => tryRole()} className="rounded px-1 font-[560] underline underline-offset-4 outline-offset-2 focus-visible:outline-on-act">Go back to your own view</Link>
    </div>
  )
}
