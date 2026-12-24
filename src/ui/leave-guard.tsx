import { useEffect, useRef } from 'react'
import { useBlocker } from 'react-router'
import { Button } from './button'
import { Dialog } from './dialog'

/** Asks before someone leaves a form with changes in it. Call the function it returns right before you save and move on. */
export function useLeaveGuard(changed: boolean) {
  const done = useRef(false)
  const block = useBlocker(({ currentLocation, nextLocation }) => changed && !done.current && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (!changed) return
    const stop = (e: BeforeUnloadEvent) => { if (!done.current) e.preventDefault() }
    window.addEventListener('beforeunload', stop)
    return () => window.removeEventListener('beforeunload', stop)
  }, [changed])
  const guard = (
    <Dialog
      open={block.state === 'blocked'}
      onOpenChange={(open) => !open && block.reset?.()}
      title="Leave without saving?"
      intro="What you changed here will be lost."
      actions={<><Button look="danger" onClick={() => block.proceed?.()}>Leave</Button><Button onClick={() => block.reset?.()}>Keep editing</Button></>}
    />
  )
  return { guard, letGo: () => { done.current = true } }
}
