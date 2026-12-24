/** A small line with a dot on the latest value. It decorates a number, so write that number beside it. */
export function Sparkline({ values, colour = 'var(--chart-1)', className = 'h-12' }: { values: number[]; colour?: string; className?: string }) {
  const low = Math.min(...values)
  const span = Math.max(...values) - low || 1
  const y = (v: number) => 90 - ((v - low) / span) * 80
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${y(v)}`).join(' ')
  return (
    <div aria-hidden className={`relative me-1 rtl:-scale-x-100 ${className}`}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full overflow-visible">
        <polyline points={points} fill="none" stroke={colour} strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <i className="absolute right-0 size-2 translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-panel" style={{ background: colour, top: `${y(values.at(-1) ?? low)}%` }} />
    </div>
  )
}
