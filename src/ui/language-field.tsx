import { changeLanguage, language, tr } from '@/lib/i18n'
import { languages } from '@/malaysia'
import { Flag } from './flag'
import { Select } from './select'

/** The page loads again after a choice, so every text changes at once. */
export function LanguageField({ className }: { className?: string }) {
  return <Select className={className} label={tr('Language')} value={language} onChange={(next) => next !== language && changeLanguage(next)} options={languages.map((l) => ({ value: l.id, label: l.name, art: <Flag of={l.id} /> }))} />
}

/** For pages without a menu, such as signing in. Each language is written in its own words. */
export function LanguageLinks() {
  return (
    <div role="group" aria-label={tr('Language')} className="flex flex-wrap gap-x-4">
      {languages.map((l) => (
        <button key={l.id} type="button" lang={l.id} aria-pressed={l.id === language} onClick={() => changeLanguage(l.id)} className="flex h-8 items-center gap-1.5 rounded text-[0.8125rem] text-ink-2 underline-offset-4 hover:underline aria-pressed:font-[560] aria-pressed:text-ink">
          <Flag of={l.id} />{l.name}
        </button>
      ))}
    </div>
  )
}
