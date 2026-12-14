import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  deleteRoom,
  getUserRole,
  inviteMember,
  removeMember,
  ROOM_CATEGORIES,
  subscribeRoom,
  updateMemberRole,
} from '../store'
import LoadingScreen from '../components/LoadingScreen'
import { StickerStar } from '../components/CartoonDoodles'
import Timeline from '../components/Timeline'
import Whiteboard from '../components/Whiteboard'
import MusicMemories from '../components/MusicMemories'
import VideoMemories from '../components/VideoMemories'
import TimeCapsule from '../components/TimeCapsule'

const TABS = ['Timeline', 'Whiteboard', 'Music', 'Videos', 'Time Capsule']

export default function Room({ user, isDark = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [room, setRoom] = useState(undefined)
  const [tab, setTab] = useState('Timeline')
  const [showMembers, setShowMembers] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('member')

  useEffect(() => subscribeRoom(id, user, setRoom), [id, user])

  if (room === undefined) {
    return <LoadingScreen isDark={isDark} label="Loading room…" />
  }

  if (!room) {
    return (
      <div className="glass-panel space-y-4 py-12 text-center">
        <p className="text-neutral-600 dark:text-slate-300">Room not found or you do not have access.</p>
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
    const clean = inviteEmail.trim().toLowerCase()
    if (!clean) return
    if (clean === user.email?.toLowerCase()) {
      alert('You are already the owner of this room.')
      return
    }
    try {
      await inviteMember(id, user, clean, inviteRole)
      setInviteEmail('')
    } catch (err) {
      alert(err?.message || 'Unable to invite member.')
    }
  }

  const handleDeleteRoom = async () => {
    if (!isOwner) return
    if (!window.confirm(`Delete "${room.title}"? This cannot be undone.`)) return
    try {
      await deleteRoom(id)
      navigate('/')
    } catch (err) {
      alert(err?.message || 'Unable to delete room.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="glass-panel space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-600 transition hover:text-violet-700 dark:text-violet-300 dark:hover:text-violet-200">
              ← All Rooms
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <StickerStar className="h-9 w-9" />
              <h1 className="font-cartoon text-3xl font-bold tracking-tight text-slate-950 dark:text-white">{room.title}</h1>
              <span className={`glass-pill ${cat.badge}`}>
                <span className={`h-2 w-2 rounded-full border border-slate-900 ${cat.dot}`} />
                {cat.label}
              </span>
              <span className="glass-pill bg-white capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-200">{role}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMembers(v => !v)}
              className="btn-secondary px-4 py-2 text-xs"
            >
              Members ({room.members?.length || 1})
            </button>
            {isOwner && (
              <button
                type="button"
                onClick={handleDeleteRoom}
                className="btn-secondary border-pink-300 px-3.5 py-2 text-xs text-pink-700 hover:bg-pink-50 dark:border-pink-400/50 dark:text-pink-300 dark:hover:bg-pink-950/40"
              >
                Delete Room
              </button>
            )}
          </div>
        </div>

        {showMembers && (
          <div className="space-y-3 rounded-2xl border border-violet-200/70 bg-white/75 p-4 dark:border-violet-300/30 dark:bg-slate-800/75">
            <div className="flex flex-wrap gap-2">
              {room.members?.map(email => {
                const memberRole = room.roles?.[email] || (email === user.email && isOwner ? 'owner' : 'member')
                return (
                  <div key={email} className="glass-pill max-w-full gap-2 py-1 pl-3 pr-2">
                    <span className="truncate text-neutral-800 dark:text-slate-100">{email}</span>
                    {isOwner && memberRole !== 'owner' ? (
                      <div className="flex items-center gap-1">
                        <select
                          value={memberRole}
                          onChange={e => updateMemberRole(id, user, email, e.target.value)}
                          className="rounded-full border border-violet-200 bg-white px-2 py-0.5 text-[11px] capitalize text-neutral-800 outline-none dark:border-violet-300/40 dark:bg-slate-900 dark:text-slate-100"
                        >
                          <option value="member">member</option>
                          <option value="viewer">viewer</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => removeMember(id, email)}
                          className="rounded-full px-1.5 text-[11px] font-bold text-slate-500 hover:text-pink-600 dark:text-slate-300 dark:hover:text-pink-300"
                          title="Remove member"
                          aria-label={`Remove ${email}`}
                        >
                          ×
                        </button>
                      </div>
                    ) : (
                      <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-medium capitalize text-violet-700 dark:bg-violet-500/30 dark:text-violet-200">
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

        <div className="flex w-full gap-1.5 overflow-x-auto rounded-full border-2 border-slate-900 bg-white/85 p-1.5 shadow-[0_3px_0_#0f172a] dark:border-violet-300/45 dark:bg-slate-800/85 dark:shadow-[0_3px_0_#020617] sm:inline-flex sm:w-auto sm:flex-wrap sm:overflow-visible">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-150 sm:px-4 sm:text-sm ${
                tab === t
                  ? 'border-2 border-slate-900 bg-gradient-to-r from-sky-300 via-violet-300 to-pink-300 text-slate-950 shadow-[0_2px_0_#0f172a] dark:border-violet-200/70 dark:shadow-[0_2px_0_#020617]'
                  : 'border-2 border-transparent text-slate-600 hover:bg-sky-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {!canEdit && (
        <div className="glass-pill px-4 py-2 text-xs text-neutral-700 dark:text-slate-200">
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
