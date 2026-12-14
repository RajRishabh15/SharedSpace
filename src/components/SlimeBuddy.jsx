import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'

const DEFAULT_QUOTES = [
  "Hi, I'm Memo! Pull or boop me!",
  'Welcome back! Your Goa photos missed you.',
  'Psst… someone pinned a new doodle on the board!',
  'Good memories belong in a room, not buried in chat.',
  'Wheee! That slime stretch felt nice!',
]

const SLIME_THEMES = [
  { fill: '#a7f3d0', shine: '#ecfdf5', cheek: '#f9a8d4', name: 'Mint' },
  { fill: '#bae6fd', shine: '#f0f9ff', cheek: '#f9a8d4', name: 'Sky' },
  { fill: '#ddd6fe', shine: '#f5f3ff', cheek: '#f472b6', name: 'Lavender' },
  { fill: '#fbcfe8', shine: '#fdf2f8', cheek: '#7dd3fc', name: 'Bubblegum' },
]

const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

export default function SlimeBuddy({ quotes = DEFAULT_QUOTES, initialTheme = 0, coverEyes = false, compact = false }) {
  const faceRef = useRef(null)
  const dragStartRef = useRef(null)
  const maxPullRef = useRef(0)
  const quoteClickTimerRef = useRef(null)

  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 })
  const [blinking, setBlinking] = useState(false)
  const [quoteIdx, setQuoteIdx] = useState(0)
  const [thinking, setThinking] = useState(false)
  const [themeIdx, setThemeIdx] = useState(initialTheme % SLIME_THEMES.length)
  const [pull, setPull] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  // Spring physics for snapping back like bouncy slime
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const springX = useSpring(rawX, { stiffness: 360, damping: 12, mass: 0.85 })
  const springY = useSpring(rawY, { stiffness: 360, damping: 12, mass: 0.85 })

  const theme = SLIME_THEMES[themeIdx]

  useEffect(() => {
    const unsubX = springX.on('change', v => setPull(prev => ({ ...prev, x: v })))
    const unsubY = springY.on('change', v => setPull(prev => ({ ...prev, y: v })))
    return () => {
      unsubX()
      unsubY()
    }
  }, [springX, springY])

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
      const dist = Math.min(3.8, Math.hypot(dx, dy) / 34)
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

  const triggerNextQuote = (cycleColor = true) => {
    if (cycleColor) setThemeIdx(t => (t + 1) % SLIME_THEMES.length)
    setThinking(true)
    if (quoteClickTimerRef.current) clearTimeout(quoteClickTimerRef.current)
    quoteClickTimerRef.current = setTimeout(() => {
      setQuoteIdx(i => (i + 1) % quotes.length)
      setThinking(false)
    }, 420)
  }

  useEffect(() => {
    return () => {
      if (quoteClickTimerRef.current) clearTimeout(quoteClickTimerRef.current)
    }
  }, [])

  // Pullable slime pointer handlers
  useEffect(() => {
    if (!isDragging) return
    const onPointerMove = e => {
      if (!dragStartRef.current) return
      const dx = e.clientX - dragStartRef.current.x
      const dy = e.clientY - dragStartRef.current.y
      maxPullRef.current = Math.max(maxPullRef.current, Math.hypot(dx, dy))
      // Elastic resistance as you pull further
      const px = clamp(dx * 0.52, -38, 38)
      const py = clamp(dy * 0.52, -28, 22)
      rawX.set(px)
      rawY.set(py)
    }
    const onPointerUp = () => {
      setIsDragging(false)
      rawX.set(0)
      rawY.set(0)
      if (maxPullRef.current < 8) {
        triggerNextQuote(true)
      } else if (maxPullRef.current > 26) {
        triggerNextQuote(false)
      }
      dragStartRef.current = null
      maxPullRef.current = 0
    }
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [isDragging, rawX, rawY])

  const handlePointerDown = e => {
    e.preventDefault()
    dragStartRef.current = { x: e.clientX, y: e.clientY }
    maxPullRef.current = 0
    setIsDragging(true)
  }

  // Compute deformed gooey SVG path from pull.x and pull.y
  const px = pull.x
  const py = pull.y
  // Bottom stays sticky, top stretches toward pointer!
  const baseShift = px * 0.14
  const midX = px * 0.65
  const midY = py * 0.65
  const topX = px * 1.05
  const topY = py * 1.05
  // Volume conservation: pulling up narrows sides slightly, squishing down widens them
  const pinch = clamp(-py * 0.25, -8, 10)

  const slimePath = [
    `M ${26 + baseShift} 94`,
    `C ${14 + baseShift - pinch} 94, ${14 + midX - pinch} ${70 + midY * 0.4}, ${24 + midX - pinch * 0.5} ${55 + midY}`,
    `C ${31 + topX * 0.7} ${43 + midY}, ${36 + topX} ${23 + topY}, ${59 + topX} ${16 + topY}`,
    `C ${76 + topX} ${11 + topY}, ${96 + topX} ${13 + topY}, ${109 + topX} ${25 + topY}`,
    `C ${122 + topX * 0.8} ${36 + midY}, ${125 + midX + pinch * 0.5} ${48 + midY}, ${132 + midX + pinch} ${60 + midY}`,
    `C ${141 + baseShift + pinch} ${74 + midY * 0.4}, ${136 + baseShift} 94, ${122 + baseShift} 94`,
    `C ${105 + baseShift * 0.5} 95, ${92 + baseShift * 0.3} 97, ${75 + baseShift * 0.4} 97`,
    `C ${58 + baseShift * 0.3} 97, ${43 + baseShift * 0.5} 95, ${26 + baseShift} 94 Z`,
  ].join(' ')

  const faceShiftX = px * 0.62
  const faceShiftY = py * 0.62

  return (
    <div
      className={`flex select-none items-center ${compact ? 'flex-col gap-2 sm:flex-row sm:gap-3' : 'w-full flex-col gap-3'
        }`}
    >
      {/* Interactive Speech Bubble with ChatGPT-style typing dots */}
      <div className={`relative w-full ${compact ? 'max-w-[210px]' : 'max-w-[300px]'}`}>
        <div
          className={`rounded-2xl border-2 border-slate-900 bg-white text-center shadow-[0_3px_0_#0f172a] dark:border-violet-300/60 dark:bg-slate-800 dark:shadow-[0_3px_0_#020617] ${compact ? 'min-h-[44px] px-3 py-2' : 'min-h-[54px] px-4 py-2.5'
            }`}
        >
          <AnimatePresence mode="wait">
            {thinking ? (
              <motion.div
                key="dots"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex h-6 items-center justify-center gap-1.5"
                aria-label="Memo is thinking"
              >
                {[0, 1, 2].map(dot => (
                  <motion.span
                    key={dot}
                    animate={{ y: [0, -5, 0], scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 0.55, delay: dot * 0.14 }}
                    className="h-2 w-2 rounded-full border border-slate-900 bg-violet-300"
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
                className={`font-bold leading-snug text-slate-800 dark:text-slate-100 ${compact ? 'text-[11px]' : 'text-xs leading-relaxed'}`}
              >
                &ldquo;{quotes[quoteIdx]}&rdquo;
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <span
          aria-hidden="true"
          className={`absolute h-3 w-3 rotate-45 border-slate-900 bg-white dark:border-violet-300/60 dark:bg-slate-800 ${compact
            ? '-bottom-1.5 left-1/2 -translate-x-1/2 border-b-2 border-r-2 sm:-right-1.5 sm:bottom-auto sm:left-auto sm:top-1/2 sm:-translate-y-1/2 sm:translate-x-0 sm:border-b-0 sm:border-r-2 sm:border-t-2'
            : '-bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 border-b-2 border-r-2'
            }`}
        />
      </div>

      {/* Pullable Squishy Slimy Buddy */}
      <div
        ref={faceRef}
        role="button"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            triggerNextQuote(true)
          }
        }}
        className={`group relative flex shrink-0 flex-col items-center touch-none focus:outline-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        aria-label="Grab and pull Memo the slime buddy or tap for a new quote"
        title="Grab & pull Memo like slime, or click to boop!"
      >
        <svg
          viewBox="-16 -18 182 132"
          className={`${compact ? 'h-24 w-32' : 'h-36 w-48'} overflow-visible drop-shadow-[0_5px_0_rgba(15,23,42,0.18)]`}
          fill="none"
        >
          {/* Little slime puddle droplets */}
          <circle cx={14 + baseShift * 0.5} cy="88" r="5" fill={theme.fill} stroke="#0f172a" strokeWidth="2.8" />
          <circle cx={136 + baseShift * 0.5} cy="82" r="4" fill={theme.fill} stroke="#0f172a" strokeWidth="2.8" />

          {/* Main stretchable squishy slime blob */}
          <path
            d={slimePath}
            fill={theme.fill}
            stroke="#0f172a"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Face & glossy highlight follow the stretch */}
          <g transform={`translate(${faceShiftX}, ${faceShiftY})`}>
            <path
              d="M46 28 Q58 21 71 23"
              stroke={theme.shine}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="39" cy="35" r="3" fill={theme.shine} />

            {/* Cute rosy cheeks */}
            <ellipse cx="47" cy="64" rx="6.5" ry="4" fill={theme.cheek} opacity="0.88" />
            <ellipse cx="103" cy="64" rx="6.5" ry="4" fill={theme.cheek} opacity="0.88" />

            {/* Left Moving Eye */}
            {blinking ? (
              <path d="M51 52 Q58 57 65 52" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
            ) : (
              <g>
                <circle cx="58" cy="51" r="8.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.8" />
                <circle cx={58 + eyeOffset.x} cy={51 + eyeOffset.y} r="4.1" fill="#0f172a" />
                <circle cx={56.4 + eyeOffset.x * 0.8} cy={49.2 + eyeOffset.y * 0.8} r="1.5" fill="#ffffff" />
              </g>
            )}

            {/* Right Moving Eye */}
            {blinking ? (
              <path d="M85 52 Q92 57 99 52" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
            ) : (
              <g>
                <circle cx="92" cy="51" r="8.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.8" />
                <circle cx={92 + eyeOffset.x} cy={51 + eyeOffset.y} r="4.1" fill="#0f172a" />
                <circle cx={90.4 + eyeOffset.x * 0.8} cy={49.2 + eyeOffset.y * 0.8} r="1.5" fill="#ffffff" />
              </g>
            )}

            {/* Cute smile (surprised 'o' when stretched hard!) */}
            {isDragging && Math.hypot(px, py) > 16 ? (
              <ellipse cx="75" cy="66" rx="4.5" ry="5.5" fill="#0f172a" />
            ) : (
              <path
                d={
                  coverEyes
                    ? 'M68 65 Q75 68 82 65'
                    : thinking
                      ? 'M70 64 Q75 61 80 64'
                      : 'M67 63 Q75 71 83 63'
                }
                stroke="#0f172a"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}

            {/* Little slime hands covering eyes when typing password */}
            <motion.g
              initial={false}
              animate={coverEyes ? { y: 0, opacity: 1 } : { y: 30, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            >
              <g transform="rotate(-10 58 51)">
                <rect
                  x="42"
                  y="39"
                  width="30"
                  height="23"
                  rx="11.5"
                  fill={theme.fill}
                  stroke="#0f172a"
                  strokeWidth="3.2"
                />
                <path d="M51 40 V47 M58 39 V46 M65 40 V47" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
              </g>

              <g transform="rotate(10 92 51)">
                <rect
                  x="78"
                  y="39"
                  width="30"
                  height="23"
                  rx="11.5"
                  fill={theme.fill}
                  stroke="#0f172a"
                  strokeWidth="3.2"
                />
                <path d="M85 40 V47 M92 39 V46 M99 40 V47" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
              </g>
            </motion.g>
          </g>
        </svg>

        <span className="mt-0.5 block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 transition group-hover:text-violet-700 dark:text-slate-400 dark:group-hover:text-violet-300">
          {coverEyes
            ? 'Memo · Not peeking!'
            : isDragging
              ? 'Stretchhh!!'
              : `Pull or tap Memo · ${theme.name} Slime`}
        </span>
      </div>
    </div>
  )
}
