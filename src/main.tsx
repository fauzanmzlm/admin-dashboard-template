import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { SettingsProvider } from './lib/settings'
import { routes } from './routes'
import './styles.css'
import { ToastProvider } from './ui/toast'
import { TooltipProvider } from './ui/tooltip'

// The one-file preview has no server, so it keeps the current page in memory.
const router = import.meta.env.MODE === 'preview' ? createMemoryRouter(routes) : createBrowserRouter(routes)

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SettingsProvider>
      <TooltipProvider>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </TooltipProvider>
    </SettingsProvider>
  </StrictMode>,
)
