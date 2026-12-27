# Your app

The starter version: the menu, sign-in screens, settings, one home page, one list, and every component, without the demo pages.

```sh
npm install
npm run dev
```

Any email and an 8-character password will sign you in until you connect your own service.

## First changes

1. **Name and logo:** `src/brand.tsx`, and the title and icon in `index.html`.
2. **Colours, font and corners:** open Theme maker in the menu, then paste what it gives you into `src/theme.ts`.
3. **Menu:** `src/shell/nav.ts`.
4. **Language and state:** `src/malaysia.ts` holds the language people start with, your state and the SST rates. Put every text in `tr()`, and its translations in `src/languages`. `npm run words` lists the texts without one.
5. **Pages:** add a file in `src/pages`, then a line in `src/routes.tsx` and one in the menu. `src/pages/people.tsx` is a full list to copy from.
6. **Real data:** set `VITE_API_URL` in `.env.local`. The paths and the shape of each answer are in `src/demo/api.ts`.
7. **Sign in:** swap each `wait()` in `src/pages/auth/screens.tsx` for your own service, and `src/lib/session.ts` for its answer.

The full version shows every component with code to copy, and its Guide explains each step.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app while you work on it |
| `npm run build` | Checks types and builds the app into `dist` |
| `npm run lint` | Checks code style |
| `npm run test:e2e` | Runs the browser tests against the last build |
