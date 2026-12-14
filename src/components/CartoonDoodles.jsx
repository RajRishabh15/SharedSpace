import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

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

const SHOWER_COLORS = ['#7dd3fc', '#6ee7b7', '#c4b5fd', '#f9a8d4']

function makeParticles(kind, count = 18) {
  return Array.from({ length: count }, (_, idx) => ({
    id: `${kind}-${Date.now()}-${idx}`,
    kind,
    left: 4 + ((idx * 97) % 92),
    delay: (idx % 6) * 0.14,
    duration: 2.6 + (idx % 5) * 0.32,
    drift: ((idx % 2 === 0 ? 1 : -1) * (18 + (idx % 4) * 14)),
    rotate: (idx % 2 === 0 ? 1 : -1) * (120 + idx * 15),
    color: SHOWER_COLORS[idx % SHOWER_COLORS.length],
    scale: 0.75 + (idx % 4) * 0.18,
  }))
}

export function FloatingStickers() {
  const [particles, setParticles] = useState([])
  const [activeAnim, setActiveAnim] = useState({})
  const [flashActive, setFlashActive] = useState(false)

  const triggerAnim = (key, durationMs = 4000) => {
    setActiveAnim(prev => ({ ...prev, [key]: (prev[key] || 0) + 1 }))
    setTimeout(() => {
      setActiveAnim(prev => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }, durationMs)
  }

  const spawnShower = (kind, count = 18, durationMs = 4000) => {
    const batch = makeParticles(kind, count)
    const batchIds = new Set(batch.map(b => b.id))
    setParticles(prev => [...prev.slice(-36), ...batch])
    setTimeout(() => {
      setParticles(prev => prev.filter(p => !batchIds.has(p.id)))
    }, durationMs)
  }

  useEffect(() => {
    if (!flashActive) return
    const t = setTimeout(() => setFlashActive(false), 650)
    return () => clearTimeout(t)
  }, [flashActive])

  return (
    <>
      {/* Full-viewport falling/rising doodle particles */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        <AnimatePresence>
          {flashActive && (
            <motion.div
              key="cam-flash"
              initial={{ opacity: 0.75 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="fixed inset-0 bg-white"
            />
          )}
        </AnimatePresence>

        {particles.map(p => {
          const isRising = p.kind === 'notes' || p.kind === 'steam'
          return (
            <motion.div
              key={p.id}
              initial={{
                y: isRising ? '102vh' : '-8vh',
                x: `${p.left}vw`,
                opacity: 0,
                scale: p.scale * 0.6,
                rotate: 0,
              }}
              animate={{
                y: isRising ? '-10vh' : '108vh',
                x: `calc(${p.left}vw + ${p.drift}px)`,
                opacity: [0, 1, 1, 0],
                scale: p.scale,
                rotate: p.rotate,
              }}
              transition={{ duration: p.duration, delay: p.delay, ease: 'easeInOut' }}
              className="fixed top-0 left-0"
            >
              {p.kind === 'hearts' && (
                <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none">
                  <path
                    d="M16 27 C16 27 4 19 4 11 C4 7 7 4 11 4 C13.5 4 15 5.5 16 7 C17 5.5 18.5 4 21 4 C25 4 28 7 28 11 C28 19 16 27 16 27 Z"
                    fill={p.color}
                    stroke="#0f172a"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {p.kind === 'stars' && (
                <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none">
                  <path
                    d="M16 2 L19.5 11 L29 12 L22 18.5 L24 28 L16 23 L8 28 L10 18.5 L3 12 L12.5 11 Z"
                    fill={p.color}
                    stroke="#0f172a"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {p.kind === 'rain' && (
                <svg viewBox="0 0 24 32" className="h-7 w-5" fill="none">
                  <path
                    d="M12 3 C12 3 21 15 21 21 C21 26 17 29 12 29 C7 29 3 26 3 21 C3 15 12 3 12 3 Z"
                    fill={p.color}
                    stroke="#0f172a"
                    strokeWidth="2.2"
                  />
                </svg>
              )}
              {p.kind === 'notes' && (
                <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none">
                  <path d="M13 23 V7 L26 4 V20" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <ellipse cx="10" cy="24" rx="4.5" ry="3.5" fill={p.color} stroke="#0f172a" strokeWidth="2.2" />
                  <ellipse cx="23" cy="21" rx="4.5" ry="3.5" fill={p.color} stroke="#0f172a" strokeWidth="2.2" />
                </svg>
              )}
              {p.kind === 'steam' && (
                <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none">
                  <circle cx="16" cy="16" r="8" fill={p.color} stroke="#0f172a" strokeWidth="2.2" />
                </svg>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Interactive margin doodles */}
      <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
        {/* Camera: Flash + mini star burst */}
        <motion.button
          type="button"
          onClick={() => {
            setFlashActive(true)
            triggerAnim('camera', 3500)
            spawnShower('stars', 12, 3600)
          }}
          whileHover={{ scale: 1.15, rotate: -10 }}
          whileTap={{ scale: 0.9 }}
          animate={
            activeAnim.camera
              ? { scale: [1, 1.25, 0.95, 1.12, 1], rotate: [-8, 12, -12, 4, -8] }
              : { y: [0, -10, 0], rotate: [-8, -2, -8] }
          }
          transition={
            activeAnim.camera
              ? { duration: 1.2, repeat: 2 }
              : { repeat: Infinity, duration: 5.2, ease: 'easeInOut' }
          }
          title="Click Camera to snap a flash!"
          aria-label="Snap camera doodle"
          className="pointer-events-auto hidden cursor-pointer opacity-85 focus:outline-none lg:block lg:absolute lg:left-6 lg:top-28"
        >
          <StickerCamera className="h-14 w-14 drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]" />
        </motion.button>

        {/* Cloud: Pastel rain shower */}
        <motion.button
          type="button"
          onClick={() => {
            triggerAnim('cloud', 3800)
            spawnShower('rain', 20, 4000)
          }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.92 }}
          animate={
            activeAnim.cloud
              ? { scale: [1, 1.25, 1.12, 1.2, 1], y: [0, -8, 4, -6, 0] }
              : { y: [0, 8, 0], rotate: [5, -3, 5] }
          }
          transition={
            activeAnim.cloud
              ? { duration: 1.2, repeat: 2 }
              : { repeat: Infinity, duration: 6.4, ease: 'easeInOut' }
          }
          title="Click Cloud for pastel rain!"
          aria-label="Rain cloud doodle"
          className="pointer-events-auto hidden cursor-pointer opacity-80 focus:outline-none lg:block lg:absolute lg:left-8 lg:top-1/2"
        >
          <DoodleCloud className="h-11 w-16 drop-shadow-[0_4px_0_rgba(15,23,42,0.15)]" />
        </motion.button>

        {/* Paper Plane: Flies around the screen for 5.5s then returns */}
        <motion.button
          type="button"
          onClick={() => triggerAnim('plane', 5600)}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          animate={
            activeAnim.plane
              ? {
                x: [0, -240, -520, -340, -80, -260, 0],
                y: [0, -70, 90, 260, 140, -40, 0],
                rotate: [0, -35, 12, 48, -25, 15, 0],
                scale: [1, 1.2, 1.1, 1.25, 1.1, 1.05, 1],
              }
              : { y: [0, 12, 0], rotate: [10, 4, 10] }
          }
          transition={
            activeAnim.plane
              ? { duration: 5.5, ease: 'easeInOut' }
              : { repeat: Infinity, duration: 6, ease: 'easeInOut' }
          }
          title="Click Paper Plane to fly around!"
          aria-label="Fly paper airplane doodle"
          className="pointer-events-auto hidden cursor-pointer opacity-85 focus:outline-none lg:block lg:absolute lg:right-8 lg:top-32"
        >
          <StickerPlane className="h-14 w-14 drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]" />
        </motion.button>

        {/* Heart: Triggers 4-second Heart Rain */}
        <motion.button
          type="button"
          onClick={() => {
            triggerAnim('heart', 3800)
            spawnShower('hearts', 22, 4000)
          }}
          whileHover={{ scale: 1.18 }}
          whileTap={{ scale: 0.9 }}
          animate={
            activeAnim.heart
              ? { scale: [1, 1.3, 1.05, 1.25, 1], rotate: [-12, 12, -10, 10, 0] }
              : { y: [0, -9, 0], rotate: [-6, 6, -6] }
          }
          transition={
            activeAnim.heart
              ? { duration: 1, repeat: 3 }
              : { repeat: Infinity, duration: 5.5, ease: 'easeInOut' }
          }
          title="Click Heart for heart rain!"
          aria-label="Heart rain doodle"
          className="pointer-events-auto hidden cursor-pointer opacity-85 focus:outline-none lg:block lg:absolute lg:right-10 lg:top-1/2"
        >
          <DoodleHeart className="h-12 w-12 drop-shadow-[0_4px_0_rgba(15,23,42,0.15)]" />
        </motion.button>

        {/* Cassette: Rising music notes */}
        <motion.button
          type="button"
          onClick={() => {
            triggerAnim('cassette', 3800)
            spawnShower('notes', 16, 4000)
          }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          animate={
            activeAnim.cassette
              ? { rotate: [-12, 12, -12, 12, 0], y: [0, -14, 0, -14, 0] }
              : { y: [0, -8, 0], rotate: [6, 14, 6] }
          }
          transition={
            activeAnim.cassette
              ? { duration: 0.9, repeat: 3 }
              : { repeat: Infinity, duration: 5.8, ease: 'easeInOut' }
          }
          title="Click Cassette for floating music notes!"
          aria-label="Play music cassette doodle"
          className="pointer-events-auto hidden cursor-pointer opacity-85 focus:outline-none lg:block lg:absolute lg:bottom-12 lg:left-8"
        >
          <StickerCassette className="h-14 w-14 drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]" />
        </motion.button>

        {/* Coffee Mug: Cozy steam bubbles */}
        <motion.button
          type="button"
          onClick={() => {
            triggerAnim('coffee', 3500)
            spawnShower('steam', 14, 3800)
          }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          animate={
            activeAnim.coffee
              ? { rotate: [-15, 15, -10, 10, 0], scale: [1, 1.2, 1] }
              : { y: [0, 7, 0], rotate: [-12, -4, -12] }
          }
          transition={
            activeAnim.coffee
              ? { duration: 1, repeat: 2 }
              : { repeat: Infinity, duration: 5.1, ease: 'easeInOut' }
          }
          title="Click Mug for cozy bubbles!"
          aria-label="Coffee mug doodle"
          className="pointer-events-auto hidden cursor-pointer opacity-80 focus:outline-none 2xl:block 2xl:absolute 2xl:bottom-24 2xl:left-28"
        >
          <DoodleCoffee className="h-11 w-11 drop-shadow-[0_4px_0_rgba(15,23,42,0.15)]" />
        </motion.button>

        {/* Star: Spin + Starlight shower */}
        <motion.button
          type="button"
          onClick={() => {
            triggerAnim('star', 3800)
            spawnShower('stars', 22, 4000)
          }}
          whileHover={{ scale: 1.18, rotate: 20 }}
          whileTap={{ scale: 0.9 }}
          animate={
            activeAnim.star
              ? { rotate: [0, 360, 720], scale: [1, 1.35, 1] }
              : { y: [0, 9, 0], rotate: [-10, -4, -10] }
          }
          transition={
            activeAnim.star
              ? { duration: 3.4, ease: 'easeInOut' }
              : { repeat: Infinity, duration: 4.8, ease: 'easeInOut' }
          }
          title="Click Star for a star shower!"
          aria-label="Star shower doodle"
          className="pointer-events-auto hidden cursor-pointer opacity-85 focus:outline-none lg:block lg:absolute lg:bottom-12 lg:right-10"
        >
          <StickerStar className="h-12 w-12 drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]" />
        </motion.button>

        {/* Music Note: Dance & notes */}
        <motion.button
          type="button"
          onClick={() => {
            triggerAnim('note', 3800)
            spawnShower('notes', 16, 4000)
          }}
          whileHover={{ scale: 1.18 }}
          whileTap={{ scale: 0.9 }}
          animate={
            activeAnim.note
              ? { y: [0, -18, 0, -18, 0], rotate: [-15, 15, -15, 15, 0] }
              : { y: [0, -7, 0], rotate: [8, 16, 8] }
          }
          transition={
            activeAnim.note
              ? { duration: 1.2, repeat: 2 }
              : { repeat: Infinity, duration: 4.4, ease: 'easeInOut' }
          }
          title="Click Note for dancing music notes!"
          aria-label="Music note doodle"
          className="pointer-events-auto hidden cursor-pointer opacity-80 focus:outline-none 2xl:block 2xl:absolute 2xl:bottom-24 2xl:right-28"
        >
          <DoodleMusicNote className="h-10 w-10 drop-shadow-[0_4px_0_rgba(15,23,42,0.15)]" />
        </motion.button>

        {/* Film Strip: 3D flip + stars */}
        <motion.button
          type="button"
          onClick={() => {
            triggerAnim('film', 3500)
            spawnShower('stars', 14, 3600)
          }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          animate={
            activeAnim.film
              ? { rotateY: [0, 360, 720], scale: [1, 1.25, 1] }
              : { y: [0, -8, 0], rotate: [6, -6, 6] }
          }
          transition={
            activeAnim.film
              ? { duration: 3, ease: 'easeInOut' }
              : { repeat: Infinity, duration: 5.9, ease: 'easeInOut' }
          }
          title="Click Film Strip to roll!"
          aria-label="Film strip doodle"
          className="pointer-events-auto hidden cursor-pointer opacity-80 focus:outline-none 2xl:block 2xl:absolute 2xl:left-24 2xl:top-36"
        >
          <DoodleFilmStrip className="h-10 w-10 drop-shadow-[0_4px_0_rgba(15,23,42,0.12)]" />
        </motion.button>

        {/* Capsule: Shake & confetti */}
        <motion.button
          type="button"
          onClick={() => {
            triggerAnim('capsule', 3500)
            spawnShower('hearts', 12, 3600)
          }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          animate={
            activeAnim.capsule
              ? { x: [0, -10, 10, -8, 8, 0], rotate: [-12, 12, -10, 10, 0] }
              : { y: [0, 10, 0], rotate: [-10, 0, -10] }
          }
          transition={
            activeAnim.capsule
              ? { duration: 0.9, repeat: 3 }
              : { repeat: Infinity, duration: 6.2, ease: 'easeInOut' }
          }
          title="Click Capsule for a surprise!"
          aria-label="Time capsule doodle"
          className="pointer-events-auto hidden cursor-pointer opacity-80 focus:outline-none 2xl:block 2xl:absolute 2xl:right-24 2xl:top-36"
        >
          <StickerCapsule locked={false} className="h-11 w-11 drop-shadow-[0_4px_0_rgba(15,23,42,0.14)]" />
        </motion.button>

        {/* Mobile & Tablet compact bottom doodle dock (<1024px) */}
        <div className="pointer-events-auto fixed bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border-2 border-slate-900 bg-white/90 px-3 py-1.5 shadow-[0_4px_0_#0f172a] backdrop-blur-md dark:border-violet-300/45 dark:bg-slate-900/90 dark:shadow-[0_4px_0_#020617] lg:hidden">
          <button
            type="button"
            onClick={() => {
              setFlashActive(true)
              spawnShower('stars', 12, 3600)
            }}
            aria-label="Snap camera doodle"
            className="rounded-full p-1 transition active:scale-90"
          >
            <StickerCamera className="h-7 w-7" />
          </button>
          <button
            type="button"
            onClick={() => spawnShower('hearts', 20, 4000)}
            aria-label="Heart rain doodle"
            className="rounded-full p-1 transition active:scale-90"
          >
            <DoodleHeart className="h-7 w-7" />
          </button>
          <button
            type="button"
            onClick={() => spawnShower('rain', 18, 4000)}
            aria-label="Cloud rain doodle"
            className="rounded-full p-1 transition active:scale-90"
          >
            <DoodleCloud className="h-6 w-8" />
          </button>
          <button
            type="button"
            onClick={() => spawnShower('notes', 15, 4000)}
            aria-label="Music notes doodle"
            className="rounded-full p-1 transition active:scale-90"
          >
            <DoodleMusicNote className="h-7 w-7" />
          </button>
          <button
            type="button"
            onClick={() => spawnShower('stars', 20, 4000)}
            aria-label="Star shower doodle"
            className="rounded-full p-1 transition active:scale-90"
          >
            <StickerStar className="h-7 w-7" />
          </button>
        </div>
      </div>
    </>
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
