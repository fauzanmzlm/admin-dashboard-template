# Metadata admin template

A React and TypeScript admin template built around one made-up company, a tile maker called Metadata.

## Start

You need Node 22.22 or newer.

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
| `npm run starter` | Makes the starter version, without the demo pages |
| `npm run licences` | Lists every package and its licence, and warns about any that limit resale |

## Make it yours

The **Guide** in the menu explains each step, with code to copy. In short:

- **Name and logo:** `src/brand.tsx`, and the title and icon in `index.html`.
- **Colours, font, corners and spacing:** choose them on the theme maker page, then paste the result into `src/theme.ts`. `mood: 'soft'` gives pastels, and `mood: 'quiet'` keeps everything white and grey.
- **Button and field heights:** three sizes at the top of `src/styles.css`, `--small`, `--medium` and `--large`. Medium is the usual one, and is a little taller on phones.
- **Menu:** `src/shell/nav.ts`. Nest `children` as deep as you need.
- **Real data:** set `VITE_API_URL`. `src/demo/api.ts` lists the paths your server should answer.
- **Sign in:** connect your own service in `src/pages/auth/screens.tsx`, in place of each `wait()`. The demo accepts any valid entry, and the code 482913.
- **Language and state:** the template is made for Malaysia, in Bahasa Melayu and English. `src/malaysia.ts` holds the first language, your state (for weekends and holidays) and the SST rates. Words live in `src/languages`, and `npm run words` lists the ones without a translation. Ask a native speaker to read the Malay before you launch.
- **Roles:** `src/access.ts` lists the parts of the app and what each role can do. Your server has to check the same.
- **Assistant:** set `VITE_API_URL` and answer `POST /assistant`. The guide shows the format. Keep your AI key on the server.
- **Start clean:** `npm run starter` makes a version without the demo pages, in `dist-starter`.

Components live in `src/ui`, and their pages in `src/pages/docs`. To add a page, put its name in `list.ts` and add a file with the same slug. Each example's code is cut from that file, so what people copy is what runs.

Widgets live in `src/widgets`, one per file, ready to place on any dashboard. Their pages are in `src/pages/widgets`.

Charts live in `src/ui/charts`. Each takes `tools` for a menu that fills the window and saves a picture or the numbers. The picture is drawn in the browser, so nothing leaves it.

Landing pages live in `src/pages/landing` and share one header and footer in `frame.tsx`. The rooms and tiles are drawn in code, so there are no photos to license.

**Experiment** in the menu is a place to try things. Each file in `src/pages/experiment` becomes a page by itself, named after the file. Delete the folder, and its lines in `src/routes.tsx` and `src/shell/nav.ts`, before you launch.

## Browsers

The browser tests run in Chrome. Every page was also opened in Firefox 162 and in WebKitGTK 2.52, which uses the engine behind Safari. Try it on a real Mac and iPhone before you launch.

## Before you go live

- **Applications and the audit log:** the steps and the lines live in the browser. Check the rules in `src/lib/approvals.ts` again on your server, and write the log there.
- **MyDigital ID:** the button is a design until your server is connected.
- **Card forms:** the two in `src/widgets` and the checkout under Forms are demos. They check what is typed and send nothing. Use your payment provider's own card fields instead, so card numbers never reach your server.
- **Malaysia:** FPX, DuitNow QR, e-wallets and MyInvois are designs that send nothing. Connect your payment provider and the tax office's service on your server. Check SST rates and the public holidays in `src/lib/malaysia.ts` each year.
- **Exams:** right answers, the clock and the marking all live in the browser, so anyone who looks can find them. For real exams, send the questions without `right` and `model`, and run `mark` from `src/lib/exam.ts` on your server.
- **Word and PDF:** `addOns={[importWord(), exportWord(), exportPdf(), changeCase()]}` works on `Editor` and `ReviewEditor`. Files are read and made in the browser, so nothing is uploaded. `importWord({ savePicture })` puts the pictures of a Word file on your server; without it they are kept inside the text, which makes it large. Clean the HTML on your server too before you show it to others.
- **Documents:** save the text, comments and versions that `ReviewEditor` hands to `onChange`, and check on your server who may accept a change. Who can do what is only a matter of buttons in the browser. Clean HTML before you show it outside the editor. Two people can't type in the same document at once. For that, add a collaboration server such as Yjs.
- **Tables:** `DataTable` filters, sorts and pages in the browser, which is fine for a few thousand rows. For more, send the filters to your server; they are plain data. Save what `onViews` gives you with the person's account. The rules people write are plain data too, in `src/lib/rules.ts`.
- **Coloured cells:** add `paint` to a column, such as `paint: byAmount()`. The five ways are in `src/lib/paint.ts`. `stats` and `spread` sum up a column from the rows in the browser, so work them out on your server when you page there.
- **Imports:** `ImportWindow` checks each row in the browser. Check them again on your server.
- **Companies:** list them in `src/brand.tsx`. `useCompany()` in `src/shell/company.tsx` gives the one in use, so send its id with your calls. With one company, the switch is hidden.
- **Uploads and codes:** the examples under Forms pretend to send files and check codes. Connect your own server, and check every answer there again.
- **Half-finished forms:** `useDraft` keeps answers in the browser, where anyone who uses the device can read them. Never use it for passwords or card numbers.
- **Address search:** the demo knows seven addresses. Pass your own service to `find`.
- **Maps:** the outlines come from Natural Earth, which is public domain. `scripts/make-maps.mjs` draws them again if you need another area. Borders follow Natural Earth's own choices, so check them for the countries you sell in.
