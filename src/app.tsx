// Local names for the demo. It comes first, so the demo data is made with them.
import './demo/names'
import { type ReactNode, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { inWindow } from './lib/i18n'
import { SettingsProvider, useSettings } from './lib/settings'
import { routes } from './routes'
import './styles.css'
import { CenterAlerts } from './ui/center-alert'
import { ToastProvider } from './ui/toast'
import { TooltipProvider } from './ui/tooltip'

// The one-file preview has no server, so it keeps the current page in memory.
// The window keeps it too, so changing the language brings people back to where they were.
const inOneFile = import.meta.env.MODE === 'preview'
const router = inOneFile ? createMemoryRouter(routes, { initialEntries: [inWindow.get().page ?? '/'] }) : createBrowserRouter(routes)
if (inOneFile) router.subscribe(({ location: l }) => inWindow.set({ page: l.pathname + l.search }))

const Messages = ({ children }: { children: ReactNode }) => <ToastProvider spot={useSettings()[0].messages}>{children}</ToastProvider>

export const start = () => createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SettingsProvider>
      <TooltipProvider>
        <Messages>
          <RouterProvider router={router} />
          <CenterAlerts />
        </Messages>
      </TooltipProvider>
    </SettingsProvider>
  </StrictMode>,
)
