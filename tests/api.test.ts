import { afterEach, expect, test, vi } from 'vitest'
import { send } from '../src/lib/api'
import { session } from '../src/lib/session'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})
const answer = (status: number, body = '') => {
  const fetch = vi.fn(async () => new Response(body || null, { status }))
  vi.stubGlobal('fetch', fetch)
  vi.stubEnv('VITE_API_URL', 'https://api.example.com')
  return fetch
}

test('a change goes to the server as JSON, and an empty answer is fine', async () => {
  const fetch = answer(204)
  expect(await send('PATCH', '/people/1', { name: 'Priya' })).toBeUndefined()
  expect(fetch).toHaveBeenCalledWith('https://api.example.com/people/1', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{"name":"Priya"}' })
  answer(200, '{"id":1}')
  expect(await send('POST', '/people', {})).toEqual({ id: 1 })
})

test('a refusal is an error, and an old session goes back to sign in', async () => {
  answer(500)
  await expect(send('DELETE', '/people/1')).rejects.toThrow('500')
  const assign = vi.fn()
  answer(401)
  vi.stubGlobal('location', { assign, pathname: '/people', search: '?page=2' })
  session.start()
  await expect(send('POST', '/people')).rejects.toThrow('401')
  expect(session.active()).toBe(false)
  expect(assign).toHaveBeenCalledWith('/sign-in?next=%2Fpeople%3Fpage%3D2&why=time')
})
