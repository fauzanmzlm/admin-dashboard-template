import { CaretDownIcon, FileArrowDownIcon, FileArrowUpIcon, FileDocIcon, FilePdfIcon, TextAaIcon } from '@phosphor-icons/react'
import type { Extensions } from '@tiptap/core'
import { Highlight } from '@tiptap/extension-highlight'
import { Image } from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'
import { closeHistory } from '@tiptap/pm/history'
import { DOMParser as Reader, type Node } from '@tiptap/pm/model'
import { TextSelection } from '@tiptap/pm/state'
import type { Editor } from '@tiptap/react'
import { type DragEvent, type ReactNode, useState } from 'react'
import { saveBlob } from '@/lib/csv'
import { cx } from '@/lib/cx'
import { locale, tr } from '@/lib/i18n'
import { listChanges } from '@/lib/review/list'
import { settled } from '@/lib/review/settle'
import type { Thread } from '@/lib/review/types'
import { type Case, CaseKeys, setCase } from '@/lib/writing/case'
import { Button } from '../button'
import { choose } from '../center-alert'
import { Menu, type MenuEntry } from '../menu'
import { toast } from '../toast'

/** The editor an add-on works on. */
export type Desk = { editor: Editor; /** The name of the text. Files are called this too. */ name: string; canWrite: boolean; threads?: Thread[] }

/** Something extra for the text editor or the review editor. Give an editor only the ones you need, or write your own. */
export type AddOn = {
  id: string
  extensions?: Extensions
  /** Kinds of content it needs, for an editor that doesn't have them yet. */
  content?: Extensions
  /** A menu between the formatting buttons. */
  tool?: (desk: Desk) => { label: string; icon: ReactNode; entries: MenuEntry[] }
  /** Lines in the File menu. */
  file?: (desk: Desk) => (Exclude<MenuEntry, 'line' | { heading: string }> & { run?: () => void | Promise<void> })[]
  /** Reads a file that was dropped on the text. */
  open?: { test: (file: File) => boolean; read: (file: File, desk: Desk) => Promise<void> }
}

const cases: [Case, string][] = [['lower', tr('lower case')], ['upper', tr('UPPER CASE')], ['sentence', tr('Sentence case')], ['title', tr('Capitalise Each Word')]]

/** lower case, UPPER CASE, Sentence case and Capitalise Each Word, for the picked words or the word at the cursor. */
export const changeCase = ({ language }: { /** The language of the text, such as "tr". */ language?: string } = {}): AddOn => ({
  id: 'case',
  extensions: [CaseKeys],
  tool: ({ editor }) => ({
    label: tr('Change case'), icon: <TextAaIcon aria-hidden />,
    entries: cases.map(([to, label]) => ({
      label,
      run: () => {
        editor.commands.focus()
        const change = setCase(editor.state, to, language)
        if (change) editor.view.dispatch(change)
      },
    })),
  }),
})

type WordOptions = { most?: number; savePicture?: (picture: Blob) => Promise<string> }
const isWord = (file: File) => /\.docx?$/i.test(file.name) || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

async function bringIn(file: File, { editor, canWrite }: Desk, options: WordOptions) {
  if (!canWrite) return
  const { CannotRead, fromWord } = await import('@/lib/writing/from-word')
  try {
    const { html, left } = await fromWord(file, options)
    if (editor.isDestroyed) return
    const { body } = new DOMParser().parseFromString(html, 'text/html')
    // This editor may not have every size of heading, so take the nearest one it has.
    const sizes = (editor.extensionManager.extensions.find((e) => e.name === 'heading')?.options as { levels?: number[] } | undefined)?.levels ?? []
    if (sizes.length) for (const h of body.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
      const was = Number(h.tagName[1])
      const level = sizes.reduce((best, n) => (Math.abs(n - was) < Math.abs(best - was) ? n : best))
      if (level === was) continue
      const next = document.createElement(`h${level}`)
      next.append(...h.childNodes)
      h.replaceWith(next)
    }
    const text = Reader.fromSchema(editor.schema).parse(body)
    if (!hasContent(text)) return void toast(tr('{name} is empty', { name: file.name }), { bad: true, detail: tr('There are no words, tables or pictures in it.') })
    const { doc } = editor.state
    let how: 'replace' | 'add' | undefined = 'replace'
    if (hasContent(doc)) how = await choose(tr('There is text here already'), { detail: tr('Should {name} take its place, or go below it?', { name: file.name }), choices: [{ id: 'add', label: tr('Add below'), look: 'secondary' }, { id: 'replace', label: tr('Replace the text') }] })
    if (!how || editor.isDestroyed) return
    const { tr: change } = editor.state
    const end = change.doc.content.size
    const last = change.doc.lastChild
    const from = how === 'replace' ? 0 : last?.isTextblock && !last.content.size ? end - last.nodeSize : end
    change.replaceWith(from, end, text.content)
    // Suggesting keeps the old text, crossed out, so the place of the new text is only known afterwards.
    change.setSelection(TextSelection.near(change.doc.resolve(Math.min(from + 1, change.doc.content.size)))).scrollIntoView()
    // Undo takes back the whole file at once, and nothing that was typed before it.
    editor.view.dispatch(closeHistory(change))
    editor.view.dispatch(closeHistory(editor.state.tr))
    editor.commands.focus()
    toast(tr('{name} is in', { name: file.name }), { detail: left.length ? tr('Left out: {list}.', { list: new Intl.ListFormat(locale, { type: 'conjunction' }).format(left) }) : undefined, undo: () => editor.commands.undo() })
  } catch (error) {
    toast(tr('{name} can’t be opened', { name: file.name }), { bad: true, detail: error instanceof CannotRead ? error.message : tr('Something went wrong while reading it. Your text is as it was.') })
  }
}

function hasContent(doc: Node) {
  let found = false
  doc.descendants((n) => { if ((n.isText && n.text?.trim()) || ['image', 'table', 'horizontalRule'].includes(n.type.name)) found = true })
  return found
}

/** Opens a .docx file in the editor, chosen from the File menu or dropped on the text. */
export const importWord = (options: WordOptions = {}): AddOn => ({
  id: 'import-word',
  content: [TableKit.configure({ table: { resizable: false } }), Image.configure({ allowBase64: true }), Highlight],
  file: (desk) => desk.canWrite ? [{
    label: tr('Import from Word'), icon: <FileArrowUpIcon />,
    run: () => new Promise<void>((done) => {
      const input = Object.assign(document.createElement('input'), { type: 'file', accept: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
      input.addEventListener('change', () => { const file = input.files?.[0]; if (file) void bringIn(file, desk, options).then(done); else done() })
      input.addEventListener('cancel', () => done())
      input.click()
    }),
  }] : [],
  open: { test: isWord, read: (file, desk) => bringIn(file, desk, options) },
})

/** Letters that Windows or macOS don't allow in the name of a file. */
// oxlint-disable-next-line no-control-regex
const fileName = (name: string) => name.replace(/[\\/:*?"<>|\u0000-\u001F]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || tr('Text')

type Copy = 'clean' | 'changes'
/** One line in the menu, or two when there are changes or comments to keep. */
function copies({ editor, threads = [] }: Desk, icon: ReactNode, save: (copy: Copy) => Promise<void>, names: { plain: string; changes: string; clean: string }, withComments: boolean) {
  const changes = listChanges(editor.state.doc).length
  const notes = withComments && threads.some((t) => t.text)
  if (!changes && !notes) return [{ label: names.plain, icon, run: () => save('clean') }]
  return [
    { label: names.changes, icon, run: () => save('changes') },
    { label: names.clean, icon, run: () => save('clean') },
  ]
}

/** Saves a .docx file. In the review editor, changes and comments can stay as Word's own. */
export const exportWord = (): AddOn => ({
  id: 'export-word',
  file: (desk) => copies(desk, <FileDocIcon />, async (copy) => {
    const name = `${fileName(desk.name)}.docx`
    try {
      const { toWord } = await import('@/lib/writing/to-word')
      const { blob, lost } = await toWord(desk.editor.state.doc, { title: desk.name, language: locale, changes: copy === 'changes', threads: copy === 'changes' ? desk.threads : [] })
      saveBlob(name, blob)
      const notes = [
        lost.pictures && (lost.pictures === 1 ? tr('1 picture couldn’t be read, so it is left out.') : tr('{n} pictures couldn’t be read, so they are left out.', { n: lost.pictures })),
        lost.layout && (lost.layout === 1 ? tr('1 layout change is saved as accepted, because Word can’t show it as a change.') : tr('{n} layout changes are saved as accepted, because Word can’t show them as changes.', { n: lost.layout })),
        lost.comments && (lost.comments === 1 ? tr('1 comment is left out, because its words are gone.') : tr('{n} comments are left out, because their words are gone.', { n: lost.comments })),
      ].filter(Boolean)
      toast(tr('{name} is ready', { name }), { detail: notes.join(' ') || undefined })
    } catch {
      toast(tr('The Word file couldn’t be made'), { bad: true, detail: tr('Your text is as it was. Try again.') })
    }
  }, { plain: tr('Export to Word'), changes: tr('Export to Word with changes and comments'), clean: tr('Export to Word as a clean copy') }, true),
})

/** Opens the print window with only the text on A4 paper. Choosing "Save as PDF" there makes the file. */
export const exportPdf = (): AddOn => ({
  id: 'export-pdf',
  file: (desk) => copies(desk, <FilePdfIcon />, async (copy) => {
    const { printText } = await import('@/lib/writing/print')
    const { doc } = desk.editor.state
    if (!(await printText(copy === 'clean' ? settled(doc, true) : doc, fileName(desk.name)))) toast(tr('Printing is blocked here'), { bad: true, detail: tr('Open the app in its own tab and try again.') })
  }, { plain: tr('Export to PDF'), changes: tr('Export to PDF with changes marked'), clean: tr('Export to PDF as a clean copy') }, false),
})

/** Drop a file on the text to open it. */
export function useAddOns(addOns: AddOn[], desk: Desk) {
  const [over, setOver] = useState(false)
  const files = (e: DragEvent) => desk.canWrite && addOns.some((a) => a.open) && e.dataTransfer.types.includes('Files')
  return {
    over,
    drop: {
      onDragOver: (e: DragEvent) => { if (files(e)) { e.preventDefault(); setOver(true) } },
      onDragLeave: (e: DragEvent) => { if (!e.currentTarget.contains(e.relatedTarget as globalThis.Node | null)) setOver(false) },
      onDropCapture: (e: DragEvent) => {
        setOver(false)
        if (!files(e)) return
        for (const file of e.dataTransfer.files) {
          const open = addOns.find((a) => a.open?.test(file))?.open
          if (!open) continue
          // Before the editor sees it, or the browser would leave the page to open it.
          e.preventDefault()
          e.stopPropagation()
          return void open.read(file, desk)
        }
      },
    },
  }
}

const chevron = <CaretDownIcon aria-hidden className="size-3! text-ink-3" />

/** The File menu, with a line for each add-on that has one. */
export function FileMenu({ addOns, desk, className }: { addOns: AddOn[]; desk: Desk; className?: string }) {
  const [busy, setBusy] = useState(false)
  const wait = (entries: MenuEntry[]): MenuEntry[] => entries.map((e) => (e === 'line' || 'heading' in e ? e : {
    ...e,
    run: e.run && (() => {
      const work = e.run?.() as unknown
      if (!(work instanceof Promise)) return
      setBusy(true)
      void work.finally(() => setBusy(false))
    }),
  }))
  const entries = addOns.flatMap((a) => a.file?.(desk) ?? [])
  if (!entries.length) return null
  return <Menu trigger={<Button look="quiet" size="small" className={cx('gap-1!', className)} busy={busy}>{!busy && <FileArrowDownIcon aria-hidden />}{tr('File')}{chevron}</Button>} entries={wait(entries)} />
}

/** The menus that go between the formatting buttons. */
export function AddOnTools({ addOns, desk }: { addOns: AddOn[]; desk: Desk }) {
  return addOns.map((a) => {
    const tool = a.tool?.(desk)
    return tool && <Menu key={a.id} trigger={<Button look="quiet" size="small" aria-label={tool.label} title={tool.label} className="gap-1! px-2!">{tool.icon}{chevron}</Button>} entries={tool.entries} />
  })
}
