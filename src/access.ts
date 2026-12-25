import type { Area, Role } from '@/lib/access'
import { tr } from '@/lib/i18n'

/**
 * The parts of the app that a role can open. Pages that are not listed are open to everyone.
 * List only the actions that the part really has, and ask `can` before you show their buttons.
 */
export const areas: Area[] = [
  { id: 'sales', name: tr('Sales dashboard'), group: tr('Dashboards'), pages: ['/sales'], actions: ['see'] },
  { id: 'finance', name: tr('Finance dashboard'), group: tr('Dashboards'), pages: ['/finance'], actions: ['see'] },
  { id: 'orders', name: tr('Orders'), group: tr('Shop'), pages: ['/orders'], actions: ['see', 'change'] },
  { id: 'invoices', name: tr('Invoices'), group: tr('Shop'), pages: ['/invoices', '/invoice'], actions: ['see', 'add', 'change', 'delete'], forms: { add: '/invoices/new', change: '/invoices/:id/edit' } },
  { id: 'products', name: tr('Products'), group: tr('Shop'), pages: ['/products'], actions: ['see', 'add', 'change', 'delete'], forms: { add: '/products/new', change: '/products/:id/edit', delete: '/products/bin' } },
  { id: 'customers', name: tr('Customers'), group: tr('Shop'), pages: ['/customers'], actions: ['see', 'add', 'change'] },
  { id: 'assistant', name: tr('Assistant'), group: tr('Apps'), pages: ['/assistant'], actions: ['see'] },
  { id: 'projects', name: tr('Projects'), group: tr('Apps'), pages: ['/projects'], actions: ['see', 'add', 'change', 'delete'] },
  { id: 'chat', name: tr('Chat'), group: tr('Apps'), pages: ['/chat'], actions: ['see'] },
  { id: 'mail', name: tr('Mail'), group: tr('Apps'), pages: ['/mail'], actions: ['see'] },
  { id: 'calendar', name: tr('Calendar'), group: tr('Apps'), pages: ['/calendar'], actions: ['see'] },
  { id: 'files', name: tr('Files'), group: tr('Apps'), pages: ['/files'], actions: ['see'] },
  { id: 'documents', name: tr('Documents'), group: tr('Apps'), pages: ['/documents'], actions: ['see'] },
  // Everyone can apply and see their own. `change` is for the officers who check, and `approve` for the managers who decide.
  { id: 'applications', name: tr('Applications'), group: tr('Apps'), pages: ['/applications'], actions: ['see', 'add', 'change', 'approve'], forms: { add: '/applications/new' } },
  { id: 'reports', name: tr('Reports'), group: tr('Apps'), pages: ['/reports'], actions: ['see'] },
  { id: 'exams', name: tr('Everyone’s exams'), group: tr('Apps'), pages: ['/exams/manage', '/exams/questions'], actions: ['see'] },
  { id: 'people', name: tr('People'), group: tr('Account'), pages: ['/team'], actions: ['see', 'add', 'change', 'delete'] },
  { id: 'roles', name: tr('Roles'), group: tr('Account'), pages: ['/team/roles'], actions: ['see', 'change'] },
  { id: 'audit', name: tr('Audit log'), group: tr('Account'), pages: ['/audit'], actions: ['see'] },
  { id: 'use', name: tr('Assistant cost'), group: tr('Account'), pages: ['/assistant/use'], actions: ['see', 'change'] },
  { id: 'billing', name: tr('Billing'), group: tr('Account'), pages: ['/settings/billing'], actions: ['see'] },
]

/** The roles to begin with. People can change them and add their own. */
export const startRoles: Role[] = [
  { id: 'owner', name: tr('Owner'), about: tr('Everything, also billing and closing the account.'), all: true, rights: {} },
  {
    id: 'manager', name: tr('Manager'), about: tr('Runs the shop and the team.'),
    rights: {
      sales: ['see'], finance: ['see'], orders: ['see', 'change'], invoices: ['see', 'add', 'change', 'delete'], products: ['see', 'add', 'change', 'delete'], customers: ['see', 'add', 'change'],
      assistant: ['see'], projects: ['see', 'add', 'change', 'delete'], chat: ['see'], mail: ['see'], calendar: ['see'], files: ['see'], documents: ['see'], exams: ['see'], applications: ['see', 'add', 'change', 'approve'], reports: ['see'], audit: ['see'], people: ['see', 'add', 'change'], roles: ['see'], use: ['see'],
    },
  },
  {
    id: 'maker', name: tr('Maker'), about: tr('Plans firings and moves orders along.'),
    rights: { orders: ['see', 'change'], products: ['see', 'change'], assistant: ['see'], projects: ['see', 'add', 'change'], chat: ['see'], calendar: ['see'], files: ['see'], documents: ['see'], applications: ['see', 'add', 'change'], people: ['see'] },
  },
  {
    id: 'viewer', name: tr('Viewer'), about: tr('Looks at the shop and changes nothing.'),
    rights: { sales: ['see'], orders: ['see'], products: ['see'], customers: ['see'], projects: ['see'], applications: ['see', 'add'], calendar: ['see'], files: ['see'], people: ['see'] },
  },
]
