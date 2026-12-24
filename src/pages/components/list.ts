export const components = [
  { slug: 'button', name: 'Button', intro: 'Starts an action. Use one primary button on each screen.' },
  { slug: 'text-field', name: 'Text field', intro: 'Takes a line of text, with its label, hint and error kept together.' },
  { slug: 'select', name: 'Select', intro: 'Picks one from a short list. Type a letter to jump to a match.' },
  { slug: 'checkbox', name: 'Checkbox', intro: 'Turns options on, one by one or all together.' },
  { slug: 'switch', name: 'Switch', intro: 'Turns a setting on or off straight away, with no save button.' },
  { slug: 'dialog', name: 'Dialog', intro: 'Asks for something before carrying on. It slides up from the bottom on phones.' },
  { slug: 'menu', name: 'Dropdown menu', intro: 'Holds a list of actions, with groups, ticks and nested menus.' },
  { slug: 'tabs', name: 'Tabs', intro: 'Switches between views of the same thing.' },
  { slug: 'tooltip', name: 'Tooltip', intro: 'Names an icon when you point at it or reach it with the keyboard.' },
  { slug: 'toast', name: 'Toast', intro: 'Confirms what just happened, with a way to undo it.' },
] as const
export type Slug = (typeof components)[number]['slug']
