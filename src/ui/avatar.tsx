import { Avatar as Base } from '@base-ui/react/avatar'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { deeps, pastelOf, softs } from '@/lib/pastels'

const sizes = { small: 'size-7 text-[0.6875rem]', medium: 'size-9 text-[0.8125rem]', large: 'size-14 text-lg' }

type Props = {
  name: string
  /** A photo. Initials show while it loads, and if it fails. */
  src?: string
  size?: keyof typeof sizes
  square?: boolean
  online?: boolean
  /** Use when the name is already written beside the picture. */
  decorative?: boolean
}

export const initials = (name: string) => name.split(/\s+/).filter((w) => /^\p{L}/u.test(w)).map((w) => w[0]).filter((_, i, all) => i === 0 || i === all.length - 1).join('').toUpperCase()

export function Avatar({ name, src, size = 'medium', square, online, decorative }: Props) {
  const tint = pastelOf(name)
  const label = online ? tr('{name}, online', { name }) : name
  return (
    <span role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : label} aria-hidden={decorative} className="relative inline-flex shrink-0">
      <Base.Root className={cx('grid place-items-center overflow-hidden bg-fill-strong font-[620]', softs[tint], deeps[tint], square ? 'rounded-lg' : 'rounded-full', sizes[size])}>
        {src && <Base.Image src={src} alt="" className="size-full object-cover" />}
        <Base.Fallback>{initials(name)}</Base.Fallback>
      </Base.Root>
      {online && <i className="absolute end-0 bottom-0 size-2.5 rounded-full bg-good ring-2 ring-bg" />}
    </span>
  )
}

export function AvatarGroup({ people, max = 4 }: { people: { name: string; src?: string }[]; max?: number }) {
  const rest = people.slice(max)
  return (
    <ul className="flex">
      {people.slice(0, max).map((p) => (
        <li key={p.name} className="relative -me-1 rounded-full last:me-0 ring-2 ring-bg">
          <Avatar {...p} />
        </li>
      ))}
      {rest.length > 0 && (
        <li className="relative grid size-9 place-items-center rounded-full bg-act text-[0.8125rem] font-[600] text-on-act ring-2 ring-bg">
          <span aria-hidden>+{rest.length}</span>
          <span className="sr-only">{tr('and {rest}', { rest: rest.map((p) => p.name).join(', ') })}</span>
        </li>
      )}
    </ul>
  )
}
