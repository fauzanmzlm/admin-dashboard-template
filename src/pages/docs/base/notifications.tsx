import { useSettings } from '@/lib/settings'
import { Tile } from '@/demo/tiles'
import { Button } from '@/ui/button'
import { ask, askText, choose, tell } from '@/ui/center-alert'
import { SpotPicker } from '@/ui/spot-picker'
import { toast, toastBeside, toastWork } from '@/ui/toast'
import { flag, type Page, text } from '../types'

export const page: Page = {
  when: 'Use a notification to confirm something that just happened, and offer undo when you can. If people must answer before they go on, ask in the centre. Keep that for the few moments that need it, because it stops their work.',
  bench: {
    controls: [text('title', 'Title', 'Order 48209 packed'), text('detail', 'Detail', ''), flag('undo', 'Undo button', true), flag('bad', 'Something failed'), flag('stay', 'Stays until closed')],
    show: (v) => <Button look="secondary" onClick={() => toast(String(v.title), { detail: String(v.detail) || undefined, bad: !!v.bad, stay: !!v.stay, undo: v.undo ? () => toast('Undone') : undefined })}>Show notification</Button>,
    code: (v) => {
      const extra = [v.detail && `  detail: ${JSON.stringify(v.detail)},`, v.undo && '  undo: unpack,', v.bad && '  bad: true,', v.stay && '  stay: true,'].filter(Boolean).join('\n')
      return `toast(${JSON.stringify(v.title)}${extra ? `, {\n${extra}\n}` : ''})`
    },
  },
  examples: [
    { show: 'Place', title: 'Where they appear', note: 'Pick one of six spots. It holds for the whole app, and phones use the full width at the top or bottom.' },
    { show: 'Beside', title: 'Beside a button', note: 'For a word or two about what was just pressed. It goes away by itself, so never put anything important in it.' },
    { show: 'Stays', title: 'Stays until closed', note: 'Keep it for what people shouldn’t miss, or they learn to close everything.' },
    { show: 'WhileItRuns', title: 'Changes as work goes on', note: 'One message goes from working to done, or to what went wrong.' },
    { show: 'Failed', title: 'Something failed', note: 'Say what happened and what to do next.' },
    { show: 'Several', title: 'Several at once', note: 'They stack. Point at the stack, or tab to it, to spread them out.' },
    { show: 'Told', title: 'A message', note: 'Five kinds. Each icon draws itself once.', part: { title: 'In the centre', note: 'For what needs an answer before people go on. Each one is a single line of code, from anywhere in the app.' } },
    { show: 'Sure', title: 'Are you sure?', note: 'The button says what happens. When it can’t be undone, Cancel has the focus, so Enter does no harm.' },
    { show: 'ThreeWays', title: 'Three choices', note: 'The safest way on comes last and stands out.' },
    { show: 'Typed', title: 'Type to answer', note: 'A mistake is explained, and the box stays open.' },
    { show: 'Working', title: 'Waits for the work', note: 'The same box goes from the question to done, or offers another try.' },
    { show: 'ByItself', title: 'Closes by itself', note: 'The line shows the time left. Point at the box to hold it.' },
    { show: 'WithPicture', title: 'With a picture', note: 'For a welcome, or an order that is finished.' },
    { show: 'InTurn', title: 'One after another', note: 'If two are asked for at once, the second waits for the first.' },
  ],
  keys: [[['F6'], 'Moves to the messages'], [['Tab'], 'Moves through them and their buttons'], [['Esc'], 'Closes the message, or cancels the question in the centre'], [['Enter'], 'Presses the button with the focus in the centre']],
  options: [
    ['title', 'What happened. The first thing you pass in.'],
    ['detail', 'A second line.'],
    ['undo', 'Runs when someone presses Undo.', 'no undo button'],
    ['bad', 'Marks a failure, and has it read out at once.'],
    ['stay', 'Stays until someone closes it.', 'gone after 5 seconds'],
    ['id', 'A message with the same id takes the place of the one before.'],
    ['toastBeside', 'Takes what was pressed, a word or two, and a side.', 'above it'],
    ['spot on ToastProvider', 'Where messages appear. The default is in src/lib/settings.tsx.', 'bottom-end'],
    ['tell', 'Says one thing in the centre. Takes a title, then detail, kind, art, button and closeIn.'],
    ['ask', 'Gives back true or false. Takes yes, no and danger, and work to run while the box waits.'],
    ['choose', 'Gives back the id of the choice, or nothing. Takes choices, with the main one last.'],
    ['askText', 'Gives back the text, or nothing. Takes a label, and check to explain what is wrong.'],
    ['kind', 'good, bad, warning, info or question.', 'picked from what is asked'],
    ['done, failed', 'What the box says after the work. Text, or a title with detail.', 'closes when done'],
  ],
}

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))
async function send(works: boolean) {
  await wait(1500)
  if (!works) throw new Error('No answer from the courier')
  return 4
}

export function Place() {
  const [{ messages }, set] = useSettings()
  return (
    <SpotPicker
      label="Where notifications appear"
      value={messages}
      onChange={(spot) => {
        set({ messages: spot })
        toast('Messages appear here', { id: 'spot' })
      }}
    />
  )
}

export function Beside() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button look="secondary" onClick={(e) => toastBeside(e.currentTarget, 'Copied')}>Copy link</Button>
      <Button look="secondary" onClick={(e) => toastBeside(e.currentTarget, 'Saved', 'inline-end')}>Save draft</Button>
      <Button look="secondary" onClick={(e) => toastBeside(e.currentTarget, 'Added to the order', 'bottom')}>Add tile</Button>
    </div>
  )
}

export function Stays() {
  return <Button look="secondary" onClick={() => toast('Kiln 2 is too hot', { bad: true, stay: true, detail: 'It passed 1,200 °C at 14:20. Someone has to look at it.' })}>Show warning</Button>
}

export function WhileItRuns() {
  const book = (works: boolean) =>
    toastWork(send(works), { busy: 'Booking the courier', done: (pallets) => `${pallets} pallets booked for Tuesday`, failed: "The courier didn't answer. Try again in a minute." }).catch(() => {})
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button look="secondary" onClick={() => void book(true)}>Book courier</Button>
      <Button look="secondary" onClick={() => void book(false)}>Book, and let it fail</Button>
    </div>
  )
}

export function Failed() {
  return (
    <Button look="secondary" onClick={() => toast("The invoice wasn't sent", { bad: true, detail: 'linh@post.example bounced. Check the address.' })}>
      Send invoice
    </Button>
  )
}

export function Several() {
  const pack = async () => {
    for (const order of ['48209', '48208', '48204']) {
      toast(`Order ${order} packed`)
      await wait(250)
    }
  }
  return <Button look="secondary" onClick={() => void pack()}>Pack three orders</Button>
}

export function Told() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button look="secondary" onClick={() => void tell('Order sent', { detail: 'Hotel Bayu gets an email with the delivery day.' })}>Done</Button>
      <Button look="secondary" onClick={() => void tell('Glaze is running low', { kind: 'warning', detail: 'There is enough cobalt for two more firings.' })}>Warning</Button>
      <Button look="secondary" onClick={() => void tell("The payment didn't go through", { kind: 'bad', detail: 'The bank said no. Try another card, or call them.' })}>Error</Button>
      <Button look="secondary" onClick={() => void tell('The workshop closes at 13:00', { kind: 'info', detail: 'Orders packed after that leave on Monday.' })}>Information</Button>
      <Button look="secondary" onClick={() => void tell('Not sure how many boxes?', { kind: 'question', detail: 'One box covers half a square metre. Add one more for cuts.', button: 'Got it' })}>Question</Button>
    </div>
  )
}

export function Sure() {
  const remove = async () => {
    if (await ask('Delete order 48204?', { detail: 'The order and its notes will be gone for good.', yes: 'Delete order', danger: true })) toast('Order 48204 deleted')
  }
  const send = async () => {
    if (await ask('Send the order now?', { detail: 'It goes to the workshop straight away.', yes: 'Send order', no: 'Not yet' })) toast('Order sent')
  }
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button look="danger" onClick={() => void remove()}>Delete order</Button>
      <Button look="secondary" onClick={() => void send()}>Send order</Button>
    </div>
  )
}

export function ThreeWays() {
  const leave = async () => {
    const way = await choose('Save the quote first?', {
      detail: 'You changed two lines.',
      choices: [{ id: 'drop', label: "Don't save" }, { id: 'save', label: 'Save' }],
    })
    if (way) toast(way === 'save' ? 'Quote saved' : 'Changes left out')
  }
  return <Button look="secondary" onClick={() => void leave()}>Close quote</Button>
}

export function Typed() {
  const rename = async () => {
    const name = await askText('Name this firing', { label: 'Name', start: 'Kiln 2, morning', yes: 'Save name', check: (n) => (n ? undefined : 'Enter a name') })
    if (name) toast(`Saved as ${name}`)
  }
  const close = async () => {
    const typed = await askText('Close the Kuala Lumpur shop?', { detail: 'Its orders and stock go too.', label: 'Type Kuala Lumpur to confirm', yes: 'Close shop', danger: true, check: (n) => (n === 'Kuala Lumpur' ? undefined : 'That is not the name of the shop') })
    if (typed) toast('The Kuala Lumpur shop is closed')
  }
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button look="secondary" onClick={() => void rename()}>Name firing</Button>
      <Button look="danger" onClick={() => void close()}>Close shop</Button>
    </div>
  )
}

export function Working() {
  // The first try fails on purpose, so you can see both ways it can end.
  const book = (works: boolean) => {
    let tries = 0
    void ask('Book the courier for Tuesday?', {
      detail: 'Four pallets, picked up at 09:00.',
      yes: 'Book courier',
      work: () => send(works || tries++ > 0),
      done: { title: 'The courier is booked', detail: 'Have the pallets ready by 08:45.' },
      failed: { title: "The courier didn't answer", detail: 'Nothing is booked yet.' },
    })
  }
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button look="secondary" onClick={() => book(true)}>Book courier in the centre</Button>
      <Button look="secondary" onClick={() => book(false)}>Fail the first time</Button>
    </div>
  )
}

export function ByItself() {
  return <Button look="secondary" onClick={() => void tell('Invoice sent', { detail: 'Hotel Bayu has it now.', closeIn: 4 })}>Send with a countdown</Button>
}

export function WithPicture() {
  const floor = (
    <div className="grid w-32 grid-cols-4 overflow-hidden rounded-lg">
      {Array.from({ length: 8 }, (_, i) => <Tile key={i} id="kinta" turn={i % 4} />)}
    </div>
  )
  return <Button look="secondary" onClick={() => void tell('Your floor is on its way', { art: floor, detail: '96 Kinta arcs arrive on Tuesday.', button: 'See you Tuesday' })}>Finish order</Button>
}

export function InTurn() {
  const both = () => {
    void tell('Kiln 1 is done', { detail: 'It can be opened at 16:00.' })
    void tell('Kiln 2 needs a new shelf', { kind: 'warning', detail: 'The lowest one has a crack.' })
  }
  return <Button look="secondary" onClick={both}>Show two</Button>
}
