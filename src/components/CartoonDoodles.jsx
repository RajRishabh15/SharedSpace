import { motion } from 'framer-motion'

export function StickerCamera({ className = 'h-12 w-12' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <rect x="8" y="16" width="48" height="36" rx="10" fill="#fbcfe8" stroke="#0f172a" strokeWidth="3" />
      <path d="M22 16 L26 10 H38 L42 16" fill="#ddd6fe" stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="32" cy="34" r="11" fill="#bae6fd" stroke="#0f172a" strokeWidth="3" />
      <circle cx="32" cy="34" r="5" fill="#0f172a" />
      <circle cx="30" cy="32" r="1.8" fill="#ffffff" />
      <circle cx="46" cy="24" r="3" fill="#a7f3d0" stroke="#0f172a" strokeWidth="2.5" />
      <path d="M16 42 Q20 45 24 42" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function StickerCassette({ className = 'h-12 w-12' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <rect x="8" y="16" width="48" height="32" rx="8" fill="#ddd6fe" stroke="#0f172a" strokeWidth="3" />
      <rect x="14" y="22" width="36" height="14" rx="4" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2.5" />
      <circle cx="24" cy="29" r="3.5" fill="#f9a8d4" stroke="#0f172a" strokeWidth="2" />
      <circle cx="40" cy="29" r="3.5" fill="#6ee7b7" stroke="#0f172a" strokeWidth="2" />
      <path d="M20 48 L24 41 H40 L44 48" fill="#fbcfe8" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  )
}

export function StickerPlane({ className = 'h-12 w-12' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <path
        d="M54 12 L10 29 L26 36 L34 52 L54 12 Z"
        fill="#bae6fd"
        stroke="#0f172a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M54 12 L26 36" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M10 46 Q18 42 22 48" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 4" />
    </svg>
  )
}

export function StickerCapsule({ locked = true, className = 'h-12 w-12' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <path
        d={locked ? 'M22 28 V20 C22 13 42 13 42 20 V28' : 'M22 28 V18 C22 11 40 10 42 17'}
        stroke="#0f172a"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <rect
        x="14"
        y="26"
        width="36"
        height="28"
        rx="9"
        fill={locked ? '#ddd6fe' : '#a7f3d0'}
        stroke="#0f172a"
        strokeWidth="3"
      />
      <circle cx="26" cy="38" r="2.2" fill="#0f172a" />
      <circle cx="38" cy="38" r="2.2" fill="#0f172a" />
      <path
        d={locked ? 'M29 44 H35' : 'M27 43 Q32 48 37 43'}
        stroke="#0f172a"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function StickerStar({ className = 'h-10 w-10', fill = '#a7f3d0' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <path
        d="M32 6 L39 22 L56 24 L43 36 L46 54 L32 45 L18 54 L21 36 L8 24 L25 22 Z"
        fill={fill}
        stroke="#0f172a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="31" r="2" fill="#0f172a" />
      <circle cx="36" cy="31" r="2" fill="#0f172a" />
      <path d="M29 36 Q32 39 35 36" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function CartoonBeachScene() {
  return (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true">
      <rect width="220" height="140" fill="#e0f2fe" />
      <circle cx="164" cy="40" r="20" fill="#fbcfe8" stroke="#0f172a" strokeWidth="3" />
      <circle cx="158" cy="38" r="2" fill="#0f172a" />
      <circle cx="170" cy="38" r="2" fill="#0f172a" />
      <path d="M160 44 Q164 48 168 44" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M34 38 C34 30 46 28 50 34 C56 30 66 35 64 43 H34 Z"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M0 90 Q35 78 70 90 T140 90 T220 90 V140 H0 Z"
        fill="#7dd3fc"
        stroke="#0f172a"
        strokeWidth="3"
      />
      <path
        d="M0 108 Q45 96 90 108 T180 108 T220 108 V140 H0 Z"
        fill="#a7f3d0"
        stroke="#0f172a"
        strokeWidth="3"
      />
      <path d="M40 120 Q46 82 56 58" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
      <path d="M56 58 Q38 48 26 60" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
      <path d="M56 58 Q74 46 84 62" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function CartoonRoadTripScene() {
  return (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true">
      <rect width="220" height="140" fill="#ede9fe" />
      <path d="M0 98 Q60 66 125 94 T220 88 V140 H0 Z" fill="#a7f3d0" stroke="#0f172a" strokeWidth="3" />
      <rect x="0" y="114" width="220" height="26" fill="#bae6fd" stroke="#0f172a" strokeWidth="3" />
      {/* Cute cartoon camper van */}
      <rect x="58" y="68" width="96" height="44" rx="14" fill="#fbcfe8" stroke="#0f172a" strokeWidth="3" />
      <rect x="68" y="76" width="28" height="16" rx="5" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2.5" />
      <rect x="104" y="76" width="34" height="16" rx="5" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2.5" />
      <circle cx="82" cy="112" r="10" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
      <circle cx="82" cy="112" r="3.5" fill="#0f172a" />
      <circle cx="132" cy="112" r="10" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
      <circle cx="132" cy="112" r="3.5" fill="#0f172a" />
      {/* Roof luggage */}
      <rect x="80" y="58" width="44" height="10" rx="4" fill="#c4b5fd" stroke="#0f172a" strokeWidth="2.5" />
    </svg>
  )
}

export function FloatingStickers() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <motion.div
        animate={{ y: [0, -10, 0], rotate: [-8, -2, -8] }}
        transition={{ repeat: Infinity, duration: 5.2, ease: 'easeInOut' }}
        className="hidden opacity-75 lg:block lg:absolute lg:left-8 lg:top-32"
      >
        <StickerCamera className="h-14 w-14 drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, 12, 0], rotate: [10, 4, 10] }}
        transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
        className="hidden opacity-75 lg:block lg:absolute lg:right-10 lg:top-36"
      >
        <StickerPlane className="h-14 w-14 drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, -8, 0], rotate: [6, 14, 6] }}
        transition={{ repeat: Infinity, duration: 5.8, ease: 'easeInOut' }}
        className="hidden opacity-70 lg:block lg:absolute lg:bottom-14 lg:left-12"
      >
        <StickerCassette className="h-14 w-14 drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, 9, 0], rotate: [-10, -4, -10] }}
        transition={{ repeat: Infinity, duration: 4.8, ease: 'easeInOut' }}
        className="hidden opacity-75 lg:block lg:absolute lg:bottom-16 lg:right-12"
      >
        <StickerStar className="h-12 w-12 drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]" />
      </motion.div>
    </div>
  )
}
