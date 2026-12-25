import { WarningCircleIcon } from '@phosphor-icons/react'
import { tr } from '@/lib/i18n'

/** Says how many answers need another look, on something that hides them, such as a tab. */
export const Wrong = ({ count }: { count?: number }) =>
  count ? (
    <span className="inline-flex items-center gap-1 text-[0.8125rem] font-[560] text-bad">
      <WarningCircleIcon weight="fill" aria-hidden />{count}<span className="sr-only"> {tr('to fix')}</span>
    </span>
  ) : null
