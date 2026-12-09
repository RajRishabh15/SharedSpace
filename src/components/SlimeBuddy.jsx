import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const DEFAULT_QUOTES = [
  "Hi, I'm Memo! Your Goa photos missed you.",
  'Psst… someone pinned a new doodle on the board!',
  'Good memories belong in a room, not buried in chat.',
  'Boop! Ready to open your shared soundtrack?',
  'Your Time Capsule is still keeping secrets safe!',
]

const SLIME_THEMES = [
  { fill: '#a7f3d0', shine: '#ecfdf5', cheek: '#f9a8d4', name: 'Mint' },
  { fill: '#bae6fd', shine: '#f0f9ff', cheek: '#f9a8d4', name: 'Sky' },
  { fill: '#ddd6fe', shine: '#f5f3ff', cheek: '#f472b6', name: 'Lavender' },
  { fill: '#fbcfe8', shine: '#fdf2f8', cheek: '#7dd3fc', name: 'Bubblegum' },
]

export default function SlimeBuddy({ quotes = DEFAULT_QUOTES, initialTheme = 0, coverEyes = false }) {
  const faceRef = useRef(null)
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 })
  const [blinking, setBlinking] = useState(false)
  const [quoteIdx, setQuoteIdx] = useState(0)
  const [thinking, setThinking] = useState(false)
  const [themeIdx, setThemeIdx] = useState(initialTheme % SLIME_THEMES.length)
  const [boops, setBoops] = useState(0)

  const theme = SLIME_THEMES[themeIdx]

  // Track pointer for moving cartoon eyes
  useEffect(() => {
    const onMove = e => {
      const el = faceRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const angle = Math.atan2(dy, dx)
      const dist = Math.min(3.4, Math.hypot(dx, dy) / 36)
      setEyeOffset({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // Periodic natural eye blink
  useEffect(() => {
    let blinkTimer = null
    const interval = setInterval(() => {
      setBlinking(true)
      blinkTimer = setTimeout(() => setBlinking(false), 140)
    }, 3600)
    return () => {
      clearInterval(interval)
      if (blinkTimer) clearTimeout(blinkTimer)
    }
  }, [])

  // Gentle auto-cycle quote every 8s
  useEffect(() => {
    let quoteTimer = null
    const timer = setInterval(() => {
      setThinking(true)
      quoteTimer = setTimeout(() => {
        setQuoteIdx(i => (i + 1) % quotes.length)
        setThinking(false)
      }, 450)
    }, 8000)
    return () => {
      clearInterval(timer)
      if (quoteTimer) clearTimeout(quoteTimer)
    }
  }, [quotes.length])

  const handleBoop = () => {
    setBoops(b => b + 1)
    setThemeIdx(t => (t + 1) % SLIME_THEMES.length)
    setThinking(true)
    setTimeout(() => {
      setQuoteIdx(i => (i + 1) % quotes.length)
      setThinking(false)
    }, 420)
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      {/* Interactive Speech Bubble with ChatGPT-style typing dots */}
      <div className="relative w-full max-w-[290px]">
        <div className="min-h-[54px] rounded-2xl border-2 border-slate-900 bg-white px-4 py-2.5 text-center shadow-[0_3px_0_#0f172a]">
          <AnimatePresence mode="wait">
            {thinking ? (
              <motion.div
                key="dots"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex h-7 items-center justify-center gap-1.5"
                aria-label="Buddy is thinking"
              >
                {[0, 1, 2].map(dot => (
                  <motion.span
                    key={dot}
                    animate={{ y: [0, -5, 0], scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 0.55, delay: dot * 0.14 }}
                    className="h-2.5 w-2.5 rounded-full border border-slate-900 bg-violet-300"
                  />
                ))}
              </motion.div>
            ) : (
              <motion.p
                key={quoteIdx}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="text-xs font-bold leading-relaxed text-slate-800"
              >
                &ldquo;{quotes[quoteIdx]}&rdquo;
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        {/* Speech Bubble Tail */}
        <span
          aria-hidden="true"
          className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-slate-900 bg-white"
        />
      </div>

      {/* Slimy Squishy Interactive Bot */}
      <motion.button
        ref={faceRef}
        type="button"
        onClick={handleBoop}
        whileHover={{ scale: 1.07, y: -2 }}
        whileTap={{ scaleX: 1.18, scaleY: 0.84 }}
        animate={{ y: [0, -4, 0] }}
        transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
        className="group relative cursor-pointer focus:outline-none"
        aria-label="Boop Memo the slime buddy for a new quote"
        title="Click to boop Memo!"
      >
        <svg viewBox="0 0 130 96" className="h-24 w-32 drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]" fill="none">
          {/* Little slime droplets */}
          <circle cx="16" cy="70" r="4.5" fill={theme.fill} stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="115" cy="64" r="3.5" fill={theme.fill} stroke="#0f172a" strokeWidth="2.5" />

          {/* Main squishy slime blob */}
          <path
            d="M22 76 C12 76 11 58 20 46 C26 37 29 20 48 14 C62 9 78 11 90 21 C102 31 104 42 110 51 C118 62 114 76 102 76 C88 76 80 79 65 79 C50 79 36 76 22 76 Z"
            fill={theme.fill}
            stroke="#0f172a"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Glossy slime highlight */}
          <path
            d="M39 24 Q49 18 60 20"
            stroke={theme.shine}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <circle cx="33" cy="30" r="2.5" fill={theme.shine} />

          {/* Cute rosy cheeks */}
          <ellipse cx="40" cy="54" rx="5.5" ry="3.5" fill={theme.cheek} opacity="0.85" />
          <ellipse cx="89" cy="54" rx="5.5" ry="3.5" fill={theme.cheek} opacity="0.85" />

          {/* Left Moving Eye */}
          {blinking ? (
            <path d="M43 44 Q49 48 55 44" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          ) : (
            <g>
              <circle cx="49" cy="43" r="7.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.6" />
              <circle cx={49 + eyeOffset.x} cy={43 + eyeOffset.y} r="3.6" fill="#0f172a" />
              <circle cx={47.6 + eyeOffset.x * 0.8} cy={41.4 + eyeOffset.y * 0.8} r="1.3" fill="#ffffff" />
            </g>
          )}

          {/* Right Moving Eye */}
          {blinking ? (
            <path d="M74 44 Q80 48 86 44" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          ) : (
            <g>
              <circle cx="80" cy="43" r="7.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.6" />
              <circle cx={80 + eyeOffset.x} cy={43 + eyeOffset.y} r="3.6" fill="#0f172a" />
              <circle cx={78.6 + eyeOffset.x * 0.8} cy={41.4 + eyeOffset.y * 0.8} r="1.3" fill="#ffffff" />
            </g>
          )}

          {/* Cute smile */}
          <path
            d={
              coverEyes
                ? 'M59 56 Q64.5 59 70 56'
                : thinking
                  ? 'M60 55 Q65 52 69 55'
                  : 'M58 54 Q64.5 60 71 54'
            }
            stroke="#0f172a"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Little slime hands covering eyes when typing password */}
          <motion.g
            initial={false}
            animate={coverEyes ? { y: 0, opacity: 1 } : { y: 26, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          >
            {/* Left little hand */}
            <g transform="rotate(-10 49 43)">
              <rect
                x="35"
                y="33"
                width="26"
                height="20"
                rx="10"
                fill={theme.fill}
                stroke="#0f172a"
                strokeWidth="3"
              />
              <path d="M43 34 V40 M49 33 V39 M55 34 V40" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
            </g>

            {/* Right little hand */}
            <g transform="rotate(10 80 43)">
              <rect
                x="69"
                y="33"
                width="26"
                height="20"
                rx="10"
                fill={theme.fill}
                stroke="#0f172a"
                strokeWidth="3"
              />
              <path d="M75 34 V40 M81 33 V39 M87 34 V40" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          </motion.g>
        </svg>

        <span className="mt-0.5 block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 transition group-hover:text-violet-700">
          {coverEyes ? "Memo · Not peeking!" : `Memo · ${theme.name} Slime`}
        </span>
      </motion.button>
    </div>
  )
}
