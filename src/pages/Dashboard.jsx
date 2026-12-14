import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { createRoom, getUserRole, ROOM_CATEGORIES, subscribeRooms } from '../store'
import {
  AvatarBadge,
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

const STARTER_IDEAS = [
  { title: "Goa Trip '25", category: 'travel', description: 'Road trip stops, sunsets, and car playlists' },
  { title: 'College Memories', category: 'college', description: 'Hostel nights, fest clips & farewell notes' },
  { title: 'Family Archive', category: 'family', description: 'Birthdays, old prints & milestone moments' },
  { title: 'Weekend Hangouts', category: 'friends', description: 'Inside jokes, sketches & midnight food runs' },
]

const DASHBOARD_QUOTES = [
  'Pick a starter idea or name your own Memory Room above!',
  'Invite friends with just their Google email once inside.',
  'Want a new color vibe or icon? Visit your Account page!',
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

  useEffect(() => subscribeRooms(user, setRooms), [user])

  const handleCreate = async e => {
    e.preventDefault()
    if (!title.trim() || creating) return
    setCreating(true)
    try {
      const id = await createRoom(user, { title, category, description })
      setTitle('')
      setDescription('')
      if (id) navigate(`/room/${id}`)
    } catch (err) {
      alert(err.message)
    } finally {
      setCreating(false)
    }
  }

  const handleUseIdea = idea => {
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
  const bioText = prefs?.bio || 'Open an existing space or start a new Memory Room below.'
  const typedGreeting = useTypewriter(greetingText, 55, 100)
  const typedBio = useTypewriter(bioText, 24, 100 + greetingText.length * 55 + 180)

  return (
    <div className="space-y-6 pb-8">
      {/* Personalized Greeting + Quick Account Link */}
      <div className="glass-panel flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <Link to="/account" title="Edit profile, avatar & theme">
            <AvatarBadge avatarId={prefs?.avatarId} customPhotoUrl={prefs?.customPhotoUrl} size="lg" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="glass-pill bg-emerald-100 text-[11px] text-slate-900 dark:bg-emerald-500/25 dark:text-emerald-100">
                {prefs?.mood || 'Ready for a trip'}
              </span>
              <span className="glass-pill bg-sky-100 text-[11px] text-slate-900 dark:bg-sky-500/25 dark:text-sky-100">
                {rooms.length} {rooms.length === 1 ? 'Room' : 'Rooms'}
              </span>
            </div>
            <h1 className="font-typewriter mt-2 min-h-[2.25rem] text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              {typedGreeting.shown}
              {!typedGreeting.done && (
                <span className="ml-0.5 inline-block h-6 w-2 animate-pulse bg-slate-900 align-middle dark:bg-violet-300" />
              )}
            </h1>
            <p className="font-typewriter mt-0.5 min-h-[1.25rem] text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">
              {typedBio.shown}
              {typedGreeting.done && (
                <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-violet-500 align-middle dark:bg-violet-300" />
              )}
            </p>
          </div>
        </div>

        <div className="flex justify-center sm:justify-end">
          <SlimeBuddy compact quotes={DASHBOARD_QUOTES} initialTheme={0} />
        </div>
      </div>

      {/* Create Room Studio */}
      <form onSubmit={handleCreate} className="glass-surface space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-cartoon text-lg font-bold text-slate-950 dark:text-white">Start a New Memory Room</h2>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Pick a shelf &amp; name it
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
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
                  className={`shrink-0 whitespace-nowrap rounded-full border-2 border-slate-900 px-3 py-1 text-xs font-bold transition dark:border-violet-300/50 ${
                    active
                      ? `${c.cardBg} text-slate-950 shadow-[0_2px_0_#0f172a] ring-2 ring-violet-300 dark:shadow-[0_2px_0_#020617]`
                      : 'bg-white text-slate-600 hover:bg-sky-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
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

      {/* Filter Bar when rooms exist */}
      {rooms.length > 0 && (
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            <button
              type="button"
              onClick={() => setFilterCat('all')}
              className={`shrink-0 whitespace-nowrap rounded-full border-2 border-slate-900 px-3.5 py-1 text-xs font-bold transition dark:border-violet-300/50 ${
                filterCat === 'all'
                  ? 'bg-violet-200 text-slate-950 shadow-[0_2px_0_#0f172a] dark:bg-violet-400/35 dark:text-white dark:shadow-[0_2px_0_#020617]'
                  : 'bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              All ({rooms.length})
            </button>
            {ROOM_CATEGORIES.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setFilterCat(c.id)}
                className={`shrink-0 whitespace-nowrap rounded-full border-2 border-slate-900 px-3 py-1 text-xs font-bold transition dark:border-violet-300/50 ${
                  filterCat === c.id
                    ? `${c.cardBg} text-slate-950 shadow-[0_2px_0_#0f172a] dark:shadow-[0_2px_0_#020617]`
                    : 'bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <input
            className="input sm:w-56"
            placeholder="Search your rooms…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      )}

      {/* Room Grid or Playful Starter Ideas + Memo */}
      {rooms.length === 0 ? (
        <div className="glass-panel grid items-center gap-6 lg:grid-cols-5">
          <div className="flex flex-col items-center lg:col-span-2">
            <SlimeBuddy quotes={DASHBOARD_QUOTES} initialTheme={1} />
          </div>

          <div className="space-y-3 lg:col-span-3">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">
                Quick Ideas
              </p>
              <h2 className="font-cartoon text-2xl font-bold text-slate-950 dark:text-white">Start with a template</h2>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Click any idea to fill the form above, then hit + Create Room.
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
                    className={`rounded-2xl border-2 border-slate-900 ${cat.cardBg} p-3.5 text-left shadow-[0_3px_0_#0f172a] transition dark:border-violet-300/45 dark:bg-slate-800/90 dark:shadow-[0_3px_0_#020617]`}
                  >
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="rounded-full border border-slate-900 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-800 dark:border-violet-300/45 dark:bg-slate-900 dark:text-slate-200">
                        {cat.label}
                      </span>
                      <Icon className="h-8 w-8" />
                    </div>
                    <p className="font-cartoon text-base font-bold text-slate-950 dark:text-white">{idea.title}</p>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">{idea.description}</p>
                  </motion.button>
                )
              })}
            </div>
          </div>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="glass-surface py-10 text-center text-sm font-semibold text-slate-500 dark:text-slate-400">
          No rooms match that filter.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filteredRooms.map(r => {
            const cat = ROOM_CATEGORIES.find(c => c.id === r.category) || ROOM_CATEGORIES[0]
            const role = getUserRole(r, user)
            const Icon = CATEGORY_ICONS[cat.id] || StickerStar
            return (
              <motion.div
                key={r.id}
                whileHover={{ y: -4, rotate: -0.5 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <Link
                  to={`/room/${r.id}`}
                  className={`glass-surface group flex h-full flex-col justify-between ${cat.cardBg} hover:brightness-[0.99] dark:bg-slate-800/85 dark:hover:brightness-110`}
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className={`glass-pill bg-white ${cat.badge}`}>
                        <span className={`h-2 w-2 rounded-full border border-slate-900 ${cat.dot}`} />
                        {cat.label}
                      </span>
                      <span className="glass-pill bg-white capitalize text-slate-700 dark:bg-slate-900 dark:text-slate-200">{role}</span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-cartoon text-2xl font-bold tracking-tight text-slate-950 transition group-hover:text-violet-700 dark:text-white dark:group-hover:text-violet-300">
                          {r.title}
                        </h2>
                        {r.description && (
                          <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">{r.description}</p>
                        )}
                      </div>
                      <Icon className="h-11 w-11 shrink-0 transition group-hover:rotate-6" />
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                    <span>{r.members?.length || 1} member(s)</span>
                    <span className="text-violet-700 transition group-hover:translate-x-0.5 dark:text-violet-300">Open →</span>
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
