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
- **Real data:** set `VITE_API_URL`. The dashboard, orders and widgets read through `src/lib/api.ts`, which lists the paths your server should answer. The calendar changes only through `src/pages/calendar/events.ts`. Files change only through `src/pages/files/changes.ts`, where uploads are pretend until you connect your storage. Customers, chat and mail keep their data in small stores in `src/demo`, so changes last until the page reloads. Swap each `set` for a call to your server. The sales and finance dashboards, ready pages, settings, landing pages and component examples import their text and figures straight from `src/demo`.
- **Sign in:** connect your own service in `src/pages/auth/screens.tsx`, in place of each `wait()`. The demo accepts any valid entry, and the code 482913.

Components live in `src/ui`, and their pages in `src/pages/docs`. To add a page, put its name in `list.ts` and add a file with the same slug. Each example's code is cut from that file, so what people copy is what runs.

Widgets live in `src/widgets`, one per file, ready to place on any dashboard. Their pages are in `src/pages/widgets`.

Landing pages live in `src/pages/landing` and share one header and footer in `frame.tsx`. The rooms and tiles are drawn in code, so there are no photos to license.

## Browsers

The browser tests run in Chrome. Every page was also opened in Firefox 162 and in WebKitGTK 2.52, which uses the engine behind Safari. Try it on a real Mac and iPhone before you launch.

## Before you go live

- **Card forms:** the two in `src/widgets` are demos. They check what is typed and send nothing. Use your payment provider's own card fields instead, so card numbers never reach your server.
- **Uploads and codes:** the examples under Forms pretend to send files and check codes. Connect your own server, and check every answer there again.
- **Maps:** the outlines come from Natural Earth, which is public domain. `scripts/make-maps.mjs` draws them again if you need another area. Borders follow Natural Earth's own choices, so check them for the countries you sell in.
