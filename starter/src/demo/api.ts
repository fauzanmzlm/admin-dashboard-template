import { figures, people, type Person, signUps } from './people'

/** Every path a screen can ask for with useData, and the shape of its answer. */
export type Api = {
  '/people': Person[]
  '/figures': typeof figures
  '/sign-ups': typeof signUps
}

/** What the template answers until you set VITE_API_URL. */
export const answers: Api = {
  '/people': people,
  '/figures': figures,
  '/sign-ups': signUps,
}
