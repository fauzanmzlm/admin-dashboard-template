import { Link } from 'react-router'
import { Tile, tiles } from '@/demo/tiles'
import { Button } from '@/ui/button'

export function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-3 p-6 text-center">
      {/* A tile wall with one missing. */}
      <div className="mb-5 grid grid-cols-3 overflow-hidden" style={{ background: tiles.alfama.ground }} aria-hidden>
        {Array.from({ length: 9 }, (_, i) =>
          i === 4 ? <span key={i} className="size-16 bg-fill" /> : <Tile key={i} bare id="alfama" size={64} turn={(i % 3) % 2} />,
        )}
      </div>
      <h1>This page isn't here</h1>
      <p className="max-w-xs text-ink-2">The link may be old, or the address may have a typo.</p>
      <Button nativeButton={false} render={<Link to="/" />} className="mt-3">Go to the dashboard</Button>
    </main>
  )
}
