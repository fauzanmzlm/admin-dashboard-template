import { type ReactNode, Suspense, useState } from 'react'

/** Waits with a lazy part until it is first needed, and keeps it from then on, so it can still close gently. */
export function Later({ when, children }: { when: boolean; children: ReactNode }) {
  const [needed, setNeeded] = useState(when)
  if (when && !needed) setNeeded(true)
  return needed ? <Suspense fallback={null}>{children}</Suspense> : null
}
