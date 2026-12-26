import type { ComponentType } from 'react'

/** Every file in this folder with a default export is a page. It gets its address and menu name from the file name. */
const files = import.meta.glob<ComponentType>('./*.tsx', { import: 'default' })

const words = (slug: string) => slug.charAt(0).toUpperCase() + slug.slice(1).replaceAll('-', ' ')

export const experiments = Object.entries(files).map(([path, load]) => {
  const slug = path.slice(2, -4)
  return { slug, name: words(slug), load }
})
