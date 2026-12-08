import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { arrayUnion, doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { db } from '../firebase'
import Timeline from '../components/Timeline'
import Whiteboard from '../components/Whiteboard'

export default function Room({ user }) {
  const { id } = useParams()
  const [room, setRoom] = useState()
  const [tab, setTab] = useState('Timeline')

  useEffect(() => onSnapshot(doc(db, 'rooms', id), s => setRoom(s.data())), [id])
  if (!room) return <p>Loading…</p>

  const invite = () => {
    const email = prompt("Friend's Google email")?.trim().toLowerCase()
    if (email) updateDoc(doc(db, 'rooms', id), { members: arrayUnion(email) })
  }

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{room.title}</h1>
        {room.ownerId === user.uid && <button className="btn" onClick={invite}>Invite</button>}
      </div>
      <div className="mb-4 flex gap-2">
        {['Timeline', 'Whiteboard'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1 ${tab === t ? 'bg-rose-500 text-white' : 'bg-white'}`}>{t}</button>
        ))}
      </div>
      {tab === 'Timeline' ? <Timeline roomId={id} user={user} /> : <Whiteboard roomId={id} />}
    </>
  )
}
