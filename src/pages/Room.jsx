import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getUserRole, inviteMember, ROOM_CATEGORIES, subscribeRoom, updateMemberRole } from '../store'
import Timeline from '../components/Timeline'
import Whiteboard from '../components/Whiteboard'
import MusicMemories from '../components/MusicMemories'
import VideoMemories from '../components/VideoMemories'
import TimeCapsule from '../components/TimeCapsule'

const TABS = [
  { id: 'Timeline', label: '🕰️ Timeline' },
  { id: 'Whiteboard', label: '🎨 Whiteboard' },
  { id: 'Music', label: '🎵 Music' },
  { id: 'Videos', label: '📺 Videos' },
  { id: 'Time Capsule', label: '⏳ Time Capsule' },
]

export default function Room({ user }) {
  const { id } = useParams()
  const [room, setRoom] = useState(undefined)
  const [tab, setTab] = useState('Timeline')
  const [showMembers, setShowMembers] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('member')

  useEffect(() => subscribeRoom(id, user, setRoom), [id, user])

  if (room === undefined) return <p className="p-6 text-slate-500">Loading room…</p>
  if (!room) {
    return (
      <div className="card space-y-3 py-10 text-center">
        <p className="text-slate-600">Room not found or you do not have access.</p>
        <Link to="/" className="btn inline-flex">Back to Dashboard</Link>
      </div>
    )
  }

  const role = getUserRole(room, user)
  const isOwner = role === 'owner'
  const canEdit = role !== 'viewer'
  const cat = ROOM_CATEGORIES.find(c => c.id === room.category) || ROOM_CATEGORIES[0]

  const handleInvite = async e => {
    e.preventDefault()
    if (!inviteEmail.trim()) return
    await inviteMember(id, user, inviteEmail, inviteRole)
    setInviteEmail('')
  }

  return (
    <div className="space-y-5">
      <div className="card space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Link to="/" className="mb-1 inline-block text-xs font-medium text-rose-600 hover:underline">
              ← All Rooms
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">{room.title}</h1>
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${cat.badge}`}>
                {cat.emoji} {cat.label}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-600">
                Your role: {role}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowMembers(v => !v)}
            className="btn-secondary text-xs"
          >
            👥 Members ({room.members?.length || 1})
          </button>
        </div>

        {showMembers && (
          <div className="space-y-3 rounded-xl border border-rose-100 bg-rose-50/40 p-4">
            <div className="flex flex-wrap gap-2">
              {room.members?.map(email => {
                const memberRole = room.roles?.[email] || (email === user.email && isOwner ? 'owner' : 'member')
                return (
                  <div
                    key={email}
                    className="flex items-center gap-2 rounded-full border border-rose-200 bg-white px-3 py-1 text-xs"
                  >
                    <span className="text-slate-700">{email}</span>
                    {isOwner && memberRole !== 'owner' ? (
                      <select
                        value={memberRole}
                        onChange={e => updateMemberRole(id, user, email, e.target.value)}
                        className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-xs capitalize"
                      >
                        <option value="member">member</option>
                        <option value="viewer">viewer</option>
                      </select>
                    ) : (
                      <span className="font-semibold capitalize text-rose-600">{memberRole}</span>
                    )}
                  </div>
                )
              })}
            </div>

            {isOwner && (
              <form onSubmit={handleInvite} className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  required
                  className="input"
                  placeholder="Invite by Google email (e.g. friend@gmail.com)"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                />
                <select
                  className="input sm:w-36"
                  value={inviteRole}
                  onChange={e => setInviteRole(e.target.value)}
                >
                  <option value="member">Member (Edit)</option>
                  <option value="viewer">Viewer (Read-only)</option>
                </select>
                <button className="btn whitespace-nowrap">Invite</button>
              </form>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                tab === t.id
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'bg-rose-50 text-slate-700 hover:bg-rose-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {!canEdit && (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs text-slate-600">
          You have <strong>Viewer</strong> (read-only) access in this room.
        </div>
      )}

      {tab === 'Timeline' && <Timeline roomId={id} user={user} canEdit={canEdit} />}
      {tab === 'Whiteboard' && <Whiteboard roomId={id} user={user} canEdit={canEdit} />}
      {tab === 'Music' && <MusicMemories roomId={id} user={user} canEdit={canEdit} />}
      {tab === 'Videos' && <VideoMemories roomId={id} user={user} canEdit={canEdit} />}
      {tab === 'Time Capsule' && <TimeCapsule roomId={id} user={user} canEdit={canEdit} />}
    </div>
  )
}
