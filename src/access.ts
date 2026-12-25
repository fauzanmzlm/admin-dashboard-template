import type { Area, Role } from '@/lib/access'

/**
 * The parts of the app that a role can open. Pages that are not listed are open to everyone.
 * List only the actions that the part really has, and ask `can` before you show their buttons.
 */
export const areas: Area[] = [
  { id: 'sales', name: 'Sales dashboard', group: 'Dashboards', pages: ['/sales'], actions: ['see'] },
  { id: 'finance', name: 'Finance dashboard', group: 'Dashboards', pages: ['/finance'], actions: ['see'] },
  { id: 'orders', name: 'Orders', group: 'Shop', pages: ['/orders'], actions: ['see', 'change'] },
  { id: 'invoices', name: 'Invoices', group: 'Shop', pages: ['/invoices', '/invoice'], actions: ['see', 'add', 'change', 'delete'], forms: { add: '/invoices/new', change: '/invoices/:id/edit' } },
  { id: 'products', name: 'Products', group: 'Shop', pages: ['/products'], actions: ['see', 'add', 'change', 'delete'], forms: { add: '/products/new', change: '/products/:id/edit', delete: '/products/bin' } },
  { id: 'customers', name: 'Customers', group: 'Shop', pages: ['/customers'], actions: ['see', 'add', 'change'] },
  { id: 'assistant', name: 'Assistant', group: 'Apps', pages: ['/assistant'], actions: ['see'] },
  { id: 'projects', name: 'Projects', group: 'Apps', pages: ['/projects'], actions: ['see', 'add', 'change', 'delete'] },
  { id: 'chat', name: 'Chat', group: 'Apps', pages: ['/chat'], actions: ['see'] },
  { id: 'mail', name: 'Mail', group: 'Apps', pages: ['/mail'], actions: ['see'] },
  { id: 'calendar', name: 'Calendar', group: 'Apps', pages: ['/calendar'], actions: ['see'] },
  { id: 'files', name: 'Files', group: 'Apps', pages: ['/files'], actions: ['see'] },
  { id: 'documents', name: 'Documents', group: 'Apps', pages: ['/documents'], actions: ['see'] },
  { id: 'exams', name: 'Everyone’s exams', group: 'Apps', pages: ['/exams/manage', '/exams/questions'], actions: ['see'] },
  { id: 'people', name: 'People', group: 'Account', pages: ['/team'], actions: ['see', 'add', 'change', 'delete'] },
  { id: 'roles', name: 'Roles', group: 'Account', pages: ['/team/roles'], actions: ['see', 'change'] },
  { id: 'use', name: 'Assistant cost', group: 'Account', pages: ['/assistant/use'], actions: ['see', 'change'] },
  { id: 'billing', name: 'Billing', group: 'Account', pages: ['/settings/billing'], actions: ['see'] },
]

/** The roles to begin with. People can change them and add their own. */
export const startRoles: Role[] = [
  { id: 'owner', name: 'Owner', about: 'Everything, also billing and closing the account.', all: true, rights: {} },
  {
    id: 'manager', name: 'Manager', about: 'Runs the shop and the team.',
    rights: {
      sales: ['see'], finance: ['see'], orders: ['see', 'change'], invoices: ['see', 'add', 'change', 'delete'], products: ['see', 'add', 'change', 'delete'], customers: ['see', 'add', 'change'],
      assistant: ['see'], projects: ['see', 'add', 'change', 'delete'], chat: ['see'], mail: ['see'], calendar: ['see'], files: ['see'], documents: ['see'], exams: ['see'], people: ['see', 'add', 'change'], roles: ['see'], use: ['see'],
    },
  },
  {
    id: 'maker', name: 'Maker', about: 'Plans firings and moves orders along.',
    rights: { orders: ['see', 'change'], products: ['see', 'change'], assistant: ['see'], projects: ['see', 'add', 'change'], chat: ['see'], calendar: ['see'], files: ['see'], documents: ['see'], people: ['see'] },
  },
  {
    id: 'viewer', name: 'Viewer', about: 'Looks at the shop and changes nothing.',
    rights: { sales: ['see'], orders: ['see'], products: ['see'], customers: ['see'], projects: ['see'], calendar: ['see'], files: ['see'], people: ['see'] },
  },
]
