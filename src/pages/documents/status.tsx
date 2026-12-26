import { tr } from '@/lib/i18n'
import { CheckCircleIcon, ChatCenteredTextIcon, PencilSimpleLineIcon } from '@phosphor-icons/react'
import type { DocStatus } from '@/demo/documents'

const looks = { Draft: [PencilSimpleLineIcon, 'text-ink-3'], 'In review': [ChatCenteredTextIcon, 'text-warn'], Approved: [CheckCircleIcon, 'text-good'] } as const

export function DocMark({ status }: { status: DocStatus }) {
  const [Icon, colour] = looks[status]
  return <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><Icon size={16} weight="fill" className={colour} aria-hidden />{tr(status)}</span>
}
