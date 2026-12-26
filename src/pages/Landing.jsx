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
import { Magnet, ScrollRevealGroup, SplitText, SpotlightCard } from '../components/ReactBits'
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
import SlimeBuddy from '../components/SlimeBuddy'

const CHAPTERS = [
  { id: 'Memories', label: '01 · Photos', folio: 'Pages 01 — 02' },
  { id: 'Sketchbook', label: '02 · Sketchbook', folio: 'Pages 03 — 04' },
  { id: 'Soundtrack', label: '03 · Soundtrack', folio: 'Pages 05 — 06' },
  { id: 'Capsule', label: '04 · Time Capsule', folio: 'Pages 07 — 08' },
]

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Open a private room',
    desc: 'Pick a shelf for a trip, hostel days, or family — only the people you invite can step inside.',
    badgeBg: 'bg-sky-100',
    Icon: StickerCamera,
  },
  {
    step: '02',
    title: 'Drop photos, doodles & songs',
    desc: 'Everyone pins snapshots, sticky notes, playlists, and YouTube clips onto one living board.',
    badgeBg: 'bg-emerald-100',
    Icon: StickerCassette,
  },
  {
    step: '03',
    title: 'Revisit or lock for later',
    desc: 'Scroll your memories on a clean timeline, or seal a letter that stays hidden until a future date.',
    badgeBg: 'bg-violet-100',
    Icon: StickerCapsule,
  },
]

const EDITIONS = [
  {
    title: 'Road Trips',
    desc: 'Highway chai stops, car playlists, and every blurry midnight photo kept in order.',
    bg: 'bg-sky-50/90',
    Icon: StickerPlane,
  },
  {
    title: 'Family Archive',
    desc: 'Birthdays, old scanned prints, and little milestones that even grandparents can browse easily.',
    bg: 'bg-emerald-50/90',
    Icon: StickerCamera,
  },
  {
    title: 'College Hostel',
    desc: 'Late-night Maggie runs, fest clips, and goodbye notes before everyone packs up.',
    bg: 'bg-violet-50/90',
    Icon: StickerCassette,
  },
  {
    title: 'Friend Circles',
    desc: 'The doodles, inside jokes, and songs that usually get buried under 400 chat messages.',
    bg: 'bg-pink-50/90',
    Icon: StickerStar,
  },
]

const FOOTER_QUOTES = [
  "Hey! I'm Memo. Want to try Memory Rooms early?",
  'We are letting testers in slowly so it feels super smooth!',
  'Drop your name & email — no spam, just your invite!',
]

function PolaroidCard({ title, meta, stamp, backNote, backTag, tiltClass, tapeColor, Scene, backClass }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <div style={{ perspective: '1000px' }} className={`relative mx-auto w-full max-w-[300px] sm:max-w-none ${tiltClass}`}>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-2.5 left-1/2 z-20 h-5 w-16 -translate-x-1/2 -rotate-2 rounded-md border-2 border-slate-900 ${tapeColor} shadow-[0_2px_0_#0f172a]`}
      />

      <motion.button
        type="button"
        onClick={() => setFlipped(f => !f)}
        whileHover={{ y: -5, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 240, damping: 20 }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative block h-60 w-full cursor-pointer text-left focus:outline-none sm:h-[15.25rem]"
        aria-label={`Flip ${title} memory card`}
      >
        {/* Front Side */}
        <div
          style={{ backfaceVisibility: 'hidden' }}
          className="absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-slate-900 bg-white p-2.5 shadow-[0_5px_0_#0f172a]"
        >
          <div className="relative h-36 overflow-hidden rounded-xl border-2 border-slate-900">
            <Scene />
            <span className="absolute bottom-2 left-2 whitespace-nowrap rounded-full border border-slate-900 bg-white/95 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-slate-900 shadow-[0_1px_0_#0f172a]">
              {stamp}
            </span>
          </div>
          <div className="flex items-end justify-between gap-2 px-1 pb-0.5 pt-2">
            <div className="min-w-0">
              <p className="truncate font-cartoon text-sm font-semibold text-slate-950">{title}</p>
              <p className="mt-0.5 truncate font-mono text-[10px] font-bold text-slate-500">{meta}</p>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full border border-slate-900 bg-pink-200 px-2 py-0.5 font-mono text-[9px] font-bold text-slate-900">
              Flip ↻
            </span>
          </div>
        </div>

        {/* Back Side */}
        <div
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          className={`absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-slate-900 p-4 shadow-[0_5px_0_#0f172a] ${backClass}`}
        >
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-600">
            <span>{backTag}</span>
            <span className="shrink-0 whitespace-nowrap rounded-full border border-slate-900 bg-white px-2 py-0.5 text-slate-900">
              Flip ↻
            </span>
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
            className="pointer-events-none absolute bottom-10 right-16"
          >
            <StickerPlane className="h-10 w-10" />
          </motion.div>
        )}
        {stamps.includes('heart') && (
          <motion.div
            initial={{ scale: 0, rotate: -12 }}
            animate={{ scale: 1, rotate: -6 }}
            className="pointer-events-none absolute bottom-10 left-16"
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
            className="pointer-events-none absolute bottom-10 right-4"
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
  const rotateY = useTransform(sx, [0, 1], [-4, 4])
  const rotateX = useTransform(sy, [0, 1], [3, -3])
  const glareX = useTransform(sx, [0, 1], ['15%', '85%'])
  const glareY = useTransform(sy, [0, 1], ['15%', '85%'])
  const glareBg = useMotionTemplate`radial-gradient(520px circle at ${glareX} ${glareY}, rgba(255,255,255,0.48), transparent 65%)`

  const handleBookMove = e => {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - rect.left) / rect.width)
    my.set((e.clientY - rect.top) / rect.height)
  }

  const handleBookLeave = () => {
    mx.set(0.5)
    my.set(0.5)
  }

  return (
    <div className="space-y-9 pb-10 pt-1 sm:space-y-12 sm:pb-14 sm:pt-8">
      {/* 1. Hero: 3D Interactive Photo Album Spread */}
      <div style={{ perspective: '1800px' }}>
        <motion.section
          onPointerMove={handleBookMove}
          onPointerLeave={handleBookLeave}
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          initial={{ opacity: 0, y: 20, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel relative overflow-hidden p-2.5 sm:p-5"
        >
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg }}
            className="pointer-events-none absolute inset-0 z-10 opacity-75"
          />

          <div
            style={{ transformStyle: 'preserve-3d' }}
            className="dm-album-spread relative grid overflow-hidden rounded-[1.5rem] border-2 border-slate-900 bg-gradient-to-br from-white via-sky-50/70 to-pink-50/75 lg:grid-cols-2"
          >
            {/* Center Book Spine */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-8 -translate-x-1/2 lg:flex lg:flex-col lg:items-center lg:justify-evenly"
            >
              <div className="dm-line absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-slate-900/25" />
              <div className="absolute inset-y-0 w-full bg-gradient-to-r from-transparent via-violet-300/25 to-transparent" />
              {[0, 1, 2, 3, 4].map(stitch => (
                <span
                  key={stitch}
                  className="dm-border-soft relative h-4 w-2 rounded-full border-2 border-slate-900 bg-emerald-200 shadow-sm"
                />
              ))}
            </div>

            {/* Left Album Page */}
            <div className="dm-divider relative z-10 flex flex-col justify-between gap-5 border-b-2 border-slate-900 p-4 sm:gap-8 sm:p-8 lg:border-b-0 lg:border-r-2 lg:border-slate-900 lg:p-9">
              <div className="dm-muted flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-widest text-slate-500">
                <span>Invite-Only</span>
                <span>Made for Your Circle</span>
              </div>

              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <span className="glass-pill border-slate-900 bg-pink-200 font-mono text-[11px] uppercase tracking-widest text-slate-900">
                    <span className="h-2 w-2 rounded-full border border-slate-900 bg-emerald-300" />
                    Your Private Scrapbook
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
                  <SplitText
                    as="h1"
                    text="Keep the good moments out of messy group chats."
                    className="dm-heading font-cartoon text-3xl font-bold leading-[1.12] tracking-tight text-slate-950 sm:text-4xl lg:text-[2.75rem]"
                  />
                  <DoodleSquiggle className="mt-2.5 h-4 w-40" />
                </div>

                <p className="dm-body max-w-md text-sm font-semibold leading-relaxed text-slate-600 sm:text-base">
                  Make a cozy room for a trip, your college days, or family photos. Pin snapshots to a timeline,
                  doodle together on a shared board, save the songs you played on repeat, and lock letters for later.
                </p>

                <div className="space-y-2.5 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <Magnet strength={0.25}>
                      <Link to="/tester" className="btn px-7 py-3 text-sm">
                        Join as a Tester →
                      </Link>
                    </Magnet>
                  </div>
                  <p className="dm-muted text-xs font-semibold text-slate-500">
                    Currently in early beta — drop your name &amp; email to try it out first.
                  </p>
                </div>
              </div>

              <div className="dm-divider space-y-2.5 border-t-2 border-dashed border-slate-900/15 pt-5">
                <p className="dm-muted font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Rooms you can make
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

            {/* Right Album Page: Interactive Scrapbook */}
            <div
              style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
              className="dm-album-right relative z-10 flex flex-col justify-between gap-4 bg-white/45 p-4 sm:gap-6 sm:p-8 lg:p-9"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="min-w-0">
                    <p className="dm-accent truncate font-mono text-[10px] font-bold uppercase tracking-widest text-violet-700 sm:text-[11px]">
                      {chapter.folio} · Interactive
                    </p>
                    <h2 className="dm-heading mt-0.5 truncate font-cartoon text-xl font-bold text-slate-950 sm:text-2xl">
                      Goa Trip &apos;24
                    </h2>
                  </div>
                  <DoodleCloud className="hidden h-8 w-12 shrink-0 sm:block" />
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => goChapter(chapterState.index - 1)}
                    className="btn-icon h-8 w-8 font-bold sm:h-9 sm:w-9"
                    aria-label="Previous album page"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => goChapter(chapterState.index + 1)}
                    className="btn-icon h-8 w-8 font-bold sm:h-9 sm:w-9"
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
                        <div className="grid gap-6 pt-2 sm:grid-cols-2 sm:gap-5">
                          <PolaroidCard
                            title="Golden hour on the rocks"
                            meta="Feb 14, 2024 · Maya"
                            stamp="Anjuna · 18:14"
                            backTag="Print #014"
                            backNote="Sam lost his flip-flop to the waves five minutes after we took this."
                            tiltClass="sm:-rotate-2"
                            tapeColor="bg-sky-200"
                            Scene={CartoonBeachScene}
                            backClass="bg-gradient-to-br from-pink-100 via-white to-violet-100"
                          />

                          <PolaroidCard
                            title="Filter coffee before sunrise"
                            meta="Feb 12, 2024 · Sam"
                            stamp="NH-66 · 04:40"
                            backTag="Print #008"
                            backNote="Stopped at a tiny highway stall with zero sleep and three cameras."
                            tiltClass="sm:rotate-2 sm:mt-4"
                            tapeColor="bg-emerald-200"
                            Scene={CartoonRoadTripScene}
                            backClass="bg-gradient-to-br from-sky-100 via-white to-emerald-100"
                          />
                        </div>

                        <div className="dm-card flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-slate-900 bg-white px-4 py-2.5 text-xs shadow-[0_3px_0_#0f172a]">
                          <div className="flex items-center gap-2">
                            <DoodleArrow className="h-5 w-8 -rotate-12" />
                            <span className="dm-body font-bold italic text-slate-700">
                              Tap a photo to flip it over
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 1.25 }}
                              onClick={() => setLikes(l => ({ ...l, heart: l.heart + 1 }))}
                              className="glass-pill dm-chip-pink cursor-pointer bg-pink-200 py-0.5 hover:bg-pink-300"
                            >
                              ❤️ {likes.heart}
                            </motion.button>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 1.25 }}
                              onClick={() => setLikes(l => ({ ...l, star: l.star + 1 }))}
                              className="glass-pill dm-chip-sky cursor-pointer bg-sky-200 py-0.5 hover:bg-sky-300"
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
                            <p className="font-bold">Next trip: Coorg coffee estate in Nov</p>
                            <p className="mt-1 font-mono text-[10px] text-slate-600">— Alex</p>
                          </motion.div>
                          <motion.div
                            whileHover={{ scale: 1.03, rotate: 1.5 }}
                            className="rounded-2xl border-2 border-slate-900 bg-pink-100 p-3 text-xs text-slate-900 shadow-[0_3px_0_#0f172a]"
                          >
                            <p className="font-bold">Don&apos;t forget extra film rolls this time</p>
                            <p className="mt-1 font-mono text-[10px] text-slate-600">— Maya</p>
                          </motion.div>
                        </div>
                      </div>
                    )}

                    {chapter.id === 'Soundtrack' && (
                      <div className="space-y-4">
                        <div className="glass-surface dm-card space-y-3 bg-white">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <motion.div
                                animate={playingTrack ? { rotate: [-4, 4, -4] } : { rotate: 0 }}
                                transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
                              >
                                <StickerCassette className="h-10 w-10" />
                              </motion.div>
                              <DoodleMusicNote className="h-7 w-7" />
                              <span className="glass-pill dm-chip-mint bg-emerald-200 text-slate-900">On Repeat</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setPlayingTrack(p => !p)}
                              className="btn-secondary px-3.5 py-1 text-xs"
                            >
                              {playingTrack ? 'Pause' : 'Play'}
                            </button>
                          </div>
                          <div>
                            <h3 className="dm-heading font-cartoon text-lg font-bold text-slate-950">
                              Ilahi — Yeh Jawaani Hai Deewani
                            </h3>
                            <p className="dm-body mt-1 text-xs font-semibold italic text-slate-600">
                              &ldquo;Played this at 5 AM the second we crossed the state border.&rdquo;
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
                        <div className="dm-chip-sky rounded-2xl border-2 border-slate-900 bg-sky-100/90 px-4 py-3 text-xs font-bold text-slate-800 shadow-[0_3px_0_#0f172a]">
                          Save Spotify tracks, voice notes, and YouTube clips right next to your photos.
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
                          className="glass-surface dm-card cursor-pointer space-y-3 bg-violet-50/90"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <StickerCapsule locked={true} className="h-10 w-10" />
                              <span className="glass-pill dm-chip-active bg-violet-200 text-slate-900">
                                Sealed · Opens Jan 1, 2028
                              </span>
                            </div>
                            <span className="dm-muted font-mono text-[10px] font-bold text-slate-500">Tap to peek</span>
                          </div>
                          <h3 className="dm-heading font-cartoon text-lg font-bold text-slate-950">Letter for Future Us</h3>
                          <div className="dm-capsule-locked space-y-2 rounded-2xl border-2 border-dashed border-slate-900/40 bg-white/90 p-3.5">
                            <div className="h-2.5 w-4/5 rounded-full bg-violet-200 blur-[1.5px]" />
                            <div className="h-2.5 w-3/5 rounded-full bg-pink-200 blur-[1.5px]" />
                            <p className="dm-accent pt-1 font-mono text-[11px] font-bold text-violet-700">
                              {sealShake > 0
                                ? 'Locked tight — nobody can read this until Jan 1, 2028!'
                                : 'Tucked away · Stays hidden until your unlock date'}
                            </p>
                          </div>
                        </motion.div>

                        <div className="dm-capsule-open flex items-start gap-3 rounded-2xl border-2 border-slate-900 bg-emerald-100/90 p-4 text-xs shadow-[0_3px_0_#0f172a]">
                          <StickerCapsule locked={false} className="h-10 w-10 shrink-0" />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="dm-accent font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                                Unlocked Feb 14, 2025
                              </span>
                              <DoodleHeart className="h-5 w-5" />
                            </div>
                            <p className="dm-body mt-1 font-semibold leading-relaxed text-slate-800">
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
              <div className="dm-divider grid grid-cols-2 gap-2 border-t-2 border-dashed border-slate-900/15 pt-4 sm:flex sm:flex-wrap sm:items-center sm:gap-1.5">
                {CHAPTERS.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => goChapter(idx)}
                    className={`truncate rounded-full border-2 border-slate-900 px-2.5 py-1.5 text-[11px] font-bold transition-all duration-150 active:translate-y-0.5 sm:px-3.5 sm:text-xs ${
                      chapterState.index === idx
                        ? 'dm-border-soft bg-gradient-to-r from-sky-300 via-violet-300 to-pink-300 text-slate-950 shadow-[0_3px_0_#0f172a]'
                        : 'dm-chip bg-white text-slate-700 hover:bg-sky-50'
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

      {/* 2. How a Room Works (GSAP ScrollReveal + SpotlightCard) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1">
          <div>
            <p className="dm-accent font-mono text-[11px] font-bold uppercase tracking-widest text-violet-700">
              Simple by design
            </p>
            <SplitText
              as="h2"
              onScroll
              text="How a Memory Room works"
              className="dm-heading mt-0.5 font-cartoon text-2xl font-bold text-slate-950 sm:text-3xl"
            />
          </div>
          <p className="dm-body text-xs font-semibold text-slate-600 sm:text-sm">
            No feeds, no algorithms — just your own space.
          </p>
        </div>

        <ScrollRevealGroup className="grid gap-4 md:grid-cols-3">
          {HOW_IT_WORKS.map(item => {
            const Icon = item.Icon
            return (
              <SpotlightCard
                key={item.step}
                spotlightColor="rgba(139, 92, 246, 0.18)"
                className="glass-surface dm-card bg-white/90 transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span className={`glass-pill border-slate-900 font-mono text-[11px] text-slate-900 ${item.badgeBg}`}>
                      Step {item.step}
                    </span>
                    <Icon className="h-10 w-10" />
                  </div>
                  <div>
                    <h3 className="dm-heading font-cartoon text-lg font-bold text-slate-950">{item.title}</h3>
                    <p className="dm-body mt-1.5 text-xs font-semibold leading-relaxed text-slate-600 sm:text-sm">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            )
          })}
        </ScrollRevealGroup>
      </section>

      {/* 3. Edition Cards: What people use it for */}
      <section className="space-y-4">
        <div className="px-1">
          <p className="dm-accent font-mono text-[11px] font-bold uppercase tracking-widest text-violet-700">
            Built for real life
          </p>
          <SplitText
            as="h2"
            onScroll
            text="Made for moments worth keeping"
            className="dm-heading mt-0.5 font-cartoon text-2xl font-bold text-slate-950 sm:text-3xl"
          />
        </div>

        <ScrollRevealGroup style={{ perspective: '1000px' }} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EDITIONS.map(ed => {
            const Icon = ed.Icon
            return (
              <SpotlightCard
                key={ed.title}
                spotlightColor="rgba(56, 189, 248, 0.2)"
                className={`glass-surface dm-card transition-transform duration-200 hover:-translate-y-1.5 hover:-rotate-1 ${ed.bg}`}
              >
                <div className="space-y-2.5">
                  <Icon className="h-11 w-11" />
                  <h3 className="dm-heading font-cartoon text-lg font-bold text-slate-950">{ed.title}</h3>
                  <p className="dm-body text-xs font-semibold leading-relaxed text-slate-700">{ed.desc}</p>
                </div>
              </SpotlightCard>
            )
          })}
        </ScrollRevealGroup>
      </section>

      {/* 4. Cozy Bottom Beta Callout with Memo */}
      <SpotlightCard
        spotlightColor="rgba(244, 114, 182, 0.22)"
        className="glass-panel dm-panel-grad overflow-hidden bg-gradient-to-br from-sky-100/80 via-violet-100/75 to-pink-100/80 p-6 sm:p-8"
      >
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="max-w-lg space-y-3 text-center md:text-left">
            <span className="glass-pill dm-chip bg-white text-slate-900">Early Beta · Small Waves</span>
            <SplitText
              as="h2"
              onScroll
              text="Want to help us test Memory Rooms before launch?"
              className="dm-heading font-cartoon text-2xl font-bold leading-snug text-slate-950 sm:text-3xl"
            />
            <p className="dm-body text-sm font-semibold leading-relaxed text-slate-600">
              Leave your name and email — we&apos;ll send over an invite when your beta wave opens and ask what you think.
            </p>
            <div className="pt-1">
              <Magnet strength={0.25}>
                <Link to="/tester" className="btn px-7 py-3 text-sm">
                  Join as a Tester →
                </Link>
              </Magnet>
            </div>
          </div>

          <div className="shrink-0">
            <SlimeBuddy variant="lavender" size="md" name="Memo" quotes={FOOTER_QUOTES} />
          </div>
        </div>
      </SpotlightCard>
    </div>
  )
}
