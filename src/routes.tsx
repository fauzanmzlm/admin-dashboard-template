import type { ComponentType } from 'react'
import type { RouteObject } from 'react-router'
import { authScreens } from './pages/auth/list'
import { type Section, sections } from './pages/docs/list'
import { NotFound } from './pages/not-found'
import { Shell } from './shell/shell'

/** Each page downloads when someone first opens it. */
const page = (load: () => Promise<ComponentType>) => ({ lazy: async () => ({ Component: await load() }) })

async function docs(section: Section) {
  const [{ DocsPage }, { loader }] = await Promise.all([import('./pages/docs/page'), import('./pages/docs/load')])
  return { Component: DocsPage, loader: loader(section) }
}

export const routes: RouteObject[] = [
  {
    element: <Shell />,
    HydrateFallback: () => null,
    children: [
      { path: '/', ...page(async () => (await import('./pages/production/production')).Production) },
      { path: '/orders', ...page(async () => (await import('./pages/orders')).Orders) },
      ...(Object.keys(sections) as Section[]).map((s) => ({ path: `/${sections[s].path}/:slug`, lazy: () => docs(s) })),
      {
        path: '/widgets/:slug',
        lazy: async () => {
          const { WidgetsPage, loader } = await import('./pages/widgets/page')
          return { Component: WidgetsPage, loader }
        },
      },
      { path: '/icons', ...page(async () => (await import('./pages/icons')).Icons) },
      { path: '/levels/:level', ...page(async () => (await import('./pages/level')).LevelPage) },
    ],
  },
  ...authScreens.flatMap(({ slug }) => [`/${slug}`, `/${slug}/centred`].map((path) => ({ path, HydrateFallback: () => null, ...page(async () => (await import('./pages/auth/screens')).screens[slug]) }))),
  { path: '*', element: <NotFound /> },
]
