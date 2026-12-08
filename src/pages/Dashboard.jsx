import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { addDoc, collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../firebase'

export default function Dashboard({ user }) {
  const [rooms, setRooms] = useState([])
  const [title, setTitle] = useState('')

  useEffect(() => onSnapshot(
    query(collection(db, 'rooms'), where('members', 'array-contains', user.email)),
    s => setRooms(s.docs.map(d => ({ id: d.id, ...d.data() })))
  ), [user.email])

  const create = async e => {
    e.preventDefault()
    if (!title.trim()) return
    await addDoc(collection(db, 'rooms'), { title: title.trim(), ownerId: user.uid, members: [user.email] })
    setTitle('')
  }

  return (
    <>
      <form onSubmit={create} className="mb-6 flex gap-2">
        <input className="input" placeholder="New room, e.g. Goa Trip" value={title} onChange={e => setTitle(e.target.value)} />
        <button className="btn whitespace-nowrap">+ Create Room</button>
      </form>
      <div className="grid gap-3 sm:grid-cols-2">
        {rooms.map(r => (
          <Link key={r.id} to={`/room/${r.id}`} className="card hover:shadow-md">
            <h2 className="font-semibold">{r.title}</h2>
            <p className="text-sm text-slate-500">{r.members.length} member(s)</p>
          </Link>
        ))}
      </div>
    </>
  )
}
