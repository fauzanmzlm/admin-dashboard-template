import { useState } from 'react'
import { MyTable } from '@/pages/docs/tables/data-table'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { TextField } from '@/ui/field'
import { Panel } from '@/ui/panel'
import { toast } from '@/ui/toast'

/**
 * Your page to try things on. Change anything, and save to see it.
 * For another page, copy this file and give it a new name: `my-form.tsx` shows up in the menu as "My form".
 */
export default function MyPage() {
  const [name, setName] = useState('')
  const [count, setCount] = useState(0)

  return (
    <>
      <h1>{tr('My page')}</h1>
      <p className="mt-1.5 text-ink-2">{tr('Try anything here. No other page depends on it.')}</p>

      {/* The same table as "Your own table" on the Data table page. Change it there, and both change. */}
      <div className="mt-6"><MyTable /></div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel title={tr('A field and a button')}>
          <div className="grid justify-items-start gap-4">
            <TextField label={tr('Your name')} value={name} onValueChange={setName} className="w-full" />
            <Button onClick={() => toast(name.trim() ? tr('Hello, {name}', { name: name.trim() }) : tr('Hello, you'))}>{tr('Say hello')}</Button>
          </div>
        </Panel>

        <Panel title={tr('A number that changes')}>
          <p className="text-4xl font-[520] tabular-nums">{count}</p>
          <div className="mt-4 flex gap-2">
            <Button look="secondary" onClick={() => setCount(count + 1)}>{tr('Add one')}</Button>
            <Button look="secondary" onClick={() => setCount(0)}>{tr('Start over')}</Button>
          </div>
        </Panel>
      </div>
    </>
  )
}
