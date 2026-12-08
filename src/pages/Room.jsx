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
        <div className="glass-pill px-5 py-2 text-sm text-white/75">Loading room…</div>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="glass-panel space-y-4 py-12 text-center">
        <p className="text-white/75">Room not found or you do not have access.</p>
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
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-200/80 transition hover:text-cyan-200">
              ← All Rooms
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{room.title}</h1>
              <span className={`glass-pill ${cat.badge}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${cat.dot}`} />
                {cat.label}
              </span>
              <span className="glass-pill capitalize text-white/65">{role}</span>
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
          <div className="space-y-3 rounded-2xl border border-white/[0.12] bg-white/[0.04] p-4 backdrop-blur-xl">
            <div className="flex flex-wrap gap-2">
              {room.members?.map(email => {
                const memberRole = room.roles?.[email] || (email === user.email && isOwner ? 'owner' : 'member')
                return (
                  <div
                    key={email}
                    className="glass-pill gap-2 py-1 pl-3 pr-2"
                  >
                    <span className="text-white/85">{email}</span>
                    {isOwner && memberRole !== 'owner' ? (
                      <select
                        value={memberRole}
                        onChange={e => updateMemberRole(id, user, email, e.target.value)}
                        className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[11px] capitalize text-white outline-none"
                      >
                        <option value="member">member</option>
                        <option value="viewer">viewer</option>
                      </select>
                    ) : (
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium capitalize text-cyan-200">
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

        <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] p-1.5 backdrop-blur-xl">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 sm:text-sm ${
                tab === t
                  ? 'border border-cyan-200/40 bg-gradient-to-b from-cyan-300/25 via-fuchsia-400/15 to-white/10 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4),0_6px_20px_rgba(111,214,247,0.2)]'
                  : 'border border-transparent text-white/65 hover:bg-white/[0.07] hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {!canEdit && (
        <div className="glass-pill px-4 py-2 text-xs text-white/75">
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
