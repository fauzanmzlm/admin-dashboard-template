import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { useState } from 'react'
import { Link } from 'react-router'
import { type PreviewState, getPreview, setPreview } from '@/lib/api'
import { type Settings, useSettings } from '@/lib/settings'
import { Dialog, DialogClose } from '@/ui/dialog'
import { SpotPicker } from '@/ui/spot-picker'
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
    <Dialog open={open} onOpenChange={onOpenChange} title="Settings" intro="Changes apply straight away.">
      <div className="grid gap-5">
        <Choice<Settings['theme']> label="Theme" value={settings.theme} onChange={(theme) => set({ theme })} options={[['system', 'Match device'], ['light', 'Light'], ['dark', 'Dark']]} />
        <Choice<Settings['layout']> label="Menu layout" hint="Phones and tablets always use the slide-in menu." value={settings.layout} onChange={(layout) => set({ layout })} options={[['side', 'Side'], ['rail', 'Icons only'], ['columns', 'Two columns'], ['top', 'Top']]} />
        <Choice<Settings['dir']> label="Reading direction" value={settings.dir} onChange={(dir) => set({ dir })} options={[['ltr', 'Left to right'], ['rtl', 'Right to left']]} />
        <div>
          <p className="mb-2 font-[560]">Notifications</p>
          <SpotPicker label="Where notifications appear" value={settings.messages} onChange={(messages) => { set({ messages }); toast('Messages appear here', { id: 'spot' }) }} />
        </div>
        <Choice<PreviewState> label="Preview state" hint="See how screens look while loading, with no data, or after an error." value={state} onChange={(v) => { setState(v); setPreview(v) }} options={[['normal', 'Normal'], ['loading', 'Loading'], ['empty', 'Empty'], ['error', 'Error']]} />
        <p className="border-t border-line pt-4 text-ink-2">Colours, font and corners are in the <DialogClose nativeButton={false} render={<Link to="/theme" className="underline decoration-edge underline-offset-4 hover:decoration-ink" />}>theme maker</DialogClose>.</p>
      </div>
    </Dialog>
  )
}
