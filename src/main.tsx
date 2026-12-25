import { type ReactNode, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { SettingsProvider, useSettings } from './lib/settings'
import { routes } from './routes'
import './styles.css'
import { CenterAlerts } from './ui/center-alert'
import { ToastProvider } from './ui/toast'
import { TooltipProvider } from './ui/tooltip'

// The one-file preview has no server, so it keeps the current page in memory.
const router = import.meta.env.MODE === 'preview' ? createMemoryRouter(routes) : createBrowserRouter(routes)

const Messages = ({ children }: { children: ReactNode }) => <ToastProvider spot={useSettings()[0].messages}>{children}</ToastProvider>

createRoot(document.getElementById('root') as HTMLElement).render(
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
