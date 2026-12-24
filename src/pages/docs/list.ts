export type Entry = { slug: string; name: string; intro: string }

export const base: Entry[] = [
  { slug: 'alerts', name: 'Alerts', intro: 'Tell people something they need to know, right where it matters.' },
  { slug: 'badges', name: 'Badges', intro: 'Show a status, a count or a label in a small space.' },
  { slug: 'buttons', name: 'Buttons', intro: 'Start an action. Use one primary button on each screen.' },
  { slug: 'colors', name: 'Colors', intro: 'Every colour in the theme, in light and dark. Change them in one file and the whole template follows.' },
  { slug: 'cards', name: 'Cards', intro: 'Hold one thing, such as a tile, an order or a customer.' },
  { slug: 'carousel', name: 'Carousel', intro: 'Show a set of pictures one after another. It only moves when someone moves it.' },
  { slug: 'dropdowns', name: 'Dropdowns', intro: 'Hold a list of actions, with icons, ticks and nested menus.' },
  { slug: 'grid', name: 'Grid', intro: 'Line up content in columns that change with the screen.' },
  { slug: 'images', name: 'Images', intro: 'Pictures and avatars, with a plan for when they fail to load.' },
  { slug: 'tabs', name: 'Tabs', intro: 'Switch between views of the same thing.' },
  { slug: 'accordion', name: 'Accordion & Collapse', intro: 'Keep detail folded away until someone wants it.' },
  { slug: 'modals', name: 'Modals', intro: 'Ask for something before carrying on. They slide up from the bottom on phones.' },
  { slug: 'offcanvas', name: 'Offcanvas', intro: 'Slide a panel in from any side, without leaving the page.' },
  { slug: 'placeholders', name: 'Placeholders', intro: 'Hold the shape of the page while its content loads.' },
  { slug: 'progress', name: 'Progress', intro: 'Show how far along something is.' },
  { slug: 'notifications', name: 'Notifications', intro: 'Confirm what just happened, with a way to undo it.' },
  { slug: 'media-object', name: 'Media object', intro: 'Put a picture beside text. It is the base of comments, messages and activity.' },
  { slug: 'embed-video', name: 'Embed Video', intro: 'Play your own files, or videos from YouTube and Vimeo.' },
  { slug: 'typography', name: 'Typography', intro: 'Mona Sans, with one calm scale for headings, text and numbers.' },
  { slug: 'lists', name: 'Lists', intro: 'Set out items in order, in pairs or for choosing.' },
  { slug: 'links', name: 'Links', intro: 'Take people somewhere. For doing something, use a button.' },
  { slug: 'general', name: 'General', intro: 'The small parts: tooltip, popover, breadcrumb, pages, spinner, divider, keys and empty states.' },
  { slug: 'ribbons', name: 'Ribbons', intro: 'Mark the one tile in a set that people should notice.' },
  { slug: 'utilities', name: 'Utilities', intro: 'The Tailwind classes this template uses most, each shown doing its job.' },
]

export const forms: Entry[] = [
  { slug: 'text-field', name: 'Text field', intro: 'Take a line of text, with its label, hint and error kept together.' },
  { slug: 'select', name: 'Select', intro: 'Pick one from a short list. Type a letter to jump to a match.' },
  { slug: 'checkbox', name: 'Checkbox', intro: 'Turn options on, one by one or all together.' },
  { slug: 'switch', name: 'Switch', intro: 'Turn a setting on or off straight away, with no save button.' },
]
