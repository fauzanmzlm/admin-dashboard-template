import type { ReactNode } from 'react'
import type { Page } from '../types'

export const page: Page = {
  when: 'Reach for these before writing CSS. If you repeat the same long set in three places, turn it into a component instead.',
  examples: [
    { show: 'Spacing', title: 'Spacing', note: 'One step is 4 pixels. The same numbers work for padding, margin and gaps.', wide: true },
    { show: 'Corners', title: 'Corners', note: 'Small things get small corners, and big things get bigger ones.', wide: true },
    { show: 'Edges', title: 'Borders and shadows', note: 'Panels use a thin ring. Only things that float get a shadow.', wide: true },
    { show: 'Visible', title: 'Showing by screen size', note: 'Resize the window to see these change.', wide: true },
    { show: 'Sides', title: 'Start and end', note: 'Use these in place of left and right, so right-to-left layouts mirror by themselves.', wide: true },
  ],
}

function Sample({ name, children }: { name: string; children: ReactNode }) {
  return (
    <figure className="grid justify-items-start gap-2">
      {children}
      <figcaption><code className="text-[0.8125rem]">{name}</code></figcaption>
    </figure>
  )
}

export function Spacing() {
  const steps = [['1', 'w-1'], ['2', 'w-2'], ['3', 'w-3'], ['4', 'w-4'], ['6', 'w-6'], ['8', 'w-8'], ['12', 'w-12'], ['16', 'w-16']] as const
  return (
    <div className="flex flex-wrap items-end gap-6">
      {steps.map(([n, width]) => (
        <Sample key={n} name={`p-${n}`}>
          <span className={`h-10 rounded-xs bg-ink ${width}`} />
          <span className="text-[0.8125rem] text-ink-2">{Number(n) * 4} px</span>
        </Sample>
      ))}
    </div>
  )
}

export function Corners() {
  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-5">
      {['rounded-xs', 'rounded-md', 'rounded-lg', 'rounded-xl', 'rounded-full'].map((c) => (
        <Sample key={c} name={c}><span className={`h-16 w-full bg-fill-strong ${c}`} /></Sample>
      ))}
    </div>
  )
}

export function Edges() {
  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
      <Sample name="ring-1 ring-line"><span className="h-16 w-full rounded-lg ring-1 ring-line" /></Sample>
      <Sample name="ring-1 ring-edge"><span className="h-16 w-full rounded-lg ring-1 ring-edge" /></Sample>
      <Sample name="border-b border-line"><span className="h-16 w-full border-b border-line" /></Sample>
      <Sample name="shadow-pop"><span className="h-16 w-full rounded-lg bg-pop shadow-pop" /></Sample>
    </div>
  )
}

export function Visible() {
  return (
    <ul className="grid gap-2">
      <li className="sm:hidden"><code>sm:hidden</code> shows on phones only</li>
      <li className="max-sm:hidden lg:hidden"><code>max-sm:hidden lg:hidden</code> shows on tablets only</li>
      <li className="max-lg:hidden"><code>max-lg:hidden</code> shows on desktops only</li>
      <li><code>sr-only</code> is read aloud but never seen<span className="sr-only">, like these words</span></li>
    </ul>
  )
}

export function Sides() {
  return (
    <div className="grid gap-3">
      {(['ltr', 'rtl'] as const).map((dir) => (
        <div key={dir} dir={dir} className="flex items-center rounded-lg bg-fill p-3">
          <span className="border-s-2 border-ink ps-3"><code>border-s-2 ps-3</code></span>
          <span className="ms-auto"><code>ms-auto</code></span>
        </div>
      ))}
    </div>
  )
}
