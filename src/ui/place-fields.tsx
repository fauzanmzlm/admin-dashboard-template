import { countries, type Country, type CountryId, languages } from '@/countries'
import { changePlace, here, tr } from '@/lib/i18n'
import { Select } from './select'

const states = (countries[here.country] as Country).states

/** Language and country, and the state where that changes the holidays. The page loads again after each choice. */
export function PlaceFields({ className }: { className?: string }) {
  return (
    <div className={className ?? 'grid gap-4 sm:grid-cols-2'}>
      <Select label={tr('Language')} value={here.language} onChange={(language) => changePlace({ language })} options={languages.map((l) => ({ value: l.id, label: l.name }))} />
      <Select label={tr('Country')} hint={tr('For money, dates and tax')} value={here.country} onChange={(country: CountryId) => changePlace({ country })} options={(Object.keys(countries) as CountryId[]).map((id) => ({ value: id, label: tr(countries[id].name) }))} />
      {states && <Select label={tr('State')} hint={tr('For weekends and public holidays')} value={here.state} onChange={(state) => changePlace({ state })} options={states.map((s) => ({ value: s.id, label: s.name }))} />}
    </div>
  )
}

/** For pages without a menu, such as signing in. Each language is written in its own words. */
export function LanguageLinks() {
  return (
    <div role="group" aria-label={tr('Language')} className="flex flex-wrap gap-x-4">
      {languages.map((l) => (
        <button key={l.id} type="button" lang={l.id} aria-pressed={l.id === here.language} onClick={() => changePlace({ language: l.id })} className="h-8 rounded text-[0.8125rem] text-ink-2 underline-offset-4 hover:underline aria-pressed:font-[560] aria-pressed:text-ink">
          {l.name}
        </button>
      ))}
    </div>
  )
}
