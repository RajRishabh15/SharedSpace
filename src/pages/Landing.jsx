import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ROOM_CATEGORIES } from '../store'

const CHAPTERS = [
  { id: 'Memories', label: '01 · Photo Spread', folio: 'Pages 01 — 02' },
  { id: 'Sketchbook', label: '02 · Sketchbook', folio: 'Pages 03 — 04' },
  { id: 'Soundtrack', label: '03 · Liner Notes', folio: 'Pages 05 — 06' },
  { id: 'Capsule', label: '04 · Sealed Letter', folio: 'Pages 07 — 08' },
]

const EDITIONS = [
  {
    title: 'Road Trips',
    desc: 'Highway stops, car playlists, and every blurry night photo kept in order.',
    tint: 'border-sky-200/80 hover:border-sky-300',
  },
  {
    title: 'Family Archive',
    desc: 'Birthdays, old scanned prints, and milestones even grandparents can browse.',
    tint: 'border-emerald-200/80 hover:border-emerald-300',
  },
  {
    title: 'College Hostel',
    desc: 'Late-night chai runs, fest clips, and farewell notes before everyone moves out.',
    tint: 'border-violet-200/80 hover:border-violet-300',
  },
  {
    title: 'Friend Circles',
    desc: 'The doodles, inside jokes, and songs that usually get buried in group chats.',
    tint: 'border-pink-200/80 hover:border-pink-300',
  },
]

function PolaroidCard({ title, meta, stamp, backNote, backTag, tiltClass, sceneClass, backClass }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <div style={{ perspective: '1000px' }} className={tiltClass}>
      <motion.button
        type="button"
        onClick={() => setFlipped(f => !f)}
        whileHover={{ y: -6, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 22 }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative block h-56 w-full cursor-pointer text-left focus:outline-none"
        aria-label={`Flip ${title} memory card`}
      >
        {/* Front Side */}
        <div
          style={{ backfaceVisibility: 'hidden' }}
          className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-violet-200/80 bg-white p-2.5 shadow-[0_18px_36px_rgba(139,92,246,0.14)]"
        >
          <div className={`relative h-36 overflow-hidden rounded-xl border p-3 ${sceneClass}`}>
            <div className="absolute bottom-4 left-4 right-4 h-10 rounded-full bg-white/45 blur-xl" />
            <div className="relative flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-800">{stamp}</span>
              <span className="rounded-full bg-white/75 px-2 py-0.5 font-mono text-[9px] font-medium text-slate-800">
                Flip ↻
              </span>
            </div>
          </div>
          <div className="px-1 pb-1 pt-2">
            <p className="font-serif text-sm text-slate-900">{title}</p>
            <p className="mt-0.5 font-mono text-[10px] text-slate-500">{meta}</p>
          </div>
        </div>

        {/* Back Side (Handwritten Print Note) */}
        <div
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          className={`absolute inset-0 flex flex-col justify-between rounded-2xl border p-4 shadow-[0_18px_36px_rgba(139,92,246,0.14)] ${backClass}`}
        >
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-slate-500">
            <span>{backTag}</span>
            <span>Flip ↻</span>
          </div>
          <p className="font-serif text-sm italic leading-relaxed text-slate-800">&ldquo;{backNote}&rdquo;</p>
          <p className="font-mono text-[10px] text-slate-500">{meta}</p>
        </div>
      </motion.button>
    </div>
  )
}

function MiniDoodlePad() {
  const canvasRef = useRef(null)
  const drawingRef = useRef(false)
  const lastRef = useRef(null)
  const [hasDrawn, setHasDrawn] = useState(false)
  const [inkColor, setInkColor] = useState('#8b5cf6')

  const getCoords = e => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    return [((e.clientX - rect.left) * canvas.width) / rect.width, ((e.clientY - rect.top) * canvas.height) / rect.height]
  }

  const handleDown = e => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drawingRef.current = true
    lastRef.current = getCoords(e)
  }

  const handleMove = e => {
    if (!drawingRef.current || !lastRef.current) return
    const ctx = canvasRef.current.getContext('2d')
    const [x, y] = getCoords(e)
    const [lx, ly] = lastRef.current
    ctx.strokeStyle = inkColor
    ctx.lineWidth = 3.5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(lx, ly)
    ctx.lineTo(x, y)
    ctx.stroke()
    lastRef.current = [x, y]
    if (!hasDrawn) setHasDrawn(true)
  }

  const handleUp = () => {
    drawingRef.current = false
    lastRef.current = null
  }

  const clearPad = () => {
    const canvas = canvasRef.current
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
    setHasDrawn(false)
  }

  return (
    <div className="relative h-44 overflow-hidden rounded-2xl border border-violet-200/80 bg-white/95">
      {!hasDrawn && (
        <svg
          viewBox="0 0 360 140"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-65"
          aria-hidden="true"
        >
          <path
            d="M24 96 C 72 30, 128 118, 178 58 S 280 28, 332 82"
            fill="none"
            stroke="#a78bfa"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M52 114 Q 160 72, 290 110"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="6 6"
          />
        </svg>
      )}
      <canvas
        ref={canvasRef}
        width={480}
        height={220}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        className="relative z-10 h-full w-full cursor-crosshair touch-none"
      />
      <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 z-20 flex items-center justify-between">
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-violet-200 bg-white/90 px-2.5 py-1 shadow-sm">
          <span className="text-[10px] font-medium text-slate-600">Draw:</span>
          {['#38bdf8', '#34d399', '#8b5cf6', '#f472b6'].map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setInkColor(c)}
              className={`h-3.5 w-3.5 rounded-full border transition ${
                inkColor === c ? 'scale-125 border-slate-800' : 'border-white'
              }`}
              style={{ backgroundColor: c }}
              aria-label="Pick doodle ink color"
            />
          ))}
        </div>
        {hasDrawn && (
          <button
            type="button"
            onClick={clearPad}
            className="pointer-events-auto rounded-full border border-pink-200 bg-white/90 px-2.5 py-0.5 text-[10px] font-medium text-pink-700 shadow-sm hover:bg-pink-50"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  )
}

export default function Landing() {
  const [chapterState, setChapterState] = useState({ index: 0, dir: 1 })
  const [likes, setLikes] = useState({ heart: 4, star: 2 })
  const [playingTrack, setPlayingTrack] = useState(true)
  const [sealShake, setSealShake] = useState(0)

  const chapter = CHAPTERS[chapterState.index]

  const goChapter = nextIndex => {
    if (nextIndex === chapterState.index) return
    setChapterState(prev => ({
      index: (nextIndex + CHAPTERS.length) % CHAPTERS.length,
      dir: nextIndex > prev.index ? 1 : -1,
    }))
  }

  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const sx = useSpring(mx, { stiffness: 140, damping: 20 })
  const sy = useSpring(my, { stiffness: 140, damping: 20 })
  const rotateY = useTransform(sx, [0, 1], [-4.5, 4.5])
  const rotateX = useTransform(sy, [0, 1], [3.5, -3.5])
  const glareX = useTransform(sx, [0, 1], ['15%', '85%'])
  const glareY = useTransform(sy, [0, 1], ['15%', '85%'])
  const glareBg = useMotionTemplate`radial-gradient(520px circle at ${glareX} ${glareY}, rgba(255,255,255,0.55), transparent 65%)`

  const handleBookMove = e => {
    const rect = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - rect.left) / rect.width)
    my.set((e.clientY - rect.top) / rect.height)
  }

  const handleBookLeave = () => {
    mx.set(0.5)
    my.set(0.5)
  }

  return (
    <div className="space-y-8 pb-10 pt-3 sm:pt-8">
      {/* 3D Interactive Open Photo Album Spread */}
      <div style={{ perspective: '1800px' }}>
        <motion.section
          onPointerMove={handleBookMove}
          onPointerLeave={handleBookLeave}
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          initial={{ opacity: 0, y: 20, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel relative overflow-hidden p-3 sm:p-5"
        >
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg }}
            className="pointer-events-none absolute inset-0 z-10 opacity-75"
          />

          <div
            style={{ transformStyle: 'preserve-3d' }}
            className="relative grid overflow-hidden rounded-[1.5rem] border border-violet-200/70 bg-gradient-to-br from-white/90 via-sky-50/45 to-pink-50/55 lg:grid-cols-2"
          >
            {/* Center Book Spine / Binding Seam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-8 -translate-x-1/2 lg:flex lg:flex-col lg:items-center lg:justify-evenly"
            >
              <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-violet-300/45" />
              <div className="absolute inset-y-0 w-full bg-gradient-to-r from-transparent via-violet-300/15 to-transparent" />
              {[0, 1, 2, 3, 4].map(stitch => (
                <span
                  key={stitch}
                  className="relative h-3 w-1.5 rounded-full border border-violet-300/60 bg-white shadow-sm"
                />
              ))}
            </div>

            {/* Left Album Page */}
            <div className="relative z-10 flex flex-col justify-between gap-8 border-b border-violet-200/60 p-6 sm:p-9 lg:border-b-0 lg:border-r lg:border-violet-200/60">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-slate-400">
                <span>Private By Invite</span>
                <span>Shared Archive</span>
              </div>

              <div className="space-y-5">
                <div className="inline-flex">
                  <span className="glass-pill border-pink-200 bg-pink-50/90 font-mono text-[11px] uppercase tracking-widest text-pink-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-pink-400" />
                    Shared Memory Space
                  </span>
                </div>

                <h1 className="font-serif text-4xl font-medium leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
                  One place for the memories you don&apos;t want lost in group chats.
                </h1>

                <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
                  Open a private room for a trip, your college years, or family photos. Add pictures to a timeline,
                  doodle on a shared board, save the songs you played on repeat, and lock letters for later.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link to="/signup" className="btn px-7 py-3 text-sm">
                    Start a Memory
                  </Link>
                  <Link to="/login" className="btn-secondary px-7 py-3 text-sm">
                    Log in
                  </Link>
                </div>
              </div>

              <div className="space-y-3 border-t border-violet-200/60 pt-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">Album Shelves</p>
                <div className="flex flex-wrap gap-2">
                  {ROOM_CATEGORIES.map(cat => (
                    <span key={cat.id} className={`glass-pill ${cat.badge}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${cat.dot}`} />
                      {cat.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Album Page: 3D Page-Turning Interactive Spread */}
            <div
              style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
              className="relative z-10 flex flex-col justify-between gap-6 bg-white/40 p-6 sm:p-9"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-violet-600">
                    {chapter.folio}
                  </p>
                  <h2 className="mt-0.5 font-serif text-xl font-medium text-slate-900">Goa Trip &apos;24</h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => goChapter(chapterState.index - 1)}
                    className="btn-icon text-xs"
                    aria-label="Previous album page"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => goChapter(chapterState.index + 1)}
                    className="btn-icon text-xs"
                    aria-label="Next album page"
                  >
                    →
                  </button>
                </div>
              </div>

              <div className="relative min-h-[305px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={chapter.id}
                    initial={{ rotateY: chapterState.dir > 0 ? 55 : -55, opacity: 0, scale: 0.98 }}
                    animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                    exit={{ rotateY: chapterState.dir > 0 ? -55 : 55, opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
                  >
                    {chapter.id === 'Memories' && (
                      <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <PolaroidCard
                            title="Golden hour on the rocks"
                            meta="Feb 14, 2024 · Maya"
                            stamp="Anjuna · 18:14"
                            backTag="Print #014"
                            backNote="Sam lost his flip-flop to the tide five minutes after this was taken."
                            tiltClass="-rotate-1"
                            sceneClass="border-pink-200/80 bg-gradient-to-br from-sky-200 via-violet-200 to-pink-200"
                            backClass="border-pink-200 bg-gradient-to-br from-pink-50 via-white to-violet-50"
                          />

                          <PolaroidCard
                            title="Filter coffee before sunrise"
                            meta="Feb 12, 2024 · Sam"
                            stamp="NH-66 · 04:40"
                            backTag="Print #008"
                            backNote="Stopped at a roadside stall with zero sleep and three cameras."
                            tiltClass="rotate-1 sm:mt-4"
                            sceneClass="border-emerald-200/80 bg-gradient-to-br from-sky-200 via-emerald-200 to-violet-200"
                            backClass="border-sky-200 bg-gradient-to-br from-sky-50 via-white to-emerald-50"
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-violet-200/70 bg-white/90 px-4 py-2.5 text-xs">
                          <span className="italic text-slate-700">&ldquo;Best weekend we never planned.&rdquo;</span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setLikes(l => ({ ...l, heart: l.heart + 1 }))}
                              className="glass-pill cursor-pointer border-pink-200 bg-pink-50 py-0.5 text-pink-700 transition hover:bg-pink-100 active:scale-95"
                            >
                              ❤️ {likes.heart}
                            </button>
                            <button
                              type="button"
                              onClick={() => setLikes(l => ({ ...l, star: l.star + 1 }))}
                              className="glass-pill cursor-pointer border-sky-200 bg-sky-50 py-0.5 text-sky-700 transition hover:bg-sky-100 active:scale-95"
                            >
                              🥹 {likes.star}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {chapter.id === 'Sketchbook' && (
                      <div className="space-y-4">
                        <MiniDoodlePad />
                        <div className="grid gap-3 sm:grid-cols-2">
                          <motion.div
                            whileHover={{ scale: 1.03, rotate: -1 }}
                            className="rounded-2xl border border-emerald-200 bg-emerald-50/90 p-3.5 text-xs text-emerald-950 shadow-sm"
                          >
                            <p className="font-medium">Next volume: Coorg coffee estate in Nov</p>
                            <p className="mt-1.5 text-emerald-700/80">— Alex</p>
                          </motion.div>
                          <motion.div
                            whileHover={{ scale: 1.03, rotate: 1 }}
                            className="rounded-2xl border border-pink-200 bg-pink-50/90 p-3.5 text-xs text-pink-950 shadow-sm"
                          >
                            <p className="font-medium">Pack two extra 35mm film rolls</p>
                            <p className="mt-1.5 text-pink-700/80">— Maya</p>
                          </motion.div>
                        </div>
                      </div>
                    )}

                    {chapter.id === 'Soundtrack' && (
                      <div className="space-y-4">
                        <div className="glass-surface space-y-3 bg-white/90">
                          <div className="flex items-center justify-between">
                            <span className="glass-pill border-emerald-200 bg-emerald-50 text-emerald-700">
                              Spotify Track
                            </span>
                            <button
                              type="button"
                              onClick={() => setPlayingTrack(p => !p)}
                              className="btn-secondary px-3 py-1 text-[11px]"
                            >
                              {playingTrack ? 'Pause Wave' : 'Play Wave'}
                            </button>
                          </div>
                          <div>
                            <h3 className="font-serif text-lg text-slate-900">Ilahi — Yeh Jawaani Hai Deewani</h3>
                            <p className="mt-1 text-xs italic text-slate-600">
                              &ldquo;Played on repeat as soon as we crossed the state border at 5 AM.&rdquo;
                            </p>
                          </div>
                          <div className="flex h-10 items-end gap-1 pt-1" aria-hidden="true">
                            {[35, 70, 50, 90, 60, 80, 45, 95, 65, 50, 75, 40, 85, 55, 70, 45].map((h, idx) => (
                              <motion.span
                                key={idx}
                                animate={
                                  playingTrack
                                    ? { height: [`${Math.max(20, h * 0.45)}%`, `${h}%`, `${Math.max(25, h * 0.6)}%`] }
                                    : { height: `${Math.max(20, h * 0.35)}%` }
                                }
                                transition={
                                  playingTrack
                                    ? {
                                        repeat: Infinity,
                                        repeatType: 'reverse',
                                        duration: 0.7 + (idx % 4) * 0.2,
                                        ease: 'easeInOut',
                                      }
                                    : { duration: 0.25 }
                                }
                                className="flex-1 rounded-full bg-gradient-to-t from-sky-400 via-violet-400 to-pink-400"
                              />
                            ))}
                          </div>
                        </div>
                        <div className="rounded-2xl border border-sky-200/80 bg-white/85 px-4 py-3 text-xs text-slate-600">
                          Save YouTube vlogs, hostel recordings, and Spotify songs directly inside any album chapter.
                        </div>
                      </div>
                    )}

                    {chapter.id === 'Capsule' && (
                      <div className="space-y-4">
                        <motion.div
                          key={sealShake}
                          animate={sealShake > 0 ? { x: [0, -6, 6, -4, 4, 0] } : {}}
                          transition={{ duration: 0.35 }}
                          onClick={() => setSealShake(s => s + 1)}
                          className="glass-surface cursor-pointer space-y-3 border-violet-200 bg-white/90"
                        >
                          <div className="flex items-center justify-between">
                            <span className="glass-pill border-violet-200 bg-violet-50 text-violet-700">
                              Sealed · Unlocks Jan 1, 2028
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">Tap to test lock</span>
                          </div>
                          <h3 className="font-serif text-lg text-slate-900">Letter for Future Us</h3>
                          <div className="space-y-2 rounded-2xl border border-dashed border-violet-300 bg-violet-50/40 p-4">
                            <div className="h-2.5 w-4/5 rounded-full bg-violet-200/70 blur-[2px]" />
                            <div className="h-2.5 w-3/5 rounded-full bg-pink-200/70 blur-[2px]" />
                            <p className="pt-1 font-mono text-[11px] text-violet-700">
                              {sealShake > 0
                                ? 'Locked tight — unreadable until Jan 1, 2028.'
                                : 'Tucked into the back cover · Hidden until unlock date'}
                            </p>
                          </div>
                        </motion.div>
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/85 p-4 text-xs text-emerald-950">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-700">
                            Opened Feb 14, 2025
                          </span>
                          <p className="mt-1.5 leading-relaxed text-slate-700">
                            &ldquo;If you&apos;re reading this, it&apos;s been a full year since Anjuna Beach. Call everyone tonight.&rdquo;
                          </p>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Chapter Selector Strip */}
              <div className="flex flex-wrap items-center gap-1.5 border-t border-violet-200/60 pt-4">
                {CHAPTERS.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => goChapter(idx)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium backdrop-blur-md transition-all duration-200 ${
                      chapterState.index === idx
                        ? 'border border-violet-300/70 bg-gradient-to-r from-sky-400 via-violet-400 to-pink-400 text-white shadow-sm'
                        : 'border border-violet-200/70 bg-white/85 text-slate-600 hover:bg-violet-50 hover:text-slate-950'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.section>
      </div>

      {/* 3D Hover-Lift Album Editions Strip */}
      <section style={{ perspective: '1000px' }} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {EDITIONS.map(ed => (
          <motion.div
            key={ed.title}
            whileHover={{ y: -6, rotateX: 4, scale: 1.01 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className={`glass-surface space-y-1.5 ${ed.tint}`}
          >
            <h3 className="font-serif text-base font-medium text-slate-900">{ed.title}</h3>
            <p className="text-xs leading-relaxed text-slate-600">{ed.desc}</p>
          </motion.div>
        ))}
      </section>
    </div>
  )
}
