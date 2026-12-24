import { EditorContent, type JSONContent, useEditor } from '@tiptap/react'
import { useState } from 'react'
import { reviewExtensions } from '@/lib/review/extensions'

/** A document to read, with any changes it holds marked. Give it a new `key` to show another one. */
export function ReviewText({ label, content, people }: { label: string; content: JSONContent | string; people?: string[] }) {
  const [extensions] = useState(() => reviewExtensions({ people }))
  const editor = useEditor({ extensions, content, editable: false, editorProps: { attributes: { role: 'document', 'aria-label': label, class: 'long-text review-text outline-none' } } })
  return <EditorContent editor={editor} />
}
