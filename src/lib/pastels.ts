/** The four pastels of the soft mood, written out so Tailwind finds them. In the quiet mood they do nothing. */
export const softs = ['soft:bg-soft-1', 'soft:bg-soft-2', 'soft:bg-soft-3', 'soft:bg-soft-4']
export const deeps = ['soft:text-deep-1', 'soft:text-deep-2', 'soft:text-deep-3', 'soft:text-deep-4']

/** Gives a name the same pastel every time. */
export const pastelOf = (name: string) => [...name].reduce((n, letter) => (n * 31 + (letter.codePointAt(0) ?? 0)) % 9973, 7) % 4
