import { useState } from 'react'
import { type Order, orders, today } from '@/demo/data'
import { StatusMark } from '@/demo/status'
import { tiles } from '@/demo/tiles'
import { count, day, money } from '@/lib/format'
import { meets, type RuleGroup } from '@/lib/rules'
import { type Column, DataTable, type TableView } from '@/ui/data-table'
import { RuleBuilder } from '@/ui/rule-builder'
import type { Page } from '../types'

const columns: Column<Order>[] = [
  { id: 'customer', header: 'Customer', width: 200, value: (o) => o.customer, cell: (o) => <span className="font-[560]">{o.customer}</span>, filter: 'words' },
  { id: 'city', header: 'City', width: 120, value: (o) => o.city, filter: 'choice' },
  { id: 'tile', header: 'Tile', width: 120, value: (o) => tiles[o.tile].name, filter: 'choice' },
  { id: 'placed', header: 'Placed', width: 110, value: (o) => o.placed, cell: (o) => day(o.placed), filter: 'date' },
  { id: 'total', header: 'Total', width: 110, value: (o) => o.total, cell: (o) => money(o.total), number: true, filter: 'number', write: (v) => money(Number(v)) },
  { id: 'status', header: 'Status', width: 150, value: (o) => o.status, cell: (o) => <StatusMark status={o.status} />, filter: 'choice' },
]

export const page: Page = {
  when: 'Use it when people ask questions that a few filters can\'t answer, such as "large and late, or anything from Ipoh". For one question at a time, the filters in the headings are quicker.',
  examples: [
    { show: 'InATable', title: 'In a data table', note: 'Press the funnel, then More rules, to change them. The first view here is made of rules, and people can save their own.', wide: true },
    { show: 'OnItsOwn', title: 'On its own', note: 'The rules are plain data. Save them, or send them to your server.', wide: true },
  ],
  options: [
    ['rules', 'On a data table: adds "More rules" to the filter box. Give { today } to say what "the last 7 days" counts from.', 'false'],
    ['filter', 'On a column: words, number, date or choice. It decides which tests people can pick.', 'not in the rules'],
    ['choices', 'On the builder: what a column of choices offers.'],
    ['value, onChange', 'On the builder: the rules, and what changes them.'],
  ],
}

const late: RuleGroup = {
  id: 'late', match: 'any',
  rules: [
    { id: 'big', match: 'all', rules: [{ id: 'a', column: 'total', test: 'from', value: '5000' }, { id: 'b', column: 'status', test: 'any', any: ['Payment late'] }] },
    { id: 'c', column: 'city', test: 'any', any: ['Ipoh'] },
  ],
}

export function InATable() {
  const [views, setViews] = useState<TableView[]>([{ name: 'Large and late, or Ipoh', fixed: true, rules: late }, { name: 'All', fixed: true }])
  return <DataTable label="Orders with rules" rows={orders} columns={columns} getId={(o) => o.id} pageSize={6} rules={{ today }} views={views} onViews={setViews} search="Customer or tile" />
}

export function OnItsOwn() {
  const [rules, setRules] = useState<RuleGroup>({ id: 'top', match: 'all', rules: [{ id: 'when', column: 'placed', test: 'last', value: '7' }] })
  const found = orders.filter((o) => meets(rules, { today, kind: (id) => columns.find((c) => c.id === id)?.filter, value: (id) => columns.find((c) => c.id === id)?.value(o) ?? '' }))
  return (
    <>
      <RuleBuilder columns={columns} today={today} value={rules} onChange={setRules} choices={(id) => [...new Set(orders.map((o) => String(columns.find((c) => c.id === id)?.value(o))))].sort()} />
      <p role="status" className="mt-5 border-t border-line pt-4">{count(found.length)} of {count(orders.length)} orders match.</p>
    </>
  )
}
