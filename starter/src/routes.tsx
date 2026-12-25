import type { ComponentType } from 'react'
import type { RouteObject } from 'react-router'
import { signedInOnly } from './lib/session'
import { authScreens } from './pages/auth/list'
import { Broken, NoAccess, NotFound } from './pages/more/plain-pages'
import { settingsPages } from './pages/settings/list'
import { Shell } from './shell/shell'

/** Each page downloads when someone first opens it. */
const page = (load: () => Promise<ComponentType>) => ({ lazy: async () => ({ Component: await load() }) })

export const routes: RouteObject[] = [
  {
    element: <Shell />,
    loader: signedInOnly,
    HydrateFallback: () => null,
    children: [
      { path: '/', ...page(async () => (await import('./pages/home')).Home) },
      { path: '/people', ...page(async () => (await import('./pages/people')).People) },
      { path: '/team', ...page(async () => (await import('./pages/team/people')).People) },
      { path: '/team/roles/:id?', ...page(async () => (await import('./pages/team/roles')).Roles) },
      {
        path: '/settings',
        ...page(async () => (await import('./pages/settings/frame')).SettingsFrame),
        children: settingsPages.map(({ slug }) => ({ path: slug, ...page(async () => (await import('./pages/settings/pages')).pages[slug]) })),
      },
      { path: '/notifications/:view?', ...page(async () => (await import('./pages/notifications')).NotificationsPage) },
      { path: '/theme', ...page(async () => (await import('./pages/theme')).ThemeMaker) },
    ],
  },
  ...authScreens.flatMap(({ slug }) => [`/${slug}`, `/${slug}/centred`].map((path) => ({ path, HydrateFallback: () => null, ...page(async () => (await import('./pages/auth/screens')).screens[slug]) }))),
  { path: '/403', element: <NoAccess /> },
  { path: '/500', element: <Broken /> },
  { path: '*', element: <NotFound /> },
]
