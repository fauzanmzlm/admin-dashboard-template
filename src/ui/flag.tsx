import type { LanguageId } from '@/malaysia'

const star = Array.from({ length: 28 }, (_, i) => {
  const [far, turn] = [i % 2 ? 1.1 : 2.1, (i * Math.PI) / 14]
  return `${(8.6 + far * Math.sin(turn)).toFixed(2)},${(4 - far * Math.cos(turn)).toFixed(2)}`
}).join(' ')

/** A small flag beside the name of a language. The name always stands next to it, so the flag itself stays silent. */
export function Flag({ of }: { of: LanguageId }) {
  return (
    <span aria-hidden className="inline-block h-3.5 w-5 shrink-0 overflow-hidden rounded-[3px] ring-1 ring-ink/15">
      {of === 'ms' ? (
        <svg viewBox="0 0 28 14" preserveAspectRatio="xMinYMid slice" className="size-full">
          <path fill="#fff" d="M0 0h28v14H0z" />
          <path fill="#c8102e" d="M0 0h28v1H0zM0 2h28v1H0zM0 4h28v1H0zM0 6h28v1H0zM0 8h28v1H0zM0 10h28v1H0zM0 12h28v1H0z" />
          <path fill="#010066" d="M0 0h14v8H0z" />
          <path fill="#fc0" d="M7.2 1.5a2.9 2.9 0 1 0 0 5 2.5 2.5 0 1 1 0-5z" />
          <polygon fill="#fc0" points={star} />
        </svg>
      ) : (
        <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" className="size-full">
          <path fill="#012169" d="M0 0h60v30H0z" />
          <path stroke="#fff" strokeWidth="6" d="m0 0 60 30M60 0 0 30" />
          <path stroke="#c8102e" strokeWidth="2.4" d="m0 0 60 30M60 0 0 30" />
          <path stroke="#fff" strokeWidth="10" d="M30 0v30M0 15h60" />
          <path stroke="#c8102e" strokeWidth="6" d="M30 0v30M0 15h60" />
        </svg>
      )}
    </span>
  )
}
