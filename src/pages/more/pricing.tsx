import { CheckIcon, MinusIcon } from '@phosphor-icons/react'
import { Fragment, useState } from 'react'
import { compare, plans, pricingQuestions } from '@/demo/pages'
import { cx } from '@/lib/cx'
import { money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Accordion } from '@/ui/accordion'
import { LinkButton } from '@/ui/button'
import { RadioPick } from '@/ui/radio'

/** The three plans. Also used on the landing pages. */
export function Plans() {
  const [pay, setPay] = useState('month')
  const yearly = pay === 'year'
  return (
    <>
      <div className="flex justify-center"><RadioPick label={tr('How to pay')} hideLabel look="chips" value={pay} onChange={setPay} options={[{ value: 'month', label: tr('Each month') }, { value: 'year', label: tr('Each year, two months free') }]} /></div>
      <ul className="mt-8 grid gap-4 lg:grid-cols-3">
        {plans.map((p) => (
          <li key={p.name} className={cx('flex flex-col rounded-2xl p-6', p.main ? 'bg-side ring-2 ring-act' : 'ring-1 ring-line soft:bg-panel')}>
            <div className="flex items-baseline justify-between gap-2"><h2 className="text-lg">{p.name}</h2>{p.main && <span className="text-[0.8125rem] text-ink-2">{tr('Most teams pick this')}</span>}</div>
            <p className="mt-0.5 text-ink-2">{p.words}</p>
            <p className="mt-5"><span className="text-4xl font-[520] tracking-tight">{money(yearly ? p.year : p.month)}</span> <span className="text-ink-2">{tr('a month')}</span></p>
            <p className="mt-1 min-h-5 text-[0.8125rem] text-ink-2">{p.month === 0 ? tr('Free for as long as you like') : yearly ? tr('{year} once a year', { year: money(p.year * 12) }) : tr('Stop whenever you want')}</p>
            <LinkButton to="/sign-up" look={p.main ? 'primary' : 'secondary'} size="large" className="mt-5">{p.button}</LinkButton>
            <ul className="mt-6 grid gap-2.5">{p.has.map((h) => <li key={h} className="flex gap-2.5"><CheckIcon aria-hidden weight="bold" className="mt-0.5 size-4 shrink-0" />{h}</li>)}</ul>
          </li>
        ))}
      </ul>
    </>
  )
}

const cell = (v: string | boolean) => (v === true ? <CheckIcon weight="bold" className="mx-auto size-4" aria-label={tr('Yes')} /> : v === false ? <MinusIcon className="mx-auto size-4 text-ink-3" aria-label={tr('No')} /> : v)

export function Pricing() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mt-4 mb-8 text-center">
        <h1>{tr('Pay for kilns, not for clicks')}</h1>
        <p className="mt-1.5 text-ink-2">{tr('Every plan has the schedule, the orders and your data. Prices are without SST.')}</p>
      </div>
      <Plans />
      <section aria-labelledby="compare" className="mt-16">
        <h2 id="compare" className="text-lg">{tr('Compare the plans')}</h2>
        <div role="region" aria-label={tr('Plans side by side')} tabIndex={0} data-sheet="flush" className="relative mt-3 overflow-x-auto -outline-offset-2">
          <table className="w-full min-w-140 table-fixed">
            <thead><tr><td className="w-2/5" />{plans.map((p) => <th key={p.name} scope="col" className="py-3 font-[560]">{p.name}</th>)}</tr></thead>
            <tbody>
              {compare.map((g) => (
                <Fragment key={g.group}>
                  <tr><th colSpan={4} scope="colgroup" className="pt-6 pb-2 text-start text-[0.8125rem] font-[450] text-ink-2">{g.group}</th></tr>
                  {g.rows.map(([name, ...values]) => <tr key={name} className="border-t border-line"><th scope="row" className="py-3 text-start font-[450]">{name}</th>{values.map((v, i) => <td key={i} className="py-3 text-center">{cell(v)}</td>)}</tr>)}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section aria-labelledby="questions" className="mx-auto mt-16 max-w-2xl">
        <h2 id="questions" className="mb-3 text-lg">{tr('Questions people ask')}</h2>
        <Accordion items={pricingQuestions} />
      </section>
    </div>
  )
}
