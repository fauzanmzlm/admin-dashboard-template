import { ArchiveIcon, ArrowBendUpLeftIcon, ArrowBendUpRightIcon, CaretLeftIcon, EnvelopeSimpleIcon, FileIcon, type Icon, MagnifyingGlassIcon, PaperPlaneTiltIcon, PencilSimpleIcon, StarIcon, TrashIcon, TrayIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { type Folder, type Mail, mails, me } from '@/demo/mails'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Avatar } from '@/ui/avatar'
import { Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { Dialog } from '@/ui/dialog'
import { TextArea, TextField } from '@/ui/field'
import { Menu } from '@/ui/menu'
import { toast } from '@/ui/toast'

const folders: { id: Folder; name: string; Icon: Icon; empty: string }[] = [
  { id: 'inbox', name: tr('Inbox'), Icon: TrayIcon, empty: tr('You have read and sorted everything.') },
  { id: 'sent', name: tr('Sent'), Icon: PaperPlaneTiltIcon, empty: tr('What you send is kept here.') },
  { id: 'drafts', name: tr('Drafts'), Icon: PencilSimpleIcon, empty: tr('Unfinished emails wait here.') },
  { id: 'archive', name: tr('Archive'), Icon: ArchiveIcon, empty: tr('Archived emails are kept here.') },
  { id: 'bin', name: tr('Bin'), Icon: TrashIcon, empty: tr('Deleted emails stay here for 30 days.') },
]
type Draft = { id?: string; to: string; subject: string; body: string }
const isEmail = (text: string) => /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(text)
const change = (id: string, next: Partial<Mail>) => mails.set((all) => all.map((m) => (m.id === id ? { ...m, ...next } : m)))
const other = (m: Mail) => (m.letters.at(-1)?.email === me.email ? m.letters.at(-1)?.to || tr('Nobody yet') : (m.letters.at(-1)?.who ?? ''))

function Compose({ draft, close }: { draft: Draft; close: () => void }) {
  const [to, setTo] = useState(draft.to)
  const [subject, setSubject] = useState(draft.subject)
  const [body, setBody] = useState(draft.body)
  const [tried, setTried] = useState(false)
  const list = to.split(',').map((x) => x.trim()).filter(Boolean)
  const wrong = list.find((x) => !isEmail(x))
  const toError = !list.length ? tr('Type who it is for.') : wrong ? tr('{wrong} is not an email address.', { wrong }) : undefined

  const put = (folder: Folder) => {
    const id = draft.id ?? `mail${Date.now()}`
    const mail: Mail = { id, folder, subject: subject.trim() || tr('No subject'), letters: [{ ...me, to: list.join(', '), when: tr('Just now'), body }] }
    mails.set((all) => [mail, ...all.filter((m) => m.id !== id)])
  }
  const leave = () => {
    // Nothing someone typed is lost when they close the window.
    if ([to, subject, body].join() !== [draft.to, draft.subject, draft.body].join() && (subject + body).trim()) {
      put('drafts')
      toast(tr('Saved in Drafts'))
    }
    close()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && leave()} size="medium" title={tr('New email')}>
      <form
        noValidate
        className="grid gap-4 pb-1"
        onSubmit={(e) => {
          e.preventDefault()
          setTried(true)
          if (toError || !body.trim()) return
          put('sent')
          toast(tr('Email sent'), { detail: tr('This is a demo, so nothing left your computer.') })
          close()
        }}
      >
        <TextField label={tr('To')} hint={tr('Put a comma between addresses')} autoComplete="off" value={to} onValueChange={setTo} error={tried ? toError : undefined} />
        <TextField label={tr('Subject')} autoComplete="off" value={subject} onValueChange={setSubject} />
        <TextArea label={tr('Email')} rows={8} value={body} onChange={setBody} error={tried && !body.trim() ? tr('Write something first.') : undefined} />
        <div className="flex justify-end gap-2"><Button look="secondary" onClick={leave}>{tr('Close')}</Button><Button type="submit"><PaperPlaneTiltIcon aria-hidden />{tr('Send')}</Button></div>
      </form>
    </Dialog>
  )
}

function Reading({ mail, folder, edit }: { mail: Mail; folder: Folder; edit: (d: Draft) => void }) {
  const go = useNavigate()
  const [reply, setReply] = useState<string>()
  const last = mail.letters.at(-1)
  const replyTo = mail.letters.findLast((l) => l.email !== me.email)
  useEffect(() => {
    if (mail.unread) change(mail.id, { unread: false })
  }, [mail.id, mail.unread])

  const move = (to: Folder, words: string) => {
    const before = mail.folder
    change(mail.id, { folder: to })
    void go(`/mail/${folder}`)
    toast(words, { undo: () => change(mail.id, { folder: before }) })
  }
  const icon = 'max-sm:size-10'
  return (
    <article aria-label={mail.subject} className="flex min-h-0 min-w-0 flex-1 flex-col">
      <h1 className="sr-only lg:hidden">{tr('Mail')}</h1>
      <header className="flex h-14 shrink-0 items-center gap-1 border-b border-line lg:px-5">
        <LinkButton to={`/mail/${folder}`} look="quiet" icon aria-label={tr('Back to the list')} className="-ms-2 lg:hidden"><CaretLeftIcon className="rtl:-scale-x-100" /></LinkButton>
        {mail.folder === 'inbox' ? <Button look="quiet" icon aria-label={tr('Archive')} title={tr('Archive')} className={icon} onClick={() => move('archive', tr('Moved to Archive'))}><ArchiveIcon /></Button> : mail.folder !== 'drafts' && mail.folder !== 'sent' && <Button look="quiet" icon aria-label={tr('Move to Inbox')} title={tr('Move to Inbox')} className={icon} onClick={() => move('inbox', tr('Moved to Inbox'))}><TrayIcon /></Button>}
        {mail.folder !== 'bin' && <Button look="quiet" icon aria-label={tr('Delete')} title={tr('Delete')} className={icon} onClick={() => move('bin', tr('Moved to Bin'))}><TrashIcon /></Button>}
        <Button look="quiet" icon aria-label={tr('Mark as unread')} title={tr('Mark as unread')} className={icon} onClick={() => { void go(`/mail/${folder}`); setTimeout(() => change(mail.id, { unread: true })) }}><EnvelopeSimpleIcon /></Button>
        <Button look="quiet" icon aria-label={tr('Star')} title={tr('Star')} aria-pressed={!!mail.star} className={icon} onClick={() => change(mail.id, { star: !mail.star })}><StarIcon weight={mail.star ? 'fill' : 'regular'} className={mail.star ? 'text-chart-2' : undefined} /></Button>
        {mail.customer && <LinkButton look="secondary" to={`/customers/${mail.customer}`} className="ms-auto">{tr('See customer')}</LinkButton>}
      </header>
      <div role="region" aria-label={tr('Email')} tabIndex={0} className="min-h-0 flex-1 overflow-y-auto py-6 -outline-offset-2 lg:px-8">
        <h2 className="text-xl leading-snug font-[560] tracking-tight">{mail.subject}</h2>
        {mail.letters.map((l, i) => (
          <section key={i} aria-label={tr('From {who}, {when}', { who: l.who, when: tr(l.when) })} className="mt-6 border-t border-line pt-6 first-of-type:border-0 first-of-type:pt-0">
            <div className="flex items-center gap-3">
              <Avatar name={l.who} decorative />
              <div className="min-w-0 flex-1"><p className="truncate font-[560]">{l.who}</p><p className="truncate text-[0.8125rem] text-ink-2">{l.email === me.email ? tr('To {to}', { to: l.to || tr('nobody yet') }) : l.email}</p></div>
              <span className="shrink-0 text-[0.8125rem] text-ink-2">{tr(l.when)}</span>
            </div>
            <div className="mt-4 max-w-[65ch] text-[0.9375rem] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line">{l.body}</div>
          </section>
        ))}
        {mail.files && (
          <ul aria-label={tr('Files')} className="mt-6 flex flex-wrap gap-2">
            {mail.files.map((f) => <li key={f.name}><button type="button" onClick={() => toast(tr('{name} opens here', { name: f.name }))} className="flex items-center gap-2.5 rounded-lg py-2 ps-3 pe-4 text-start ring-1 ring-line hover:bg-fill"><FileIcon size={20} aria-hidden /><span><span className="block font-[560]">{f.name}</span><span className="block text-[0.8125rem] text-ink-2">{f.size}</span></span></button></li>)}
          </ul>
        )}
        <div className="mt-8 max-w-[65ch]">
          {mail.folder === 'drafts' ? (
            <Button onClick={() => edit({ id: mail.id, to: last?.to ?? '', subject: mail.subject, body: last?.body ?? '' })}><PencilSimpleIcon aria-hidden />{tr('Finish writing')}</Button>
          ) : reply === undefined ? (
            <div className="flex flex-wrap gap-2">
              {replyTo && <Button look="secondary" onClick={() => setReply('')}><ArrowBendUpLeftIcon aria-hidden className="rtl:-scale-x-100" />{tr('Reply')}</Button>}
              <Button look="secondary" onClick={() => edit({ to: '', subject: `Forwarded: ${mail.subject}`, body: `\n\n${last?.who} wrote:\n${last?.body}` })}><ArrowBendUpRightIcon aria-hidden className="rtl:-scale-x-100" />{tr('Forward')}</Button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!reply.trim() || !replyTo) return
                change(mail.id, { letters: [...mail.letters, { ...me, to: replyTo.email, when: tr('Just now'), body: reply.trim() }] })
                setReply(undefined)
                toast(tr('Reply sent to {who}', { who: replyTo.who }))
              }}
            >
              <TextArea autoFocus label={tr('Reply to {who}', { who: replyTo?.who })} rows={5} value={reply} onChange={setReply} />
              <div className="mt-3 flex gap-2"><Button type="submit" disabled={!reply.trim()}><PaperPlaneTiltIcon aria-hidden />{tr('Send')}</Button><Button look="quiet" onClick={() => setReply(undefined)}>{tr('Cancel')}</Button></div>
            </form>
          )}
        </div>
      </div>
    </article>
  )
}

export function MailPage() {
  const { folder: at = 'inbox', id } = useParams()
  const go = useNavigate()
  const [query, setQuery] = useSearchParams()
  const here = folders.find((f) => f.id === at) ?? (folders[0] as (typeof folders)[number])
  const all = mails.use()
  const [draft, setDraft] = useState<Draft>()
  const [search, setSearch] = useState('')
  const [starred, setStarred] = useState(false)
  const words = search.trim().toLowerCase()
  const inside = all.filter((m) => m.folder === here.id)
  const found = inside.filter((m) => (!starred || m.star) && (!words || `${m.subject} ${m.letters.map((l) => `${l.who} ${l.body}`).join(' ')}`.toLowerCase().includes(words)))
  const open = inside.find((m) => m.id === id)
  const unread = all.filter((m) => m.folder === 'inbox' && m.unread).length

  // Other pages open a new email with /mail/drafts?to=someone@example.com.
  const to = query.get('to')
  useEffect(() => {
    if (to === null) return
    setDraft({ to, subject: '', body: '' })
    setQuery({}, { replace: true })
  }, [to, setQuery])
  const write = <Button onClick={() => setDraft({ to: '', subject: '', body: '' })}><PencilSimpleIcon aria-hidden />{tr('New email')}</Button>

  return (
    <div data-tall className="-mb-16 flex h-[calc(100dvh-4.5rem)] min-h-96 lg:-ms-2">
      <nav aria-label={tr('Folders')} className="flex w-44 shrink-0 flex-col gap-0.5 border-e border-line pe-4 max-xl:hidden">
        <div className="mb-4 grid ps-2 [&>button]:w-full">{write}</div>
        {folders.map((f) => (
          <Link key={f.id} to={`/mail/${f.id}`} aria-current={f.id === here.id ? 'page' : undefined} className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-ink-2 hover:bg-fill hover:text-ink aria-[current]:bg-fill aria-[current]:font-[560] aria-[current]:text-ink">
            <f.Icon aria-hidden size={18} weight={f.id === here.id ? 'fill' : 'regular'} /><span className="flex-1">{f.name}</span>
            {f.id === 'inbox' && unread > 0 && <span className="text-[0.8125rem]">{unread}<span className="sr-only"> {tr('unread')}</span></span>}
          </Link>
        ))}
      </nav>
      <div className={cx('flex min-h-0 flex-col max-lg:w-full lg:w-80 lg:shrink-0 lg:border-e lg:border-line lg:px-3', open && 'max-lg:hidden')}>
        <div className="grid gap-3 pb-3 lg:px-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="me-auto">{here.name}</h1>
            <span className="flex gap-2 xl:hidden">
              <Menu align="end" trigger={<Button look="secondary">{tr('Folders')}</Button>} entries={folders.map((f) => ({ label: f.name, icon: <f.Icon />, to: `/mail/${f.id}` }))} />
              {write}
            </span>
          </div>
          <div className="flex gap-2">
            <TextField hideLabel className="min-w-0 flex-1" label={tr('Search {name}', { name: here.name.toLowerCase() })} placeholder={tr('Search')} value={search} onValueChange={setSearch} before={<MagnifyingGlassIcon aria-hidden />} />
            <Button look="secondary" icon aria-label={tr('Only starred')} title={tr('Only starred')} aria-pressed={starred} onClick={() => setStarred(!starred)} className="size-10 aria-pressed:bg-fill-strong"><StarIcon weight={starred ? 'fill' : 'regular'} /></Button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-0.5 pb-6">
          <ul aria-label={here.name} className="grid gap-0.5">
            {found.map((m) => {
              const last = m.letters.at(-1)
              return (
                <li key={m.id}>
                  <Link to={`/mail/${here.id}/${m.id}`} aria-current={m.id === id ? 'page' : undefined} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 rounded-xl px-3 py-2.5 hover:bg-fill aria-[current]:bg-fill">
                    <span className="flex min-w-0 items-center gap-2">
                      {m.unread && <><i aria-hidden className="size-2 shrink-0 rounded-full bg-chart-1" /><span className="sr-only">{tr('Unread.')}</span></>}
                      <span className={cx('truncate', m.unread && 'font-[620]')}>{other(m)}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-[0.8125rem] text-ink-2">{m.star && <StarIcon weight="fill" className="text-chart-2" aria-label={tr('Starred')} />}{tr(last?.when ?? '')}</span>
                    <span className={cx('col-span-2 truncate', m.unread ? 'font-[560]' : 'text-ink')}>{m.subject}</span>
                    <span className="col-span-2 truncate text-[0.8125rem] text-ink-2">{last?.body}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
          {!found.length && (inside.length ? <Empty title={tr('Nothing matches')} action={<Button look="secondary" size="small" onClick={() => { setSearch(''); setStarred(false) }}>{tr('Show everything')}</Button>} /> : <Empty title={tr('{name} is empty', { name: here.name })}>{here.empty}</Empty>)}
        </div>
      </div>
      {open ? <Reading key={open.id} mail={open} folder={here.id} edit={setDraft} /> : <div className="grid flex-1 place-content-center max-lg:hidden"><Empty title={inside.length ? tr('Choose an email') : tr('Nothing to read')}>{unread > 0 ? tr('{unread} unread in your inbox.', { unread }) : tr('Your inbox is up to date.')}</Empty></div>}
      {draft && <Compose draft={draft} close={() => { setDraft(undefined); if (draft.id) void go(`/mail/${here.id}`) }} />}
    </div>
  )
}
