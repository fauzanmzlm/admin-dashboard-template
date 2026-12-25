import { BuildingsIcon, CaretUpDownIcon } from '@phosphor-icons/react'
import { companies } from '@/brand'
import { tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'
import { initials } from '@/ui/avatar'
import { Menu, type MenuEntry } from '@/ui/menu'
import { toast } from '@/ui/toast'

const key = 'company'
const read = () => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
const chosen = createStore(read())

/** The company someone is working in. Send its id with your calls, so your server knows whose data to give. */
export function useCompany() {
  const id = chosen.use()
  return companies.find((c) => c.id === id) ?? companies[0]
}

function change(id: string, name: string) {
  chosen.set(() => id)
  try {
    localStorage.setItem(key, id)
  } catch {
    // The browser keeps nothing, so it lasts until a reload.
  }
  toast(tr('You are in {name} now', { name }))
}

const choices = (now: ReturnType<typeof useCompany>): MenuEntry[] => companies.map((c) => ({ label: c.name, checked: c === now, run: () => change(c.id, c.name) }))

/** For the account menu. */
export const companyEntries = (now: ReturnType<typeof useCompany>): MenuEntry[] => (now && companies.length > 1 ? [{ label: now.name, icon: <BuildingsIcon />, children: choices(now) }] : [])

/** The switch at the top of the side menu. `short` shows only the initials. */
export function CompanyMenu({ short }: { short?: boolean }) {
  const now = useCompany()
  if (!now || companies.length < 2) return null
  return (
    <Menu
      side={short ? 'inline-end' : 'bottom'}
      entries={choices(now)}
      trigger={short ? (
        <button type="button" title={now.name} aria-label={tr('{name}, {name2}, change company', { name: initials(now.name), name2: now.name })} className="mb-2 grid size-9 place-items-center rounded-lg text-[0.8125rem] font-[620] ring-1 ring-line ring-inset hover:bg-fill data-popup-open:bg-fill">
          {initials(now.name)}
        </button>
      ) : (
        <button type="button" className="mb-3 flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-start ring-1 ring-line hover:bg-fill data-popup-open:bg-fill">
          <span className="min-w-0 flex-1">
            <span className="block truncate font-[560]">{now.name}</span>
            {now.about && <span className="block truncate text-[0.8125rem] text-ink-2">{now.about}</span>}
            <span className="sr-only">{tr(', change company')}</span>
          </span>
          <CaretUpDownIcon size={16} aria-hidden className="shrink-0 text-ink-2" />
        </button>
      )}
    />
  )
}
