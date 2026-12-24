import type { ComponentType } from 'react'
import { Mark } from '@/brand'

/** What sits beside the sign-in form. Swap it for your own picture. `start` counts the screens, if you want a different one on each. */
export const Side: ComponentType<{ start?: number }> = () => <div aria-hidden className="grid place-items-center bg-side max-lg:h-36"><Mark size={96} /></div>
