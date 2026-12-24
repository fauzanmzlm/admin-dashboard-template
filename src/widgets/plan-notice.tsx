import { Button } from '@/ui/button'
import { Progress } from '@/ui/progress'
import { toast } from '@/ui/toast'

export function PlanNotice({ left = 9, length = 30 }: { left?: number; length?: number }) {
  return (
    <section aria-label="Your plan" className="flex h-full flex-col rounded-xl bg-panel p-5 ring-1 ring-line">
      <h2>Your trial ends in {left} days</h2>
      <p className="mt-1 text-ink-2">After that you can still see your orders, but you can't plan firings. Workshop is €29 a month.</p>
      <div className="my-5"><Progress label="Trial used" value={((length - left) / length) * 100} detail={`${length - left} of ${length} days`} /></div>
      <Button className="mt-auto self-start" onClick={() => toast('Plan page opened')}>Choose a plan</Button>
    </section>
  )
}
