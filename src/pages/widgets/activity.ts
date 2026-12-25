import { tr } from '@/lib/i18n'
import { ActivityFeed } from '@/widgets/activity-feed'
import { JobOpenings } from '@/widgets/job-openings'
import { Offer } from '@/widgets/offer'
import { PeopleSearch } from '@/widgets/people-search'
import { PlanNotice } from '@/widgets/plan-notice'
import { ProjectProgress } from '@/widgets/project-progress'
import { Tasks } from '@/widgets/tasks'
import { Upcoming } from '@/widgets/upcoming'
import type { Widget } from './list'

export const widgets: Widget[] = [
  { Show: Upcoming, file: 'upcoming', name: tr('Coming up'), note: tr('The next few dates. For a whole month, use a calendar.'), span: 7 },
  { Show: Tasks, file: 'tasks', name: tr('My tasks'), note: tr('Tick things off, or type a new one and press Enter.'), span: 5 },
  { Show: ProjectProgress, file: 'project-progress', name: tr('Project progress'), note: tr('For work with a few clear stages.'), span: 12 },
  { Show: ActivityFeed, file: 'activity-feed', name: tr('Recent activity'), note: tr('Newest first. Keep it to things people would want to know.'), span: 5 },
  { Show: PeopleSearch, file: 'people-search', name: tr('People search'), note: tr('Finds people by name, job or city. Accents are optional.'), span: 7 },
  { Show: JobOpenings, file: 'job-openings', name: tr('Job openings'), note: tr('Shows the pay up front. Save one to come back to it.'), span: 12 },
  { Show: PlanNotice, file: 'plan-notice', name: tr('Plan notice'), note: tr('Says what stops working, and when. One button is enough.'), span: 6 },
  { Show: Offer, file: 'offer', name: tr('Offer'), note: tr('One offer at a time, with the real closing date.'), span: 6 },
]
