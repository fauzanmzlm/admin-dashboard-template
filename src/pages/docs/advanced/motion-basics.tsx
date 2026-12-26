import { ArrowClockwiseIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Tile, tileIds, tiles } from '@/demo/tiles'
import { feels, speeds } from '@/lib/motion'
import { Appear, type AppearProps } from '@/ui/appear'
import { Button } from '@/ui/button'
import { type Page, pick, props } from '../types'

const Replay = ({ onClick, children = 'Play again' }: { onClick: () => void; children?: string }) => <Button look="secondary" size="small" onClick={onClick}><ArrowClockwiseIcon aria-hidden />{children}</Button>

function Stage(p: Pick<AppearProps, 'kind' | 'speed' | 'feel' | 'distance'>) {
  const [again, setAgain] = useState(0)
  return (
    <div className="grid justify-items-center gap-8">
      <Appear {...p} again={`${again}${p.kind}${p.speed}${p.feel}${p.distance}`}>
        <div className="flex w-64 items-center gap-3.5 rounded-xl bg-panel p-3.5 ring-1 ring-line"><Tile id="sireh" size={52} className="rounded-lg" /><p><span className="font-[560]">Sireh leaf</span><br /><span className="text-ink-2">Out of the kiln</span></p></div>
      </Appear>
      <Replay onClick={() => setAgain(again + 1)} />
    </div>
  )
}

export const page: Page = {
  when: 'Use it when something new arrives because of what someone did. If a page only loads, let it be there. Slide things that come from somewhere, fade things that don’t, and keep it under a third of a second.',
  bench: {
    controls: [pick('kind', 'Movement', ['fade', 'slide', 'grow', 'turn'], 'slide'), pick('speed', 'Speed', Object.keys(speeds), 'normal'), pick('feel', 'Feel', Object.keys(feels), 'soft'), pick('distance', 'Distance', ['8', '16', '40'], '16')],
    show: (v) => <Stage kind={v.kind as 'fade'} speed={v.speed as 'fast'} feel={v.feel as 'soft'} distance={Number(v.distance)} />,
    code: ({ distance, ...v }) => `<Appear${props(v, { kind: 'fade', speed: 'normal', feel: 'soft' })}${v.kind === 'slide' && distance !== '16' ? ` distance={${distance}}` : ''}>\n  <TileCard />\n</Appear>`,
  },
  examples: [
    { show: 'OneByOne', title: 'One after another', note: 'A short wait between each leads the eye. Stop at about six, or the last one feels late.' },
    { show: 'Feels', title: 'The three feels', note: 'The same distance and time. Only the pace differs.' },
  ],
  options: [
    ['kind', 'fade, slide, grow or turn.', 'fade'],
    ['speed', `fast is ${speeds.fast}, normal ${speeds.normal} and slow ${speeds.slow} thousandths of a second.`, 'normal'],
    ['feel', 'soft settles, even keeps one pace, lively goes a touch too far.', 'soft'],
    ['distance', 'How far it slides, in pixels.', '16'],
    ['wait', 'Waits this long first, in thousandths of a second.', '0'],
    ['again', 'Plays again each time this changes.'],
    ['onScroll', 'Waits until it scrolls into view, then plays once.'],
  ],
}

export function OneByOne() {
  const [again, setAgain] = useState(0)
  return (
    <div className="grid justify-items-center gap-6">
      <div className="flex flex-wrap justify-center gap-3">
        {tileIds.map((id, i) => <Appear key={id} kind="slide" wait={i * 50} again={again}><Tile id={id} size={64} className="rounded-lg" /><span className="sr-only">{tiles[id].name}</span></Appear>)}
      </div>
      <Replay onClick={() => setAgain(again + 1)} />
    </div>
  )
}

export function Feels() {
  const [there, setThere] = useState(false)
  return (
    <div className="grid w-full max-w-md gap-5">
      {(Object.keys(feels) as (keyof typeof feels)[]).map((name) => (
        <div key={name} className="flex items-center gap-4">
          <span className="w-12 capitalize">{name}</span>
          <div className="relative h-8 flex-1 rounded-lg bg-fill">
            <span aria-hidden className="absolute size-8 rounded-lg bg-act" style={{ insetInlineStart: there ? 'calc(100% - 2rem)' : 0, transition: `inset-inline-start 700ms ${feels[name]}` }} />
          </div>
        </div>
      ))}
      <div className="justify-self-center"><Replay onClick={() => setThere(!there)}>Send them over</Replay></div>
    </div>
  )
}
