import { redirect } from 'react-router'

const KEY = 'signed-in'
let here = false

/** Remembers that someone signed in, until the tab closes. Your server should decide this, and check it on every request. */
export const session = {
  start() {
    here = true
    try {
      sessionStorage.setItem(KEY, 'yes')
    } catch {
      // Private windows can refuse storage. They stay signed in until the page reloads.
    }
  },
  end() {
    here = false
    try {
      sessionStorage.removeItem(KEY)
    } catch {
      // Nothing was stored.
    }
  },
  active() {
    try {
      return here || sessionStorage.getItem(KEY) === 'yes'
    } catch {
      return here
    }
  },
}

const to = (next: string, why?: 'time') => {
  const more = new URLSearchParams({ ...(next !== '/' && { next }), ...(why && { why }) }).toString()
  return more ? `/sign-in?${more}` : '/sign-in'
}

/** The sign-in screen for someone whose time ran out. It says why, and brings them back to `next` afterwards. */
export const signInAgain = (next: string) => to(next, 'time')
export const ranOut = (search: string) => new URLSearchParams(search).get('why') === 'time'

/** Where to go after signing in. Only pages of this app count, so a link can't send people to another site. */
export function nextPage(search: string) {
  const next = new URLSearchParams(search).get('next') ?? '/'
  return /^\/(?![/\\])/.test(next) && !/[\t\r\n]/.test(next) ? next : '/'
}

/** Add this as the `loader` of a route, and only people who signed in can open it. */
export function signedInOnly({ request }: { request: Request }) {
  if (session.active()) return null
  const { pathname, search } = new URL(request.url)
  return redirect(to(pathname + search))
}
