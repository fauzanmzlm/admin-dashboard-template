import { FileDocIcon, FileIcon, FilePdfIcon, FileTextIcon, FileXlsIcon, FileZipIcon, FilmStripIcon, type Icon, ImageIcon, MusicNoteIcon, PresentationChartIcon } from '@phosphor-icons/react'
import { cx } from '@/lib/cx'

const kinds: [Icon, string][] = [
  [FilePdfIcon, 'pdf'], [FileDocIcon, 'doc docx odt pages'], [FileXlsIcon, 'xls xlsx csv ods numbers'], [PresentationChartIcon, 'ppt pptx key odp'], [FileZipIcon, 'zip rar 7z gz tar'],
  [ImageIcon, 'jpg jpeg png gif webp svg avif heic'], [FilmStripIcon, 'mp4 mov webm avi mkv'], [MusicNoteIcon, 'mp3 wav m4a ogg flac'], [FileTextIcon, 'txt md rtf json xml'],
]
const byEnding = new Map(kinds.flatMap(([Icon, ends]) => ends.split(' ').map((e) => [e, Icon] as const)))

/** An icon for a file, by the end of its name. */
export function FileKind({ name, size = 18, className }: { name: string; size?: number; className?: string }) {
  const Icon = byEnding.get(name.split('.').pop()?.toLowerCase() ?? '') ?? FileIcon
  return <Icon size={size} aria-hidden className={cx('shrink-0', className)} />
}

/** The picture itself when there is one, or the icon. */
export function FileArt({ name, picture, className }: { name: string; picture?: string; className?: string }) {
  return picture
    ? <img src={picture} alt="" className={cx('shrink-0 rounded-md object-cover', className ?? 'size-10')} />
    : <span className={cx('grid shrink-0 place-items-center rounded-md bg-fill text-ink-2', className ?? 'size-10')}><FileKind name={name} /></span>
}
