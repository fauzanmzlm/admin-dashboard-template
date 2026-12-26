import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { Progress } from '@/ui/progress'
import { toast } from '@/ui/toast'

export function PlanNotice({ left = 9, length = 30 }: { left?: number; length?: number }) {
  return (
    <section aria-label={tr('Your plan')} className="flex h-full flex-col rounded-xl bg-panel p-5 ring-1 ring-line">
      <h2>{tr('Your trial ends in {left} days', { left })}</h2>
      <p className="mt-1 text-ink-2">{tr('After that you can still see your orders, but you can\'t plan firings. Workshop is RM29 a month.')}</p>
      <div className="my-5"><Progress label={tr('Trial used')} value={((length - left) / length) * 100} detail={tr('{length} of {length2} days', { length: length - left, length2: length })} /></div>
      <Button className="mt-auto self-start" onClick={() => toast(tr('Plan page opened'))}>{tr('Choose a plan')}</Button>
    </section>
  )
}
