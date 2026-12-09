import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { createRoom, getUserRole, ROOM_CATEGORIES, subscribeRooms } from '../store'
import {
  DoodleCloud,
  DoodleCoffee,
  DoodleSparkles,
  StickerCamera,
  StickerCassette,
  StickerPlane,
  StickerStar,
} from '../components/CartoonDoodles'

const CATEGORY_ICONS = {
  travel: StickerPlane,
  milestones: StickerStar,
  family: StickerCamera,
  college: StickerCassette,
  birthday: StickerStar,
  friends: StickerCamera,
}

export default function Dashboard({ user }) {
  const [rooms, setRooms] = useState([])
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('travel')
  const [creating, setCreating] = useState(false)

  useEffect(() => subscribeRooms(user, setRooms), [user])

  const handleCreate = async e => {
    e.preventDefault()
    if (!title.trim() || creating) return
    setCreating(true)
    try {
      await createRoom(user, { title, category })
      setTitle('')
    } catch (err) {
      alert(err.message)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="glass-panel flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 font-mono text-[11px] font-bold uppercase tracking-widest text-violet-600">
            Workspace
          </p>
          <h1 className="font-cartoon text-3xl font-bold tracking-tight text-slate-950">Your Memory Rooms</h1>
          <p className="mt-1 text-sm font-semibold text-slate-600">
            Open an existing space or start a new room for a trip, reunion, family archive, or circle of friends.
          </p>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <DoodleCloud className="h-10 w-14" />
          <motion.div whileHover={{ rotate: 12, scale: 1.1 }}>
            <StickerCamera className="h-14 w-14" />
          </motion.div>
          <DoodleSparkles className="h-8 w-8" />
        </div>
      </div>

      <form onSubmit={handleCreate} className="glass-surface">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <input
            className="input"
            placeholder="Name a new room (e.g. Goa Trip, College Gang, Sunday Film Club)"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <select
            className="input sm:w-44"
            value={category}
            onChange={e => setCategory(e.target.value)}
            aria-label="Room category"
          >
            {ROOM_CATEGORIES.map(c => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <button className="btn whitespace-nowrap px-6" disabled={creating}>
            {creating ? 'Creating…' : '+ Create Room'}
          </button>
        </div>
      </form>

      {rooms.length === 0 ? (
        <div className="glass-surface flex flex-col items-center gap-3 py-14 text-center text-sm font-semibold text-slate-500">
          <DoodleCoffee className="h-12 w-12" />
          <span>No rooms yet. Create your first Memory Room above!</span>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {rooms.map(r => {
            const cat = ROOM_CATEGORIES.find(c => c.id === r.category) || ROOM_CATEGORIES[0]
            const role = getUserRole(r, user)
            const Icon = CATEGORY_ICONS[cat.id] || StickerStar
            return (
              <motion.div key={r.id} whileHover={{ y: -4, rotate: -0.5 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                <Link
                  to={`/room/${r.id}`}
                  className="glass-surface group flex h-full flex-col justify-between hover:bg-sky-50/70"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className={`glass-pill ${cat.badge}`}>
                        <span className={`h-2 w-2 rounded-full border border-slate-900 ${cat.dot}`} />
                        {cat.label}
                      </span>
                      <span className="glass-pill bg-white capitalize text-slate-700">{role}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="font-cartoon text-2xl font-bold tracking-tight text-slate-950 transition group-hover:text-violet-700">
                        {r.title}
                      </h2>
                      <Icon className="h-10 w-10 shrink-0 transition group-hover:rotate-6" />
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>{r.members?.length || 1} member(s)</span>
                    <span className="text-violet-700 transition group-hover:translate-x-0.5">Open →</span>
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
