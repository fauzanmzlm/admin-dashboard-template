import { CheckIcon, LockSimpleOpenIcon, PaperPlaneTiltIcon, PencilSimpleIcon } from '@phosphor-icons/react'
import { type FormEvent, useState } from 'react'
import { useParams } from 'react-router'
import { demoNow, type Doc, documents, reviewers } from '@/demo/documents'
import { tr } from '@/lib/i18n'
import { openChanges } from '@/lib/review/read'
import type { Reviewer } from '@/lib/review/types'
import { Avatar } from '@/ui/avatar'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { Dialog, DialogClose } from '@/ui/dialog'
import { TextField } from '@/ui/field'
import { ReviewEditor } from '@/ui/review/review-editor'
import { changeCase, exportPdf, exportWord, importWord } from '@/ui/writing/add-ons'
import { Select } from '@/ui/select'
import { toast } from '@/ui/toast'
import { DocMark } from './status'

const addOns = [importWord(), exportWord(), exportPdf(), changeCase()]
const change = (id: string, next: Partial<Doc>) => documents.set((all) => all.map((d) => (d.id === id ? { ...d, ...next } : d)))

export function DocumentPage() {
  const { id = '' } = useParams()
  const doc = documents.use().find((d) => d.id === id)
  if (!doc) return <Empty title={tr('This document is not here')} action={<LinkButton to="/documents">{tr('See all documents')}</LinkButton>}>{tr('It may have been deleted.')}</Empty>
  return <Open key={id} doc={doc} />
}

function Open({ doc }: { doc: Doc }) {
  const [name, setName] = useState(tr('Inês Matos'))
  const [renaming, setRenaming] = useState<string>()
  const me = reviewers.find((r) => r.name === name) ?? (reviewers[0] as Reviewer)
  const approve = () => {
    const changes = openChanges(doc.content)
    const comments = doc.threads.filter((t) => t.text && !t.resolved).length
    if (changes || comments) return toast(tr('Not ready to approve'), { bad: true, detail: tr('First settle {x}.', { x: [changes && tr('{changes} open {x}', { changes, x: changes === 1 ? tr('change') : tr('changes') }), comments && `${comments} ${comments === 1 ? 'comment' : 'comments'}`].filter(Boolean).join(' and ') }) })
    change(doc.id, { status: 'Approved' })
    toast(tr('{title} approved', { title: doc.title }), { undo: () => change(doc.id, { status: doc.status }) })
  }
  const rename = (e: FormEvent) => {
    e.preventDefault()
    if (!renaming?.trim()) return
    change(doc.id, { title: renaming.trim() })
    setRenaming(undefined)
  }
  return (
    <>
      <Breadcrumb items={[{ label: tr('Documents'), to: '/documents' }, { label: doc.title }]} />
      <div className="mt-3 mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h1 className="min-w-0 [overflow-wrap:anywhere]">{doc.title}</h1>
            {me.can === 'edit' && <Button look="quiet" size="small" icon aria-label={tr('Rename')} title={tr('Rename')} onClick={() => setRenaming(doc.title)}><PencilSimpleIcon /></Button>}
          </div>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 text-ink-2"><DocMark status={doc.status} /><span>{tr('Owned by {owner}', { owner: doc.owner })}</span></p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          {/* Only for the demo. In your app this is whoever is signed in. */}
          <Select label={tr('Try it as')} className="w-56" value={me.name} onChange={setName} options={reviewers.map((r) => ({ value: r.name, label: `${r.name}, ${{ edit: 'editor', suggest: 'reviewer', comment: 'guest' }[r.can]}`, art: <Avatar name={r.name} size="small" decorative /> }))} />
          {me.can === 'edit' && doc.status === 'Draft' && <Button className="h-10!" onClick={() => { change(doc.id, { status: 'In review' }); toast(tr('Sent for review'), { undo: () => change(doc.id, { status: 'Draft' }) }) }}><PaperPlaneTiltIcon aria-hidden />{tr('Send for review')}</Button>}
          {me.can === 'edit' && doc.status === 'In review' && <Button className="h-10!" onClick={approve}><CheckIcon aria-hidden />{tr('Approve')}</Button>}
          {me.can === 'edit' && doc.status === 'Approved' && <Button look="secondary" className="h-10!" onClick={() => change(doc.id, { status: 'In review' })}><LockSimpleOpenIcon aria-hidden />{tr('Open again')}</Button>}
        </div>
      </div>
      {doc.status === 'Approved' && <p className="mb-4 rounded-lg bg-fill px-4 py-2.5">{tr('This document is approved, so nobody can change it.')}</p>}
      <ReviewEditor label={doc.title} value={doc} onChange={({ content, threads, versions }) => change(doc.id, { content, threads, versions, edited: demoNow().toISOString() })} people={reviewers} me={me} start={doc.status === 'Draft' ? 'edit' : 'suggest'} locked={doc.status === 'Approved'} now={demoNow} addOns={addOns} />
      <Dialog open={renaming !== undefined} onOpenChange={(open) => !open && setRenaming(undefined)} title={tr('Rename')}>
        <form onSubmit={rename} className="grid gap-4 pb-1">
          <TextField label={tr('Title')} value={renaming ?? ''} onValueChange={setRenaming} />
          <div className="flex justify-end gap-2"><DialogClose render={<Button look="secondary" />}>{tr('Cancel')}</DialogClose><Button type="submit" disabled={!renaming?.trim()}>{tr('Save')}</Button></div>
        </form>
      </Dialog>
    </>
  )
}
