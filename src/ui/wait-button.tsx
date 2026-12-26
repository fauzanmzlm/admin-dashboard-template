import { useEffect, useState } from 'react'
import { tr } from '@/lib/i18n'
import { Button } from './button'

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** A button that can be pressed once the time is up. Give it the seconds your server asks for, from its Retry-After header. */
export function WaitButton({ seconds, children, onClick }: { seconds: number; children: string; onClick: () => void }) {
  const [until] = useState(() => Date.now() + seconds * 1000)
  const [left, setLeft] = useState(seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      const rest = Math.max(0, Math.ceil((until - Date.now()) / 1000))
      setLeft(rest)
      if (!rest) clearInterval(timer)
    }, 250)
    return () => clearInterval(timer)
  }, [until])
  return (
    <>
      <Button disabled={left > 0} onClick={onClick}><span className="tabular-nums">{left > 0 ? tr('{what} in {time}', { what: children, time: clock(left) }) : children}</span></Button>
      <span role="status" className="sr-only">{left > 0 ? '' : tr('You can try again now.')}</span>
    </>
  )
}
