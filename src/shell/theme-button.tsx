import { Popover } from '@base-ui/react/popover'
import { ArrowCounterClockwiseIcon, DesktopIcon, EyedropperIcon, MoonIcon, PaletteIcon, SunIcon, XIcon } from '@phosphor-icons/react'
import { useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router'
import { themeButton } from '@/brand'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { looks } from '@/lib/looks'
import { type Settings, useSettings } from '@/lib/settings'
import { fonts, type Theme, tokens } from '@/lib/theme'
import { useLook } from '@/lib/use-look'
import { Button } from '@/ui/button'
import { Offcanvas } from '@/ui/offcanvas'
import { Segments } from '@/ui/segments'
import { Select } from '@/ui/select'
import { toast } from '@/ui/toast'

const colours = [
  { name: tr('Blue'), look: looks.softBlue },
  { name: tr('Green'), look: looks.softGreen },
  { name: tr('Purple'), look: looks.softPurple },
  { name: tr('Quiet'), look: looks.ink },
]
const swatch = 'relative grid size-10 place-items-center rounded-full'

/** The brand in the middle, with the page and menu colours it brings around it. */
function Dot({ look, on }: { look: Theme; on: boolean }) {
  const t = tokens(look, 'light')
  return <span aria-hidden className={cx(swatch, 'ring-1 ring-line', on && 'outline-2 outline-offset-2 outline-act')} style={{ background: t['fill-strong'] }}><i className="size-5 rounded-full" style={{ background: look.brand }} /></span>
}

function Panel({ close }: { close: () => void }) {
  const [settings, set] = useSettings()
  const { look, changed, change, wear } = useLook()
  const isOn = (l: Theme) => l.brand === look.brand && l.mood === look.mood
  const own = !colours.some((c) => isOn(c.look))
  const column = 'grid min-w-0 justify-items-center gap-1.5 rounded-lg pt-1 text-[0.8125rem]'
  return (
    <div className="grid gap-5">
      <div role="group" aria-label={tr('Colour')} className="grid grid-cols-5 gap-1">
        {colours.map((c) => (
          <button key={c.name} type="button" aria-pressed={isOn(c.look)} onClick={() => change({ brand: c.look.brand, mood: c.look.mood, greys: c.look.greys })} className={cx(column, isOn(c.look) && 'font-[560]')}>
            <Dot look={c.look} on={isOn(c.look)} />
            {c.name}
          </button>
        ))}
        <label className={cx(column, 'cursor-pointer rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-focus', own && 'font-[560]')}>
          <span className={cx(swatch, own ? 'outline-2 outline-offset-2 outline-act' : 'bg-fill ring-1 ring-line')} style={own ? { background: look.brand, color: tokens(look, 'light')['on-act'] } : undefined}><EyedropperIcon aria-hidden size={18} /></span>
          {tr('Your own')}
          {/* From the quiet look, a colour of your own starts the soft one. */}
          <input type="color" value={look.brand} onChange={(e) => change({ brand: e.target.value, mood: isOn(looks.ink) ? 'soft' : look.mood })} className="sr-only" />
        </label>
      </div>
      <Segments<Settings['theme']>
        wide label={tr('Light or dark')} value={settings.theme} onChange={(theme) => set({ theme })}
        options={[{ value: 'light', label: tr('Light'), icon: <SunIcon aria-hidden /> }, { value: 'dark', label: tr('Dark'), icon: <MoonIcon aria-hidden /> }, { value: 'system', label: tr('Device'), icon: <DesktopIcon aria-hidden /> }]}
      />
      <div>
        <p aria-hidden className="mb-2 font-[560]">{tr('Corners')}</p>
        <Segments<Theme['corners']>
          wide label={tr('Corners')} value={look.corners} onChange={(corners) => change({ corners })}
          options={[{ value: 'square', label: tr('Square') }, { value: 'small', label: tr('Small') }, { value: 'normal', label: tr('Normal') }, { value: 'round', label: tr('Round') }]}
        />
      </div>
      <Select<Theme['font']> label={tr('Font')} value={look.font} onChange={(font) => change({ font })} options={(Object.keys(fonts) as Theme['font'][]).map((value) => ({ value, label: value === 'device' ? tr('The device’s own') : fonts[value].name }))} />
      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <Button look="secondary" size="small" disabled={!changed} onClick={() => { wear(); toast(tr('Back to the saved theme'), { undo: () => wear(look) }) }}><ArrowCounterClockwiseIcon aria-hidden />{tr('Start over')}</Button>
        <Link to="/theme" onClick={close} className="rounded px-1 text-[0.8125rem] underline decoration-edge underline-offset-4 hover:decoration-ink">{tr('Theme maker')}</Link>
        <button
          type="button"
          onClick={() => { close(); set({ themeButton: false }); toast(tr('Theme button hidden'), { detail: tr('Turn it on again in Settings, at the top of the page.'), undo: () => set({ themeButton: undefined }) }) }}
          className="ms-auto rounded px-1 text-[0.8125rem] text-ink-2 underline decoration-edge underline-offset-4 hover:text-ink"
        >
          {tr('Hide')}<span className="sr-only"> {tr('the theme button')}</span>
        </button>
      </div>
    </div>
  )
}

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
    <button type="button" aria-label={tr('Change colours and font')} className="grid size-11 place-items-center rounded-full bg-pop text-link shadow-pop ring-1 ring-line hover:bg-fill [&>svg]:size-5.5">
      <PaletteIcon aria-hidden />
    </button>
  )
  const panel = <Panel close={() => setOpen(false)} />
  return (
    <aside data-theme-button aria-label={tr('Theme')} className="fixed end-4 bottom-4 z-30 print:hidden">
      {phone ? (
        <Offcanvas side="bottom" beside title={tr('Theme')} trigger={button} open={open} onOpenChange={setOpen}>{panel}</Offcanvas>
      ) : (
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Trigger render={button} />
          <Popover.Portal>
            <Popover.Positioner side="top" align="end" sideOffset={10} collisionPadding={12} className="z-40">
              <Popover.Popup className="pop-motion w-92 rounded-2xl bg-pop p-5 shadow-pop outline-none">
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
