import type { ComponentType } from 'react'
import type { RouteObject } from 'react-router'
import { signedInOnly } from './lib/session'
import { authScreens } from './pages/auth/list'
import { settingsPages } from './pages/settings/list'
import { AppError, PageError } from './shell/page-error'

/** Each page downloads when someone first opens it. */
const page = (load: () => Promise<ComponentType>) => ({ lazy: async () => ({ Component: await load() }) })

const plain = (name: 'Broken' | 'LinkExpired' | 'NoAccess' | 'NotFound' | 'Offline' | 'TooMany') => page(async () => (await import('./pages/more/plain-pages'))[name])

export const routes: RouteObject[] = [
  {
    ...page(async () => (await import('./shell/shell')).Shell),
    ErrorBoundary: AppError,
    HydrateFallback: () => null,
    loader: signedInOnly,
    children: [
      {
        // Around the pages and inside the menu, so the menu stays when a page breaks.
        ErrorBoundary: PageError,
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
          { path: '/audit', ...page(async () => (await import('./pages/audit')).AuditLog) },
          { path: '/theme', ...page(async () => (await import('./pages/theme')).ThemeMaker) },
        ],
      },
    ],
  },
  {
    ...page(async () => (await import('./shell/outside')).Outside),
    ErrorBoundary: AppError,
    HydrateFallback: () => null,
    children: [
      ...authScreens.flatMap(({ slug }) => [`/${slug}`, `/${slug}/centred`].map((path) => ({ path, ...page(async () => (await import('./pages/auth/screens')).screens[slug]) }))),
      { path: '/403', ...plain('NoAccess') },
      { path: '/410', ...plain('LinkExpired') },
      { path: '/429', ...plain('TooMany') },
      { path: '/500', ...plain('Broken') },
      { path: '/offline', ...plain('Offline') },
      { path: '*', ...plain('NotFound') },
    ],
  },
]
