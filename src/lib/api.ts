import { useCallback, useEffect, useState } from 'react'
import * as demo from '@/demo/data'

/**
 * Screens ask for data here and nowhere else. Set VITE_API_URL to use a real server
 * that answers these paths. Without it, the template answers with its demo data.
 */
export type Api = {
  '/orders': demo.Order[]
  '/firings': demo.Firing[]
  '/shipped': typeof demo.shipped
  '/mix': typeof demo.mix
}

const local: Api = { '/orders': demo.orders, '/firings': demo.firings, '/shipped': demo.shipped, '/mix': demo.mix }

/** Lets you look at the loading, empty and error design of any screen. */
export type PreviewState = 'normal' | 'loading' | 'empty' | 'error'
let preview: PreviewState = 'normal'
const listeners = new Set<() => void>()
export const getPreview = () => preview
export function setPreview(state: PreviewState) {
  preview = state
  for (const tell of listeners) tell()
}

async function get<P extends keyof Api>(path: P): Promise<Api[P]> {
  const server = import.meta.env.VITE_API_URL
  if (server) {
    const answer = await fetch(server + path)
    if (!answer.ok) throw new Error(`The server answered ${answer.status}`)
    return answer.json()
  }
  await new Promise((done) => setTimeout(done, 250))
  if (preview === 'loading') return new Promise(() => {})
  if (preview === 'error') throw new Error('Demo error')
  if (preview === 'empty') return [] as unknown as Api[P]
  return local[path]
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
