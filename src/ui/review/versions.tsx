import type { Node } from '@tiptap/pm/model'
import { type FormEvent, useMemo, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { compare } from '@/lib/review/compare'
import { listChanges } from '@/lib/review/list'
import { readDocument } from '@/lib/review/read'
import { settled } from '@/lib/review/settle'
import { type Version, when } from '@/lib/review/types'
import { Avatar } from '../avatar'
import { Empty } from '../bits'
import { Button } from '../button'
import { TextField } from '../field'
import { Offcanvas } from '../offcanvas'
import { ReviewText } from './review-text'

type Props = { doc: Node; versions: Version[]; now: () => Date; canChange: boolean; onSave: (name: string) => void; onBack: (version: Version) => void; onClose: () => void }

/** Named copies of the document, and what changed since each one. */
export function Versions({ doc, versions, now, canChange, onSave, onBack, onClose }: Props) {
  const list = [...versions].sort((a, b) => b.at.localeCompare(a.at))
  const [chosen, setChosen] = useState(list[0]?.id)
  const [name, setName] = useState('')
  const version = list.find((v) => v.id === chosen)
  const difference = useMemo(() => {
    if (!version) return
    const seen = compare(settled(readDocument(version.content, doc.type.schema), true), settled(doc, true))
    return { json: seen.toJSON() as object, same: !listChanges(seen).length }
  }, [version, doc])
  const save = (e: FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!name.trim()) return
    onSave(name.trim())
    setName('')
  }
  return (
    <Offcanvas open onOpenChange={(open) => !open && onClose()} wide title={tr('Versions')} intro={tr('Save the document as it is now, and go back to it whenever you need.')} actions={version && canChange && <Button look="secondary" onClick={() => onBack(version)}>{tr('Bring back “{name}”', { name: version.name })}</Button>}>
      {canChange && (
        <form onSubmit={save} className="flex items-end gap-2">
          <TextField label={tr('Name this version')} placeholder={tr('Before the meeting')} className="flex-1" value={name} onValueChange={setName} />
          <Button type="submit" className="h-10!" disabled={!name.trim()}>{tr('Save')}</Button>
        </form>
      )}
      {list.length ? (
        <ul className="mt-5 grid gap-1">
          {list.map((v) => (
            <li key={v.id}>
              <button type="button" aria-pressed={v.id === chosen} onClick={() => setChosen(v.id)} className={cx('flex w-full items-center gap-3 rounded-lg p-2 text-start hover:bg-fill', v.id === chosen && 'bg-fill')}>
                <Avatar name={v.who} size="small" decorative />
                <span className="min-w-0"><span className="block truncate font-[560]">{v.name}</span><span className="block truncate text-[0.8125rem] text-ink-2">{v.who}, {when(v.at, now())}</span></span>
              </button>
            </li>
          ))}
        </ul>
      ) : <Empty title={tr('No versions yet')} className="py-10">{tr('Save one before you send the document on.')}</Empty>}
      {version && difference && (
        <section aria-label={tr('What changed since {name}', { name: version.name })} className="mt-6 border-t border-line pt-5">
          <h3 className="font-[560]">{difference.same ? tr('Nothing changed since this version') : tr('What changed since this version')}</h3>
          {!difference.same && <p className="mt-0.5 mb-4 text-[0.8125rem] text-ink-2">{tr('As if every open change were accepted.')}</p>}
          {!difference.same && <ReviewText key={`${version.id}${doc.content.size}`} label={tr('Changes since {name}', { name: version.name })} content={difference.json} />}
        </section>
      )}
    </Offcanvas>
  )
}
