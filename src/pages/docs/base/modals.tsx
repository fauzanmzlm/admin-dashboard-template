import { useState } from 'react'
import { Button } from '@/ui/button'
import { Dialog, DialogClose } from '@/ui/dialog'
import { TextField } from '@/ui/field'
import { toast } from '@/ui/toast'
import { layer } from '../keys'
import { type Page, pick, text } from '../types'

export const page: Page = {
  when: 'Use a modal when people must decide or fill in something before going on. To look at details while keeping their place, use an offcanvas. For good news, use a notification.',
  bench: {
    controls: [text('title', 'Title', 'Cancel this firing?'), text('intro', 'Text', 'The kiln will be free from 18:00.'), pick('size', 'Size', ['small', 'medium', 'large', 'full'])],
    show: (v) => (
      <Dialog
        title={String(v.title)}
        intro={String(v.intro)}
        size={v.size as 'small'}
        trigger={<Button look="secondary">Open modal</Button>}
        actions={<><DialogClose render={<Button look="secondary">Keep it</Button>} /><DialogClose render={<Button>Cancel firing</Button>} /></>}
      />
    ),
    code: (v) => `<Dialog\n  title=${JSON.stringify(v.title)}\n  intro=${JSON.stringify(v.intro)}${v.size === 'small' ? '' : `\n  size="${v.size}"`}\n  trigger={<Button look="secondary">Open modal</Button>}\n  actions={\n    <>\n      <DialogClose render={<Button look="secondary">Keep it</Button>} />\n      <DialogClose render={<Button>Cancel firing</Button>} />\n    </>\n  }\n/>`,
  },
  examples: [
    { show: 'Remove', title: 'Confirming', note: 'Name the thing, say what is lost, and repeat the action on the button.' },
    { show: 'WithForm', title: 'With a form', note: 'Enter submits. It stays open if something is missing.' },
    { show: 'Long', title: 'Long text', note: 'Only the middle scrolls, so the title and buttons stay in view.' },
    { show: 'Full', title: 'Full screen', note: 'For work that needs the space.' },
  ],
  keys: layer,
  options: [
    ['title', 'What is being asked.'],
    ['intro', 'One or two sentences under the title.'],
    ['actions', 'Buttons, with the main one last.'],
    ['size', 'small, medium, large or full.', 'small'],
    ['long', 'Lets the keyboard scroll text that is longer than the screen.'],
    ['trigger', 'The button that opens it.'],
    ['open, onOpenChange', 'Opens and closes it from your own code.', 'the trigger does it'],
  ],
}

export function Remove() {
  return (
    <Dialog
      title="Delete order 48204?"
      intro="The order and its notes will be gone for good. The customer is not told."
      trigger={<Button look="danger">Delete order</Button>}
      actions={
        <>
          <DialogClose render={<Button look="secondary">Keep order</Button>} />
          <DialogClose render={<Button look="danger" onClick={() => toast('Order 48204 deleted')}>Delete order</Button>} />
        </>
      }
    />
  )
}

export function WithForm() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const save = () => {
    if (!name.trim()) return setError('Give the glaze a name')
    setOpen(false)
    setName('')
    toast(`${name.trim()} added`)
  }
  return (
    <Dialog
      title="Add a glaze"
      open={open}
      onOpenChange={setOpen}
      trigger={<Button look="secondary">Add a glaze</Button>}
      actions={<><DialogClose render={<Button look="secondary">Cancel</Button>} /><Button type="submit" form="glaze-form">Add glaze</Button></>}
    >
      <form
        id="glaze-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <TextField label="Name" hint="As it will appear in the shop" value={name} error={error} onValueChange={(v) => { setName(v); setError('') }} />
      </form>
    </Dialog>
  )
}

export function Long() {
  const parts = [['Ordering', 'An order is agreed when we confirm the date. Colours vary a little between firings.'], ['Delivery', 'We deliver to the kerb. Someone needs to be there to sign and count the boxes.'], ['Breakages', 'Tell us within three days and send a photo. We replace anything broken on the way.'], ['Returns', 'Unopened boxes can come back within 30 days. Tiles made to order cannot.'], ['Payment', 'Trade accounts have 30 days. All other orders are paid before they ship.'], ['Samples', 'The first three samples are free. More cost RM2 each, taken off your next order.']] as const
  return (
    <Dialog long title="Terms of sale" trigger={<Button look="secondary">Read the terms</Button>} actions={<DialogClose render={<Button>Done</Button>} />}>
      <div className="grid gap-5">
        {parts.map(([title, words]) => (
          <section key={title}><h3 className="font-[560]">{title}</h3><p className="mt-1 leading-relaxed text-ink-2">{words} If anything is unclear, ask before you order.</p></section>
        ))}
      </div>
    </Dialog>
  )
}

export function Full() {
  return (
    <Dialog size="full" title="Room planner" intro="Lay out a floor before you order." trigger={<Button look="secondary">Open the planner</Button>} actions={<DialogClose render={<Button>Save plan</Button>} />}>
      <div className="grid h-full min-h-48 place-items-center rounded-xl bg-fill text-ink-2">Your content goes here</div>
    </Dialog>
  )
}
