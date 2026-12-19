import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { createRoom, fetchMemoryRewind, getUserRole, ROOM_CATEGORIES, subscribeRooms } from '../store'
import {
  AvatarBadge,
  DoodleSparkles,
  DoodleSquiggle,
  StickerCamera,
  StickerCassette,
  StickerPlane,
  StickerStar,
} from '../components/CartoonDoodles'
import SlimeBuddy from '../components/SlimeBuddy'

const CATEGORY_ICONS = {
  travel: StickerPlane,
  milestones: StickerStar,
  family: StickerCamera,
  college: StickerCassette,
  birthday: StickerStar,
  friends: StickerCamera,
}

const SPINE_COLORS = {
  travel: 'bg-sky-300',
  milestones: 'bg-violet-300',
  family: 'bg-emerald-300',
  college: 'bg-sky-400',
  birthday: 'bg-pink-300',
  friends: 'bg-emerald-400',
}

const STARTER_IDEAS = [
  { title: "Goa Trip '25", category: 'travel', description: 'Road trip stops, sunsets, and car playlists' },
  { title: 'College Memories', category: 'college', description: 'Hostel nights, fest clips & farewell notes' },
  { title: 'Family Archive', category: 'family', description: 'Birthdays, old prints & milestone moments' },
  { title: 'Weekend Hangouts', category: 'friends', description: 'Inside jokes, sketches & midnight food runs' },
]

const DASHBOARD_QUOTES = [
  'Tap + New Room to start a fresh scrapbook!',
  'Invite friends with just their Google email once inside.',
  'Want a new color vibe or icon? Visit Profile & Themes!',
]

function useTypewriter(text, speed = 42, delay = 0) {
  const [shown, setShown] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    setShown('')
    setDone(false)
    if (!text) {
      setDone(true)
      return
    }
    let idx = 0
    let intervalId = null
    const startTimer = setTimeout(() => {
      intervalId = setInterval(() => {
        idx += 1
        setShown(text.slice(0, idx))
        if (idx >= text.length) {
          clearInterval(intervalId)
          setDone(true)
        }
      }, speed)
    }, delay)

    return () => {
      clearTimeout(startTimer)
      if (intervalId) clearInterval(intervalId)
    }
  }, [text, speed, delay])

  return { shown, done }
}

export default function Dashboard({ user, prefs }) {
  const navigate = useNavigate()
  const [rooms, setRooms] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('travel')
  const [filterCat, setFilterCat] = useState('all')
  const [search, setSearch] = useState('')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [studioOpen, setStudioOpen] = useState(false)
  const [rewind, setRewind] = useState({ onThisDay: [], recent: [] })

  useEffect(() => subscribeRooms(user, setRooms), [user])

  useEffect(() => {
    if (!rooms.length) {
      setRewind({ onThisDay: [], recent: [] })
      return
    }
    let active = true
    fetchMemoryRewind(rooms).then(res => {
      if (active) setRewind(res)
    })
    return () => {
      active = false
    }
  }, [rooms])

  const handleCreate = async e => {
    e.preventDefault()
    if (!title.trim() || creating) return
    setCreating(true)
    setCreateError('')
    try {
      const id = await createRoom(user, { title, category, description })
      setTitle('')
      setDescription('')
      setStudioOpen(false)
      if (id) navigate(`/room/${id}`)
    } catch (err) {
      setCreateError(err?.message || 'Unable to create room.')
    } finally {
      setCreating(false)
    }
  }

  const handleUseIdea = idea => {
    setStudioOpen(true)
    setTitle(idea.title)
    setCategory(idea.category)
    setDescription(idea.description)
  }

  const filteredRooms = rooms.filter(r => {
    const matchesCat = filterCat === 'all' || r.category === filterCat
    const matchesQuery =
      !search.trim() ||
      r.title?.toLowerCase().includes(search.toLowerCase()) ||
      r.description?.toLowerCase().includes(search.toLowerCase())
    return matchesCat && matchesQuery
  })

  const ownedCount = rooms.filter(r => getUserRole(r, user) === 'owner').length
  const sharedCount = Math.max(0, rooms.length - ownedCount)

  const firstName = (prefs?.displayName || user.displayName || user.email || 'Friend').split(' ')[0]
  const greetingText = `Hey, ${firstName}!`
  const bioText = prefs?.bio || 'Collecting snapshots, doodles, and songs that stay.'
  const typedGreeting = useTypewriter(greetingText, 55, 100)
  const typedBio = useTypewriter(bioText, 24, 100 + greetingText.length * 55 + 180)
  const showStudio = studioOpen || rooms.length === 0

  return (
    <div className="space-y-6 pb-10">
      {/* Top 2-Column Memory Desk: Personal Typewriter Card + Memo Corner */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Left: Personal Desk Card */}
        <div className="glass-panel flex flex-col justify-between gap-5 lg:col-span-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <Link
              to="/account"
              title="Edit profile, avatar & theme"
              className="self-start transition hover:scale-105"
            >
              <AvatarBadge avatarId={prefs?.avatarId} customPhotoUrl={prefs?.customPhotoUrl} size="xl" />
            </Link>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="glass-pill dm-chip-mint bg-emerald-100 text-[11px] text-slate-900">
                  {prefs?.mood || 'Ready for a trip'}
                </span>
                <Link
                  to="/account"
                  className="glass-pill dm-chip-pink bg-pink-100 text-[11px] text-slate-900 transition hover:-translate-y-0.5 hover:bg-pink-200"
                >
                  Profile &amp; Themes →
                </Link>
              </div>

              <h1 className="dm-heading font-typewriter min-h-[2.25rem] text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                {typedGreeting.shown}
                {!typedGreeting.done && (
                  <span className="dm-cursor ml-0.5 inline-block h-6 w-2 animate-pulse bg-slate-900 align-middle" />
                )}
              </h1>

              <p className="dm-body font-typewriter min-h-[1.5rem] text-xs font-medium text-slate-600 sm:text-sm">
                {typedBio.shown}
                {typedGreeting.done && (
                  <span className="dm-cursor ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-violet-500 align-middle" />
                )}
              </p>
            </div>
          </div>

          {/* Desk Stats + Primary Create Action */}
          <div className="dm-divider flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-slate-900/15 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="dm-card rounded-2xl border-2 border-slate-900 bg-sky-50 px-3.5 py-1.5 text-center shadow-[0_2px_0_#0f172a]">
                <span className="dm-heading block font-cartoon text-lg font-bold leading-none text-slate-950">
                  {rooms.length}
                </span>
                <span className="dm-muted font-mono text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Albums
                </span>
              </div>
              <div className="dm-card rounded-2xl border-2 border-slate-900 bg-violet-50 px-3.5 py-1.5 text-center shadow-[0_2px_0_#0f172a]">
                <span className="dm-heading block font-cartoon text-lg font-bold leading-none text-slate-950">
                  {ownedCount}
                </span>
                <span className="dm-muted font-mono text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Created
                </span>
              </div>
              <div className="dm-card rounded-2xl border-2 border-slate-900 bg-emerald-50 px-3.5 py-1.5 text-center shadow-[0_2px_0_#0f172a]">
                <span className="dm-heading block font-cartoon text-lg font-bold leading-none text-slate-950">
                  {sharedCount}
                </span>
                <span className="dm-muted font-mono text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Shared
                </span>
              </div>
            </div>

            {rooms.length > 0 && (
              <button
                type="button"
                onClick={() => setStudioOpen(o => !o)}
                className="btn whitespace-nowrap px-5 py-2.5 text-xs sm:text-sm"
              >
                {studioOpen ? 'Close Studio ×' : '+ New Memory Room'}
              </button>
            )}
          </div>
        </div>

        {/* Right: Interactive Memo Corner */}
        <div className="glass-panel dm-panel-grad flex items-center justify-center bg-gradient-to-br from-sky-50/90 via-violet-50/80 to-pink-50/90 lg:col-span-5">
          <SlimeBuddy quotes={DASHBOARD_QUOTES} initialTheme={0} />
        </div>
      </section>

      {/* Expandable Create Room Studio */}
      <AnimatePresence initial={false}>
        {showStudio && (
          <motion.section
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="glass-surface space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <DoodleSparkles className="h-6 w-6" />
                <div>
                  <h2 className="dm-heading font-cartoon text-xl font-bold text-slate-950">
                    Start a New Memory Room
                  </h2>
                  <DoodleSquiggle className="h-2.5 w-28" />
                </div>
              </div>
              <span className="dm-muted font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Pick a shelf &amp; name it
              </span>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5">
              {createError && (
                <div className="rounded-2xl border-2 border-slate-900 bg-pink-100 px-4 py-2 text-xs font-bold text-slate-900">
                  {createError}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className="input"
                  placeholder="Room name (e.g. Goa Trip, College Gang, Sunday Club)"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Short tagline (optional, e.g. Best weekend photos)"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                  {ROOM_CATEGORIES.map(c => {
                    const active = category === c.id
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCategory(c.id)}
                        className={`shrink-0 whitespace-nowrap rounded-full border-2 border-slate-900 px-3 py-1 text-xs font-bold transition ${
                          active
                            ? `${c.cardBg} dm-border-soft text-slate-950 shadow-[0_2px_0_#0f172a] ring-2 ring-violet-300`
                            : 'dm-chip bg-white text-slate-600 hover:bg-sky-50'
                        }`}
                      >
                        <span className={`mr-1.5 inline-block h-2 w-2 rounded-full border border-slate-900 ${c.dot}`} />
                        {c.label}
                      </button>
                    )
                  })}
                </div>

                <button className="btn w-full whitespace-nowrap px-6 sm:w-auto" disabled={creating || !title.trim()}>
                  {creating ? 'Creating…' : '+ Create Room'}
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Memory Rewind / On This Day Strip */}
      {(rewind.onThisDay.length > 0 || rewind.recent.length > 0) && (
        <section className="glass-surface space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="glass-pill dm-chip-pink bg-pink-200 text-[11px] text-slate-900">
                {rewind.onThisDay.length > 0 ? 'On This Day' : 'Memory Rewind'}
              </span>
              <h2 className="dm-heading font-cartoon text-lg font-bold text-slate-950">
                {rewind.onThisDay.length > 0 ? 'Look back at past years' : 'Recent snapshots across your rooms'}
              </h2>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1">
            {(rewind.onThisDay.length > 0 ? rewind.onThisDay : rewind.recent).map(item => (
              <Link
                key={`${item.roomId}-${item.id}`}
                to={`/room/${item.roomId}`}
                className="dm-card flex w-56 shrink-0 items-center gap-3 rounded-2xl border-2 border-slate-900 bg-white/90 p-2.5 shadow-[0_3px_0_#0f172a] transition hover:-translate-y-0.5"
              >
                {item.mediaUrl ? (
                  <img
                    src={item.mediaUrl}
                    alt={item.text || item.date}
                    className="h-14 w-14 shrink-0 rounded-xl border border-slate-900 object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-900 bg-violet-100 text-lg">
                    ✨
                  </div>
                )}
                <div className="min-w-0">
                  <p className="dm-accent truncate font-mono text-[10px] font-bold text-violet-700">
                    {item.roomTitle}
                  </p>
                  <p className="dm-heading truncate text-xs font-bold text-slate-900">
                    {item.text || 'Photo memory'}
                  </p>
                  <p className="dm-muted font-mono text-[10px] text-slate-500">{item.date}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Bookshelf Toolbar & Album Grid */}
      {rooms.length === 0 ? (
        <section className="glass-surface space-y-4">
          <div>
            <p className="dm-accent font-mono text-[11px] font-bold uppercase tracking-widest text-violet-600">
              Starter Templates
            </p>
            <h2 className="dm-heading font-cartoon text-2xl font-bold text-slate-950">
              Not sure what to name your first album?
            </h2>
            <p className="dm-body text-xs font-semibold text-slate-600">
              Tap any template below to fill the studio above, then hit + Create Room.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STARTER_IDEAS.map(idea => {
              const cat = ROOM_CATEGORIES.find(c => c.id === idea.category) || ROOM_CATEGORIES[0]
              const Icon = CATEGORY_ICONS[cat.id] || StickerStar
              return (
                <motion.button
                  key={idea.title}
                  type="button"
                  whileHover={{ y: -4, rotate: -0.6 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleUseIdea(idea)}
                  className={`dm-card rounded-2xl border-2 border-slate-900 ${cat.cardBg} p-4 text-left shadow-[0_3px_0_#0f172a] transition`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="dm-chip rounded-full border border-slate-900 bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-800">
                      {cat.label}
                    </span>
                    <Icon className="h-9 w-9" />
                  </div>
                  <p className="dm-heading font-cartoon text-base font-bold text-slate-950">{idea.title}</p>
                  <p className="dm-body mt-1 text-[11px] font-semibold text-slate-600">{idea.description}</p>
                </motion.button>
              )
            })}
          </div>
        </section>
      ) : (
        <section className="space-y-4">
          {/* Shelf Filter + Search Toolbar */}
          <div className="glass-surface flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center">
            <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
              <button
                type="button"
                onClick={() => setFilterCat('all')}
                className={`shrink-0 whitespace-nowrap rounded-full border-2 border-slate-900 px-3.5 py-1 text-xs font-bold transition ${
                  filterCat === 'all'
                    ? 'dm-chip-active bg-violet-200 text-slate-950 shadow-[0_2px_0_#0f172a]'
                    : 'dm-chip bg-white text-slate-600'
                }`}
              >
                All ({rooms.length})
              </button>
              {ROOM_CATEGORIES.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setFilterCat(c.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full border-2 border-slate-900 px-3 py-1 text-xs font-bold transition ${
                    filterCat === c.id
                      ? `${c.cardBg} dm-border-soft text-slate-950 shadow-[0_2px_0_#0f172a]`
                      : 'dm-chip bg-white text-slate-600'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <input
              className="input py-2 text-xs sm:w-60"
              placeholder="Search your albums…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {filteredRooms.length === 0 ? (
            <div className="glass-surface dm-muted py-12 text-center text-sm font-semibold text-slate-500">
              No albums match that filter.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRooms.map(r => {
                const cat = ROOM_CATEGORIES.find(c => c.id === r.category) || ROOM_CATEGORIES[0]
                const role = getUserRole(r, user)
                const Icon = CATEGORY_ICONS[cat.id] || StickerStar
                const spine = SPINE_COLORS[cat.id] || 'bg-sky-300'
                return (
                  <motion.div
                    key={r.id}
                    whileHover={{ y: -5, rotate: -0.7 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                  >
                    <Link
                      to={`/room/${r.id}`}
                      className={`glass-surface dm-card group relative flex h-full flex-col justify-between overflow-hidden pl-8 ${cat.cardBg} hover:brightness-[0.99]`}
                    >
                      {/* Left Scrapbook Book Spine with Stitched Dots */}
                      <div
                        aria-hidden="true"
                        className={`absolute inset-y-0 left-0 flex w-4 flex-col items-center justify-evenly border-r-2 border-slate-900/80 ${spine}`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full border border-slate-900 bg-white/90" />
                        <span className="h-1.5 w-1.5 rounded-full border border-slate-900 bg-white/90" />
                        <span className="h-1.5 w-1.5 rounded-full border border-slate-900 bg-white/90" />
                      </div>

                      <div>
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span className={`glass-pill bg-white ${cat.badge}`}>
                            <span className={`h-2 w-2 rounded-full border border-slate-900 ${cat.dot}`} />
                            {cat.label}
                          </span>
                          <span className="glass-pill dm-chip bg-white capitalize text-slate-700">{role}</span>
                        </div>

                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h2 className="dm-heading truncate font-cartoon text-xl font-bold tracking-tight text-slate-950 transition group-hover:text-violet-700">
                              {r.title}
                            </h2>
                            {r.description ? (
                              <p className="dm-body mt-1 line-clamp-2 text-xs font-semibold text-slate-600">
                                {r.description}
                              </p>
                            ) : (
                              <p className="dm-muted mt-1 text-xs font-medium italic text-slate-400">
                                Shared memory space
                              </p>
                            )}
                          </div>
                          <Icon className="h-11 w-11 shrink-0 transition group-hover:rotate-6" />
                        </div>
                      </div>

                      <div className="dm-divider mt-5 flex items-center justify-between border-t-2 border-dashed border-slate-900/10 pt-3 text-xs font-bold">
                        <span className="dm-body text-slate-600">
                          {r.members?.length || 1} {(r.members?.length || 1) === 1 ? 'member' : 'members'}
                        </span>
                        <span className="dm-accent text-violet-700 transition group-hover:translate-x-0.5">
                          Open Album →
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
