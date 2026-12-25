import { Popover } from '@base-ui/react/popover'
import { PaletteIcon, XIcon } from '@phosphor-icons/react'
import { lazy, Suspense, useState, useSyncExternalStore } from 'react'
import { themeButton } from '@/brand'
import { tr } from '@/lib/i18n'
import { useSettings } from '@/lib/settings'
import { Button } from '@/ui/button'
import { Offcanvas } from '@/ui/offcanvas'

const load = () => import('./theme-panel')
const Panel = lazy(async () => ({ default: (await load()).ThemePanel }))

const small = '(max-width: 39.99rem)'
const watch = (tell: () => void) => {
  const query = matchMedia(small)
  query.addEventListener('change', tell)
  return () => query.removeEventListener('change', tell)
}

/** Floats at the bottom of every page with a menu. It makes room for messages and save bars: see data-theme-button in styles.css. */
export function ThemeButton() {
  const [settings] = useSettings()
  const [open, setOpen] = useState(false)
  const phone = useSyncExternalStore(watch, () => matchMedia(small).matches)
  if (!(settings.themeButton ?? themeButton)) return null
  const button = (
    <button type="button" onPointerEnter={() => void load()} onFocus={() => void load()} aria-label={tr('Change colours and text')} className="grid size-11 place-items-center rounded-full bg-pop text-link shadow-pop ring-1 ring-line hover:bg-fill [&>svg]:size-5.5">
      <PaletteIcon aria-hidden />
    </button>
  )
  const panel = <Suspense fallback={<div className="h-120" />}><Panel close={() => setOpen(false)} /></Suspense>
  return (
    <aside data-theme-button aria-label={tr('Theme')} className="fixed end-4 bottom-4 z-30 print:hidden">
      {phone ? (
        <Offcanvas side="bottom" beside title={tr('Theme')} trigger={button} open={open} onOpenChange={setOpen}>{panel}</Offcanvas>
      ) : (
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Trigger render={button} />
          <Popover.Portal>
            <Popover.Positioner side="top" align="end" sideOffset={10} collisionPadding={12} className="z-40">
              <Popover.Popup className="pop-motion max-h-(--available-height) w-92 max-w-(--available-width) overflow-y-auto rounded-2xl bg-pop p-5 shadow-pop outline-none">
                <div className="mb-3 flex items-center justify-between">
                  <Popover.Title className="text-base font-[560]">{tr('Theme')}</Popover.Title>
                  <Popover.Close render={<Button look="quiet" size="small" icon aria-label={tr('Close')} className="-me-1.5" />}><XIcon /></Popover.Close>
                </div>
                {panel}
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      )}
    </aside>
  )
}
