import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { brand } from '@/brand'

/** "Orders | Metadata". The app's own name is left out when the page's name has it already. */
export const fullName = (parts: string[]) => {
  const name = parts.join(' | ')
  return !name ? brand.name : name.includes(brand.name) ? name : `${name} | ${brand.name}`
}

/**
 * Names the browser tab after the page, and reads the name aloud when someone moves to another one.
 * Pages in the menu use their name there. Give nothing, and the page's own heading is used, also when it arrives later.
 */
export function PageName({ known = [] }: { known?: string[] }) {
  const { pathname } = useLocation()
  const [said, setSaid] = useState('')
  const last = useRef(pathname)
  const name = known.join(' | ')

  useEffect(() => {
    const write = () => {
      const heading = document.querySelector('h1')?.textContent?.trim()
      const next = fullName(name ? [name] : heading ? [heading] : [])
      // Writing the same name again would wake the observer for nothing.
      if (document.title !== next) document.title = next
    }
    write()
    if (name) return
    const watch = new MutationObserver(write)
    watch.observe(document.body, { childList: true, subtree: true, characterData: true })
    return () => watch.disconnect()
  }, [name, pathname])

  useEffect(() => {
    if (last.current === pathname) return
    last.current = pathname
    // A moment later, so a heading that is still on its way is in the name.
    const say = setTimeout(() => setSaid(document.title), 400)
    const hush = setTimeout(() => setSaid(''), 1600)
    return () => {
      clearTimeout(say)
      clearTimeout(hush)
    }
  }, [pathname])
  return <p aria-live="polite" className="sr-only">{said}</p>
}
