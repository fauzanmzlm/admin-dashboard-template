import { useCallback, useEffect, useState } from 'react'
import { type Api, answers } from '@/demo/api'
import { session, signInAgain } from './session'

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

/** Someone whose time ran out goes back to the sign-in screen. */
function check(answer: Response) {
  if (answer.status === 401 && session.active()) {
    session.end()
    location.assign(signInAgain(location.pathname + location.search))
  }
  if (!answer.ok) throw new Error(`The server answered ${answer.status}`)
}

/** Every request to your server goes through here, apart from `stream` below. Add headers or `credentials` for all of them at once. */
async function ask(method: string, path: string, body?: unknown) {
  const answer = await fetch(server() + path, { method, ...(body !== undefined && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) })
  check(answer)
  const text = await answer.text()
  return text ? JSON.parse(text) : undefined
}

/** Asks for an answer that arrives bit by bit: one piece of JSON on each line. Stops when `signal` says so. */
export async function* stream<T>(path: string, body: unknown, signal: AbortSignal): AsyncGenerator<T> {
  const answer = await fetch(server() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal })
  check(answer)
  if (!answer.body) throw new Error('The server sent nothing')
  let rest = ''
  const reader = answer.body.pipeThrough(new TextDecoderStream()).getReader()
  for (;;) {
    const { done, value = '' } = await reader.read()
    // A line can be cut in half on the way, so the last piece waits for the rest of it.
    const lines = (rest + value).split('\n')
    rest = done ? '' : (lines.pop() ?? '')
    for (const line of lines) if (line.trim()) yield JSON.parse(line) as T
    if (done) return
  }
}
export const connected = () => !!server()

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
