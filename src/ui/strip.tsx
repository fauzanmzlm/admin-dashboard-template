import { PauseIcon, PlayIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'

/** A row that drifts past without end. Anything that moves by itself needs a way to stop it, so the button always shows. */
export function Strip({ label, seconds = 40, children, className }: { label: string; seconds?: number; children: ReactNode; className?: string }) {
  const [still, setStill] = useState(false)
  return (
    <div role="group" aria-label={label} className={cx('relative w-full overflow-hidden', className)}>
      <div className={cx('drift flex w-max rtl:[--way:50%] hover:[animation-play-state:paused]', still && '[animation-play-state:paused]')} style={{ animationDuration: `${seconds}s` }}>
        <div className="flex shrink-0">{children}</div>
        <div aria-hidden inert className="flex shrink-0">{children}</div>
      </div>
      <Button look="secondary" size="small" icon className="absolute end-2 bottom-2 motion-reduce:hidden" aria-label={still ? tr('Play {label}', { label }) : tr('Pause {label}', { label })} onClick={() => setStill(!still)}>{still ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}</Button>
    </div>
  )
}
