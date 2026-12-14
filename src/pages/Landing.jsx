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
import {
  CartoonBeachScene,
  CartoonRoadTripScene,
  DoodleArrow,
  DoodleCloud,
  DoodleCoffee,
  DoodleHeart,
  DoodleMusicNote,
  DoodleSparkles,
  DoodleSquiggle,
  StickerCamera,
  StickerCapsule,
  StickerCassette,
  StickerPlane,
  StickerStar,
} from '../components/CartoonDoodles'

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
    bg: 'bg-sky-50/90',
    Icon: StickerPlane,
  },
  {
    title: 'Family Archive',
    desc: 'Birthdays, old scanned prints, and milestones even grandparents can browse.',
    bg: 'bg-emerald-50/90',
    Icon: StickerCamera,
  },
  {
    title: 'College Hostel',
    desc: 'Late-night chai runs, fest clips, and farewell notes before everyone moves out.',
    bg: 'bg-violet-50/90',
    Icon: StickerCassette,
  },
  {
    title: 'Friend Circles',
    desc: 'The doodles, inside jokes, and songs that usually get buried in group chats.',
    bg: 'bg-pink-50/90',
    Icon: StickerStar,
  },
]

function PolaroidCard({ title, meta, stamp, backNote, backTag, tiltClass, tapeColor, Scene, backClass }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <div style={{ perspective: '1000px' }} className={`relative mx-auto w-full max-w-[260px] sm:max-w-none ${tiltClass}`}>
      {/* Cartoon Washi Tape holding the Polaroid */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-2.5 left-1/2 z-20 h-5 w-16 -translate-x-1/2 -rotate-2 rounded-md border-2 border-slate-900 ${tapeColor} shadow-[0_2px_0_#0f172a]`}
      />

      <motion.button
        type="button"
        onClick={() => setFlipped(f => !f)}
        whileHover={{ y: -6, scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 240, damping: 20 }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative block h-56 w-full cursor-pointer text-left focus:outline-none"
        aria-label={`Flip ${title} memory card`}
      >
        {/* Front Side */}
        <div
          style={{ backfaceVisibility: 'hidden' }}
          className="absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-slate-900 bg-white p-2.5 shadow-[0_5px_0_#0f172a]"
        >
          <div className="relative h-36 overflow-hidden rounded-xl border-2 border-slate-900">
            <Scene />
            <div className="absolute left-2 right-2 top-2 flex items-center justify-between">
              <span className="rounded-full border border-slate-900 bg-white/90 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-slate-900">
                {stamp}
              </span>
              <span className="rounded-full border border-slate-900 bg-pink-200 px-2 py-0.5 font-mono text-[9px] font-bold text-slate-900">
                Flip ↻
              </span>
            </div>
          </div>
          <div className="px-1 pb-1 pt-2">
            <p className="font-cartoon text-sm font-semibold text-slate-950">{title}</p>
            <p className="mt-0.5 font-mono text-[10px] font-bold text-slate-500">{meta}</p>
          </div>
        </div>

        {/* Back Side (Handwritten Print Note) */}
        <div
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          className={`absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-slate-900 p-4 shadow-[0_5px_0_#0f172a] ${backClass}`}
        >
          <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest text-slate-600">
            <span>{backTag}</span>
            <span className="rounded-full border border-slate-900 bg-white px-2 py-0.5 text-slate-900">Flip ↻</span>
          </div>
          <p className="font-cartoon text-base leading-snug text-slate-900">&ldquo;{backNote}&rdquo;</p>
          <p className="font-mono text-[10px] font-bold text-slate-600">{meta}</p>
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
  const [stamps, setStamps] = useState(['camera', 'star'])

  const toggleStamp = key => {
    setStamps(prev => (prev.includes(key) ? prev.filter(s => s !== key) : [...prev, key]))
  }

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
    ctx.lineWidth = 4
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
    <div className="space-y-2.5">
      <div className="relative h-40 overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-[0_4px_0_#0f172a]">
        {!hasDrawn && (
          <svg
            viewBox="0 0 360 140"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
            aria-hidden="true"
          >
            <path
              d="M24 96 C 72 30, 128 118, 178 58 S 280 28, 332 82"
              fill="none"
              stroke="#a78bfa"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M52 114 Q 160 72, 290 110"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="6 6"
            />
          </svg>
        )}

        {/* Active Cartoon Stickers on the Sketchbook */}
        {stamps.includes('camera') && (
          <motion.div
            initial={{ scale: 0, rotate: -15 }}
            animate={{ scale: 1, rotate: -8 }}
            className="pointer-events-none absolute right-4 top-3"
          >
            <StickerCamera className="h-11 w-11" />
          </motion.div>
        )}
        {stamps.includes('star') && (
          <motion.div
            initial={{ scale: 0, rotate: 15 }}
            animate={{ scale: 1, rotate: 8 }}
            className="pointer-events-none absolute left-4 top-3"
          >
            <StickerStar className="h-10 w-10" />
          </motion.div>
        )}
        {stamps.includes('plane') && (
          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 4 }}
            className="pointer-events-none absolute right-16 bottom-10"
          >
            <StickerPlane className="h-10 w-10" />
          </motion.div>
        )}
        {stamps.includes('heart') && (
          <motion.div
            initial={{ scale: 0, rotate: -12 }}
            animate={{ scale: 1, rotate: -6 }}
            className="pointer-events-none absolute left-16 bottom-10"
          >
            <DoodleHeart className="h-9 w-9" />
          </motion.div>
        )}
        {stamps.includes('coffee') && (
          <motion.div
            initial={{ scale: 0, rotate: 10 }}
            animate={{ scale: 1, rotate: 6 }}
            className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2"
          >
            <DoodleCoffee className="h-9 w-9" />
          </motion.div>
        )}
        {stamps.includes('note') && (
          <motion.div
            initial={{ scale: 0, rotate: -8 }}
            animate={{ scale: 1, rotate: 10 }}
            className="pointer-events-none absolute right-4 bottom-10"
          >
            <DoodleMusicNote className="h-9 w-9" />
          </motion.div>
        )}

        <canvas
          ref={canvasRef}
          width={480}
          height={210}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          className="relative z-10 h-full w-full cursor-crosshair touch-none"
        />

        <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 z-20 flex items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border-2 border-slate-900 bg-white px-2.5 py-1 shadow-[0_2px_0_#0f172a]">
            <span className="text-[10px] font-extrabold text-slate-700">Ink:</span>
            {['#38bdf8', '#34d399', '#8b5cf6', '#f472b6'].map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setInkColor(c)}
                className={`h-4 w-4 rounded-full border-2 transition ${
                  inkColor === c ? 'scale-125 border-slate-900' : 'border-white'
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
              className="pointer-events-auto rounded-full border-2 border-slate-900 bg-pink-200 px-3 py-0.5 text-[10px] font-bold text-slate-900 shadow-[0_2px_0_#0f172a] hover:bg-pink-300"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Sticker Toggle Tray */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">Stickers:</span>
        {[
          { id: 'star', label: 'Star' },
          { id: 'camera', label: 'Camera' },
          { id: 'plane', label: 'Plane' },
          { id: 'heart', label: 'Heart' },
          { id: 'coffee', label: 'Mug' },
          { id: 'note', label: 'Note' },
        ].map(s => (
          <button
            key={s.id}
            type="button"
            onClick={() => toggleStamp(s.id)}
            className={`rounded-full border-2 border-slate-900 px-2.5 py-0.5 text-[11px] font-bold transition active:translate-y-0.5 ${
              stamps.includes(s.id) ? 'bg-emerald-200 text-slate-900' : 'bg-white text-slate-500 hover:bg-sky-50'
            }`}
          >
            {stamps.includes(s.id) ? `✓ ${s.label}` : `+ ${s.label}`}
          </button>
        ))}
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
  const glareBg = useMotionTemplate`radial-gradient(520px circle at ${glareX} ${glareY}, rgba(255,255,255,0.5), transparent 65%)`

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
    <div className="space-y-9 pb-12 pt-3 sm:pt-8">
      {/* 3D Interactive Cartoon Photo Album Spread */}
      <div style={{ perspective: '1800px' }}>
        <motion.section
          onPointerMove={handleBookMove}
          onPointerLeave={handleBookLeave}
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          initial={{ opacity: 0, y: 20, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel relative overflow-hidden p-3 sm:p-5"
        >
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg }}
            className="pointer-events-none absolute inset-0 z-10 opacity-75"
          />

          <div
            style={{ transformStyle: 'preserve-3d' }}
            className="relative grid overflow-hidden rounded-[1.5rem] border-2 border-slate-900 bg-gradient-to-br from-white via-sky-50/70 to-pink-50/75 dark:border-violet-300/50 dark:from-slate-900 dark:via-[#16152e] dark:to-[#1d1530] lg:grid-cols-2"
          >
            {/* Center Book Spine / Binding Seam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-8 -translate-x-1/2 lg:flex lg:flex-col lg:items-center lg:justify-evenly"
            >
              <div className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-slate-900/25 dark:bg-violet-300/35" />
              <div className="absolute inset-y-0 w-full bg-gradient-to-r from-transparent via-violet-300/25 to-transparent" />
              {[0, 1, 2, 3, 4].map(stitch => (
                <span
                  key={stitch}
                  className="relative h-4 w-2 rounded-full border-2 border-slate-900 bg-emerald-200 shadow-sm dark:border-violet-300/60"
                />
              ))}
            </div>

            {/* Left Album Page */}
            <div className="relative z-10 flex flex-col justify-between gap-6 border-b-2 border-slate-900 p-5 dark:border-violet-300/40 sm:gap-8 sm:p-8 lg:border-b-0 lg:border-r-2 lg:border-slate-900 dark:lg:border-violet-300/40 lg:p-9">
              <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                <span>Private By Invite</span>
                <span>Shared Archive</span>
              </div>

              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <span className="glass-pill border-slate-900 bg-pink-200 font-mono text-[11px] uppercase tracking-widest text-slate-900">
                    <span className="h-2 w-2 rounded-full border border-slate-900 bg-emerald-300" />
                    Shared Memory Space
                  </span>
                  <motion.div
                    whileHover={{ rotate: 14, scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    className="cursor-pointer"
                    title="Snap a memory!"
                  >
                    <StickerCamera className="h-10 w-10" />
                  </motion.div>
                  <DoodleSparkles className="h-7 w-7" />
                </div>

                <div>
                  <h1 className="font-cartoon text-3xl font-bold leading-[1.12] tracking-tight text-slate-950 dark:text-white sm:text-4xl lg:text-5xl">
                    One place for the memories you don&apos;t want lost in group chats.
                  </h1>
                  <DoodleSquiggle className="mt-2 h-4 w-40" />
                </div>

                <p className="max-w-md text-sm font-semibold leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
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

              <div className="space-y-3 border-t-2 border-dashed border-slate-900/15 pt-5 dark:border-violet-300/20">
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Album Shelves
                </p>
                <div className="flex flex-wrap gap-2">
                  {ROOM_CATEGORIES.map(cat => (
                    <span key={cat.id} className={`glass-pill border-slate-900 ${cat.badge}`}>
                      <span className={`h-2 w-2 rounded-full border border-slate-900 ${cat.dot}`} />
                      {cat.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Album Page: 3D Page-Turning Interactive Scrapbook */}
            <div
              style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
              className="relative z-10 flex flex-col justify-between gap-5 bg-white/45 p-5 dark:bg-slate-950/35 sm:gap-6 sm:p-8 lg:p-9"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div>
                    <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-violet-700 dark:text-violet-300">
                      {chapter.folio}
                    </p>
                    <h2 className="mt-0.5 font-cartoon text-2xl font-bold text-slate-950 dark:text-white">Goa Trip &apos;24</h2>
                  </div>
                  <DoodleCloud className="h-8 w-12" />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => goChapter(chapterState.index - 1)}
                    className="btn-icon font-bold"
                    aria-label="Previous album page"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => goChapter(chapterState.index + 1)}
                    className="btn-icon font-bold"
                    aria-label="Next album page"
                  >
                    →
                  </button>
                </div>
              </div>

              <div className="relative sm:min-h-[315px]">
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
                        <div className="grid gap-5 pt-2 sm:grid-cols-2">
                          <PolaroidCard
                            title="Golden hour on the rocks"
                            meta="Feb 14, 2024 · Maya"
                            stamp="Anjuna · 18:14"
                            backTag="Print #014"
                            backNote="Sam lost his flip-flop to the tide five minutes after this was taken."
                            tiltClass="-rotate-2"
                            tapeColor="bg-sky-200"
                            Scene={CartoonBeachScene}
                            backClass="bg-gradient-to-br from-pink-100 via-white to-violet-100"
                          />

                          <PolaroidCard
                            title="Filter coffee before sunrise"
                            meta="Feb 12, 2024 · Sam"
                            stamp="NH-66 · 04:40"
                            backTag="Print #008"
                            backNote="Stopped at a roadside stall with zero sleep and three cameras."
                            tiltClass="rotate-2 sm:mt-4"
                            tapeColor="bg-emerald-200"
                            Scene={CartoonRoadTripScene}
                            backClass="bg-gradient-to-br from-sky-100 via-white to-emerald-100"
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-slate-900 bg-white px-4 py-2.5 text-xs shadow-[0_3px_0_#0f172a] dark:border-violet-300/45 dark:bg-slate-800/90 dark:shadow-[0_3px_0_#020617]">
                          <div className="flex items-center gap-2">
                            <DoodleArrow className="h-5 w-8 -rotate-12" />
                            <span className="font-bold italic text-slate-700 dark:text-slate-200">
                              &ldquo;Click a photo to flip it!&rdquo;
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 1.25 }}
                              onClick={() => setLikes(l => ({ ...l, heart: l.heart + 1 }))}
                              className="glass-pill cursor-pointer bg-pink-200 py-0.5 hover:bg-pink-300 dark:bg-pink-500/30 dark:text-pink-100 dark:hover:bg-pink-500/45"
                            >
                              ❤️ {likes.heart}
                            </motion.button>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 1.25 }}
                              onClick={() => setLikes(l => ({ ...l, star: l.star + 1 }))}
                              className="glass-pill cursor-pointer bg-sky-200 py-0.5 hover:bg-sky-300 dark:bg-sky-500/30 dark:text-sky-100 dark:hover:bg-sky-500/45"
                            >
                              🥹 {likes.star}
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    )}

                    {chapter.id === 'Sketchbook' && (
                      <div className="space-y-3">
                        <MiniDoodlePad />
                        <div className="grid gap-3 sm:grid-cols-2">
                          <motion.div
                            whileHover={{ scale: 1.03, rotate: -1.5 }}
                            className="rounded-2xl border-2 border-slate-900 bg-emerald-100 p-3 text-xs text-slate-900 shadow-[0_3px_0_#0f172a]"
                          >
                            <p className="font-bold">Next volume: Coorg coffee estate in Nov</p>
                            <p className="mt-1 font-mono text-[10px] text-slate-600">— Alex</p>
                          </motion.div>
                          <motion.div
                            whileHover={{ scale: 1.03, rotate: 1.5 }}
                            className="rounded-2xl border-2 border-slate-900 bg-pink-100 p-3 text-xs text-slate-900 shadow-[0_3px_0_#0f172a]"
                          >
                            <p className="font-bold">Pack two extra 35mm film rolls</p>
                            <p className="mt-1 font-mono text-[10px] text-slate-600">— Maya</p>
                          </motion.div>
                        </div>
                      </div>
                    )}

                    {chapter.id === 'Soundtrack' && (
                      <div className="space-y-4">
                        <div className="glass-surface space-y-3 bg-white dark:bg-slate-800/90">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <motion.div
                                animate={playingTrack ? { rotate: [-4, 4, -4] } : { rotate: 0 }}
                                transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
                              >
                                <StickerCassette className="h-10 w-10" />
                              </motion.div>
                              <DoodleMusicNote className="h-7 w-7" />
                              <span className="glass-pill bg-emerald-200 text-slate-900 dark:bg-emerald-500/30 dark:text-emerald-100">Spotify Track</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setPlayingTrack(p => !p)}
                              className="btn-secondary px-3.5 py-1 text-xs"
                            >
                              {playingTrack ? 'Pause Wave' : 'Play Wave'}
                            </button>
                          </div>
                          <div>
                            <h3 className="font-cartoon text-lg font-bold text-slate-950 dark:text-white">
                              Ilahi — Yeh Jawaani Hai Deewani
                            </h3>
                            <p className="mt-1 text-xs font-semibold italic text-slate-600 dark:text-slate-300">
                              &ldquo;Played on repeat as soon as we crossed the state border at 5 AM.&rdquo;
                            </p>
                          </div>
                          <div className="flex h-10 items-end gap-1.5 pt-1" aria-hidden="true">
                            {[35, 70, 50, 90, 60, 80, 45, 95, 65, 50, 75, 40, 85, 55, 70, 45].map((h, idx) => (
                              <motion.span
                                key={idx}
                                animate={
                                  playingTrack
                                    ? { height: [`${Math.max(22, h * 0.45)}%`, `${h}%`, `${Math.max(26, h * 0.6)}%`] }
                                    : { height: `${Math.max(22, h * 0.35)}%` }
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
                                className="flex-1 rounded-full border border-slate-900 bg-gradient-to-t from-sky-300 via-violet-300 to-pink-300"
                              />
                            ))}
                          </div>
                        </div>
                        <div className="rounded-2xl border-2 border-slate-900 bg-sky-100/90 px-4 py-3 text-xs font-bold text-slate-800 shadow-[0_3px_0_#0f172a] dark:border-sky-300/45 dark:bg-sky-500/20 dark:text-sky-100 dark:shadow-[0_3px_0_#020617]">
                          Save YouTube vlogs, hostel recordings, and Spotify songs directly inside any album chapter.
                        </div>
                      </div>
                    )}

                    {chapter.id === 'Capsule' && (
                      <div className="space-y-4">
                        <motion.div
                          key={sealShake}
                          animate={sealShake > 0 ? { x: [0, -7, 7, -4, 4, 0] } : {}}
                          transition={{ duration: 0.35 }}
                          onClick={() => setSealShake(s => s + 1)}
                          className="glass-surface cursor-pointer space-y-3 bg-violet-50/90 dark:bg-slate-800/90"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <StickerCapsule locked={true} className="h-10 w-10" />
                              <span className="glass-pill bg-violet-200 text-slate-900 dark:bg-violet-500/35 dark:text-violet-100">
                                Sealed · Unlocks Jan 1, 2028
                              </span>
                            </div>
                            <span className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">Tap to test lock</span>
                          </div>
                          <h3 className="font-cartoon text-lg font-bold text-slate-950 dark:text-white">Letter for Future Us</h3>
                          <div className="space-y-2 rounded-2xl border-2 border-dashed border-slate-900/40 bg-white/90 p-3.5 dark:border-violet-300/35 dark:bg-slate-900/85">
                            <div className="h-2.5 w-4/5 rounded-full bg-violet-200 blur-[1.5px] dark:bg-violet-400/35" />
                            <div className="h-2.5 w-3/5 rounded-full bg-pink-200 blur-[1.5px] dark:bg-pink-400/35" />
                            <p className="pt-1 font-mono text-[11px] font-bold text-violet-700 dark:text-violet-300">
                              {sealShake > 0
                                ? 'Locked tight — unreadable until Jan 1, 2028!'
                                : 'Tucked into the back cover · Hidden until unlock date'}
                            </p>
                          </div>
                        </motion.div>

                        <div className="flex items-start gap-3 rounded-2xl border-2 border-slate-900 bg-emerald-100/90 p-4 text-xs shadow-[0_3px_0_#0f172a] dark:border-emerald-300/45 dark:bg-emerald-500/15 dark:shadow-[0_3px_0_#020617]">
                          <StickerCapsule locked={false} className="h-10 w-10 shrink-0" />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                                Opened Feb 14, 2025
                              </span>
                              <DoodleHeart className="h-5 w-5" />
                            </div>
                            <p className="mt-1 font-semibold leading-relaxed text-slate-800 dark:text-slate-100">
                              &ldquo;If you&apos;re reading this, it&apos;s been a full year since Anjuna Beach. Call everyone tonight.&rdquo;
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Chapter Selector Strip */}
              <div className="flex flex-wrap items-center gap-1.5 border-t-2 border-dashed border-slate-900/15 pt-4 dark:border-violet-300/20">
                {CHAPTERS.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => goChapter(idx)}
                    className={`rounded-full border-2 border-slate-900 px-2.5 py-1 text-[11px] font-bold transition-all duration-150 active:translate-y-0.5 dark:border-violet-300/50 sm:px-3.5 sm:py-1.5 sm:text-xs ${
                      chapterState.index === idx
                        ? 'bg-gradient-to-r from-sky-300 via-violet-300 to-pink-300 text-slate-950 shadow-[0_3px_0_#0f172a] dark:border-violet-200/70 dark:shadow-[0_3px_0_#020617]'
                        : 'bg-white text-slate-700 hover:bg-sky-50 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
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

      {/* 3D Bouncy Cartoon Edition Cards */}
      <section style={{ perspective: '1000px' }} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {EDITIONS.map(ed => {
          const Icon = ed.Icon
          return (
            <motion.div
              key={ed.title}
              whileHover={{ y: -6, rotate: -1, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 280, damping: 18 }}
              className={`glass-surface space-y-2.5 ${ed.bg} dark:bg-slate-900/85`}
            >
              <Icon className="h-11 w-11" />
              <h3 className="font-cartoon text-lg font-bold text-slate-950 dark:text-white">{ed.title}</h3>
              <p className="text-xs font-semibold leading-relaxed text-slate-700 dark:text-slate-300">{ed.desc}</p>
            </motion.div>
          )
        })}
      </section>
    </div>
  )
}
