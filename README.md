# Azulo admin template

A React and TypeScript admin template built around one made-up company, a tile maker called Azulo.

## Start

```sh
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Checks types and builds the app into `dist` |
| `npm run build:preview` | Builds one HTML file that opens without a server |
| `npm test` | Runs the logic tests |
| `npm run test:e2e` | Runs the browser tests against the last build. Set `CHROME_PATH` to use your own Chrome. |
| `npm run lint` | Checks code style |

## Make it yours

- **Colours and theme:** the names at the top of `src/styles.css`, for light and dark.
- **Menu:** `src/shell/nav.ts`. Nest `children` as deep as you need.
- **Demo company:** `src/demo`. Replace the tiles, orders and firings with your own.
- **Real data:** set `VITE_API_URL`. Every screen reads through `src/lib/api.ts`, which lists the paths your server should answer.
- **Sign in:** connect your own service in `src/pages/sign-in.tsx`. The demo accepts any valid entry.

Components live in `src/ui`. Each has a page in the app with live controls and code to copy.
