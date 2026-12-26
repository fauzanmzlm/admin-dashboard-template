import { ArrowClockwiseIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useRouteError } from 'react-router'
import { tr } from '@/lib/i18n'
import { useOnline } from '@/lib/online'
import { Button, LinkButton } from '@/ui/button'
import { CopyCode } from '@/ui/copy-code'

/** The file of a page could not be downloaded: no connection, or a newer version is online. */
const missing = (error: unknown) => error instanceof Error && /dynamically imported|module script|Importing|preload CSS|Failed to fetch/i.test(error.message)

function Words({ full }: { full?: boolean }) {
  const error = useRouteError()
  const lost = missing(error)
  const online = useOnline()
  const [cut] = useState(!online)
  // It was the connection, and that is back.
  useEffect(() => {
    if (lost && cut && online) location.reload()
  }, [lost, cut, online])
  const here = useLocation()
  const go = useNavigate()
  const [open, setOpen] = useState(false)
  // A page that broke can start again in place. A missing file needs a fresh copy of the app.
  const again = () => (lost ? location.reload() : void go(here.pathname + here.search, { replace: true, state: here.state as unknown }))
  const details = `${here.pathname}\n${error instanceof Error ? `${error.name}: ${error.message}` : ''}`
  const Box = full ? 'main' : 'div'
  return (
    <Box className={full ? 'grid min-h-dvh place-content-center p-6' : 'grid min-h-[60vh] place-content-center py-10'}>
      <div role="alert" className="mx-auto max-w-md">
        <h1>{lost && !online ? tr('No internet connection') : lost ? tr('This page didn’t load') : tr('This page stopped working')}</h1>
        <p className="mt-2 text-ink-2">{lost && !online ? tr('Check your Wi-Fi or cable. This page opens by itself when the connection is back.') : lost ? tr('Check your connection, then try again. If the app was just updated, trying again gets the new version.') : tr('Something went wrong while showing it. The rest of the app still works.')}</p>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button onClick={again}><ArrowClockwiseIcon aria-hidden />{tr('Try again')}</Button>
        {/* A plain link, so it also works when the app itself is stuck. */}
        <LinkButton look="secondary" to="/" reloadDocument={full}>{tr('Go to the dashboard')}</LinkButton>
      </div>
      {error instanceof Error && !lost && (
        <div className="mt-6 max-w-md text-[0.8125rem] text-ink-2">
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded underline decoration-edge underline-offset-4 hover:text-ink">{tr('Details for support')}</button>
          {open && <div className="relative mt-2"><pre tabIndex={0} dir="ltr" className="max-h-40 overflow-auto rounded-lg bg-fill p-3 pe-12 font-mono text-xs whitespace-pre-wrap wrap-anywhere">{details}</pre><span className="absolute end-1.5 top-1.5"><CopyCode code={details} name={tr('the details')} /></span></div>}
        </div>
      )}
    </Box>
  )
}

/** Takes the place of a page that broke. The menu stays, so people can go somewhere else. */
export const PageError = () => <Words />
/** For when the menu itself is not there. */
export const AppError = () => <Words full />
