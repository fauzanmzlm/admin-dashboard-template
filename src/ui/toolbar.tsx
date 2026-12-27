import { Toggle } from '@base-ui/react/toggle'
import { Toolbar as Base } from '@base-ui/react/toolbar'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'

type Tool = { label: string; icon: ReactNode; disabled?: boolean } & ({ run: () => void; on?: undefined } | { on: boolean; run: (on: boolean) => void })
/** Tools in the same list sit together, with a line between lists. */
type Props = { label: string; tools: Tool[][]; className?: string }

const look = 'grid size-9 shrink-0 place-items-center rounded-lg text-ink-2 hover:bg-fill hover:text-ink data-disabled:opacity-45 data-pressed:bg-fill-strong data-pressed:text-ink [&_svg]:size-4.5'

/** One stop for the Tab key. The arrow keys move between the tools. */
export function Toolbar({ label, tools, className }: Props) {
  return (
    <Base.Root aria-label={label} className={cx('flex w-fit max-w-full flex-wrap items-center gap-0.5 rounded-xl bg-panel p-1 ring-1 ring-line', className)}>
      {tools.map((group, i) => (
        <div key={i} className="contents">
          {i > 0 && <Base.Separator className="mx-1 h-5 w-px bg-line" />}
          {group.map((t) =>
            t.on === undefined ? (
              <Base.Button key={t.label} aria-label={t.label} title={t.label} disabled={t.disabled} onClick={t.run} className={look}>{t.icon}</Base.Button>
            ) : (
              <Base.Button key={t.label} render={<Toggle pressed={t.on} onPressedChange={(on) => t.run(on)} />} aria-label={t.label} title={t.label} disabled={t.disabled} className={look}>{t.icon}</Base.Button>
            ),
          )}
        </div>
      ))}
    </Base.Root>
  )
}

/** A single button that stays on or off, such as Follow. */
export function OnOff({ on, onChange, icon, children, disabled }: { on: boolean; onChange: (on: boolean) => void; icon?: ReactNode; children: ReactNode; disabled?: boolean }) {
  return <Toggle pressed={on} onPressedChange={onChange} disabled={disabled} className="inline-flex h-(--medium) items-center gap-1.5 rounded-lg px-3.5 font-[560] ring-1 ring-line ring-inset hover:bg-fill data-disabled:opacity-45 data-pressed:bg-act data-pressed:text-on-act data-pressed:ring-act">{icon}{children}</Toggle>
}
