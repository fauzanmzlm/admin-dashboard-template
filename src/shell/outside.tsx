import { Outlet } from 'react-router'
import { PageName } from '@/lib/page-name'
import { OfflineBar } from './offline-bar'

/** Pages without the menu, such as sign-in. */
export function Outside() {
  return <><OfflineBar /><Outlet /><PageName /></>
}
