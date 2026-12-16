import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { createRoom, getUserRole, ROOM_CATEGORIES, subscribeRooms } from '../store'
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

const TAPE_COLORS = {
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
  'Pick a starter idea or name your own Memory Room below!',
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
  const [studioOpen, setStudioOpen] = useState(true)

  useEffect(() => subscribeRooms(user, setRooms), [user])

  const handleCreate = async e => {
    e.preventDefault()
    if (!title.trim() || creating) return
    setCreating(true)
    setCreateError('')
    try {
      const id = await createRoom(user, { title, category, description })
      setTitle('')
      setDescription('')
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

  const firstName = (user.displayName || user.email || 'Friend').split(' ')[0]
  const greetingText = `Hey, ${firstName}!`
  const bioText = prefs?.bio || 'Collecting snapshots, doodles, and songs that stay.'
  const typedGreeting = useTypewriter(greetingText, 55, 100)
  const typedBio = useTypewriter(bioText, 24, 100 + greetingText.length * 55 + 180)

  return (
    <div className="space-y-6 pb-10">
      {/* Hero Greeting + Quick Profile & Memo */}
      <section className="glass-panel relative overflow-hidden">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Link
              to="/account"
              title="Edit profile, avatar & theme"
              className="self-start transition hover:scale-105 sm:self-center"
            >
              <AvatarBadge avatarId={prefs?.avatarId} customPhotoUrl={prefs?.customPhotoUrl} size="xl" />
            </Link>

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="glass-pill dm-chip-mint bg-emerald-100 text-[11px] text-slate-900">
                  {prefs?.mood || 'Ready for a trip'}
                </span>
                <span className="glass-pill dm-chip-sky bg-sky-100 text-[11px] text-slate-900">
                  {rooms.length} {rooms.length === 1 ? 'Album' : 'Albums'}
                </span>
                <Link
                  to="/account"
                  className="glass-pill dm-chip-pink bg-pink-100 text-[11px] text-slate-900 transition hover:-translate-y-0.5 hover:bg-pink-200"
                >
                  Profile &amp; Themes →
                </Link>
              </div>

              <h1 className="dm-heading font-typewriter pt-1 min-h-[2.25rem] text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                {typedGreeting.shown}
                {!typedGreeting.done && (
                  <span className="dm-cursor ml-0.5 inline-block h-6 w-2 animate-pulse bg-slate-900 align-middle" />
                )}
              </h1>

              <p className="dm-body font-typewriter min-h-[1.25rem] text-xs font-medium text-slate-600 sm:text-sm">
                {typedBio.shown}
                {typedGreeting.done && (
                  <span className="dm-cursor ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-violet-500 align-middle" />
                )}
              </p>
            </div>
          </div>

          <div className="flex justify-center lg:justify-end">
            <SlimeBuddy compact quotes={DASHBOARD_QUOTES} initialTheme={0} />
          </div>
        </div>
      </section>

      {/* New Memory Room Studio */}
      <section className="glass-surface space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <DoodleSparkles className="h-6 w-6" />
            <div>
              <h2 className="dm-heading font-cartoon text-xl font-bold text-slate-950">Start a New Memory Room</h2>
              <DoodleSquiggle className="h-2.5 w-28" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="dm-muted hidden font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400 sm:inline">
              Pick a shelf &amp; name it
            </span>
            {rooms.length > 0 && (
              <button
                type="button"
                onClick={() => setStudioOpen(o => !o)}
                className="btn-secondary px-3.5 py-1 text-xs"
              >
                {studioOpen ? 'Hide Studio' : '+ New Room'}
              </button>
            )}
          </div>
        </div>

        {studioOpen && (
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
        )}
      </section>

      {/* Filter & Search Shelf */}
      {rooms.length > 0 && (
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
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
            className="input sm:w-60"
            placeholder="Search your albums…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      )}

      {/* Room Albums Grid or Playful Starter Templates */}
      {rooms.length === 0 ? (
        <div className="glass-panel grid items-center gap-6 lg:grid-cols-5">
          <div className="flex flex-col items-center lg:col-span-2">
            <SlimeBuddy quotes={DASHBOARD_QUOTES} initialTheme={1} />
          </div>

          <div className="space-y-3 lg:col-span-3">
            <div>
              <p className="dm-accent font-mono text-[11px] font-bold uppercase tracking-widest text-violet-600">
                Quick Ideas
              </p>
              <h2 className="dm-heading font-cartoon text-2xl font-bold text-slate-950">Start with a template</h2>
              <p className="dm-body text-xs font-semibold text-slate-600">
                Click any idea to fill the studio above, then hit + Create Room.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {STARTER_IDEAS.map(idea => {
                const cat = ROOM_CATEGORIES.find(c => c.id === idea.category) || ROOM_CATEGORIES[0]
                const Icon = CATEGORY_ICONS[cat.id] || StickerStar
                return (
                  <motion.button
                    key={idea.title}
                    type="button"
                    whileHover={{ y: -3, rotate: -0.5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleUseIdea(idea)}
                    className={`dm-card rounded-2xl border-2 border-slate-900 ${cat.cardBg} p-3.5 text-left shadow-[0_3px_0_#0f172a] transition`}
                  >
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="dm-chip rounded-full border border-slate-900 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-800">
                        {cat.label}
                      </span>
                      <Icon className="h-8 w-8" />
                    </div>
                    <p className="dm-heading font-cartoon text-base font-bold text-slate-950">{idea.title}</p>
                    <p className="dm-body mt-0.5 text-[11px] font-semibold text-slate-600">{idea.description}</p>
                  </motion.button>
                )
              })}
            </div>
          </div>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="glass-surface dm-muted py-10 text-center text-sm font-semibold text-slate-500">
          No rooms match that filter.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRooms.map(r => {
            const cat = ROOM_CATEGORIES.find(c => c.id === r.category) || ROOM_CATEGORIES[0]
            const role = getUserRole(r, user)
            const Icon = CATEGORY_ICONS[cat.id] || StickerStar
            const tape = TAPE_COLORS[cat.id] || 'bg-sky-300'
            return (
              <motion.div
                key={r.id}
                whileHover={{ y: -5, rotate: -0.6 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <Link
                  to={`/room/${r.id}`}
                  className={`glass-surface dm-card group relative flex h-full flex-col justify-between overflow-hidden pt-6 ${cat.cardBg} hover:brightness-[0.99]`}
                >
                  {/* Colored Album Spine / Tape Strip */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-2 border-b-2 border-slate-900/80 ${tape}`}
                  />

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
                          <p className="dm-body mt-1 line-clamp-2 text-xs font-semibold text-slate-600">{r.description}</p>
                        ) : (
                          <p className="dm-muted mt-1 text-xs font-medium italic text-slate-400">Shared memory space</p>
                        )}
                      </div>
                      <Icon className="h-11 w-11 shrink-0 transition group-hover:rotate-6" />
                    </div>
                  </div>

                  <div className="dm-divider mt-5 flex items-center justify-between border-t-2 border-dashed border-slate-900/10 pt-3 text-xs font-bold">
                    <span className="dm-body text-slate-600">
                      {r.members?.length || 1} {(r.members?.length || 1) === 1 ? 'member' : 'members'}
                    </span>
                    <span className="dm-accent text-violet-700 transition group-hover:translate-x-0.5">Open Album →</span>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
