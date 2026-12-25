import { CaretLeftIcon, MagnifyingGlassIcon, PaperPlaneRightIcon, PlusIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { type Chat, chats, me, type Message } from '@/demo/chats'
import { orders } from '@/demo/data'
import { StatusMark } from '@/demo/status'
import { Tile, tileIds, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { count, money, price, time } from '@/lib/format'
import { locale, tr } from '@/lib/i18n'
import { Avatar } from '@/ui/avatar'
import { Count } from '@/ui/badge'
import { Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { TextField } from '@/ui/field'
import { Menu } from '@/ui/menu'

const change = (id: string, next: (chat: Chat) => Chat) => chats.set((all) => all.map((c) => (c.id === id ? next(c) : c)))
const clockNow = () => new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
const preview = (m?: Message) => (!m ? tr('Say hello') : `${m.who === me ? tr('You: ') : ''}${m.text ?? (m.tile ? tiles[m.tile].name : tr('Order {order}', { order: m.order }))}`)

/** What a message holds: words, a tile or an order. */
function Body({ m, mine }: { m: Message; mine: boolean }) {
  if (m.tile)
    return <span className="block w-44 overflow-hidden rounded-2xl ring-1 ring-line"><Tile id={m.tile} className="block w-full" /><span className="block px-3.5 py-2">{tiles[m.tile].name}, {price(tiles[m.tile].price)}</span></span>
  const order = m.order && orders.find((o) => o.id === m.order)
  if (order)
    return (
      <span className="flex items-center gap-3 rounded-2xl p-3 pe-5 ring-1 ring-line">
        <Tile id={order.tile} size={48} className="rounded-lg" />
        <span><span className="block font-[560]">{tr('Order {id}', { id: order.id })}</span><span className="block text-[0.8125rem] text-ink-2">{count(order.pieces)} {tiles[order.tile].name}, {money(order.total)}</span><span className="text-[0.8125rem]"><StatusMark status={order.status} /></span></span>
      </span>
    )
  return <span className={cx('block rounded-2xl px-3.5 py-2 [overflow-wrap:anywhere] whitespace-pre-wrap', mine ? 'bg-act text-on-act' : 'bg-fill')}>{m.text}</span>
}

function Conversation({ chat }: { chat: Chat }) {
  const [text, setText] = useState('')
  const [writing, setWriting] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const timer = useRef<number>(undefined)
  const { id, messages } = chat

  useEffect(() => {
    const box = end.current
    if (box) box.scrollTop = box.scrollHeight
  }, [messages.length, writing])
  useEffect(() => {
    if (chat.unread) change(id, (c) => ({ ...c, unread: 0 }))
  }, [id, chat.unread])
  useEffect(() => () => clearTimeout(timer.current), [])

  const add = (part: Pick<Message, 'text' | 'tile'>) => {
    change(id, (c) => ({ ...c, messages: [...c.messages, { id: `m${Date.now()}`, who: me, day: 'Today', time: clockNow(), ...part }] }))
    // The demo answers by itself. With a real server, messages arrive there instead.
    const answer = chat.answers[0]
    if (!answer || writing) return
    setWriting(true)
    timer.current = window.setTimeout(() => {
      setWriting(false)
      change(id, (c) => ({ ...c, answers: c.answers.slice(1), messages: [...c.messages, { id: `m${Date.now()}`, who: c.name, day: 'Today', time: clockNow(), text: answer }] }))
    }, 1600)
  }
  const send = () => {
    if (!text.trim()) return
    add({ text: text.trim() })
    setText('')
  }
  const first = chat.name.split(' ')[0]

  return (
    <section aria-label={tr('Chat with {name}', { name: chat.name })} className="flex min-h-0 min-w-0 flex-1 flex-col">
      <h1 className="sr-only lg:hidden">{tr('Chat')}</h1>
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line lg:px-5">
        <LinkButton to="/chat" look="quiet" icon aria-label={tr('All chats')} className="-ms-2 lg:hidden"><CaretLeftIcon className="rtl:-scale-x-100" /></LinkButton>
        <Avatar name={chat.name} online={chat.online} decorative />
        <div className="me-auto min-w-0"><h2 className="truncate">{chat.name}</h2><p className="truncate text-[0.8125rem] text-ink-2">{chat.about}{chat.online && tr(', online')}</p></div>
        {chat.customer && <LinkButton look="secondary" to={`/customers/${chat.customer}`}>{tr('See customer')}</LinkButton>}
      </header>
      <div ref={end} role="log" aria-label={tr('Messages with {name}', { name: chat.name })} tabIndex={0} className="min-h-0 flex-1 overflow-y-auto py-5 -outline-offset-2 lg:px-5">
        {[...Map.groupBy(messages, (m) => m.day)].map(([date, list]) => (
          <div key={date}>
            <p className="my-4 text-center text-[0.8125rem] text-ink-2 first:mt-0">{tr(date)}</p>
            <ol className="grid gap-1">
              {list.map((m, i) => {
                const mine = m.who === me
                const last = list[i + 1]?.who !== m.who
                return (
                  <li key={m.id} className={cx('flex flex-col', mine ? 'items-end' : 'items-start', last && 'mb-3')}>
                    <span className="sr-only">{mine ? tr('You') : m.who}:</span>
                    <div className="max-w-[min(34rem,82%)]"><Body m={m} mine={mine} /></div>
                    {last && <span className="mt-1 px-1 text-xs text-ink-2">{time(m.time)}</span>}
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
        {writing && <p className="px-1 text-[0.8125rem] text-ink-2">{first} {tr('is writing')}</p>}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
        className="flex shrink-0 items-end gap-2 border-t border-line py-3 lg:px-5"
      >
        <Menu
          trigger={<Button look="quiet" icon aria-label={tr('Send a tile')} className="size-10"><PlusIcon /></Button>}
          entries={[{ heading: tr('Send a tile') }, ...tileIds.map((t) => ({ label: tiles[t].name, icon: <Tile id={t} size={16} className="rounded-xs" />, run: () => add({ tile: t }) }))]}
        />
        <textarea
          aria-label={tr('Message to {name}', { name: chat.name })}
          placeholder={tr('Write to {first}', { first })}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // Enter sends and Shift with Enter starts a new line. Enter also confirms a word in Japanese or Chinese, so leave that alone.
            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
            e.preventDefault()
            send()
          }}
          className="field-sizing-content max-h-40 min-h-10 min-w-0 flex-1 resize-none rounded-lg bg-panel px-3 py-2.5 leading-5 ring-1 ring-edge/70 outline-none ring-inset placeholder:text-ink-3 focus:ring-2 focus:ring-ink"
        />
        <Button type="submit" icon aria-label={tr('Send')} disabled={!text.trim()} className="size-10"><PaperPlaneRightIcon weight="fill" className="rtl:-scale-x-100" /></Button>
      </form>
    </section>
  )
}

export function ChatPage() {
  const { id } = useParams()
  const all = chats.use()
  const [search, setSearch] = useState('')
  const words = search.trim().toLowerCase()
  const found = all.filter((c) => !words || `${c.name} ${c.about} ${c.messages.map((m) => m.text ?? '').join(' ')}`.toLowerCase().includes(words))
  const open = all.find((c) => c.id === id)
  return (
    <div data-tall className="-mb-16 flex h-[calc(100dvh-4.5rem)] min-h-96 lg:-ms-2">
      <div className={cx('flex min-h-0 flex-col max-lg:w-full lg:w-80 lg:shrink-0 lg:border-e lg:border-line lg:pe-4', open && 'max-lg:hidden')}>
        <div className="grid gap-3 pb-3 lg:ps-2">
          <h1>{tr('Chat')}</h1>
          <TextField hideLabel label={tr('Search chats')} placeholder={tr('Name or message')} value={search} onValueChange={setSearch} before={<MagnifyingGlassIcon aria-hidden />} />
        </div>
        <nav aria-label={tr('Chats')} className="min-h-0 flex-1 overflow-y-auto p-0.5 pb-6">
          <ul className="grid gap-0.5">
            {found.map((c) => {
              const last = c.messages.at(-1)
              return (
                <li key={c.id}>
                  <Link to={`/chat/${c.id}`} aria-current={c.id === id ? 'page' : undefined} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-xl p-2.5 hover:bg-fill aria-[current]:bg-fill">
                    <Avatar name={c.name} online={c.online} decorative />
                    <span className="min-w-0"><span className="block truncate font-[560]">{c.name}</span><span className={cx('block truncate text-[0.8125rem]', c.unread ? 'text-ink' : 'text-ink-2')}>{preview(last)}</span></span>
                    <span className="grid justify-items-end gap-1 self-start text-xs text-ink-2"><span>{last?.day === 'Today' ? time(last.time) : tr(last?.day ?? '')}</span>{c.unread > 0 && <Count value={c.unread} label={tr('new messages')} />}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
          {!found.length && <Empty title={tr('No chat matches')} action={<Button look="secondary" size="small" onClick={() => setSearch('')}>{tr('Clear search')}</Button>} />}
        </nav>
      </div>
      {open ? <Conversation key={open.id} chat={open} /> : <div className="grid flex-1 place-content-center max-lg:hidden"><Empty title={tr('Choose a chat')}>{tr('Messages to the team and to customers are together here.')}</Empty></div>}
    </div>
  )
}
