import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { createRoom, getUserRole, ROOM_CATEGORIES, subscribeRooms } from '../store'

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
      <div className="glass-panel">
        <p className="mb-1 font-mono text-[11px] uppercase tracking-widest text-violet-600">Workspace</p>
        <h1 className="font-serif text-3xl font-medium tracking-tight text-neutral-950">Your Memory Rooms</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Open an existing space or start a new room for a trip, reunion, family archive, or circle of friends.
        </p>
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
        <div className="glass-surface py-14 text-center text-sm text-neutral-500">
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
                className="glass-surface group flex flex-col justify-between transition duration-200 hover:-translate-y-0.5 hover:border-violet-300"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className={`glass-pill ${cat.badge}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${cat.dot}`} />
                      {cat.label}
                    </span>
                    <span className="glass-pill capitalize text-neutral-600">{role}</span>
                  </div>
                  <h2 className="font-serif text-xl font-medium tracking-tight text-neutral-950 transition group-hover:text-violet-600">
                    {r.title}
                  </h2>
                </div>
                <div className="mt-5 flex items-center justify-between text-xs text-neutral-500">
                  <span>{r.members?.length || 1} member(s)</span>
                  <span className="font-medium text-violet-600 transition group-hover:translate-x-0.5">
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
