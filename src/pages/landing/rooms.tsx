import { Floor } from '@/demo/floor'
import type { TileId } from '@/demo/tiles'

/** A floor that runs away from you. */
function Ground({ tile, top }: { tile: TileId; top: string }) {
  return (
    <div className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ top, perspective: '26rem', perspectiveOrigin: '50% 0%' }}>
      <div className="absolute top-0 -left-1/2 w-[200%] origin-top" style={{ transform: 'rotateX(62deg)' }}>
        <Floor tile={tile} cols={16} rows={18} className="block w-full" />
      </div>
    </div>
  )
}

function Lobby() {
  return (
    <>
      <div className="absolute inset-0 bg-[#DCE3EE]" />
      <svg viewBox="0 0 300 200" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[55%] w-full">
        {[30, 125, 220].map((x) => <path key={x} d={`M${x} 200V90a25 25 0 0 1 50 0V200z`} fill="#F4F7FB" />)}
      </svg>
      <Ground tile="telaga" top="55%" />
      <svg viewBox="0 0 200 100" className="absolute bottom-[14%] left-1/2 w-3/5 -translate-x-1/2">
        <ellipse cx="100" cy="92" rx="88" ry="6" fill="#0F1A33" opacity="0.28" />
        <path d="M22 84v8M178 84v8" stroke="#2B2320" strokeWidth="4" />
        <rect x="24" y="22" width="152" height="46" rx="12" fill="#B9482E" />
        <rect x="12" y="42" width="24" height="44" rx="10" fill="#9C3B25" /><rect x="164" y="42" width="24" height="44" rx="10" fill="#9C3B25" />
        <rect x="32" y="56" width="67" height="28" rx="7" fill="#C95538" /><rect x="101" y="56" width="67" height="28" rx="7" fill="#C95538" />
      </svg>
    </>
  )
}

function Bakery() {
  const loaves = [28, 78, 128, 178, 228]
  return (
    <>
      <Floor tile="kenanga" cols={8} rows={6} className="absolute inset-0 size-full" />
      <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
        <rect y="140" width="300" height="60" fill="#EFE7DA" /><rect y="132" width="300" height="11" fill="#5C3A26" />
        {[60, 120, 180, 240].map((x) => <path key={x} d={`M${x} 143v57`} stroke="#D9CDBA" strokeWidth="1.5" />)}
        {loaves.map((x, i) => <g key={x}><rect x={x} y={i % 2 ? 114 : 108} width="44" height={i % 2 ? 18 : 24} rx={i % 2 ? 9 : 12} fill={i % 2 ? '#D99A4E' : '#B96F32'} /><path d={`M${x + 12} ${i % 2 ? 118 : 113}l5 8M${x + 22} ${i % 2 ? 118 : 113}l5 8`} stroke="#F3D9AE" strokeWidth="2.5" strokeLinecap="round" /></g>)}
      </svg>
    </>
  )
}

function Pool() {
  return (
    <>
      <Floor tile="sireh" cols={9} rows={7} className="absolute inset-0 size-full" />
      <div className="absolute inset-x-0 top-[34%] bottom-0 bg-[#2E9FB8] opacity-60" />
      <svg viewBox="0 0 300 200" preserveAspectRatio="none" className="absolute inset-x-0 top-[34%] h-[66%] w-full" fill="none" stroke="#fff" strokeWidth="2" opacity="0.7">
        <path d="M0 3H300" strokeWidth="6" />
        {[34, 78, 130, 176].map((y, i) => <path key={y} d={`M${-20 + i * 14} ${y}q20-9 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0`} strokeDasharray={`${70 + i * 12} ${46 - i * 6}`} vectorEffect="non-scaling-stroke" />)}
      </svg>
      <svg viewBox="0 0 60 120" className="absolute top-[14%] right-[12%] h-3/5 rtl:right-auto rtl:left-[12%]" fill="none" stroke="#EDF1F4" strokeWidth="4" strokeLinecap="round">
        <path d="M10 118V22a10 10 0 0 1 20 0M40 118V22a10 10 0 0 1 20 0M10 58h30M10 78h30M10 98h30" />
      </svg>
    </>
  )
}

const art = { lobby: Lobby, bakery: Bakery, pool: Pool }

/** Places with tiles in them, drawn in code. Swap them for your own photos. */
export function Room({ name, className = '' }: { name: keyof typeof art; className?: string }) {
  const Art = art[name]
  return <div aria-hidden className={`relative overflow-hidden rounded-2xl ${className}`}><Art /></div>
}
