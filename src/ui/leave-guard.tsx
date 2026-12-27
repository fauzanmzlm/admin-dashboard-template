import { useEffect, useRef } from 'react'
import { useBlocker } from 'react-router'
import { tr } from '@/lib/i18n'
import { ranOut } from '@/lib/session'
import { ask } from './center-alert'

/** Asks before someone leaves a form with changes in it. Call the function it returns right before you save and move on. */
export function useLeaveGuard(changed: boolean) {
  const done = useRef(false)
  const block = useBlocker(({ currentLocation, nextLocation }) => changed && !done.current && !ranOut(nextLocation.search) && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (!changed) return
    const stop = (e: BeforeUnloadEvent) => { if (!done.current) e.preventDefault() }
    window.addEventListener('beforeunload', stop)
    return () => window.removeEventListener('beforeunload', stop)
  }, [changed])
  const { state } = block
  const answer = useRef(block)
  useEffect(() => {
    answer.current = block
  })
  useEffect(() => {
    if (state !== 'blocked') return
    void ask(tr('Leave without saving?'), { detail: tr('What you changed here will be lost.'), kind: 'warning', yes: tr('Leave'), no: tr('Keep editing'), danger: true })
      .then((leave) => (leave ? answer.current.proceed?.() : answer.current.reset?.()))
  }, [state])
  return { letGo: () => { done.current = true } }
}
