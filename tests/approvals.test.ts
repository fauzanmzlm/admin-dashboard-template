import { describe, expect, it } from 'vitest'
import { isOver, mayTake, type Past, take, turnOf } from '@/lib/approvals'

type A = Parameters<typeof mayTake>[1]
const at = { day: '2026-12-24', time: '14:24' }
const draft: A = { state: 'Draft', applicant: 'Ada', past: [] as Past[] }

describe('approvals', () => {
  it('goes from a draft to a decision through three people', () => {
    const sent = take(draft, 'send', 'applicant', { who: 'Ada', ...at })
    expect(sent.state).toBe('Being checked')
    const passed = take(sent, 'pass', 'officer', { who: 'Ben', ...at })
    const done = take(passed, 'approve', 'manager', { who: 'Cat', ...at })
    expect([done.state, isOver(done.state), turnOf(done.state)]).toEqual(['Approved', true, undefined])
    expect(done.past.map((p) => p.step)).toEqual(['send', 'pass', 'approve'])
  })
  it('lets nobody check or decide on their own', () => {
    const own: A = { ...draft, state: 'Being checked', applicant: 'Ben' }
    expect(mayTake('pass', own, 'officer', 'Ben')).toBe(false)
    const checked: A = { ...draft, state: 'Waiting for a decision', past: [{ step: 'pass', who: 'Ben', ...at }] }
    expect(mayTake('approve', checked, 'manager', 'Ben')).toBe(false)
    expect(mayTake('approve', checked, 'manager', 'Cat')).toBe(true)
  })
  it('needs a reason to say no or to send it back', () => {
    const waiting: A = { ...draft, state: 'Waiting for a decision' }
    expect(() => take(waiting, 'reject', 'manager', { who: 'Cat', ...at, note: '  ' })).toThrow('needs a reason')
    expect(take(waiting, 'reject', 'manager', { who: 'Cat', ...at, note: 'Too tall' }).state).toBe('Turned down')
  })
  it('refuses steps out of turn', () => {
    expect(() => take(draft, 'approve', 'manager', { who: 'Cat', ...at })).toThrow()
    expect(mayTake('withdraw', { ...draft, state: 'Approved' }, 'applicant', 'Ada')).toBe(false)
  })
})
