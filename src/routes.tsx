import type { ComponentType } from 'react'
import { Navigate, type RouteObject } from 'react-router'
import { authScreens } from './pages/auth/list'
import { type Section, sections } from './pages/docs/list'
import { experiments } from './pages/experiment/list'
import { settingsPages } from './pages/settings/list'
import { AppError, PageError } from './shell/page-error'

/** Each page downloads when someone first opens it. */
const page = (load: () => Promise<ComponentType>) => ({ lazy: async () => ({ Component: await load() }) })

async function docs(section: Section) {
  const [{ DocsPage }, { loader }] = await Promise.all([import('./pages/docs/page'), import('./pages/docs/load')])
  return { Component: DocsPage, loader: loader(section) }
}

const plain = (name: 'Blank' | 'Broken' | 'ComingSoon' | 'LinkExpired' | 'Maintenance' | 'NoAccess' | 'NotFound' | 'Offline' | 'TooMany') => page(async () => (await import('./pages/more/plain-pages'))[name])

export const routes: RouteObject[] = [
  {
    ...page(async () => (await import('./shell/shell')).Shell),
    ErrorBoundary: AppError,
    HydrateFallback: () => null,
    children: [
      {
        // Around the pages and inside the menu, so the menu stays when a page breaks.
        ErrorBoundary: PageError,
        children: [
          { path: '/', ...page(async () => (await import('./pages/production/production')).Production) },
          { path: '/sales', ...page(async () => (await import('./pages/dashboards/sales')).Sales) },
          { path: '/finance', ...page(async () => (await import('./pages/dashboards/finance')).Finance) },
          ...experiments.map(({ slug, load }) => ({ path: `/experiment/${slug}`, ...page(load) })),
          { path: '/customers', ...page(async () => (await import('./pages/customers/customers')).Customers) },
          { path: '/customers/:id', ...page(async () => (await import('./pages/customers/customer')).CustomerPage) },
          { path: '/team', ...page(async () => (await import('./pages/team/people')).People) },
          { path: '/team/roles/:id?', ...page(async () => (await import('./pages/team/roles')).Roles) },
          { path: '/assistant/:id?', ...page(async () => (await import('./pages/assistant/assistant')).AssistantPage) },
          { path: '/assistant/use', ...page(async () => (await import('./pages/assistant/use')).AssistantUse) },
          { path: '/projects', ...page(async () => (await import('./pages/projects/projects')).Projects) },
          { path: '/projects/:id', ...page(async () => (await import('./pages/projects/project')).ProjectPage) },
          { path: '/projects/:id/:task', ...page(async () => (await import('./pages/projects/task')).TaskPage) },
          { path: '/chat/:id?', ...page(async () => (await import('./pages/chat/chat')).ChatPage) },
          { path: '/mail/:folder?/:id?', ...page(async () => (await import('./pages/mail/mail')).MailPage) },
          { path: '/calendar/:view?/:day?', ...page(async () => (await import('./pages/calendar/calendar')).CalendarPage) },
          { path: '/files/:view?/:id?', ...page(async () => (await import('./pages/files/files')).FilesPage) },
          { path: '/documents', ...page(async () => (await import('./pages/documents/documents')).Documents) },
          { path: '/documents/:id', ...page(async () => (await import('./pages/documents/document')).DocumentPage) },
          { path: '/applications', ...page(async () => (await import('./pages/applications/applications')).Applications) },
          { path: '/applications/new', ...page(async () => (await import('./pages/applications/apply')).Apply) },
          { path: '/applications/:id', ...page(async () => (await import('./pages/applications/application')).ApplicationPage) },
          { path: '/applications/:id/edit', ...page(async () => (await import('./pages/applications/apply')).Apply) },
          { path: '/applications/:id/letter', ...page(async () => (await import('./pages/applications/letter')).ApplicationLetter) },
          { path: '/reports/:kind?', ...page(async () => (await import('./pages/reports/reports')).Reports) },
          { path: '/audit', ...page(async () => (await import('./pages/audit')).AuditLog) },
          { path: '/exams', element: <Navigate to="/exams/mine" replace /> },
          { path: '/exams/mine', ...page(async () => (await import('./pages/exams/mine')).MyExams) },
          { path: '/exams/mine/:id', ...page(async () => (await import('./pages/exams/intro')).ExamIntro) },
          { path: '/exams/mine/results/:tryId', ...page(async () => (await import('./pages/exams/result')).MyResult) },
          { path: '/exams/manage', ...page(async () => (await import('./pages/exams/manage')).ManageExams) },
          { path: '/exams/manage/new', ...page(async () => (await import('./pages/exams/edit')).ExamEdit) },
          { path: '/exams/manage/:id', ...page(async () => (await import('./pages/exams/report')).ExamReport) },
          { path: '/exams/manage/:id/edit', ...page(async () => (await import('./pages/exams/edit')).ExamEdit) },
          { path: '/exams/manage/:id/:tryId', ...page(async () => (await import('./pages/exams/result')).TheirResult) },
          { path: '/exams/questions', ...page(async () => (await import('./pages/exams/bank')).QuestionBank) },
          { path: '/products', ...page(async () => (await import('./pages/products/products')).Products) },
          { path: '/products/new', ...page(async () => (await import('./pages/products/edit')).ProductEdit) },
          { path: '/products/bin', ...page(async () => (await import('./pages/products/bin')).ProductsBin) },
          { path: '/products/:id', ...page(async () => (await import('./pages/products/product')).ProductPage) },
          { path: '/products/:id/edit', ...page(async () => (await import('./pages/products/edit')).ProductEdit) },
          { path: '/invoices', ...page(async () => (await import('./pages/invoices/invoices')).Invoices) },
          { path: '/invoices/new', ...page(async () => (await import('./pages/invoices/edit')).InvoiceEdit) },
          { path: '/invoices/:id', ...page(async () => (await import('./pages/invoices/invoice')).InvoicePage) },
          { path: '/invoices/:id/edit', ...page(async () => (await import('./pages/invoices/edit')).InvoiceEdit) },
          { path: '/orders', ...page(async () => (await import('./pages/orders')).Orders) },
          ...(Object.keys(sections) as Section[]).map((s) => ({ path: `/${sections[s].path}/:slug`, lazy: () => docs(s) })),
          {
            path: '/widgets/:slug',
            lazy: async () => {
              const { WidgetsPage, loader } = await import('./pages/widgets/page')
              return { Component: WidgetsPage, loader }
            },
          },
          { path: '/guide/:slug', ...page(async () => (await import('./pages/guide/guide')).Guide) },
          { path: '/theme', ...page(async () => (await import('./pages/theme')).ThemeMaker) },
          { path: '/icons', ...page(async () => (await import('./pages/icons')).Icons) },
          { path: '/profile', ...page(async () => (await import('./pages/more/profile')).Profile) },
          { path: '/profile/:name', ...page(async () => (await import('./pages/more/profile')).Profile) },
          { path: '/settings/team', element: <Navigate to="/team" replace /> },
          {
            path: '/settings',
            ...page(async () => (await import('./pages/settings/frame')).SettingsFrame),
            children: settingsPages.map(({ slug }) => ({ path: slug, ...page(async () => (await import('./pages/settings/pages')).pages[slug]) })),
          },
          { path: '/notifications/:view?', ...page(async () => (await import('./pages/notifications')).NotificationsPage) },
          { path: '/activity', ...page(async () => (await import('./pages/more/activity')).Activity) },
          { path: '/invoice', ...page(async () => (await import('./pages/invoices/invoice')).InvoicePage) },
          { path: '/pricing', ...page(async () => (await import('./pages/more/pricing')).Pricing) },
          { path: '/help', ...page(async () => (await import('./pages/more/help')).Help) },
          { path: '/onboarding', ...page(async () => (await import('./pages/more/onboarding')).Onboarding) },
          { path: '/errors', ...page(async () => (await import('./pages/more/errors')).ErrorPages) },
          { path: '/breaks', ...page(async () => (await import('./pages/more/breaks')).Breaks) },
          { path: '/blank', ...plain('Blank') },
          { path: '/levels/:level', ...page(async () => (await import('./pages/level')).LevelPage) },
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
      // Outside the shell, so nothing pulls people away while the clock runs.
      { path: '/exams/mine/:id/take', ...page(async () => (await import('./pages/exams/take')).TakeExam) },
      { path: '/landing/company', ...page(async () => (await import('./pages/landing/company')).CompanyLanding) },
      { path: '/landing/shop', ...page(async () => (await import('./pages/landing/shop')).ShopLanding) },
      { path: '/landing/app', ...page(async () => (await import('./pages/landing/app')).AppLanding) },
      { path: '/coming-soon', ...plain('ComingSoon') },
      { path: '/maintenance', ...plain('Maintenance') },
      { path: '/403', ...plain('NoAccess') },
      { path: '/410', ...plain('LinkExpired') },
      { path: '/429', ...plain('TooMany') },
      { path: '/500', ...plain('Broken') },
      { path: '/offline', ...plain('Offline') },
      { path: '*', ...plain('NotFound') },
    ],
  },
]
