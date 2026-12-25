import { useParams } from 'react-router'
import { tr } from '@/lib/i18n'

export function LevelPage() {
  const { level } = useParams()
  return (
    <>
      <h1 className="capitalize">{level} {tr('level')}</h1>
      <p className="mt-1.5 max-w-prose text-ink-2">
        {tr('The menu can nest as deep as you need. Add')} <code>children</code> {tr('to any item in')} <code>src/shell/nav.ts</code>{tr(', and every menu layout picks it up.')}
      </p>
    </>
  )
}
