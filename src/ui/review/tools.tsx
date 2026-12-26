import { ArrowUUpLeftIcon, ArrowUUpRightIcon, CaretDownIcon, CaretUpIcon, ChatCenteredTextIcon, HighlighterIcon, ImageIcon, LinkIcon, ListBulletsIcon, ListNumbersIcon, MagnifyingGlassIcon, MinusIcon, PlusIcon, QuotesIcon, TableIcon, TextAlignCenterIcon, TextAlignLeftIcon, TextAlignRightIcon, TextBIcon, TextItalicIcon, TextStrikethroughIcon, TextUnderlineIcon, XIcon } from '@phosphor-icons/react'
import { type Editor, useEditorState } from '@tiptap/react'
import { type FormEvent, type ReactNode, useEffect, useState } from 'react'
import { tr } from '@/lib/i18n'
import { finding, lookFor } from '@/lib/review/find'
import { Button } from '../button'
import { Dialog, DialogClose } from '../dialog'
import { TextField } from '../field'
import { Menu, type MenuEntry } from '../menu'
import { type AddOn, AddOnTools, type Desk } from '../writing/add-ons'

const Line = () => <i aria-hidden className="mx-1 h-5 w-px bg-line" />
const kinds = [tr('Text'), tr('Heading 1'), tr('Heading 2'), tr('Heading 3'), tr('Code')] as const

type Props = { editor: Editor; onComment: () => void; finding: boolean; onFind: () => void; addOns: AddOn[]; desk: Desk }

export function Tools({ editor, onComment, finding: open, onFind, addOns, desk }: Props) {
  const [asking, setAsking] = useState<'link' | 'picture'>()
  const on = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      kind: e.isActive('codeBlock') ? 4 : [1, 2, 3].find((level) => e.isActive('heading', { level })) ?? 0,
      bold: e.isActive('bold'), italic: e.isActive('italic'), underline: e.isActive('underline'), strike: e.isActive('strike'), highlight: e.isActive('highlight'), link: e.isActive('link'),
      bullets: e.isActive('bulletList'), numbers: e.isActive('orderedList'), quote: e.isActive('blockquote'), table: e.isActive('table'),
      side: e.isActive({ textAlign: 'center' }) ? 'center' : e.isActive({ textAlign: 'end' }) ? 'end' : 'start',
      undo: e.can().undo(), redo: e.can().redo(), empty: e.state.selection.empty,
    }),
  })
  const run = () => editor.chain().focus()
  const tool = (name: string, icon: ReactNode, act: () => void, pressed?: boolean, disabled?: boolean) => (
    <Button key={name} look="quiet" size="small" icon aria-label={name} title={name} aria-pressed={pressed} disabled={disabled} onClick={act} className="aria-pressed:bg-fill-strong">{icon}</Button>
  )
  const table: MenuEntry[] = on.table
    ? [
        { label: tr('Row above'), run: () => run().addRowBefore().run() }, { label: tr('Row below'), run: () => run().addRowAfter().run() },
        { label: tr('Column before'), run: () => run().addColumnBefore().run() }, { label: tr('Column after'), run: () => run().addColumnAfter().run() },
        'line',
        { label: tr('Delete row'), danger: true, run: () => run().deleteRow().run() }, { label: tr('Delete column'), danger: true, run: () => run().deleteColumn().run() }, { label: tr('Delete table'), danger: true, run: () => run().deleteTable().run() },
      ]
    : []
  const Side = on.side === 'center' ? TextAlignCenterIcon : on.side === 'end' ? TextAlignRightIcon : TextAlignLeftIcon
  const chevron = <CaretDownIcon aria-hidden className="size-3! text-ink-3" />
  return (
    <>
      <div role="group" aria-label={tr('Formatting')} className="flex flex-wrap items-center gap-0.5">
        <Menu
          trigger={<Button look="quiet" size="small" aria-label={tr('{kinds}, kind of text', { kinds: kinds[on.kind] })} className="w-26 justify-between!">{kinds[on.kind]}{chevron}</Button>}
          entries={kinds.map((label, i) => ({ label, checked: on.kind === i, run: () => void (i === 0 ? run().setParagraph().run() : i === 4 ? run().setCodeBlock().run() : run().setHeading({ level: i as 1 | 2 | 3 }).run()) }))}
        />
        <Line />
        {tool(tr('Bold'), <TextBIcon aria-hidden />, () => run().toggleBold().run(), on.bold)}
        {tool(tr('Italic'), <TextItalicIcon aria-hidden />, () => run().toggleItalic().run(), on.italic)}
        {tool(tr('Underline'), <TextUnderlineIcon aria-hidden />, () => run().toggleUnderline().run(), on.underline)}
        {tool(tr('Strike through'), <TextStrikethroughIcon aria-hidden />, () => run().toggleStrike().run(), on.strike)}
        <AddOnTools addOns={addOns} desk={desk} />
        {tool(tr('Highlight'), <HighlighterIcon aria-hidden />, () => run().toggleHighlight().run(), on.highlight)}
        {tool(tr('Link'), <LinkIcon aria-hidden />, () => setAsking('link'), on.link)}
        <Line />
        {tool(tr('Bullet list'), <ListBulletsIcon aria-hidden />, () => run().toggleBulletList().run(), on.bullets)}
        {tool(tr('Numbered list'), <ListNumbersIcon aria-hidden />, () => run().toggleOrderedList().run(), on.numbers)}
        {tool(tr('Quote'), <QuotesIcon aria-hidden />, () => run().toggleBlockquote().run(), on.quote)}
        <Menu
          trigger={<Button look="quiet" size="small" aria-label={tr('Alignment')} title={tr('Alignment')} className="gap-1! px-2!"><Side aria-hidden className="rtl:-scale-x-100" />{chevron}</Button>}
          entries={[[tr('Start'), 'start', TextAlignLeftIcon], [tr('Centre'), 'center', TextAlignCenterIcon], ['End', 'end', TextAlignRightIcon]].map(([label, side, Icon]) => {
            const I = Icon as typeof TextAlignLeftIcon
            return { label: label as string, icon: <I aria-hidden className="rtl:-scale-x-100" />, checked: on.side === side, run: () => void (side === 'start' ? run().unsetTextAlign().run() : run().setTextAlign(side as string).run()) }
          })}
        />
        <Menu
          trigger={<Button look="quiet" size="small" className="gap-1!"><PlusIcon aria-hidden />{tr('Insert')}{chevron}</Button>}
          entries={[
            { label: tr('Table'), icon: <TableIcon />, disabled: on.table, run: () => run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
            { label: tr('Picture'), icon: <ImageIcon />, run: () => setAsking('picture') },
            { label: tr('Dividing line'), icon: <MinusIcon />, run: () => run().setHorizontalRule().run() },
          ]}
        />
        {on.table && <Menu trigger={<Button look="quiet" size="small" className="gap-1!"><TableIcon aria-hidden />{tr('Table')}{chevron}</Button>} entries={table} />}
        <Line />
        {tool(tr('Undo'), <ArrowUUpLeftIcon aria-hidden />, () => run().undo().run(), undefined, !on.undo)}
        {tool(tr('Redo'), <ArrowUUpRightIcon aria-hidden />, () => run().redo().run(), undefined, !on.redo)}
        {tool(tr('Find and replace'), <MagnifyingGlassIcon aria-hidden />, onFind, open)}
        {tool(tr('Comment'), <ChatCenteredTextIcon aria-hidden />, onComment, undefined, on.empty)}
      </div>
      {asking === 'link' && <LinkDialog editor={editor} onClose={() => setAsking(undefined)} />}
      {asking === 'picture' && <PictureDialog editor={editor} onClose={() => setAsking(undefined)} />}
    </>
  )
}

function LinkDialog({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const had = String(editor.getAttributes('link').href ?? '')
  const [typed, setTyped] = useState(had)
  const save = (e: FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const address = typed.trim()
    if (!address) return
    const href = /^(https?:|mailto:|tel:|\/|#)/i.test(address) ? address : `https://${address}`
    if (editor.state.selection.empty && !had) editor.chain().focus().insertContent({ type: 'text', text: address, marks: [{ type: 'link', attrs: { href } }] }).run()
    else editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
    onClose()
  }
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={tr('Link')}>
      <form onSubmit={save} className="grid gap-4 pb-1">
        <TextField label={tr('Address')} placeholder={tr('example.com/page')} autoComplete="off" value={typed} onValueChange={setTyped} />
        <div className="flex justify-end gap-2">
          {had && <Button look="quiet" onClick={() => { editor.chain().focus().extendMarkRange('link').unsetLink().run(); onClose() }}>{tr('Remove')}</Button>}
          <DialogClose render={<Button look="secondary" />}>{tr('Cancel')}</DialogClose>
          <Button type="submit" disabled={!typed.trim()}>{tr('Save')}</Button>
        </div>
      </form>
    </Dialog>
  )
}

function PictureDialog({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const [src, setSrc] = useState('')
  const [alt, setAlt] = useState('')
  const [error, setError] = useState<string>()
  const read = (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return setError(tr('Choose a picture, such as a JPG or PNG'))
    if (file.size > 4e6) return setError(tr('This picture is over 4 MB. Choose a smaller one.'))
    setError(undefined)
    const reader = new FileReader()
    reader.onload = () => setSrc(String(reader.result))
    reader.readAsDataURL(file)
  }
  const save = (e: FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!src || !alt.trim()) return
    editor.chain().focus().setImage({ src, alt: alt.trim() }).run()
    onClose()
  }
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={tr('Picture')}>
      <form onSubmit={save} className="grid gap-4 pb-1">
        <TextField label={tr('File')} type="file" accept="image/*" error={error} onChange={(e) => read((e.target as HTMLInputElement).files?.[0])} />
        {src && <img src={src} alt="" className="max-h-44 justify-self-start rounded-lg" />}
        <TextField label={tr('What it shows')} hint={tr('Read aloud to people who can\'t see it')} value={alt} onValueChange={setAlt} />
        <div className="flex justify-end gap-2">
          <DialogClose render={<Button look="secondary" />}>{tr('Cancel')}</DialogClose>
          <Button type="submit" disabled={!src || !alt.trim()}>{tr('Add picture')}</Button>
        </div>
      </form>
    </Dialog>
  )
}

export function FindBar({ editor, canChange, onClose }: { editor: Editor; canChange: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [next, setNext] = useState('')
  const { at, matches } = useEditorState({ editor, selector: ({ editor: e }) => finding(e.state) })
  const tell = (to: { query?: string; at?: number }) => {
    editor.view.dispatch(editor.state.tr.setMeta(...lookFor(to)))
    requestAnimationFrame(() => editor.view.dom.querySelector('.found-here')?.scrollIntoView({ block: 'center' }))
  }
  useEffect(() => () => void (editor.isDestroyed || editor.view.dispatch(editor.state.tr.setMeta(...lookFor({ query: '' })))), [editor])
  const swap = (m: { from: number; to: number }) => {
    const tr = editor.state.tr
    editor.view.dispatch(next ? tr.insertText(next, m.from, m.to) : tr.delete(m.from, m.to))
  }
  return (
    <form
      role="search"
      aria-label={tr('Find and replace')}
      onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); tell({ at: at + 1 }) }}
      onKeyDown={(e) => { if (e.key === 'Escape') { onClose(); editor.commands.focus() } }}
      className="flex flex-wrap items-center gap-2 border-t border-line p-2"
    >
      <TextField autoFocus size="small" label={tr('Find')} hideLabel placeholder={tr('Find')} className="w-44 max-sm:flex-1" value={query} onValueChange={(q) => { setQuery(q); tell({ query: q }) }} />
      <span role="status" className="min-w-16 text-[0.8125rem] text-ink-2">{query && (matches.length ? tr('{at} of {n}', { at: at + 1, n: matches.length }) : tr('Not found'))}</span>
      <Button look="quiet" size="small" icon aria-label={tr('Previous match')} disabled={!matches.length} onClick={() => tell({ at: at - 1 })}><CaretUpIcon /></Button>
      <Button look="quiet" size="small" icon aria-label={tr('Next match')} disabled={!matches.length} onClick={() => tell({ at: at + 1 })}><CaretDownIcon /></Button>
      {canChange && (
        <>
          <TextField size="small" label={tr('Replace with')} hideLabel placeholder={tr('Replace with')} className="w-44 max-sm:w-full" value={next} onValueChange={setNext} />
          <Button look="secondary" size="small" disabled={!matches.length} onClick={() => { const m = matches[at]; if (m) swap(m) }}>{tr('Replace')}</Button>
          {/* From the end, so the places before stay right. */}
          <Button look="secondary" size="small" disabled={!matches.length} onClick={() => [...matches].reverse().forEach(swap)}>{tr('Replace all')}</Button>
        </>
      )}
      <Button look="quiet" size="small" icon aria-label={tr('Close find and replace')} className="ms-auto" onClick={onClose}><XIcon /></Button>
    </form>
  )
}
