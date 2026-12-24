import { useCallback, useEffect, useState } from 'react'
import { type Api, answers } from '@/demo/api'
import { session } from './session'

export type { Api }

/** Lets you look at the loading, empty and error design of any screen. */
export type PreviewState = 'normal' | 'loading' | 'empty' | 'error'
let preview: PreviewState = 'normal'
const listeners = new Set<() => void>()
export const getPreview = () => preview
export function setPreview(state: PreviewState) {
  preview = state
  for (const tell of listeners) tell()
}

const server = () => import.meta.env.VITE_API_URL

/** Every request to your server goes through here. Add headers or `credentials` for all of them at once. */
async function ask(method: string, path: string, body?: unknown) {
  const answer = await fetch(server() + path, { method, ...(body !== undefined && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) })
  if (answer.status === 401 && session.active()) {
    session.end()
    location.assign('/sign-in')
  }
  if (!answer.ok) throw new Error(`The server answered ${answer.status}`)
  const text = await answer.text()
  return text ? JSON.parse(text) : undefined
}

/** Sends a change, such as send('POST', '/people', person). Without a server, it waits a moment and does nothing. */
export async function send(method: 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body?: unknown) {
  if (server()) return ask(method, path, body)
  await new Promise((done) => setTimeout(done, 250))
  if (preview === 'error') throw new Error('Demo error')
}

/**
 * Screens ask for data here and nowhere else. Set VITE_API_URL to use a real server
 * that answers these paths. Without it, the template answers with its demo data.
 */
async function get<P extends keyof Api>(path: P): Promise<Api[P]> {
  if (server()) return ask('GET', path)
  await new Promise((done) => setTimeout(done, 250))
  if (preview === 'loading') return new Promise(() => {})
  if (preview === 'error') throw new Error('Demo error')
  if (preview === 'empty') return [] as unknown as Api[P]
  return answers[path]
}

export function useData<P extends keyof Api>(path: P) {
  const [result, setResult] = useState<{ data?: Api[P]; failed?: boolean }>({})
  const [attempt, setAttempt] = useState(0)
  const reload = useCallback(() => {
    setResult({})
    setAttempt((n) => n + 1)
  }, [])

  useEffect(() => {
    listeners.add(reload)
    return () => void listeners.delete(reload)
  }, [reload])

  useEffect(() => {
    let current = true
    get(path).then(
      (data) => current && setResult({ data }),
      () => current && setResult({ failed: true }),
    )
    return () => {
      current = false
    }
  }, [path, attempt])

  return { ...result, reload }
}
