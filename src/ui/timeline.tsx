import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'

export type Moment = {
  title: ReactNode
  when: string
  children?: ReactNode
  /** An icon or a picture. Without one it is a dot. */
  mark?: ReactNode
  tone?: 'plain' | 'strong' | 'bad'
}

const tones = { plain: 'bg-fill text-ink', strong: 'bg-act text-on-act', bad: 'bg-bad-fill text-bad' }

/** Things that happened, in order. `sides` puts the times in their own column on wide screens. */
export function Timeline({ label, moments, sides }: { label: string; moments: Moment[]; sides?: boolean }) {
  return (
    <ol aria-label={label} className="w-full">
      {moments.map((m, i) => (
        <li key={i} className={cx('relative grid gap-x-4 pb-7 last:pb-0', sides ? 'grid-cols-[2rem_minmax(0,1fr)] sm:grid-cols-[7rem_2rem_minmax(0,1fr)]' : 'grid-cols-[2rem_minmax(0,1fr)]')}>
          {sides && <p className="pt-1.5 text-end text-[0.8125rem] text-ink-2 max-sm:hidden">{m.when}</p>}
          <div className="relative flex justify-center">
            {i < moments.length - 1 && <i aria-hidden className="absolute top-9 -bottom-6 w-px bg-line" />}
            {m.mark ? <span aria-hidden className={cx('grid size-8 place-items-center rounded-full [&_svg]:size-4', tones[m.tone ?? 'plain'])}>{m.mark}</span> : <i aria-hidden className={cx('mt-2.5 size-2.5 rounded-full', m.tone === 'strong' ? 'bg-act' : m.tone === 'bad' ? 'bg-bad' : 'bg-edge')} />}
          </div>
          <div className="min-w-0 pt-1">
            <p className="font-[560]">{m.title}</p>
            <p className={cx('text-[0.8125rem] text-ink-2', sides && 'sm:hidden')}>{m.when}</p>
            {m.children && <div className="mt-1 text-ink-2">{m.children}</div>}
          </div>
        </li>
      ))}
    </ol>
  )
}
