import captions from '@/demo/media/laying-a-floor.vtt?url'
import poster from '@/demo/media/laying-a-floor.jpg'
import floorVideo from '@/demo/media/laying-a-floor.mp4'
import { EmbedVideo, Video } from '@/ui/video'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use your own file for short clips, and YouTube or Vimeo for long ones. Always add captions, because many people watch with the sound off.',
  examples: [
    { show: 'OwnFile', title: 'Your own file', note: 'With captions, and a poster so there is something to see before it plays.' },
    { show: 'YouTube', title: 'YouTube', note: 'Nothing loads from YouTube until someone presses play. It plays in the running template, but not in the one-file preview.' },
    { show: 'Vimeo', title: 'Vimeo' },
    { show: 'Square', title: 'Square', note: 'Square and tall suit clips filmed on a phone.' },
  ],
  options: [
    ['title', 'What the video is. Read aloud, and used by the player.'],
    ['from, id', 'youtube or vimeo, and the code from the video address.'],
    ['cover', 'What to show before it plays.'],
    ['ratio', 'wide, square or tall.', 'wide'],
    ['captions', 'A .vtt file, for your own videos.'],
  ],
}

export function OwnFile() {
  return (
    <div className="w-full max-w-xl">
      <Video title="Laying a floor of Alfama arc tiles" src={floorVideo} poster={poster} captions={captions} />
    </div>
  )
}

export function YouTube() {
  return (
    <div className="w-full max-w-xl">
      <EmbedVideo from="youtube" id="aqz-KE-bpKQ" title="Big Buck Bunny, a sample film" cover={<img src={poster} alt="" className="size-full object-cover" />} />
    </div>
  )
}

export function Vimeo() {
  return (
    <div className="w-full max-w-xl">
      <EmbedVideo from="vimeo" id="1084537" title="Big Buck Bunny on Vimeo, a sample film" cover={<img src={poster} alt="" className="size-full object-cover" />} />
    </div>
  )
}

export function Square() {
  return (
    <div className="w-full max-w-72">
      <Video ratio="square" title="Laying a floor, square cut" src={floorVideo} poster={poster} captions={captions} />
    </div>
  )
}
