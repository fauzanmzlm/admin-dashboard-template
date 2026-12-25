import { PauseIcon, PlayIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { calm } from '@/lib/motion'
import { Button } from '@/ui/button'
import { AxisChart } from '@/ui/charts/axes'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when someone acts on what they see right now, such as heat in a kiln. Always give a pause button. If nobody acts on it, load the page again once in a while instead.',
  examples: [{ show: 'Kiln', title: 'Every second', note: 'It waits while the tab is hidden, and starts paused for people who asked for less motion.', wide: true }],
}

const next = (second: number) => ({ second: `${second} s`, heat: Math.round(1040 + Math.sin(second / 5) * 9 + Math.sin(second * 1.7) * 4) })

export function Kiln() {
  const [points, setPoints] = useState(() => Array.from({ length: 40 }, (_, i) => next(i)))
  const [on, setOn] = useState(!calm())
  useEffect(() => {
    if (!on) return
    // Swap this for messages from your server.
    const timer = setInterval(() => {
      if (!document.hidden) setPoints((p) => [...p.slice(1), next(Number.parseInt(p.at(-1)?.second ?? '0', 10) + 1)])
    }, 1000)
    return () => clearInterval(timer)
  }, [on])
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-3">
      <div className="flex items-center justify-between gap-4">
        <p className="text-2xl font-[520] tracking-tight">{points.at(-1)?.heat} °C</p>
        <Button look="secondary" onClick={() => setOn(!on)}>{on ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />}{on ? 'Pause' : 'Play'}</Button>
      </div>
      <AxisChart label="Kiln 1, the last 40 seconds" data={points} x="second" range={[1000, 1060]} goal={{ value: 1050, name: 'Too hot' }} format={(n) => `${n} °C`} lines={[{ key: 'heat', name: 'Heat', colour: 'var(--chart-4)' }]} />
    </div>
  )
}
