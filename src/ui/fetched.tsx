import type { ReactNode } from 'react'
import { type Api, useData } from '@/lib/api'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Empty } from './bits'
import { Failed, Waiting } from './panel'

type Props<P extends keyof Api> = {
  path: P
  /** Names the data, such as "The task list". */
  what: string
  /** Shown when there is nothing yet. Say what will be here. */
  empty: string
  /** Height while it loads, so the page doesn't jump. */
  className: string
  /** Draws a box around the loading, empty and error designs, for widgets without one. */
  boxed?: boolean
  children: (data: Api[P]) => ReactNode
}

/** Loads data, and shows a design for waiting, for nothing yet and for failure. */
export function Fetched<P extends keyof Api>({ path, what, empty, className, boxed, children }: Props<P>) {
  const { data, failed, reload } = useData(path)
  if (data?.length) return children(data)
  if (!data && !failed) return <Waiting what={what} className={className} />
  return (
    <div className={cx('grid content-center', className, boxed && 'rounded-xl ring-1 ring-line soft:bg-panel')}>
      {failed ? <Failed what={what} retry={reload} /> : <Empty title={tr('Nothing yet')}>{empty}</Empty>}
    </div>
  )
}
