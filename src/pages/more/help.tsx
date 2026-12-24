import { ChatCircleIcon, EnvelopeSimpleIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { type FormEvent, useState } from 'react'
import { helpTopics } from '@/demo/pages'
import { Accordion } from '@/ui/accordion'
import { Empty } from '@/ui/bits'
import { Button } from '@/ui/button'
import { Dialog, DialogClose } from '@/ui/dialog'
import { TextArea, TextField } from '@/ui/field'
import { Tabs } from '@/ui/tabs'
import { toast } from '@/ui/toast'

export function Help() {
  const [typed, setTyped] = useState('')
  const [topic, setTopic] = useState(helpTopics[0]?.name ?? '')
  const [writing, setWriting] = useState(false)
  const [message, setMessage] = useState('')
  const words = typed.toLowerCase().split(/\s+/).filter(Boolean)
  const found = helpTopics.flatMap((t) => t.articles).filter((a) => words.every((w) => `${a.title} ${a.body}`.toLowerCase().includes(w)))
  const list = words.length ? found : (helpTopics.find((t) => t.name === topic)?.articles ?? [])
  const send = (e: FormEvent) => {
    e.preventDefault()
    setWriting(false)
    setMessage('')
    toast('Message sent', { detail: 'We answer within one workday.' })
  }
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mx-auto mt-4 max-w-lg text-center">
        <h1>What do you need help with?</h1>
        <TextField className="mt-5 text-start" hideLabel label="Search help" placeholder="Try “refund” or “invite”" before={<MagnifyingGlassIcon aria-hidden className="size-4.5" />} value={typed} onValueChange={setTyped} />
      </div>
      <div className="mt-10">
        <h2 className="sr-only">Answers</h2>
        {words.length ? (
          <>
            <p role="status" className="mb-3 text-ink-2">{found.length === 1 ? '1 answer' : `${found.length} answers`}</p>
            {found.length ? <Accordion key={typed} items={list} many open={list.slice(0, 1).map((a) => a.title)} /> : <Empty title="No answer for that yet" action={<Button look="secondary" onClick={() => setWriting(true)}>Write to us</Button>}>Try one plain word, or ask us directly.</Empty>}
          </>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[12rem_minmax(0,1fr)]">
            <div className="max-md:hidden"><Tabs vertical label="Topics" value={topic} onChange={setTopic} tabs={helpTopics.map((t) => ({ value: t.name, label: t.name }))} /></div>
            <div className="min-w-0 md:hidden"><Tabs label="Topics" value={topic} onChange={setTopic} tabs={helpTopics.map((t) => ({ value: t.name, label: t.name }))} /></div>
            <section aria-label={topic}>
              <p className="mb-3 text-ink-2">{helpTopics.find((t) => t.name === topic)?.words}</p>
              <Accordion key={topic} items={list} open={list.slice(0, 1).map((a) => a.title)} />
            </section>
          </div>
        )}
      </div>
      <section aria-label="Ask a person" className="mt-14 flex flex-wrap items-center gap-4 rounded-2xl bg-side p-6">
        <div className="me-auto"><h2>Still stuck?</h2><p className="mt-0.5 text-ink-2">Beatriz and Nuno answer from Monday to Friday, 09:00 to 17:00.</p></div>
        <Button look="secondary" onClick={() => setWriting(true)}><EnvelopeSimpleIcon aria-hidden />Write to us</Button>
        <Button onClick={() => toast('Chat opens here')}><ChatCircleIcon aria-hidden />Start a chat</Button>
      </section>
      <Dialog open={writing} onOpenChange={setWriting} title="Write to us" intro="We answer within one workday." actions={<><DialogClose render={<Button look="secondary" />}>Cancel</DialogClose><Button type="submit" form="write">Send</Button></>}>
        <form id="write" onSubmit={send} className="grid gap-4"><TextField label="What is it about?" required /><TextArea label="Tell us more" rows={5} required value={message} onChange={setMessage} /></form>
      </Dialog>
    </div>
  )
}
