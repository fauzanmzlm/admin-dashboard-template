import { ArrowLeftIcon, ArrowRightIcon } from '@phosphor-icons/react'
import type { ComponentType, ReactNode } from 'react'
import { useParams } from 'react-router'
import brandSource from '../../../starter/src/brand.tsx?raw'
import peopleSource from '../../../starter/src/pages/people.tsx?raw'
import licences from '../../../THIRD-PARTY.json'
import { useSettings } from '@/lib/settings'
import { asFile } from '@/lib/theme'
import { theme } from '@/theme'
import { Alert } from '@/ui/alert'
import { CodeBlock } from '@/ui/code-block'
import { Table } from '@/ui/table'
import { TextLink } from '@/ui/text-link'
import { snippet } from '../docs/snippet'
import { NotFound } from '../more/plain-pages'
import { type GuideSlug, guidePages } from './list'

const File = ({ children }: { children: string }) => <code className="rounded-sm bg-fill px-1 py-0.5 text-[0.8125rem] break-words">{children}</code>

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="mt-10">
      <h2>{title}</h2>
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-4 [&>p]:max-w-prose [&>p]:text-ink-2">{children}</div>
    </section>
  )
}

function Places({ rows, head }: { head: [string, string]; rows: [string, ReactNode][] }) {
  return (
    <Table caption={head[1]}>
      <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map(([a, b]) => <tr key={a}><th scope="row" className="font-[450] whitespace-nowrap"><File>{a}</File></th><td className="min-w-56 text-ink-2">{b}</td></tr>)}</tbody>
    </Table>
  )
}

const Start = () => (
  <>
    <Part title="Run it">
      <p>You need Node 22.22 or newer. Open a terminal in the template's folder.</p>
      <CodeBlock name="Terminal" code={'npm install\nnpm run dev'} />
      <p>Open the address it prints. The page updates as you save files.</p>
    </Part>
    <Part title="Where everything is">
      <Places head={['Folder', 'What is in it']} rows={[
        ['src/ui', 'Every component. None of them know about the demo company, so they are safe to keep as they are.'],
        ['src/widgets', 'Finished blocks for a dashboard, one in each file.'],
        ['src/pages', 'The screens.'],
        ['src/shell', 'The menu, the bar across the top, and search.'],
        ['src/lib', 'Small helpers: data, dates, money, themes and settings.'],
        ['src/demo', 'The tile maker you see here. Take it out when you no longer need it.'],
        ['starter', 'What the starter version has of its own.'],
        ['tests', 'Logic tests, and tests that click through the app.'],
      ]} />
    </Part>
    <Part title="Commands">
      <Places head={['Command', 'What it does']} rows={[
        ['npm run dev', 'Runs the app while you work on it.'],
        ['npm run build', <>Checks types and builds the app into <File>dist</File>.</>],
        ['npm run preview', 'Opens the built app on your computer.'],
        ['npm run starter', <>Makes the <TextLink to="/guide/starter">starter version</TextLink>.</>],
        ['npm test', 'Runs the logic tests.'],
        ['npm run test:e2e', <>Clicks through the last build in Chrome. Set <File>CHROME_PATH</File> to use the Chrome you have.</>],
        ['npm run lint', 'Checks code style.'],
      ]} />
    </Part>
  </>
)

const nav = `{
  label: 'Work',
  items: [
    { label: 'Projects', icon: FolderIcon, to: '/projects' },
    {
      label: 'Reports',
      icon: ChartBarIcon,
      children: [
        { label: 'This month', to: '/reports/month' },
        { label: 'Older', children: [{ label: '2025', to: '/reports/2025' }] },
      ],
    },
  ],
},`

function MakeItYours() {
  const [{ look = theme }] = useSettings()
  return (
    <>
      <Part title="Name and logo">
        <p>Change them in <File>src/brand.tsx</File>. The menu, sign-in screens and settings follow. This is the one from the starter version, with a logo drawn as SVG.</p>
        <CodeBlock name="src/brand.tsx" code={brandSource.trim()} />
        <p>The browser tab has its own title and icon, in <File>index.html</File>.</p>
      </Part>
      <Part title="Colours, font, corners and spacing">
        <p>Try them in the <TextLink to="/theme">theme maker</TextLink>, then replace everything in <File>src/theme.ts</File> with what it gives you. This is the theme you have on now.</p>
        <p>With <b className="font-[560]">mood: 'soft'</b> the menu, the page and summary cards take pastels in the hue of your colour. With <b className="font-[560]">'quiet'</b> they stay white and grey. Write <b className="font-[560]">soft:</b> in front of a Tailwind class to use it in the soft mood only.</p>
        <p>The round button at the bottom of the page lets each person pick their own colours, on their own device. Set <b className="font-[560]">themeButton</b> in <File>src/brand.tsx</File> to <b className="font-[560]">false</b> to keep one look for everyone. It starts off in the starter version.</p>
        <CodeBlock name="src/theme.ts" code={asFile(look).trim()} />
        <p>To change a single colour, such as the red for problems, edit its name at the top of <File>src/styles.css</File>. Each has a value for light and one for dark. <TextLink to="/ui/colors">Colors</TextLink> shows them all.</p>
      </Part>
      <Part title="MyDigital ID">
        <p>The <b className="font-[560]">digitalId</b> line in <File>src/brand.tsx</File> shows the button on the sign-in page. It is a design until your server is connected to MyDigital ID.</p>
      </Part>
      <Part title="Menu">
        <p>The whole menu is one list in <File>src/shell/nav.ts</File>. Give a group a label to name it, and nest children as deep as you need. Search finds every page in the list by itself.</p>
        <CodeBlock name="src/shell/nav.ts" code={nav} />
        <p>People can choose between four menu layouts in the settings at the top right. They can also choose where notifications appear. To start with other choices, change <File>defaults</File> in <File>src/lib/settings.tsx</File>.</p>
      </Part>
    </>
  )
}

const page = `import { Panel } from '@/ui/panel'

export function Projects() {
  return (
    <>
      <h1>Projects</h1>
      <Panel title="Open now" className="mt-6">
        <p className="text-ink-2">Nothing here yet.</p>
      </Panel>
    </>
  )
}`

const Pages = () => (
  <>
    <Part title="1. Write the page">
      <p>Every page starts with one h1. The menu and the space around the page are already there.</p>
      <CodeBlock name="src/pages/projects.tsx" code={page} />
    </Part>
    <Part title="2. Give it an address">
      <p>Add a line inside the first group in <File>src/routes.tsx</File>. The page then downloads only when someone opens it.</p>
      <CodeBlock name="src/routes.tsx" code={"{ path: '/projects', ...page(async () => (await import('./pages/projects')).Projects) },"} />
    </Part>
    <Part title="3. Put it in the menu">
      <CodeBlock name="src/shell/nav.ts" code={"{ label: 'Projects', icon: FolderIcon, to: '/projects' },"} />
      <p>Icons come from Phosphor. Find a name on the <TextLink to="/icons">Icons</TextLink> page.</p>
    </Part>
    <Part title="What you get for free">
      <p>The browser tab takes its name from the menu, or from the <File>h1</File> on the page, and screen readers say it when the page changes. If a page breaks, people see a message with a “Try again” button and keep the menu. See them all on <TextLink to="/errors">Error pages</TextLink>. To collect errors, send them to your server from <File>src/shell/page-error.tsx</File>.</p>
    </Part>
    <Part title="A whole list to copy from">
      <p>This page is in the starter version. It loads people, waits and fails politely, and lets you search, export, add, and remove with undo.</p>
      <CodeBlock name="src/pages/people.tsx" code={snippet(peopleSource, 'People')} />
    </Part>
  </>
)

const Server = () => (
  <>
    <Part title="Where the data comes from">
      <p>Screens ask for data with <File>useData</File>. Until you connect a server, it answers with the demo data after a short wait, so you can design first.</p>
      <CodeBlock name="In a page" code={"const { data, failed, reload } = useData('/people')\n\nif (failed) return <Failed what=\"The people list\" retry={reload} />\nif (!data) return <Waiting what=\"the people list\" className=\"h-96\" />"} />
      <p><File>src/demo/api.ts</File> lists every path and the shape of its answer. TypeScript then checks each screen against it.</p>
    </Part>
    <Part title="Turn on your server">
      <p>Put its address in a file called <File>.env.local</File>, then start the app again. Each path is added to the end, and your server should answer with JSON.</p>
      <CodeBlock name=".env.local" code={'VITE_API_URL=https://api.example.com'} />
      <p>If your server is on another address, it has to allow this one with CORS. While you work, you can avoid that by sending requests through Vite. Set <File>VITE_API_URL=/api</File> and add this:</p>
      <CodeBlock name="vite.config.ts" code={"server: { proxy: { '/api': 'http://localhost:3000' } },"} />
      <Alert title="Everyone can read these values">Anything that starts with VITE_ ends up in the page. Keep passwords and secret keys on your server.</Alert>
    </Part>
    <Part title="Save changes">
      <p><File>send</File> sends a change to the same server. Change the screen first so it feels quick, and put it back if the server says no.</p>
      <CodeBlock name="In a page" code={"import { send } from '@/lib/api'\n\nconst rename = async (name: string) => {\n  const before = project\n  setProject({ ...project, name })\n  try {\n    await send('PATCH', `/projects/${project.id}`, { name })\n  } catch {\n    setProject(before)\n    toast('The name was not saved', { bad: true })\n  }\n}"} />
    </Part>
    <Part title="Approvals and the audit log">
      <p>Who may do what to an application is one short list in <File>src/lib/approvals.ts</File>. Your server has to check the same rules. The <TextLink to="/audit">audit log</TextLink> shows lines from <File>src/lib/audit.ts</File>, and here they disappear on a reload. Write the real ones on your server, where nobody can skip or change them.</p>
    </Part>
    <Part title="Which screens use what">
      <p>The bigger apps keep their changes in one place each, so you can connect them one at a time.</p>
      <Places head={['File', 'What it changes']} rows={[
        ['src/demo/api.ts', 'Production dashboard, orders, widgets, and the first load of files and the calendar.'],
        ['src/pages/calendar/events.ts', 'Every change to the calendar.'],
        ['src/pages/files/changes.ts', 'Every change to files. Uploads are pretend until you connect your storage.'],
        ['src/demo', 'Customers, products, invoices, chat and mail. Swap each set for a call to your server.'],
      ]} />
      <p>The sales and finance dashboards, ready pages, settings and landing pages read their text and figures straight from <File>src/demo</File>.</p>
    </Part>
  </>
)

const SignIn = () => (
  <>
    <Part title="Try the demo">
      <p>Any email and an 8-character password will do, and the code is 482913. In the full version every page is open, so you can look around. The starter version asks people to sign in first.</p>
    </Part>
    <Part title="Connect your own accounts">
      <p>All ten screens are in <File>src/pages/auth/screens.tsx</File>. Each one calls <File>wait()</File> where your server belongs. Swap it, and show what went wrong next to the field.</p>
      <CodeBlock name="src/pages/auth/screens.tsx" code={"const submit = handleSubmit(async (typed) => {\n  try {\n    await send('POST', '/sign-in', typed)\n  } catch {\n    return setError('password', { message: 'That email and password do not match' })\n  }\n  session.start()\n  await go('/')\n})"} />
      <p>Take <File>setError</File> from <File>useForm</File>, beside <File>handleSubmit</File>. The easiest safe way to remember people is a cookie your server sets as HttpOnly and Secure. If your server is on another address, also add <File>credentials: 'include'</File> to the request in <File>src/lib/api.ts</File>.</p>
    </Part>
    <Part title="Keep people out until they sign in">
      <p>Add one line to the group that holds your pages. The starter version already has it.</p>
      <CodeBlock name="src/routes.tsx" code={"{\n  element: <Shell />,\n  loader: signedInOnly,\n  children: [ /* your pages */ ],\n}"} />
      <p>When your server answers 401, people go to the sign-in screen, and back to the same page afterwards. To sign people out when nothing happens for a while, set the minutes with <File>signOutAfter</File> in <File>src/brand.tsx</File>, and end the session on your server at the same time.</p>
      <Alert title="This only hides the screens" tone="warn">Anyone can change code that runs in their own browser. Your server has to check who is asking on every request.</Alert>
    </Part>
  </>
)

const Starter = () => (
  <>
    <Part title="What you get">
      <p>The same menu, settings, sign-in screens, theme maker and components, with one home page and one list. There is no demo company, and people have to sign in.</p>
      <CodeBlock name="Terminal" code={'npm run starter\ncd dist-starter\nnpm install\nnpm run dev'} />
      <p>Move <File>dist-starter</File> to where you keep your projects. Making it again replaces what is there.</p>
    </Part>
    <Part title="Bring more across">
      <p>Copy any widget or page from the full version when you need it. If it reads from <File>src/demo</File>, copy that file too, or give it your own data.</p>
    </Part>
    <Part title="Start with your theme">
      <p>The starter version takes <File>src/theme.ts</File> with it. Change your theme first, and every new project begins with your colours.</p>
    </Part>
  </>
)

const GoLive = () => (
  <>
    <Part title="Build it">
      <CodeBlock name="Terminal" code={'npm run build\nnpm run preview'} />
      <p>Everything is now in <File>dist</File>. It's plain files, so any web host will do.</p>
    </Part>
    <Part title="Send every address to the app">
      <p>The app decides which page to show, so your host has to answer every address with <File>index.html</File>. Without this, reloading a page gives an error.</p>
      <CodeBlock name="Netlify: public/_redirects" code={'/*  /index.html  200'} />
      <CodeBlock name="Vercel: vercel.json" code={'{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }'} />
      <CodeBlock name="nginx" code={'location / {\n  try_files $uri /index.html;\n}'} />
    </Part>
    <Part title="Before you open the doors">
      <ul className="grid max-w-prose list-disc gap-2 ps-5 text-ink-2">
        <li>Change the title, icon and description in <File>index.html</File>.</li>
        <li>Swap the demo card forms, two in <File>src/widgets</File> and one in the checkout under Forms, for your payment provider's own fields. Card numbers should never reach your server.</li>
        <li>Check every form again on your server. The checks here only help people type.</li>
        <li>Remove the preview choices for loading, empty and error from <File>src/shell/settings-dialog.tsx</File>.</li>
        <li>Take the pages you don't use out of the menu and out of <File>src/routes.tsx</File>.</li>
        <li>Open it on a real iPhone, a real Android phone and in Safari.</li>
      </ul>
    </Part>
  </>
)

function Licences() {
  return (
    <>
      <Part title="Made for this template">
        <p>The tiles, logo, rooms, film and sample files are drawn in code or were made for it. There are no stock photos. The company, its people and its customers are invented.</p>
        <p>The map outlines come from Natural Earth, which is in the public domain.</p>
      </Part>
      <Part title="Open source it uses">
        <p>All of it allows paid work and resale as part of a larger product. npm downloads each one with its own licence text, which has to stay with it. The fonts may not be sold on their own.</p>
        <Table caption="Open source packages">
          <thead><tr><th scope="col">Package</th><th scope="col">Version</th><th scope="col">Licence</th></tr></thead>
          <tbody>{licences.map((l) => <tr key={l.name}><th scope="row" className="font-[450]"><TextLink href={l.url}>{l.name}</TextLink></th><td>{l.version}</td><td>{l.licence}</td></tr>)}</tbody>
        </Table>
      </Part>
    </>
  )
}

const Languages = () => (
  <>
    <Part title="Choose what people start with">
      <p>Everyone starts in Bahasa Melayu and can switch to English in <TextLink to="/settings/you">Settings</TextLink>, the account menu and the sign-in screens. One line in <File>src/malaysia.ts</File> decides it.</p>
      <CodeBlock name="src/malaysia.ts" code={"export const firstLanguage: LanguageId = 'ms'"} />
    </Part>
    <Part title="Write text that can be translated">
      <p>Put it in <File>tr</File>. The English is the key, so a text without a translation still reads well. Keep whole sentences together, because other languages use another word order.</p>
      <CodeBlock name="In a page" code={"import { tr } from '@/lib/i18n'\n\n<h1>{tr('Orders')}</h1>\n<p>{tr('{n} orders are late', { n: late.length })}</p>"} />
    </Part>
    <Part title="Find what has no translation yet">
      <p>This lists every text in <File>tr</File> that a language file has no line for, and lines where a gap such as <File>{'{name}'}</File> is missing. Run it after you add a page.</p>
      <CodeBlock name="Terminal" code="npm run words" />
    </Part>
    <Part title="Add a language">
      <p>Add it to <File>languages</File> in <File>src/malaysia.ts</File> and its flag to <File>src/ui/flag.tsx</File>, then make a file with the same name in <File>src/languages</File>. Copy <File>ms.ts</File> and change the right side. Each language downloads only for the people who choose it.</p>
      <CodeBlock name="src/languages/zh.ts" code={"export default {\n  'Orders': '订单',\n  '{n} orders are late': '{n} 个订单迟了',\n}"} />
      <p>Example pages under Building blocks and this guide are for developers, so they stay in English.</p>
      <Alert title="Ask a native speaker to read the Malay" tone="warn">The Bahasa Melayu was written with care, but a native speaker has not checked it yet.</Alert>
    </Part>
    <Part title="Choose your state">
      <p>It sets the weekend and the state holidays in every calendar. Kedah, Kelantan and Terengganu get Friday and Saturday off, and the other states Saturday and Sunday.</p>
      <CodeBlock name="src/malaysia.ts" code={"export const yourState = 'kelantan'"} />
      <p>The SST rates are in the same file. They change, so check them before you go live.</p>
    </Part>
    <Part title="Made for Malaysia">
      <Places head={['File', 'What it does']} rows={[
        ['src/lib/malaysia.ts', 'Postcodes, MyKad numbers and public holidays for 2027. Holidays that follow the moon can still move, and replacement days are not in the list.'],
        ['src/ui/mykad-field.tsx', <>An identity card number that finds the birthday. See <TextLink to="/forms/mykad">MyKad</TextLink>.</>],
        ['src/ui/malaysian-pay.tsx', <>FPX, DuitNow QR and e-wallets. It is a design, so connect your payment provider. See <TextLink to="/forms/malaysian-payments">Malaysian payments</TextLink>.</>],
        ['src/pages/invoices/e-invoice.tsx', 'The MyInvois status, tax numbers and QR code on an invoice. Your server has to send the real one to the tax office (LHDN).'],
      ]} />
    </Part>
  </>
)

const RolesGuide = () => (
  <>
    <Part title="Name the parts of your app">
      <p><File>src/access.ts</File> lists each part, the addresses that belong to it, and what people can do there. The roles to begin with are in the same file. The <TextLink to="/team/roles">Roles</TextLink> page draws its boxes from this list.</p>
      <CodeBlock name="src/access.ts" code={"{\n  id: 'projects',\n  name: 'Projects',\n  group: 'Work',\n  pages: ['/projects'],\n  actions: ['see', 'add', 'change'],\n  forms: { add: '/projects/new' },\n},"} />
      <p>The menu, search and the page itself now follow the role. Someone who can't see projects doesn't find them, and a link that somebody sends them says why it stays closed.</p>
    </Part>
    <Part title="Hide a button">
      <p>Ask <File>can</File> before you show something that changes data. List an action only once your page obeys it, or the box on the Roles page promises something that isn't true.</p>
      <CodeBlock name="In a page" code={"const { can } = useAccess()\n\n{can('projects', 'add') && <LinkButton to=\"/projects/new\">New project</LinkButton>}"} />
    </Part>
    <Part title="Use your own people">
      <p>The person signed in is <File>me</File> in <File>src/brand.tsx</File>, with the id of their role. Fill both from your server. Changes to people go through <File>src/pages/team/parts.tsx</File>, and changes to roles through <File>src/pages/team/roles.tsx</File>.</p>
      <Alert title="Your server has the last word" tone="warn">Hiding a button is only for comfort. Check the role on your server for every request, also when someone gives a role to somebody else.</Alert>
    </Part>
  </>
)

const AssistantGuide = () => (
  <>
    <Part title="How it works">
      <p>The page sends the conversation to your server. Your server asks the AI company you chose, and passes the answer on while it is being written. Until you connect one, the <TextLink to="/assistant">Assistant</TextLink> answers a few example questions from the demo data.</p>
      <Alert title="Keep the key on your server" tone="warn">Anyone can read what is in the page. A key that ends up there can be used by others, and you pay for it.</Alert>
    </Part>
    <Part title="What your server gets">
      <p>With <File>VITE_API_URL</File> set, each question goes to <File>/assistant</File> with the whole conversation so far.</p>
      <CodeBlock name="POST /assistant" code={'{\n  "model": "quick",\n  "messages": [{ "who": "you", "text": "Who still has to pay us?" }]\n}'} />
    </Part>
    <Part title="What it sends back">
      <p>One piece of JSON on each line, as soon as you have it. Only the text is needed. The rest adds links, a table, a chart or questions to ask next.</p>
      <CodeBlock name="The answer" code={'{"kind":"step","text":"Looked through the invoices"}\n{"kind":"text","text":"Eight invoices "}\n{"kind":"text","text":"are late."}\n{"kind":"source","source":{"name":"Invoice 2026-0825","to":"/invoices/2026-0825"}}\n{"kind":"used","read":4200,"wrote":85}'} />
      <p>Every kind of piece is listed in <File>src/lib/assistant.ts</File>. When someone presses Stop, the request is cancelled, so stop the AI on your side as well.</p>
    </Part>
    <Part title="Models and cost">
      <p>The names people choose from are in <File>models</File>, in the same file. Your server decides which real model is behind each. Replace the example prices with your own, and the <TextLink to="/assistant/use">Use and cost</TextLink> page adds them up. Keep the monthly limit on your server too, so it holds for everyone.</p>
    </Part>
  </>
)

const pages: Record<GuideSlug, ComponentType> = { start: Start, 'make-it-yours': MakeItYours, pages: Pages, server: Server, 'sign-in': SignIn, languages: Languages, roles: RolesGuide, assistant: AssistantGuide, starter: Starter, 'go-live': GoLive, licences: Licences }

export function Guide() {
  const { slug } = useParams()
  const at = guidePages.findIndex((p) => p.slug === slug)
  const here = guidePages[at]
  if (!here) return <NotFound />
  const Body = pages[here.slug]
  const [before, after] = [guidePages[at - 1], guidePages[at + 1]]
  return (
    <div className="mx-auto max-w-3xl">
      <h1>{here.name}</h1>
      <p className="mt-1.5 max-w-prose text-ink-2">{here.intro}</p>
      <Body />
      <nav aria-label="More of the guide" className="mt-14 flex justify-between gap-4 border-t border-line pt-5">
        {before ? <TextLink alone to={`/guide/${before.slug}`}><ArrowLeftIcon aria-hidden className="me-1.5 inline rtl:-scale-x-100" />{before.name}</TextLink> : <span />}
        {after && <TextLink alone to={`/guide/${after.slug}`}>{after.name}<ArrowRightIcon aria-hidden className="ms-1.5 inline rtl:-scale-x-100" /></TextLink>}
      </nav>
    </div>
  )
}
