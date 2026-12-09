import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getUserRole, inviteMember, ROOM_CATEGORIES, subscribeRoom, updateMemberRole } from '../store'
import Timeline from '../components/Timeline'
import Whiteboard from '../components/Whiteboard'
import MusicMemories from '../components/MusicMemories'
import VideoMemories from '../components/VideoMemories'
import TimeCapsule from '../components/TimeCapsule'

const TABS = ['Timeline', 'Whiteboard', 'Music', 'Videos', 'Time Capsule']

export default function Room({ user }) {
  const { id } = useParams()
  const [room, setRoom] = useState(undefined)
  const [tab, setTab] = useState('Timeline')
  const [showMembers, setShowMembers] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('member')

  useEffect(() => subscribeRoom(id, user, setRoom), [id, user])

  if (room === undefined) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="glass-pill px-5 py-2 text-sm text-neutral-600">Loading room…</div>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="glass-panel space-y-4 py-12 text-center">
        <p className="text-neutral-600">Room not found or you do not have access.</p>
        <Link to="/" className="btn inline-flex">
          Back to Rooms
        </Link>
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
    <div className="space-y-6">
      <div className="glass-panel space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-600 transition hover:text-violet-700">
              ← All Rooms
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-serif text-3xl font-medium tracking-tight text-neutral-950">{room.title}</h1>
              <span className={`glass-pill ${cat.badge}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${cat.dot}`} />
                {cat.label}
              </span>
              <span className="glass-pill capitalize text-neutral-600">{role}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowMembers(v => !v)}
            className="btn-secondary px-4 py-2 text-xs"
          >
            Members ({room.members?.length || 1})
          </button>
        </div>

        {showMembers && (
          <div className="space-y-3 rounded-2xl border border-violet-200/70 bg-white/75 p-4">
            <div className="flex flex-wrap gap-2">
              {room.members?.map(email => {
                const memberRole = room.roles?.[email] || (email === user.email && isOwner ? 'owner' : 'member')
                return (
                  <div key={email} className="glass-pill gap-2 py-1 pl-3 pr-2">
                    <span className="text-neutral-800">{email}</span>
                    {isOwner && memberRole !== 'owner' ? (
                      <select
                        value={memberRole}
                        onChange={e => updateMemberRole(id, user, email, e.target.value)}
                        className="rounded-full border border-violet-200 bg-white px-2 py-0.5 text-[11px] capitalize text-neutral-800 outline-none"
                      >
                        <option value="member">member</option>
                        <option value="viewer">viewer</option>
                      </select>
                    ) : (
                      <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-medium capitalize text-violet-700">
                        {memberRole}
                      </span>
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
                  className="input sm:w-40"
                  value={inviteRole}
                  onChange={e => setInviteRole(e.target.value)}
                >
                  <option value="member">Member (Edit)</option>
                  <option value="viewer">Viewer (Read-only)</option>
                </select>
                <button className="btn whitespace-nowrap px-5">Invite</button>
              </form>
            )}
          </div>
        )}

        <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-violet-200/70 bg-white/70 p-1.5">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 sm:text-sm ${
                tab === t
                  ? 'border border-violet-300/70 bg-gradient-to-r from-sky-400 via-violet-400 to-pink-400 text-white shadow-sm'
                  : 'border border-transparent text-neutral-600 hover:bg-white hover:text-neutral-950'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {!canEdit && (
        <div className="glass-pill px-4 py-2 text-xs text-neutral-700">
          Read-only Viewer access in this room.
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
