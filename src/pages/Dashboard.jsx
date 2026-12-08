import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { createRoom, getUserRole, resetDemoData, ROOM_CATEGORIES, subscribeRooms } from '../store'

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
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="glass-panel flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 font-mono text-[11px] uppercase tracking-widest text-cyan-200/80">Workspace</p>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Your Memory Rooms</h1>
          <p className="mt-1 text-sm text-white/60">
            Open an existing space or start a new room for a trip, relationship, or circle of friends.
          </p>
        </div>
        {user.isDemo && (
          <button
            type="button"
            onClick={resetDemoData}
            className="btn-secondary whitespace-nowrap px-4 py-2 text-xs"
          >
            Reset Sample Data
          </button>
        )}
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
        <div className="glass-surface py-14 text-center text-sm text-white/60">
          No rooms yet. Create your first Memory Room above.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {rooms.map(r => {
            const cat = ROOM_CATEGORIES.find(c => c.id === r.category) || ROOM_CATEGORIES[0]
            const role = getUserRole(r, user)
            return (
              <Link
                key={r.id}
                to={`/room/${r.id}`}
                className="glass-surface group flex flex-col justify-between transition duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.08]"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className={`glass-pill ${cat.badge}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${cat.dot}`} />
                      {cat.label}
                    </span>
                    <span className="glass-pill capitalize text-white/65">{role}</span>
                  </div>
                  <h2 className="text-lg font-medium tracking-tight text-white transition group-hover:text-cyan-200">
                    {r.title}
                  </h2>
                </div>
                <div className="mt-5 flex items-center justify-between text-xs text-white/55">
                  <span>{r.members?.length || 1} member(s)</span>
                  <span className="font-medium text-cyan-200/80 transition group-hover:translate-x-0.5 group-hover:text-cyan-200">
                    Open →
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
