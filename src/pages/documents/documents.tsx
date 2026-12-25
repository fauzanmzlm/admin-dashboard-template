import { DotsThreeIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { demoNow, type Doc, documents } from '@/demo/documents'
import { tr } from '@/lib/i18n'
import { openChanges } from '@/lib/review/read'
import { when } from '@/lib/review/types'
import { Button } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { Menu } from '@/ui/menu'
import { TextLink } from '@/ui/text-link'
import { toast } from '@/ui/toast'
import { DocMark } from './status'

export function Documents() {
  const go = useNavigate()
  const all = documents.use()
  const rows = useMemo(() => all.map((d) => ({ ...d, changes: openChanges(d.content), comments: d.threads.filter((t) => t.text && !t.resolved).length })), [all])
  const waiting = rows.filter((d) => d.changes || d.comments).length
  const add = () => {
    const id = crypto.randomUUID().slice(0, 8)
    documents.set((list) => [{ id, title: tr('Untitled'), about: tr('Note'), status: 'Draft', owner: tr('Inês Matos'), edited: demoNow().toISOString(), content: '<p></p>', threads: [], versions: [] }, ...list])
    void go(`/documents/${id}`)
  }
  const remove = (d: Doc) => {
    const before = documents.get()
    documents.set((list) => list.filter((x) => x.id !== d.id))
    toast(tr('{title} deleted', { title: d.title }), { undo: () => documents.set(() => before) })
  }
  const columns: Column<(typeof rows)[number]>[] = [
    { id: 'title', header: tr('Document'), width: 260, value: (d) => d.title, cell: (d) => <TextLink alone to={`/documents/${d.id}`}>{d.title}</TextLink> },
    { id: 'about', header: tr('Kind'), width: 130, value: (d) => d.about },
    { id: 'status', header: tr('Status'), width: 120, value: (d) => d.status, cell: (d) => <DocMark status={d.status} /> },
    { id: 'owner', header: tr('Owner'), width: 140, value: (d) => d.owner },
    { id: 'changes', header: tr('Open changes'), width: 145, number: true, value: (d) => d.changes },
    { id: 'comments', header: tr('Comments'), width: 120, number: true, value: (d) => d.comments },
    { id: 'edited', header: tr('Edited'), width: 130, value: (d) => d.edited, cell: (d) => when(d.edited, demoNow()) },
    {
      id: 'more', header: tr('Actions'), buttons: true, width: 80, value: () => '',
      cell: (d) => <Menu align="end" trigger={<Button look="quiet" size="small" icon aria-label={tr('Actions for {title}', { title: d.title })}><DotsThreeIcon weight="bold" /></Button>} entries={[{ label: tr('Open'), to: `/documents/${d.id}` }, 'line', { label: 'Delete', icon: <TrashIcon />, danger: true, run: () => remove(d) }]} />,
    },
  ]
  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>{tr('Documents')}</h1>
          <p className="mt-1 text-ink-2">{waiting ? tr('{waiting} {x} open changes or comments.', { waiting, x: waiting === 1 ? tr('has') : tr('have') }) : tr('Nothing is waiting for an answer.')}</p>
        </div>
        <Button onClick={add}><PlusIcon aria-hidden />{tr('New document')}</Button>
      </div>
      <DataTable label={tr('Documents')} rows={rows} columns={columns} getId={(d) => d.id} nameRow={(d) => d.title} search={tr('Find a document')} empty={tr('No documents yet.')} />
    </>
  )
}
