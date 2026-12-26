import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { signOutAfter } from '@/brand'
import { tr } from '@/lib/i18n'
import { session, signInAgain } from '@/lib/session'
import { createStore } from '@/lib/store'
import { Button } from '@/ui/button'
import { Dialog } from '@/ui/dialog'

/** How long people can see the warning before they are signed out. */
const WARN = 60_000
const KEY = 'last-active'

/** Shows the warning on the error pages, with 20 seconds left. */
const trial = createStore(false)
export const tryAway = () => trial.set(() => true)

const read = () => {
  try {
    return Number(localStorage.getItem(KEY)) || 0
  } catch {
    return 0
  }
}
const write = (at: number) => {
  try {
    localStorage.setItem(KEY, String(at))
  } catch {
    // Private windows can refuse storage. Then each tab counts for itself.
  }
}

/** Signs people out when nothing has happened for `signOutAfter` minutes, in any tab. Your server should end the session too. */
export function Away() {
  const trying = trial.use()
  return signOutAfter > 0 || trying ? <Clock key={String(trying)} trying={trying} /> : null
}

function Clock({ trying }: { trying: boolean }) {
  const limit = trying ? WARN : signOutAfter * 60_000
  const [left, setLeft] = useState<number>()
  const last = useRef(0)
  const warned = useRef(false)
  const go = useNavigate()
  const { pathname, search } = useLocation()
  const leave = useRef(() => {})
  useEffect(() => {
    leave.current = () => {
      session.end()
      trial.set(() => false)
      void go(signInAgain(pathname + search))
    }
  })

  const stay = () => {
    last.current = Date.now()
    warned.current = false
    write(last.current)
    setLeft(undefined)
    if (trying) trial.set(() => false)
  }

  useEffect(() => {
    last.current = trying ? Date.now() - (WARN - 20_000) : Date.now()
    if (!trying) write(last.current)
    // Once the warning shows, only its button counts, so a bump of the mouse doesn't hide it.
    const active = () => {
      const now = Date.now()
      if (warned.current || now - last.current < 1000) return
      last.current = now
      write(now)
    }
    const look = () => {
      // Someone may be busy in another tab.
      const rest = limit - (Date.now() - Math.max(last.current, trying ? 0 : read()))
      if (rest <= 0) return leave.current()
      warned.current = rest <= WARN
      setLeft(warned.current ? Math.ceil(rest / 1000) : undefined)
    }
    look()
    const timer = setInterval(look, 1000)
    const signs = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchmove'] as const
    if (!trying) for (const sign of signs) addEventListener(sign, active, { passive: true })
    return () => {
      clearInterval(timer)
      for (const sign of signs) removeEventListener(sign, active)
    }
  }, [limit, trying])

  return (
    <Dialog
      open={left !== undefined}
      onOpenChange={(open) => !open && stay()}
      title={tr('Are you still there?')}
      intro={tr('Nothing has happened for a while, so we’ll sign you out to keep your account safe. Changes you haven’t saved will be lost.')}
      actions={<><Button look="secondary" onClick={() => leave.current()}>{tr('Sign out now')}</Button><Button onClick={stay}>{tr('Stay signed in')}</Button></>}
    >
      <p role="timer" className="text-4xl font-[520] tracking-tight tabular-nums">{left ?? 0} <span className="text-base font-[450] tracking-normal text-ink-2">{left === 1 ? tr('second left') : tr('seconds left')}</span></p>
    </Dialog>
  )
}
