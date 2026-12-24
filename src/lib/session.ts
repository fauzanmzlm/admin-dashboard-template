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

/** Add this as the `loader` of a route, and only people who signed in can open it. */
export const signedInOnly = () => (session.active() ? null : redirect('/sign-in'))
