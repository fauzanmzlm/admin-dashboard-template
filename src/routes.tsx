import type { ComponentType } from 'react'
import type { RouteObject } from 'react-router'
import { NotFound } from './pages/not-found'
import { Shell } from './shell/shell'

/** Each page downloads when someone first opens it. */
const page = (load: () => Promise<ComponentType>) => ({ lazy: async () => ({ Component: await load() }) })

export const routes: RouteObject[] = [
  {
    element: <Shell />,
    HydrateFallback: () => null,
    children: [
      { path: '/', ...page(async () => (await import('./pages/production/production')).Production) },
      { path: '/orders', ...page(async () => (await import('./pages/orders')).Orders) },
      { path: '/ui/:slug', ...page(async () => (await import('./pages/components/page')).ComponentPage) },
      { path: '/levels/:level', ...page(async () => (await import('./pages/level')).LevelPage) },
    ],
  },
  { path: '/sign-in', HydrateFallback: () => null, ...page(async () => (await import('./pages/sign-in')).SignInSplit) },
  { path: '/sign-in/centred', HydrateFallback: () => null, ...page(async () => (await import('./pages/sign-in')).SignIn) },
  { path: '*', element: <NotFound /> },
]
