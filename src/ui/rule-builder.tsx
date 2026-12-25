import { PlusIcon, StackPlusIcon, TrashIcon } from '@phosphor-icons/react'
import { useEffect, useRef } from 'react'
import type { Filter } from '@/lib/filters'
import { tr } from '@/lib/i18n'
import { isGroup, newGroup, newRule, type Rule, type RuleGroup, type Test, tests } from '@/lib/rules'
import { Button } from './button'
import { DateField } from './date-field'
import { TextField } from './field'
import { Select } from './select'
import { Select2Many } from './select2'

export type RuleColumn = { id: string; header: string; filter?: Filter['kind']; write?: (value: string | number) => string }
type Shared = { columns: RuleColumn[]; /** What a column of choices offers. */ choices: (column: string) => string[]; today?: string }
type Props = Shared & { value: RuleGroup; onChange: (value: RuleGroup) => void; className?: string }

const label = tr('Which rows to show')

/** Rules that people put together themselves, with "and", "or" and a group inside. */
export function RuleBuilder({ value, onChange, className, ...shared }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const goTo = useRef<string>(undefined)
  useEffect(() => {
    if (!goTo.current) return
    box.current?.querySelector<HTMLElement>(`[data-rule="${goTo.current}"] :is(button, input)`)?.focus()
    goTo.current = undefined
  }, [value])
  return (
    <div ref={box} role="group" aria-label={label} className={className}>
      <Group group={value} onChange={onChange} onNew={(id) => (goTo.current = id)} {...shared} />
    </div>
  )
}

function Group({ group, onChange, onRemove, onNew, ...shared }: Shared & { group: RuleGroup; onChange: (g: RuleGroup) => void; onRemove?: () => void; onNew: (id: string) => void }) {
  const first = shared.columns.find((c) => c.filter)
  const set = (rules: RuleGroup['rules']) => onChange({ ...group, rules })
  const change = (next: Rule | RuleGroup) => set(group.rules.map((r) => (r.id === next.id ? next : r)))
  const add = (inside: boolean) => {
    if (!first?.filter) return
    const rule = newRule(first.id, first.filter)
    onNew(rule.id)
    // A group inside usually asks the other question.
    set([...group.rules, inside ? newGroup([rule], group.match === 'all' ? 'any' : 'all') : rule])
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <span>{onRemove ? tr('Where') : tr('Show rows where')}</span>
        <Select hideLabel size="small" label={onRemove ? tr('How this group counts') : tr('How the rules count')} className="w-20" value={group.match} onChange={(match) => onChange({ ...group, match })} options={[{ value: 'all', label: tr('all') }, { value: 'any', label: tr('any') }]} />
        <span>{tr('of these are true')}</span>
        {onRemove && <Button look="quiet" size="small" icon className="ms-auto" aria-label={tr('Remove this group')} title={tr('Remove this group')} onClick={onRemove}><TrashIcon aria-hidden /></Button>}
      </div>
      {group.rules.length > 0 && (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
          {group.rules.map((r, i) => {
            const remove = () => set(group.rules.filter((x) => x !== r))
            return (
              <li key={r.id} data-rule={r.id} className="flex items-start gap-2 max-sm:flex-col max-sm:items-stretch max-sm:gap-1">
                <span className="w-8 shrink-0 pt-1.5 text-[0.8125rem] text-ink-2 empty:max-sm:hidden">{i ? (group.match === 'all' ? tr('and') : tr('or')) : ''}</span>
                {isGroup(r)
                  ? <div className="min-w-0 flex-1 rounded-xl p-3 ring-1 ring-line"><Group group={r} onChange={change} onRemove={remove} onNew={onNew} {...shared} /></div>
                  : <OneRule rule={r} at={i + 1} onChange={change} onRemove={remove} {...shared} />}
              </li>
            )
          })}
        </ul>
      )}
      <div className="flex flex-wrap gap-2 sm:ps-10">
        <Button look="secondary" size="small" onClick={() => add(false)}><PlusIcon aria-hidden />{tr('Add rule')}</Button>
        {/* One level is as deep as most people can still read. */}
        {!onRemove && <Button look="quiet" size="small" onClick={() => add(true)}><StackPlusIcon aria-hidden />{tr('Add group')}</Button>}
      </div>
    </div>
  )
}

function OneRule({ rule: r, at, columns, choices, today, onChange, onRemove }: Shared & { rule: Rule; at: number; onChange: (r: Rule) => void; onRemove: () => void }) {
  const column = columns.find((c) => c.id === r.column)
  const kind = column?.filter ?? 'words'
  const name = `rule ${at}`
  const set = (part: Partial<Rule>) => onChange({ ...r, ...part })
  const field = (key: 'value' | 'to', words: string) =>
    kind === 'date' && r.test !== 'last'
      ? <DateField hideLabel size="small" className="w-40" label={`${words}, ${name}`} today={today} value={r[key]} onChange={(v) => set({ [key]: v })} />
      : <TextField hideLabel size="small" className={kind === 'words' ? 'min-w-32 flex-1' : 'w-28 max-sm:min-w-24 max-sm:flex-1'} label={`${words}, ${name}`} inputMode={kind === 'words' ? undefined : 'decimal'} autoComplete="off" value={r[key] ?? ''} onValueChange={(v) => set({ [key]: v })} />
  return (
    <div role="group" aria-label={tr('Rule {at}', { at })} className="flex min-w-0 flex-1 flex-wrap items-start gap-2">
      <Select
        hideLabel size="small" label={tr('Column, {name}', { name })} className="w-36 max-sm:min-w-28 max-sm:flex-1" value={r.column}
        options={columns.filter((c) => c.filter).map((c) => ({ value: c.id, label: c.header }))}
        onChange={(id) => {
          const next = columns.find((c) => c.id === id)
          if (next?.filter) onChange({ ...(next.filter === kind ? { ...r, any: undefined } : newRule(id, next.filter)), id: r.id, column: id })
        }}
      />
      <Select hideLabel size="small" label={tr('Test, {name}', { name })} className="w-40 max-sm:min-w-28 max-sm:flex-1" value={r.test} onChange={(test: Test) => set({ test, ...((test === 'last') !== (r.test === 'last') && { value: undefined }) })} options={tests[kind].map(([value, words]) => ({ value, label: words }))} />
      {kind === 'choice' ? (
        <Select2Many hideLabel size="small" className="min-w-40 flex-1" label={tr('Choices, {name}', { name })} placeholder={tr('Choose')} options={choices(r.column).map((v) => ({ value: v, label: column?.write?.(v) ?? tr(v) }))} value={(r.any ?? []).map((v) => ({ value: v, label: column?.write?.(v) ?? tr(v) }))} onChange={(all) => set({ any: all.map((o) => o.value) })} />
      ) : r.test !== 'empty' && r.test !== 'filled' && (
        <>
          {field('value', r.test === 'between' ? tr('From') : r.test === 'last' ? tr('Number of days') : tr('Value'))}
          {r.test === 'last' && <span className="pt-1.5">{tr('days')}</span>}
          {r.test === 'between' && <><span className="pt-1.5">{tr('and')}</span>{field('to', tr('To'))}</>}
        </>
      )}
      <Button look="quiet" size="small" icon aria-label={tr('Remove {name}', { name })} title={tr('Remove')} onClick={onRemove}><TrashIcon aria-hidden /></Button>
    </div>
  )
}
