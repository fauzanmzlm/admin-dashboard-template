import { useSettings } from '@/lib/settings'
import { Button } from '@/ui/button'
import { SpotPicker } from '@/ui/spot-picker'
import { toast, toastBeside, toastWork } from '@/ui/toast'
import { flag, type Page, text } from '../types'

export const page: Page = {
  when: 'Use a notification to confirm something that just happened, and offer undo when you can. If people must act on it, use an alert, because a notification goes away.',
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
  ],
  keys: [[['F6'], 'Moves to the messages'], [['Tab'], 'Moves through them and their buttons'], [['Esc'], 'Closes the message']],
  options: [
    ['title', 'What happened. The first thing you pass in.'],
    ['detail', 'A second line.'],
    ['undo', 'Runs when someone presses Undo.', 'no undo button'],
    ['bad', 'Marks a failure, and has it read out at once.'],
    ['stay', 'Stays until someone closes it.', 'gone after 5 seconds'],
    ['id', 'A message with the same id takes the place of the one before.'],
    ['toastBeside', 'Takes what was pressed, a word or two, and a side.', 'above it'],
    ['spot on ToastProvider', 'Where messages appear. The default is in src/lib/settings.tsx.', 'bottom-end'],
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
    <Button look="secondary" onClick={() => toast("The invoice wasn't sent", { bad: true, detail: 'greta@lindqvist.example bounced. Check the address.' })}>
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
