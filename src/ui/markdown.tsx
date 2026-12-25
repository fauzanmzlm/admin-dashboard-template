import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router'
import { tr } from '@/lib/i18n'
import { type Block, type Inline, readMarkdown } from '@/lib/markdown'
import { Highlighted } from './code-block'

const words = (all: Inline[]): ReactNode =>
  all.map((one, i) => {
    if (one.kind === 'text') return one.text
    if (one.kind === 'code') return <code key={i}>{one.text}</code>
    if (one.kind === 'link' && one.href.startsWith('/')) return <Link key={i} to={one.href}>{words(one.inside)}</Link>
    if (one.kind === 'link') return <a key={i} href={one.href} {...(/^https?:/.test(one.href) && { target: '_blank', rel: 'noreferrer' })}>{words(one.inside)}</a>
    return <one.kind key={i}>{words(one.inside)}</one.kind>
  })

const draw = (blocks: Block[], top: number): ReactNode =>
  blocks.map((b, i) => {
    if (b.kind === 'heading') {
      const Tag = `h${Math.max(2, Math.min(6, b.level + top - 1))}` as 'h2'
      return <Tag key={i}>{words(b.inside)}</Tag>
    }
    if (b.kind === 'text') return <p key={i}>{b.lines.map((l, n) => <Fragment key={n}>{n > 0 && <br />}{words(l)}</Fragment>)}</p>
    if (b.kind === 'code') return <pre key={i} tabIndex={0} aria-label={tr('Code')} dir="ltr"><code><Highlighted code={b.text} /></code></pre>
    if (b.kind === 'quote') return <blockquote key={i}>{draw(b.blocks, top)}</blockquote>
    if (b.kind === 'line') return <hr key={i} />
    const items = b.items.map((item, n) => (
      <li key={n} className={item.done === undefined ? undefined : 'list-none -ms-[1.4em]'}>
        {item.done !== undefined && <input type="checkbox" checked={item.done} disabled aria-label={item.done ? tr('Done') : tr('Not done')} className="me-2 align-[-0.1em] accent-ink" />}
        {words(item.inside)}
        {draw(item.more, top)}
      </li>
    ))
    return b.ordered ? <ol key={i} start={b.from}>{items}</ol> : <ul key={i}>{items}</ul>
  })

/** Shows Markdown as finished text. `top` is the level of its biggest heading, to fit the page around it. */
export function Markdown({ children, top = 2, className = 'long-text' }: { children: string; top?: 2 | 3 | 4; className?: string }) {
  const blocks = readMarkdown(children)
  const biggest = Math.min(3, ...blocks.map((b) => (b.kind === 'heading' ? b.level : 3)))
  return <div className={className}>{draw(blocks, top - biggest + 1)}</div>
}
