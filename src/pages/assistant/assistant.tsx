import { ArrowDownIcon, ArrowUpIcon, CaretDownIcon, CaretLeftIcon, DotsThreeIcon, MagnifyingGlassIcon, PlusIcon, PushPinIcon, StopIcon } from '@phosphor-icons/react'
import { type FormEvent, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Mark } from '@/brand'
import { limit, starters, type Talk, talks, use } from '@/demo/assistant'
import { today } from '@/demo/data'
import { useAccess } from '@/lib/access'
import { models } from '@/lib/assistant'
import { cx } from '@/lib/cx'
import { daysBetween } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { calm } from '@/lib/motion'
import { Alert } from '@/ui/alert'
import { Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { Dialog } from '@/ui/dialog'
import { TextField } from '@/ui/field'
import { Menu } from '@/ui/menu'
import { toast } from '@/ui/toast'
import { Answer, Asked } from './answer'
import { again, edit, erase, say, stop, stopped } from './talks'

type Age = 'Pinned' | 'Today' | 'Last seven days' | 'Older'
const age = (t: Talk): Age => { const n = daysBetween(t.day, today); return t.pinned ? 'Pinned' : n < 1 ? 'Today' : n < 8 ? 'Last seven days' : 'Older' }
const ages: Age[] = ['Pinned', 'Today', 'Last seven days', 'Older']

function Composer({ busy, model, onModel, onAsk, onStop, off }: { busy: boolean; model: string; onModel: (id: string) => void; onAsk: (text: string) => void; onStop: () => void; off: boolean }) {
  const [text, setText] = useState('')
  const send = () => {
    if (!text.trim() || busy || off) return
    onAsk(text.trim())
    setText('')
  }
  const submit = (e: FormEvent) => { e.preventDefault(); send() }
  return (
    <form onSubmit={submit} className="rounded-2xl bg-panel ring-1 ring-edge/70 ring-inset focus-within:ring-2 focus-within:ring-ink">
      <textarea
        aria-label={tr('Your question')} placeholder={tr('Ask a question')} rows={1} value={text} disabled={off}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          // Enter asks and Shift with Enter starts a new line. Enter also confirms a word in Japanese or Chinese, so leave that alone.
          if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
          e.preventDefault()
          send()
        }}
        className="field-sizing-content block max-h-48 min-h-12 w-full resize-none bg-transparent px-4 pt-3.5 pb-1 leading-5 outline-none placeholder:text-ink-3 disabled:opacity-50"
      />
      <div className="flex items-center justify-between gap-2 p-2">
        <Menu
          trigger={<Button look="quiet" size="small" className="text-ink-2">{models.find((m) => m.id === model)?.name}<span className="sr-only">{tr(', change model')}</span><CaretDownIcon aria-hidden className="size-3.5!" /></Button>}
          entries={models.map((m) => ({ label: `${m.name}. ${m.about}`, checked: m.id === model, run: () => onModel(m.id) }))}
        />
        {busy ? <Button icon aria-label={tr('Stop the answer')} onClick={onStop}><StopIcon weight="fill" aria-hidden /></Button> : <Button type="submit" icon aria-label={tr('Ask')} disabled={!text.trim() || off}><ArrowUpIcon weight="bold" aria-hidden /></Button>}
      </div>
    </form>
  )
}

/** Follows the answer while someone is at the bottom, and leaves them alone when they scroll up to read. */
function useFollow(words: unknown) {
  const box = useRef<HTMLDivElement>(null)
  const near = useRef(true)
  const [away, setAway] = useState(false)
  const look = () => {
    const el = box.current
    if (!el) return
    near.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48
    setAway(!near.current)
  }
  const down = (smooth: boolean) => box.current?.scrollTo({ top: box.current.scrollHeight, behavior: smooth && !calm() ? 'smooth' : 'instant' })
  // eslint-disable-next-line react-hooks/exhaustive-deps -- runs whenever there are new words.
  useLayoutEffect(() => { if (near.current) down(false) }, [words])
  return { box, look, away, follow: () => { near.current = true; down(true) } }
}

function Rename({ talk, close }: { talk: Talk; close: () => void }) {
  const [name, setName] = useState(talk.name)
  return (
    <Dialog open onOpenChange={(open) => !open && close()} title={tr('Change the name')}>
      <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) { edit(talk.id, (t) => ({ ...t, name: name.trim() })); close() } }} className="grid gap-4 pb-1">
        <TextField label={tr('Name')} autoComplete="off" value={name} onValueChange={setName} />
        <div className="flex justify-end gap-2"><Button look="secondary" onClick={close}>{tr('Cancel')}</Button><Button type="submit" disabled={!name.trim()}>{tr('Save')}</Button></div>
      </form>
    </Dialog>
  )
}

function Talking({ talk }: { talk: Talk }) {
  const { can } = useAccess()
  const go = useNavigate()
  const [naming, setNaming] = useState(false)
  const last = talk.messages.at(-1)
  const busy = last?.state === 'writing'
  const { box, look, away, follow } = useFollow(talk.messages)
  const off = stopped()
  const onAsk = (text: string) => { follow(); say(text, can, talk.model, talk.id) }
  return (
    <section aria-label={talk.name} className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line lg:px-5">
        <LinkButton to="/assistant" look="quiet" icon aria-label={tr('All conversations')} className="-ms-2 lg:hidden"><CaretLeftIcon className="rtl:-scale-x-100" /></LinkButton>
        <h1 className="me-auto truncate text-base font-[560]">{talk.name}</h1>
        <Menu
          align="end"
          trigger={<Button look="quiet" icon aria-label={tr('More for this conversation')}><DotsThreeIcon weight="bold" aria-hidden /></Button>}
          entries={[
            { label: tr('Change the name'), run: () => setNaming(true) },
            { label: talk.pinned ? tr('Take off the top') : tr('Keep at the top'), run: () => edit(talk.id, (t) => ({ ...t, pinned: !t.pinned })) },
            'line',
            { label: 'Delete', danger: true, run: () => { void go('/assistant'); toast(tr('Conversation deleted'), { undo: erase(talk.id) }) } },
          ]}
        />
      </header>
      <div className="relative min-h-0 flex-1">
        <div ref={box} onScroll={look} role="region" aria-label={tr('Questions and answers')} tabIndex={0} className="h-full overflow-y-auto px-0.5 py-6 -outline-offset-2 lg:px-5">
          <ol className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-7">
            {talk.messages.map((m, i) => (
              <li key={m.id}>
                {m.who === 'you'
                  ? <Asked m={m} onChange={(text) => again(talk.id, m.id, can, text)} />
                  : <Answer m={m} talk={talk.id} last={m === last} onAsk={onAsk} onAgain={() => { const q = talk.messages[i - 1]; if (q) again(talk.id, q.id, can) }} />}
              </li>
            ))}
          </ol>
        </div>
        {away && <Button look="secondary" icon aria-label={tr('Go to the latest')} onClick={follow} className="absolute start-1/2 bottom-3 -translate-x-1/2 bg-panel! shadow-pop rtl:translate-x-1/2"><ArrowDownIcon aria-hidden /></Button>}
      </div>
      <p role="status" className="sr-only">{busy ? tr('Writing an answer') : last?.state === 'done' ? tr('The answer is ready') : ''}</p>
      <div className="mx-auto w-full max-w-3xl shrink-0 pt-2 pb-4 lg:px-5">
        <Composer busy={busy} off={off} model={talk.model} onModel={(model) => edit(talk.id, (t) => ({ ...t, model }))} onAsk={onAsk} onStop={() => stop(talk.id)} />
        <p className="mt-2 text-center text-xs text-ink-2">{tr('It can be wrong. Open the links to check what matters.')}</p>
      </div>
      {naming && <Rename talk={talk} close={() => setNaming(false)} />}
    </section>
  )
}

function New() {
  const { can } = useAccess()
  const go = useNavigate()
  const [model, setModel] = useState(models[0]?.id ?? '')
  const off = stopped()
  const ask = (text: string) => { if (!off) void go(`/assistant/${say(text, can, model)}`) }
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-0.5 max-lg:pb-6 lg:px-5">
      <div className="m-auto w-full max-w-2xl">
        <span className="mb-4 block max-lg:hidden"><Mark size={44} /></span>
        <h1>{tr('Ask about the workshop')}</h1>
        <p className="mt-1 mb-5 text-ink-2">{tr('It answers from your orders, invoices, kilns and stock, and shows where each number comes from.')}</p>
        {off && <div className="mb-4"><Alert tone="warn" title={tr('This month\'s limit is reached')}>{tr('New questions start again next month, or when someone raises the limit.')}</Alert></div>}
        <Composer busy={false} off={off} model={model} onModel={setModel} onAsk={ask} onStop={() => {}} />
        <ul aria-label={tr('Questions to start with')} className="mt-5 divide-y divide-line border-y border-line">
          {starters.map((q) => <li key={q}><button type="button" disabled={off} onClick={() => ask(q)} className="w-full py-3 text-start -outline-offset-2 hover:text-ink-2 disabled:text-ink-3">{q}</button></li>)}
        </ul>
      </div>
    </div>
  )
}

export function AssistantPage() {
  const { id } = useParams()
  const all = talks.use()
  limit.use()
  use.use()
  const { can } = useAccess()
  const [search, setSearch] = useState('')
  const words = search.trim().toLowerCase()
  const found = all.filter((t) => !words || `${t.name} ${t.messages.map((m) => m.text).join(' ')}`.toLowerCase().includes(words))
  const groups = Map.groupBy(found, age)
  const open = all.find((t) => t.id === id)
  const list = useRef<HTMLElement>(null)
  useEffect(() => {
    // Braces matter: newer browsers return a promise here, and React would call it as clean-up.
    list.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
  }, [id])
  return (
    <div data-tall className="-mb-16 flex h-[calc(100dvh-4.5rem)] min-h-96 max-lg:flex-col lg:-ms-2">
      <div className={cx('flex min-h-0 flex-col lg:w-72 lg:shrink-0 lg:border-e lg:border-line lg:pe-4', id ? 'max-lg:hidden' : 'max-lg:order-2 max-lg:max-h-[45%] max-lg:border-t max-lg:border-line max-lg:pt-4')}>
        <div className="grid gap-3 pb-3 lg:ps-2">
          <LinkButton to="/assistant" look="secondary" className="max-lg:hidden"><PlusIcon aria-hidden />{tr('New question')}</LinkButton>
          <TextField hideLabel label={tr('Search conversations')} placeholder={tr('Search')} value={search} onValueChange={setSearch} before={<MagnifyingGlassIcon aria-hidden />} />
        </div>
        <nav ref={list} aria-label={tr('Conversations')} className="min-h-0 flex-1 overflow-y-auto p-0.5 pb-4">
          {ages.map((name) => groups.get(name) && (
            <div key={name} className="not-first:mt-4">
              <p className="px-2.5 pb-1 text-[0.8125rem] text-ink-2">{tr(name)}</p>
              <ul className="grid gap-0.5">
                {groups.get(name)?.map((t) => (
                  <li key={t.id}>
                    <Link to={`/assistant/${t.id}`} aria-current={t.id === id ? 'page' : undefined} className="flex min-h-9 items-center gap-2 rounded-lg px-2.5 text-ink-2 hover:bg-fill hover:text-ink aria-[current]:bg-fill aria-[current]:font-[560] aria-[current]:text-ink">
                      <span className="min-w-0 flex-1 truncate">{t.name}</span>
                      {t.messages.at(-1)?.state === 'writing' && <span aria-label={tr('Writing')} role="img" className="size-2 shrink-0 animate-pulse rounded-full bg-ink-2" />}
                      {t.pinned && <PushPinIcon size={14} aria-hidden className="shrink-0" />}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {!found.length && <Empty title={all.length ? tr('Nothing matches') : tr('No conversations yet')} action={words && <Button look="secondary" size="small" onClick={() => setSearch('')}>{tr('Clear search')}</Button>} />}
        </nav>
        {can('use') && <LinkButton to="/assistant/use" look="quiet" size="small" className="mb-4 self-start text-ink-2 max-lg:hidden">{tr('Use and cost')}</LinkButton>}
      </div>
      {open ? <Talking key={open.id} talk={open} /> : id ? <div className="grid flex-1 place-content-center"><h1 className="sr-only">{tr('Conversation not found')}</h1><Empty title={tr('This conversation isn\'t here')} action={<LinkButton to="/assistant" look="secondary">{tr('Ask something new')}</LinkButton>}>{tr('It may have been deleted.')}</Empty></div> : <New />}
    </div>
  )
}
