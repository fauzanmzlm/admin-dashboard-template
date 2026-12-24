import { cx } from '@/lib/cx'

const looks = { ink: 'bg-act text-on-act', plain: 'bg-panel text-ink', bad: 'bg-bad text-panel' }
const places = {
  // Diagonal across a corner. Keep the text under about 12 letters.
  corner: 'top-5 -end-9 w-36 rotate-45 py-0.5 text-center rtl:-rotate-45',
  edge: 'top-3 start-0 rounded-e-md py-1 pe-2.5 ps-3',
  flag: 'top-0 end-4 w-14 pt-2.5 pb-5 text-center leading-tight [clip-path:polygon(0_0,100%_0,100%_100%,50%_calc(100%-0.625rem),0_100%)]',
}

/** Sits over a picture. The parent needs `relative` and `overflow-hidden`; Card has both. */
export function Ribbon({ children, place = 'edge', look = 'ink' }: { children: string; place?: keyof typeof places; look?: keyof typeof looks }) {
  return <span className={cx('absolute z-1 text-xs font-[600]', places[place], looks[look])}>{children}</span>
}
