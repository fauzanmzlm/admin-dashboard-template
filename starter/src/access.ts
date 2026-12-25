import type { Area, Role } from '@/lib/access'

/**
 * The parts of the app that a role can open. Pages that are not listed are open to everyone.
 * List only the actions that the part really has, and ask `can` before you show their buttons.
 */
export const areas: Area[] = [
  { id: 'list', name: 'People list', group: 'Work', pages: ['/people'], actions: ['see', 'add', 'delete'] },
  { id: 'people', name: 'Who can sign in', group: 'Account', pages: ['/team'], actions: ['see', 'add', 'change', 'delete'] },
  { id: 'roles', name: 'Roles', group: 'Account', pages: ['/team/roles'], actions: ['see', 'change'] },
  { id: 'audit', name: 'Audit log', group: 'Account', pages: ['/audit'], actions: ['see'] },
  { id: 'billing', name: 'Billing', group: 'Account', pages: ['/settings/billing'], actions: ['see'] },
]

/** The roles to begin with. People can change them and add their own. */
export const startRoles: Role[] = [
  { id: 'owner', name: 'Owner', about: 'Everything, also billing and closing the account.', all: true, rights: {} },
  { id: 'manager', name: 'Manager', about: 'Invites people and gives them a role.', rights: { list: ['see', 'add', 'delete'], people: ['see', 'add', 'change'], roles: ['see'], audit: ['see'] } },
  { id: 'member', name: 'Member', about: 'Does the daily work.', rights: { list: ['see', 'add'], people: ['see'] } },
  { id: 'viewer', name: 'Viewer', about: 'Looks at everything and changes nothing.', rights: { list: ['see'] } },
]
