import { useParams } from 'react-router'

export function LevelPage() {
  const { level } = useParams()
  return (
    <>
      <h1 className="capitalize">{level} level</h1>
      <p className="mt-1.5 max-w-prose text-ink-2">
        The menu can nest as deep as you need. Add <code>children</code> to any item in <code>src/shell/nav.ts</code>, and every menu layout picks it up.
      </p>
    </>
  )
}
