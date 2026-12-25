import { expect, test } from 'vitest'
import { areas, startRoles } from '../src/access'
import { allows, inWords, needs, opens, tick } from '../src/lib/access'
import { nav } from '../src/shell/nav'
import { only } from '../src/shell/nav-match'

const role = (id: string) => startRoles.find((r) => r.id === id)
const area = (id: string) => areas.find((a) => a.id === id)!

test('an address belongs to the closest part of the app', () => {
  expect(needs('/team/roles/maker')?.area.id).toBe('roles')
  expect(needs('/team')?.area.id).toBe('people')
  expect(needs('/assistant/use')?.area.id).toBe('use')
  expect(needs('/invoice')?.area.id).toBe('invoices')
  expect(needs('/teams')).toBeUndefined()
  expect(needs('/')).toBeUndefined()
})
test('a form needs more than seeing the list', () => {
  expect(needs('/products/new')?.action).toBe('add')
  expect(needs('/products/alfama-iron/edit')?.action).toBe('change')
  expect(needs('/products/bin')?.action).toBe('delete')
  expect(needs('/products/alfama-iron')?.action).toBe('see')
  expect(opens(role('maker'), '/products/new')).toBe(false)
  expect(opens(role('maker'), '/products/alfama-iron/edit')).toBe(true)
})
test('owners can do everything, and someone without a role nothing', () => {
  for (const a of areas) for (const x of a.actions) {
    expect(allows(role('owner'), a.id, x)).toBe(true)
    expect(allows(undefined, a.id, x)).toBe(false)
  }
  expect(opens(undefined, '/invoices')).toBe(false)
  expect(opens(undefined, '/ui/buttons')).toBe(true)
})
test('changing and seeing go together', () => {
  expect(tick({}, area('products'), 'delete', true)).toEqual({ products: ['see', 'delete'] })
  expect(tick({ products: ['see', 'add', 'delete'] }, area('products'), 'see', false)).toEqual({ products: [] })
  expect(tick({ products: ['see', 'add'] }, area('products'), 'add', false)).toEqual({ products: ['see'] })
  // An action the part doesn't have can't slip in.
  expect(tick({}, area('orders'), 'delete', true)).toEqual({ orders: ['see'] })
})
test('says what a role can do', () => {
  expect(inWords(role('owner')!, area('products'))).toBe('Everything')
  expect(inWords(role('maker')!, area('products'))).toBe('See, change')
  expect(inWords(role('maker')!, area('invoices'))).toBe('Nothing')
})
test('starting roles only use what exists', () => {
  for (const r of startRoles) for (const [id, list] of Object.entries(r.rights)) {
    expect(areas.map((a) => a.id)).toContain(id)
    for (const x of list) expect(area(id).actions).toContain(x)
    if (list.length) expect(list).toContain('see')
  }
})
test('the menu leaves out what is closed, and empty groups', () => {
  const labels = only(nav.flatMap((g) => g.items), (p) => opens(role('viewer'), p)).map((i) => i.label)
  expect(labels).toContain('Orders')
  expect(labels).not.toContain('Invoices')
  expect(labels).not.toContain('Assistant')
  expect(only([{ label: 'A', children: [{ label: 'B', to: '/invoices' }] }], () => false)).toEqual([])
})
