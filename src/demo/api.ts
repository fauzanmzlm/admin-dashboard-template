import { type CalendarEvent, events } from './calendar'
import * as data from './data'
import { type Entry, files } from './files'
import * as widgets from './widgets'

/** Every path a screen can ask for with useData, and the shape of its answer. */
export type Api = {
  '/orders': data.Order[]
  '/firings': data.Firing[]
  '/shipped': typeof data.shipped
  '/mix': typeof data.mix
  '/figures': typeof widgets.figures
  '/workshop': typeof widgets.workshop
  '/trends': typeof widgets.trends
  '/upcoming': typeof widgets.upcoming
  '/tasks': typeof widgets.tasks
  '/happenings': typeof widgets.happenings
  '/projects': typeof widgets.projects
  '/jobs': typeof widgets.jobs
  '/team': typeof widgets.team
  '/countries': typeof widgets.countries
  '/regions': typeof widgets.regions
  '/stock': typeof widgets.stock
  '/busy': typeof widgets.busy
  '/sellers': typeof widgets.sellers
  '/files': Entry[]
  '/events': CalendarEvent[]
}

/** What the template answers until you set VITE_API_URL. */
export const answers: Api = {
  '/orders': data.orders, '/firings': data.firings, '/shipped': data.shipped, '/mix': data.mix,
  '/figures': widgets.figures,
  '/workshop': widgets.workshop,
  '/trends': widgets.trends,
  '/upcoming': widgets.upcoming,
  '/tasks': widgets.tasks,
  '/happenings': widgets.happenings,
  '/projects': widgets.projects,
  '/jobs': widgets.jobs,
  '/team': widgets.team,
  '/countries': widgets.countries,
  '/regions': widgets.regions,
  '/stock': widgets.stock,
  '/busy': widgets.busy,
  '/sellers': widgets.sellers,
  '/files': files,
  '/events': events,
}
