import { WifiSlashIcon } from '@phosphor-icons/react'
import { useEffect, useRef } from 'react'
import { tr } from '@/lib/i18n'
import { useOnline } from '@/lib/online'
import { toast } from '@/ui/toast'

/** A thin bar while there is no internet. It goes away by itself. */
export function OfflineBar() {
  const online = useOnline()
  const before = useRef(online)
  useEffect(() => {
    if (online && !before.current) toast(tr('You’re back online'), { id: 'online' })
    before.current = online
  }, [online])
  return (
    <div role="status">
      {!online && (
        <p data-offline className="flex min-h-10 items-center justify-center gap-2 bg-warn-fill px-4 py-2 text-sm text-ink print:hidden">
          <WifiSlashIcon aria-hidden size={18} className="shrink-0" />{tr('No internet connection. New changes may not be saved.')}
        </p>
      )}
    </div>
  )
}
