import { Link } from 'react-router'
import { brand, Mark } from '@/brand'
import { tr } from '@/lib/i18n'

/** The logo and the name, as a link to the first page. */
export function Brand({ short }: { short?: boolean }) {
  return (
    <Link to="/" aria-label={tr('{name}, go to the dashboard', { name: brand.name })} className="flex h-9 min-w-0 items-center gap-2.5 rounded-lg px-1.5 text-[1.0625rem] font-[620]">
      <Mark />
      {!short && <span className="truncate">{brand.name}</span>}
    </Link>
  )
}
