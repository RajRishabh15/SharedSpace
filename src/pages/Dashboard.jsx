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
      <div className="card flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Your Memory Rooms</h1>
          <p className="text-sm text-slate-500">
            Create a private room or open an existing space to add photos, drawings, songs, and time capsules.
          </p>
        </div>
        {user.isDemo && (
          <button
            type="button"
            onClick={resetDemoData}
            className="btn-secondary whitespace-nowrap text-xs"
            title="Restore sample rooms and memories"
          >
            Reset Sample Data
          </button>
        )}
      </div>

      <form onSubmit={handleCreate} className="card space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            className="input"
            placeholder="Create a room, e.g. Goa Trip, College Gang, Anniversary..."
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <select
            className="input sm:w-52"
            value={category}
            onChange={e => setCategory(e.target.value)}
            aria-label="Room category"
          >
            {ROOM_CATEGORIES.map(c => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.label}
              </option>
            ))}
          </select>
          <button className="btn whitespace-nowrap" disabled={creating}>
            {creating ? 'Creating…' : '+ Create Room'}
          </button>
        </div>
      </form>

      {rooms.length === 0 ? (
        <div className="card py-12 text-center text-slate-500">
          No rooms yet. Create your first Memory Room above!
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
                className="card group flex flex-col justify-between transition hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-md"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${cat.badge}`}>
                      {cat.emoji} {cat.label}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-600">
                      {role}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 group-hover:text-rose-600">{r.title}</h2>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span>{r.members?.length || 1} member(s)</span>
                  <span className="font-medium text-rose-500 group-hover:translate-x-0.5 transition">Open room →</span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
