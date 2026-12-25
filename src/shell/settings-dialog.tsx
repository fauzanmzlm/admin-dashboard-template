import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { useState } from 'react'
import { Link } from 'react-router'
import { type PreviewState, getPreview, setPreview } from '@/lib/api'
import { tr } from '@/lib/i18n'
import { type Settings, useSettings } from '@/lib/settings'
import { official, themeButton } from '@/brand'
import { Reading } from '@/ui/reading'
import { Dialog, DialogClose } from '@/ui/dialog'
import { PlaceFields } from '@/ui/place-fields'
import { SpotPicker } from '@/ui/spot-picker'
import { Switch } from '@/ui/switch'
import { toast } from '@/ui/toast'

function Choice<T extends string>({ label, hint, value, options, onChange }: { label: string; hint?: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div>
      <p id={label} className="font-[560]">{label}</p>
      {hint && <p className="text-[0.8125rem] text-ink-3">{hint}</p>}
      <RadioGroup aria-labelledby={label} value={value} onValueChange={(v) => onChange(v as T)} className="mt-2 flex flex-wrap gap-1.5">
        {options.map(([v, text]) => (
          <Radio.Root key={v} value={v} className="h-9 cursor-pointer rounded-lg px-3 leading-9 ring-1 ring-inset ring-line hover:bg-fill data-checked:bg-act data-checked:text-on-act data-checked:ring-act">
            {text}
          </Radio.Root>
        ))}
      </RadioGroup>
    </div>
  )
}

export function SettingsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [settings, set] = useSettings()
  const [state, setState] = useState<PreviewState>(getPreview)
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={tr('Settings')} intro={tr('Changes apply straight away.')}>
      <div className="grid gap-5">
        <PlaceFields />
        <Choice<Settings['theme']> label={tr('Theme')} value={settings.theme} onChange={(theme) => set({ theme })} options={[['system', tr('Match device')], ['light', tr('Light')], ['dark', tr('Dark')]]} />
        <Reading />
        <Choice<Settings['layout']> label={tr('Menu layout')} hint={tr('Phones and tablets always use the slide-in menu.')} value={settings.layout} onChange={(layout) => set({ layout })} options={[['side', tr('Side')], ['rail', tr('Icons only')], ['columns', tr('Two columns')], ['top', tr('Top')]]} />
        <Choice<Settings['dir']> label={tr('Reading direction')} value={settings.dir} onChange={(dir) => set({ dir })} options={[['ltr', tr('Left to right')], ['rtl', tr('Right to left')]]} />
        <div>
          <p className="mb-2 font-[560]">{tr('Notifications')}</p>
          <SpotPicker label={tr('Where notifications appear')} value={settings.messages} onChange={(messages) => { set({ messages }); toast(tr('Messages appear here'), { id: 'spot' }) }} />
        </div>
        {themeButton && <Switch checked={settings.themeButton ?? true} onCheckedChange={(on) => set({ themeButton: on ? undefined : false })} hint={tr('A round button at the bottom of the page for colours and text.')}>{tr('Theme button')}</Switch>}
        {!official.on && <Switch checked={!!settings.official} onCheckedChange={(on) => set({ official: on || undefined })} hint={tr('The banner and footer of a Malaysian government site, as an example. Only a real one may turn them on, in src/brand.tsx.')}>{tr('Government banner')}</Switch>}
        <Choice<PreviewState> label={tr('Preview state')} hint={tr('See how screens look while loading, with no data, or after an error.')} value={state} onChange={(v) => { setState(v); setPreview(v) }} options={[['normal', tr('Normal')], ['loading', tr('Loading')], ['empty', tr('Empty')], ['error', tr('Error')]]} />
        <p className="border-t border-line pt-4 text-ink-2">{tr('Colours, font and corners are in the')} <DialogClose nativeButton={false} render={<Link to="/theme" className="underline decoration-edge underline-offset-4 hover:decoration-ink" />}>{tr('theme maker')}</DialogClose>.</p>
      </div>
    </Dialog>
  )
}
