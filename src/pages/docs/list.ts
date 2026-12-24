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
  { slug: 'layouts', name: 'Layouts', intro: 'Four ways to set out a form, from one field to a settings page.' },
  { slug: 'validation', name: 'Validation', intro: 'Check answers kindly: at the right time, and with a way to fix them.' },
  { slug: 'step-by-step', name: 'Step by step', intro: 'Split a long form into short parts, with a check at the end.' },
  { slug: 'text-field', name: 'Text field', intro: 'Take a line of text, with its label, hint and error kept together.' },
  { slug: 'text-area', name: 'Text area', intro: 'Take a longer answer. It grows with the text.' },
  { slug: 'formatted', name: 'Formatted', intro: 'Add the spaces and commas to phone numbers, prices and bank accounts while people type.' },
  { slug: 'stepper', name: 'Stepper', intro: 'Nudge a number up or down, or type it.' },
  { slug: 'one-time-code', name: 'One-time code', intro: 'Take the short code sent to a phone or an email address.' },
  { slug: 'select', name: 'Select', intro: 'Pick one from a short list. Type a letter to jump to a match.' },
  { slug: 'search-select', name: 'Search select', intro: 'Type to find one, or several, in a long list.' },
  { slug: 'select2', name: 'Select2', intro: 'Search, group, load from a server and add your own, all in one select.' },
  { slug: 'tags', name: 'Tags', intro: 'Collect words that people make up themselves.' },
  { slug: 'radio', name: 'Radio', intro: 'Pick one with every choice in view, as dots, rows, chips or colours.' },
  { slug: 'checkbox', name: 'Checkbox', intro: 'Turn options on, one by one or all together.' },
  { slug: 'switch', name: 'Switch', intro: 'Turn a setting on or off straight away, with no save button.' },
  { slug: 'slider', name: 'Slider', intro: 'Choose a value or a range by dragging, or with the arrow keys.' },
  { slug: 'date-picker', name: 'Date picker', intro: 'Type a date or pick it from a calendar, one day or a range.' },
  { slug: 'month-and-year', name: 'Month and year', intro: 'Choose a week, a month, a quarter or a year, or several in a row.' },
  { slug: 'time-picker', name: 'Time picker', intro: 'Type a time or pick it from a list, on its own or with a date.' },
  { slug: 'file-upload', name: 'File upload', intro: 'Drop files or choose them, and see each one arrive.' },
]

export const tables: Entry[] = [
  { slug: 'basic', name: 'Basic tables', intro: 'Rows and columns with clear spacing, totals and states.' },
  { slug: 'data-table', name: 'Data table', intro: 'Search, sort, filter, select and export, from one list of columns.' },
  { slug: 'columns', name: 'Column tools', intro: 'Let people resize columns, pin them to a side, or hide them.' },
  { slug: 'editable', name: 'Editable cells', intro: 'Change values in place, with the keyboard moving between them.' },
  { slug: 'grouped', name: 'Grouped rows', intro: 'Gather rows under a total, or open one to see its details.' },
  { slug: 'large', name: '100,000 rows', intro: 'Scroll and search a very long list without a wait.' },
]

export const charts: Entry[] = [
  { slug: 'bar', name: 'Bar', intro: 'Compare amounts, side by side or lying down for long names.' },
  { slug: 'stacked', name: 'Stacked bar', intro: 'Show a total and what it is made of.' },
  { slug: 'line', name: 'Line', intro: 'Follow a value over time, or compare a few.' },
  { slug: 'area', name: 'Area', intro: 'A line with weight, for amounts that add up.' },
  { slug: 'combined', name: 'Combined', intro: 'Bars and a line together, when they share a unit.' },
  { slug: 'donut', name: 'Donut', intro: 'Parts of one whole, with the total in the middle.' },
  { slug: 'radar', name: 'Radar', intro: 'Compare the shape of two things over the same scores.' },
  { slug: 'gauge', name: 'Gauge', intro: 'One value on a fixed scale, with its limit marked.' },
  { slug: 'scatter', name: 'Scatter', intro: 'See whether two values move together.' },
  { slug: 'heatmap', name: 'Heatmap', intro: 'A table where darker means more.' },
  { slug: 'year', name: 'Year at a glance', intro: 'One square for every day of the year.' },
  { slug: 'flow', name: 'Flow', intro: 'Follow an amount from where it starts to where it ends.' },
]

export const maps: Entry[] = [
  { slug: 'markers', name: 'Markers', intro: 'Pins with details, beside a list of the same places.' },
  { slug: 'clusters', name: 'Clusters', intro: 'Many places joined into counts that open as you zoom.' },
  { slug: 'route', name: 'Route', intro: 'Follow a delivery along its way, stop by stop.' },
  { slug: 'regions', name: 'Regions', intro: 'Colour whole countries by a number or a choice.' },
]

export const advanced: Entry[] = [
  { slug: 'command', name: 'Quick search', intro: 'Find any page or action by typing.' },
  { slug: 'lightbox', name: 'Lightbox', intro: 'Pictures on a full screen, with zoom.' },
  { slug: 'tree', name: 'Tree', intro: 'Folders in folders, as deep as you need.' },
  { slug: 'timeline', name: 'Timeline', intro: 'What happened, in order.' },
  { slug: 'steps', name: 'Steps', intro: 'Where someone is in a short job.' },
  { slug: 'tour', name: 'Tour', intro: 'Point at new things, one at a time.' },
  { slug: 'panes', name: 'Resizable areas', intro: 'Two areas with a line between them to drag.' },
  { slug: 'sortable', name: 'Sortable list', intro: 'Let people put things in their own order.' },
  { slug: 'board', name: 'Task board', intro: 'Cards that move through a few stages.' },
  { slug: 'schedule', name: 'Week schedule', intro: 'Plans by day and hour, side by side when they clash.' },
  { slug: 'editor', name: 'Text editor', intro: 'Writing with headings, lists, links and quotes.' },
  { slug: 'code', name: 'Code block', intro: 'Coloured code with line numbers and a copy button.' },
  { slug: 'notices', name: 'Notification centre', intro: 'What happened while someone was away.' },
  { slug: 'hold', name: 'Hold to confirm', intro: 'A button that needs a moment, so slips do nothing.' },
]

/** Every part of the menu that uses the shared page layout. The key is its folder, and `path` its address. */
export const sections = {
  base: { name: 'Base UI', path: 'ui', entries: base },
  forms: { name: 'Forms', path: 'forms', entries: forms },
  tables: { name: 'Tables', path: 'tables', entries: tables },
  charts: { name: 'Charts', path: 'charts', entries: charts },
  maps: { name: 'Maps', path: 'maps', entries: maps },
  advanced: { name: 'Advanced UI', path: 'advanced', entries: advanced },
}
export type Section = keyof typeof sections
