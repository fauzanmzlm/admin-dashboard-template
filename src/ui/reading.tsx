import { TextAaIcon } from '@phosphor-icons/react'
import { tr } from '@/lib/i18n'
import { type Settings, useSettings } from '@/lib/settings'
import { Segments } from './segments'
import { Switch } from './switch'

/** Larger text and stronger contrast, for anyone who finds the page hard to read. Kept on this device. */
export function Reading() {
  const [settings, set] = useSettings()
  return (
    <div className="grid gap-4">
      <div>
        <p aria-hidden className="mb-2 flex items-center gap-1.5 font-[560]"><TextAaIcon size={18} />{tr('Text size')}</p>
        <Segments<Settings['text']>
          wide label={tr('Text size')} value={settings.text} onChange={(text) => set({ text })}
          options={[{ value: 'normal', label: tr('Normal') }, { value: 'large', label: tr('Large') }, { value: 'larger', label: tr('Larger') }]}
        />
      </div>
      <Switch checked={settings.contrast} onCheckedChange={(contrast) => set({ contrast })} hint={tr('Darker text and clearer lines.')}>{tr('Stronger contrast')}</Switch>
    </div>
  )
}
