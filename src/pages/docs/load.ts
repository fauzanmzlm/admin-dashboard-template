import type { ComponentType } from 'react'
import type { Params } from 'react-router'
import { base, type Entry, forms } from './list'
import type { Page } from './types'

type Module = { page: Page } & Record<string, unknown>
const modules = import.meta.glob<Module>('./{base,forms}/*.tsx')
const sources = import.meta.glob<string>('./{base,forms}/*.tsx', { query: '?raw', import: 'default' })

export type Loaded = { entry: Entry; page: Page; source: string; find: (name: string) => ComponentType }

export const loader = (section: 'base' | 'forms') => async ({ params }: { params: Params }): Promise<Loaded | null> => {
  const entry = (section === 'base' ? base : forms).find((e) => e.slug === params.slug)
  const path = `./${section}/${params.slug}.tsx`
  const [module, source] = await Promise.all([modules[path]?.(), sources[path]?.()])
  if (!entry || !module || !source) return null
  return { entry, page: module.page, source, find: (name) => module[name] as ComponentType }
}
