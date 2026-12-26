import { ArrowUUpLeftIcon, ArrowUUpRightIcon, CodeIcon, LinkIcon, LinkBreakIcon, ListBulletsIcon, ListNumbersIcon, QuotesIcon, TextBIcon, TextHTwoIcon, TextItalicIcon, TextStrikethroughIcon } from '@phosphor-icons/react'
import { Placeholder } from '@tiptap/extensions'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import { StarterKit } from '@tiptap/starter-kit'
import { type FormEvent, type ReactNode, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { Dialog, DialogClose } from './dialog'
import { TextField } from './field'
import { type AddOn, AddOnTools, FileMenu, useAddOns } from './writing/add-ons'

type Props = {
  label: string
  /** HTML to start with. */
  start?: string
  placeholder?: string
  onChange?: (html: string) => void
  /** Warns when the text is longer than this many characters. */
  most?: number
  /** Buttons at the bottom, such as Send. */
  actions?: ReactNode
  /** Extra tools, such as importWord() and changeCase(). They are read once, when the editor opens. */
  addOns?: AddOn[]
}

const none: AddOn[] = []

/** Writing with headings, lists, links and quotes. Typing # or - at the start of a line works too. */
export function Editor({ label, start = '', placeholder = tr('Write something'), onChange, most, actions, addOns = none }: Props) {
  const [linking, setLinking] = useState<string>()
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, defaultProtocol: 'https' } }), Placeholder.configure({ placeholder }), ...addOns.flatMap((a) => [...(a.content ?? []), ...(a.extensions ?? [])])],
    content: start,
    editorProps: { attributes: { 'aria-label': label, role: 'textbox', 'aria-multiline': 'true', class: 'long-text review-text min-h-40 px-5 py-4 outline-none' } },
    onUpdate: ({ editor: e }) => onChange?.(e.getHTML()),
  })
  const on = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'), italic: e.isActive('italic'), strike: e.isActive('strike'), code: e.isActive('code'), heading: e.isActive('heading', { level: 2 }),
      bullets: e.isActive('bulletList'), numbers: e.isActive('orderedList'), quote: e.isActive('blockquote'), link: e.isActive('link'),
      undo: e.can().undo(), redo: e.can().redo(), length: e.getText().length, words: e.getText().split(/\s+/).filter(Boolean).length,
    }),
  })
  const desk = { editor, name: label, canWrite: true }
  const { over: dropping, drop } = useAddOns(addOns, desk)
  const run = () => editor.chain().focus()
  const tools: ([name: string, icon: ReactNode, active: boolean | undefined, act: () => void, off?: boolean] | null)[] = [
    [tr('Bold'), <TextBIcon aria-hidden />, on.bold, () => run().toggleBold().run()],
    [tr('Italic'), <TextItalicIcon aria-hidden />, on.italic, () => run().toggleItalic().run()],
    [tr('Strike through'), <TextStrikethroughIcon aria-hidden />, on.strike, () => run().toggleStrike().run()],
    [tr('Code'), <CodeIcon aria-hidden />, on.code, () => run().toggleCode().run()],
    null,
    [tr('Heading'), <TextHTwoIcon aria-hidden />, on.heading, () => run().toggleHeading({ level: 2 }).run()],
    [tr('Bullet list'), <ListBulletsIcon aria-hidden />, on.bullets, () => run().toggleBulletList().run()],
    [tr('Numbered list'), <ListNumbersIcon aria-hidden />, on.numbers, () => run().toggleOrderedList().run()],
    [tr('Quote'), <QuotesIcon aria-hidden />, on.quote, () => run().toggleBlockquote().run()],
    [tr('Link'), <LinkIcon aria-hidden />, on.link, () => setLinking(String(editor.getAttributes('link').href ?? ''))],
    null,
    [tr('Undo'), <ArrowUUpLeftIcon aria-hidden />, undefined, () => run().undo().run(), !on.undo],
    [tr('Redo'), <ArrowUUpRightIcon aria-hidden />, undefined, () => run().redo().run(), !on.redo],
  ]
  const over = most !== undefined && on.length > most
  const saveLink = (e: FormEvent) => {
    e.preventDefault()
    // The dialog sits inside React's tree, so stop a form around the editor from sending too.
    e.stopPropagation()
    const typed = linking?.trim()
    if (!typed) return
    const href = /^(https?:|mailto:|tel:|\/|#)/i.test(typed) ? typed : `https://${typed}`
    if (editor.state.selection.empty && !on.link) run().insertContent({ type: 'text', text: typed, marks: [{ type: 'link', attrs: { href } }] }).run()
    else run().extendMarkRange('link').setLink({ href }).run()
    setLinking(undefined)
  }
  return (
    <div {...drop} className={cx('w-full min-w-0 rounded-xl bg-panel ring-1 focus-within:ring-ink', dropping ? 'ring-2 ring-focus' : 'ring-edge/70')}>
      <div role="group" aria-label={tr('Formatting')} className="flex flex-wrap items-center gap-0.5 border-b border-line p-1.5">
        {tools.map((t, i) => t ? <Button key={t[0]} look="quiet" size="small" icon aria-label={t[0]} title={t[0]} aria-pressed={t[2]} disabled={t[4]} onClick={t[3]} className="aria-pressed:bg-fill-strong">{t[1]}</Button> : <i key={i} aria-hidden className="mx-1 h-5 w-px bg-line" />)}
        {addOns.length > 0 && <i aria-hidden className="mx-1 h-5 w-px bg-line" />}
        <AddOnTools addOns={addOns} desk={desk} />
        <FileMenu addOns={addOns} desk={desk} className="ms-auto" />
      </div>
      <EditorContent editor={editor} />
      <div className="flex min-h-11 flex-wrap items-center gap-2 border-t border-line p-2 ps-5">
        <p className={over ? 'flex-1 text-[0.8125rem] text-bad' : 'flex-1 text-[0.8125rem] text-ink-2'}>{over ? tr('{n} characters too long', { n: on.length - (most ?? 0) }) : `${on.words === 1 ? tr('1 word') : tr('{n} words', { n: on.words })}`}</p>
        {actions}
      </div>
      <Dialog open={linking !== undefined} onOpenChange={(open) => !open && setLinking(undefined)} title={tr('Link')}>
        <form onSubmit={saveLink} className="grid gap-4 pb-1">
          <TextField label={tr('Address')} placeholder={tr('example.com/page')} autoComplete="off" value={linking ?? ''} onValueChange={setLinking} />
          <div className="flex justify-end gap-2">
            {on.link && <Button look="quiet" onClick={() => { run().extendMarkRange('link').unsetLink().run(); setLinking(undefined) }}><LinkBreakIcon aria-hidden />{tr('Remove')}</Button>}
            <DialogClose render={<Button look="secondary" />}>{tr('Cancel')}</DialogClose>
            <Button type="submit" disabled={!linking?.trim()}>{tr('Save')}</Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
