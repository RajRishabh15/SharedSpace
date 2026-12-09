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

export function DoodleHeart({ className = 'h-10 w-10' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <path
        d="M32 52 C32 52 10 38 10 23 C10 15 16 10 23 10 C27.5 10 30.5 12.5 32 15.5 C33.5 12.5 36.5 10 41 10 C48 10 54 15 54 23 C54 38 32 52 32 52 Z"
        fill="#fbcfe8"
        stroke="#0f172a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="26" r="2" fill="#0f172a" />
      <circle cx="40" cy="26" r="2" fill="#0f172a" />
      <circle cx="19" cy="29" r="2.5" fill="#f472b6" opacity="0.7" />
      <circle cx="45" cy="29" r="2.5" fill="#f472b6" opacity="0.7" />
      <path d="M28 31 Q32 35 36 31" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function DoodleCloud({ className = 'h-10 w-14' }) {
  return (
    <svg viewBox="0 0 80 56" className={className} fill="none" aria-hidden="true">
      <path
        d="M20 44 H60 C67 44 72 38 72 32 C72 26 67 21 61 21 C59 13 51 8 42 8 C33 8 26 14 24 22 C17 22 10 27 10 34 C10 40 15 44 20 44 Z"
        fill="#e0f2fe"
        stroke="#0f172a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="34" cy="28" r="2" fill="#0f172a" />
      <circle cx="48" cy="28" r="2" fill="#0f172a" />
      <path d="M38 33 Q41 36 44 33" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function DoodleCoffee({ className = 'h-10 w-10' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <path d="M24 14 Q21 10 25 6" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M34 14 Q31 10 35 6" stroke="#f472b6" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M46 27 H51 C55 27 57 30 57 34 C57 38 55 41 51 41 H46" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M15 22 H47 V40 C47 48 40 53 31 53 C22 53 15 48 15 40 V22 Z"
        fill="#ddd6fe"
        stroke="#0f172a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="26" cy="35" r="2" fill="#0f172a" />
      <circle cx="36" cy="35" r="2" fill="#0f172a" />
      <path d="M28 40 Q31 43 34 40" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function DoodleMusicNote({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <path d="M26 44 V16 L50 11 V39" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M26 23 L50 18" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="20" cy="45" rx="8" ry="6" fill="#bae6fd" stroke="#0f172a" strokeWidth="3" />
      <ellipse cx="44" cy="40" rx="8" ry="6" fill="#a7f3d0" stroke="#0f172a" strokeWidth="3" />
    </svg>
  )
}

export function DoodleFilmStrip({ className = 'h-10 w-10' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <rect x="10" y="14" width="44" height="36" rx="7" fill="#fbcfe8" stroke="#0f172a" strokeWidth="3" />
      <rect x="18" y="22" width="28" height="20" rx="4" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2.5" />
      <path d="M28 27 L38 32 L28 37 Z" fill="#a7f3d0" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="16" cy="18" r="1.5" fill="#0f172a" />
      <circle cx="48" cy="18" r="1.5" fill="#0f172a" />
      <circle cx="16" cy="46" r="1.5" fill="#0f172a" />
      <circle cx="48" cy="46" r="1.5" fill="#0f172a" />
    </svg>
  )
}

export function DoodleSparkles({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <path
        d="M26 8 L30 20 L42 24 L30 28 L26 40 L22 28 L10 24 L22 20 Z"
        fill="#a7f3d0"
        stroke="#0f172a"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M48 34 L50.5 41.5 L58 44 L50.5 46.5 L48 54 L45.5 46.5 L38 44 L45.5 41.5 Z"
        fill="#fbcfe8"
        stroke="#0f172a"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="48" r="3" fill="#bae6fd" stroke="#0f172a" strokeWidth="2.2" />
    </svg>
  )
}

export function DoodleSquiggle({ className = 'h-4 w-36' }) {
  return (
    <svg viewBox="0 0 180 18" className={className} fill="none" aria-hidden="true">
      <path
        d="M4 11 Q 20 3, 36 11 T 68 11 T 100 11 T 132 11 T 176 9"
        stroke="#a78bfa"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function DoodleArrow({ className = 'h-7 w-12' }) {
  return (
    <svg viewBox="0 0 64 36" className={className} fill="none" aria-hidden="true">
      <path d="M6 26 Q 24 8, 52 14" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M44 7 L54 14 L45 21" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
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
      <rect x="58" y="68" width="96" height="44" rx="14" fill="#fbcfe8" stroke="#0f172a" strokeWidth="3" />
      <rect x="68" y="76" width="28" height="16" rx="5" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2.5" />
      <rect x="104" y="76" width="34" height="16" rx="5" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2.5" />
      <circle cx="82" cy="112" r="10" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
      <circle cx="82" cy="112" r="3.5" fill="#0f172a" />
      <circle cx="132" cy="112" r="10" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
      <circle cx="132" cy="112" r="3.5" fill="#0f172a" />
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
        className="hidden opacity-80 lg:block lg:absolute lg:left-8 lg:top-28"
      >
        <StickerCamera className="h-14 w-14 drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, 8, 0], rotate: [5, -3, 5] }}
        transition={{ repeat: Infinity, duration: 6.4, ease: 'easeInOut' }}
        className="hidden opacity-75 lg:block lg:absolute lg:left-16 lg:top-1/2"
      >
        <DoodleCloud className="h-11 w-16 drop-shadow-[0_4px_0_rgba(15,23,42,0.15)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, 12, 0], rotate: [10, 4, 10] }}
        transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
        className="hidden opacity-80 lg:block lg:absolute lg:right-10 lg:top-32"
      >
        <StickerPlane className="h-14 w-14 drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, -9, 0], rotate: [-6, 6, -6] }}
        transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
        className="hidden opacity-75 lg:block lg:absolute lg:right-14 lg:top-1/2"
      >
        <DoodleHeart className="h-11 w-11 drop-shadow-[0_4px_0_rgba(15,23,42,0.15)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, -8, 0], rotate: [6, 14, 6] }}
        transition={{ repeat: Infinity, duration: 5.8, ease: 'easeInOut' }}
        className="hidden opacity-75 lg:block lg:absolute lg:bottom-14 lg:left-10"
      >
        <StickerCassette className="h-14 w-14 drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, 7, 0], rotate: [-12, -4, -12] }}
        transition={{ repeat: Infinity, duration: 5.1, ease: 'easeInOut' }}
        className="hidden opacity-75 lg:block lg:absolute lg:bottom-28 lg:left-28"
      >
        <DoodleCoffee className="h-10 w-10 drop-shadow-[0_4px_0_rgba(15,23,42,0.15)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, 9, 0], rotate: [-10, -4, -10] }}
        transition={{ repeat: Infinity, duration: 4.8, ease: 'easeInOut' }}
        className="hidden opacity-80 lg:block lg:absolute lg:bottom-14 lg:right-12"
      >
        <StickerStar className="h-12 w-12 drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, -7, 0], rotate: [8, 16, 8] }}
        transition={{ repeat: Infinity, duration: 4.4, ease: 'easeInOut' }}
        className="hidden opacity-75 lg:block lg:absolute lg:bottom-28 lg:right-28"
      >
        <DoodleMusicNote className="h-10 w-10 drop-shadow-[0_4px_0_rgba(15,23,42,0.15)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, 8, 0], rotate: [-6, 6, -6] }}
        transition={{ repeat: Infinity, duration: 5.4, ease: 'easeInOut' }}
        className="hidden opacity-75 xl:block xl:absolute xl:left-[18%] xl:top-24"
      >
        <DoodleSparkles className="h-9 w-9 drop-shadow-[0_4px_0_rgba(15,23,42,0.12)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, -8, 0], rotate: [6, -6, 6] }}
        transition={{ repeat: Infinity, duration: 5.9, ease: 'easeInOut' }}
        className="hidden opacity-75 xl:block xl:absolute xl:right-[18%] xl:top-24"
      >
        <DoodleFilmStrip className="h-10 w-10 drop-shadow-[0_4px_0_rgba(15,23,42,0.12)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, 10, 0], rotate: [-10, 0, -10] }}
        transition={{ repeat: Infinity, duration: 6.2, ease: 'easeInOut' }}
        className="hidden opacity-75 xl:block xl:absolute xl:left-[16%] xl:bottom-16"
      >
        <StickerCapsule locked={false} className="h-11 w-11 drop-shadow-[0_4px_0_rgba(15,23,42,0.14)]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, -9, 0], rotate: [8, -4, 8] }}
        transition={{ repeat: Infinity, duration: 5.3, ease: 'easeInOut' }}
        className="hidden opacity-75 xl:block xl:absolute xl:right-[16%] xl:bottom-16"
      >
        <DoodleSparkles className="h-10 w-10 drop-shadow-[0_4px_0_rgba(15,23,42,0.14)]" />
      </motion.div>
    </div>
  )
}

function MiniSlimeAvatar({ fill = '#a7f3d0', className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 46 C8 46 8 36 13 30 C16 25 18 16 29 13 C38 10 47 13 52 20 C57 27 57 35 55 41 C53 46 47 47 32 47 C20 47 16 46 12 46 Z"
        fill={fill}
        stroke="#0f172a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="25" cy="31" r="2.6" fill="#0f172a" />
      <circle cx="39" cy="31" r="2.6" fill="#0f172a" />
      <path d="M28 37 Q32 41 36 37" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

const AVATAR_BG = {
  'slime-mint': 'bg-emerald-100',
  'slime-sky': 'bg-sky-100',
  'slime-lavender': 'bg-violet-100',
  'slime-pink': 'bg-pink-100',
  camera: 'bg-pink-100',
  star: 'bg-emerald-100',
  plane: 'bg-sky-100',
  cassette: 'bg-violet-100',
  coffee: 'bg-violet-100',
  heart: 'bg-pink-100',
  cloud: 'bg-sky-100',
}

export function AvatarBadge({ avatarId = 'slime-mint', customPhotoUrl = '', size = 'md', className = '' }) {
  const sizeClass =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-16 w-16' : size === 'xl' ? 'h-20 w-20' : 'h-11 w-11'
  const iconClass =
    size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-12 w-12' : size === 'xl' ? 'h-14 w-14' : 'h-8 w-8'

  if (customPhotoUrl) {
    return (
      <img
        src={customPhotoUrl}
        alt="Profile avatar"
        className={`${sizeClass} shrink-0 rounded-full border-2 border-slate-900 bg-white object-cover shadow-[0_2px_0_#0f172a] ${className}`}
      />
    )
  }

  const bg = AVATAR_BG[avatarId] || 'bg-emerald-100'
  const renderIcon = () => {
    switch (avatarId) {
      case 'slime-sky':
        return <MiniSlimeAvatar fill="#bae6fd" className={iconClass} />
      case 'slime-lavender':
        return <MiniSlimeAvatar fill="#ddd6fe" className={iconClass} />
      case 'slime-pink':
        return <MiniSlimeAvatar fill="#fbcfe8" className={iconClass} />
      case 'camera':
        return <StickerCamera className={iconClass} />
      case 'star':
        return <StickerStar className={iconClass} />
      case 'plane':
        return <StickerPlane className={iconClass} />
      case 'cassette':
        return <StickerCassette className={iconClass} />
      case 'coffee':
        return <DoodleCoffee className={iconClass} />
      case 'heart':
        return <DoodleHeart className={iconClass} />
      case 'cloud':
        return <DoodleCloud className={iconClass} />
      case 'slime-mint':
      default:
        return <MiniSlimeAvatar fill="#a7f3d0" className={iconClass} />
    }
  }

  return (
    <span
      className={`inline-flex ${sizeClass} shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-slate-900 ${bg} shadow-[0_2px_0_#0f172a] ${className}`}
    >
      {renderIcon()}
    </span>
  )
}
