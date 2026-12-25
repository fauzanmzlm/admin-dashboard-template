import { Outlet } from 'react-router'
import { PageName } from '@/lib/page-name'

/** Pages without the menu, such as sign-in. */
export function Outside() {
  return <><Outlet /><PageName /></>
}
