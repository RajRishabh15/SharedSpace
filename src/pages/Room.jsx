import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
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
import {
  DoodleFilmStrip,
  DoodleMusicNote,
  DoodleSquiggle,
  StickerCamera,
  StickerCapsule,
  StickerPlane,
  StickerStar,
} from '../components/CartoonDoodles'
import MemoriesWall from '../components/MemoriesWall'
import Timeline from '../components/Timeline'
import Whiteboard from '../components/Whiteboard'
import MusicMemories from '../components/MusicMemories'
import VideoMemories from '../components/VideoMemories'
import TimeCapsule from '../components/TimeCapsule'

const TABS = [
  { id: 'Memories', label: 'Memories', Icon: StickerCamera },
  { id: 'Timeline', label: 'Timeline', Icon: StickerStar },
  { id: 'Whiteboard', label: 'Whiteboard', Icon: StickerPlane },
  { id: 'Music', label: 'Music', Icon: DoodleMusicNote },
  { id: 'Videos', label: 'Videos', Icon: DoodleFilmStrip },
  { id: 'Time Capsule', label: 'Time Capsule', Icon: StickerCapsule },
]

export default function Room({ user, isDark = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [room, setRoom] = useState(undefined)
  const [tab, setTab] = useState('Memories')
  const [showMembers, setShowMembers] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('member')
  const [inviting, setInviting] = useState(false)
  const [inviteNotice, setInviteNotice] = useState('')
  const [inviteError, setInviteError] = useState('')

  useEffect(() => subscribeRoom(id, user, setRoom), [id, user])

  if (room === undefined) {
    return <LoadingScreen isDark={isDark} label="Opening Memory Room…" />
  }

  if (!room) {
    return (
      <div className="glass-panel space-y-4 py-12 text-center">
        <p className="dm-body text-neutral-600">Room not found or you do not have access.</p>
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
    if (!clean || inviting) return
    setInviteError('')
    setInviteNotice('')
    if (clean === user.email?.toLowerCase()) {
      setInviteError('You are already the owner of this room.')
      return
    }
    setInviting(true)
    try {
      await inviteMember(id, user, clean, inviteRole)
      setInviteEmail('')
      setInviteNotice(`Invited ${clean} as ${inviteRole}.`)
    } catch (err) {
      setInviteError(err?.message || 'Unable to invite member.')
    } finally {
      setInviting(false)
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
    <div className="space-y-6 pb-8">
      {/* Album Header Card */}
      <section className="glass-panel space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/"
                className="dm-chip inline-flex items-center gap-1 rounded-full border-2 border-slate-900 bg-white px-3 py-0.5 text-[11px] font-bold text-slate-800 shadow-[0_2px_0_#0f172a] transition hover:-translate-y-0.5 hover:bg-sky-50"
              >
                ← All Rooms
              </Link>
              <span className={`glass-pill ${cat.badge}`}>
                <span className={`h-2 w-2 rounded-full border border-slate-900 ${cat.dot}`} />
                {cat.label}
              </span>
              <span className="glass-pill dm-chip bg-white capitalize text-slate-700">{role}</span>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <StickerStar className="h-10 w-10 shrink-0" />
              <div className="min-w-0">
                <h1 className="dm-heading truncate font-cartoon text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  {room.title}
                </h1>
                {room.description && (
                  <p className="dm-body mt-0.5 text-xs font-semibold text-slate-600 sm:text-sm">{room.description}</p>
                )}
                <DoodleSquiggle className="mt-1 h-2.5 w-24" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMembers(v => !v)}
              className="btn-secondary px-4 py-2 text-xs"
            >
              {showMembers ? 'Hide Members' : `Members (${room.members?.length || 1})`}
            </button>
            {isOwner && (
              <button
                type="button"
                onClick={handleDeleteRoom}
                className="dm-chip-pink btn-secondary border-pink-300 px-3.5 py-2 text-xs text-pink-700 hover:bg-pink-50"
              >
                Delete Room
              </button>
            )}
          </div>
        </div>

        {/* Expandable Members & Invite Drawer */}
        <AnimatePresence initial={false}>
          {showMembers && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="dm-card space-y-3 rounded-2xl border-2 border-slate-900/15 bg-sky-50/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="dm-accent font-mono text-[10px] font-bold uppercase tracking-widest text-violet-600">
                    Room Circle · {room.members?.length || 1} member(s)
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {room.members?.map(email => {
                    const memberRole = room.roles?.[email] || (email === user.email && isOwner ? 'owner' : 'member')
                    return (
                      <div key={email} className="glass-pill max-w-full gap-2 py-1 pl-3 pr-2">
                        <span className="dm-heading truncate text-neutral-800">{email}</span>
                        {isOwner && memberRole !== 'owner' ? (
                          <div className="flex items-center gap-1">
                            <select
                              value={memberRole}
                              onChange={e => updateMemberRole(id, user, email, e.target.value)}
                              className="dm-chip rounded-full border border-violet-200 bg-white px-2 py-0.5 text-[11px] capitalize text-neutral-800 outline-none"
                            >
                              <option value="member">member</option>
                              <option value="viewer">viewer</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => removeMember(id, email)}
                              className="dm-body rounded-full px-1.5 text-[11px] font-bold text-slate-500 hover:text-pink-600"
                              title="Remove member"
                              aria-label={`Remove ${email}`}
                            >
                              ×
                            </button>
                          </div>
                        ) : (
                          <span className="dm-chip-active rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-medium capitalize text-violet-700">
                            {memberRole}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>

                {inviteError && (
                  <p className="rounded-xl border border-pink-300 bg-pink-100 px-3 py-1.5 text-xs font-bold text-slate-900">
                    {inviteError}
                  </p>
                )}
                {inviteNotice && (
                  <p className="rounded-xl border border-emerald-300 bg-emerald-100 px-3 py-1.5 text-xs font-bold text-slate-900">
                    {inviteNotice}
                  </p>
                )}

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
                      className="input sm:w-44"
                      value={inviteRole}
                      onChange={e => setInviteRole(e.target.value)}
                    >
                      <option value="member">Member (Edit)</option>
                      <option value="viewer">Viewer (Read-only)</option>
                    </select>
                    <button className="btn whitespace-nowrap px-5" disabled={inviting}>
                      {inviting ? 'Inviting…' : 'Invite'}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Album Section Tab Dock */}
        <div className="dm-chip flex w-full gap-1.5 overflow-x-auto rounded-full border-2 border-slate-900 bg-white/85 p-1.5 shadow-[0_3px_0_#0f172a] sm:inline-flex sm:w-auto sm:flex-wrap sm:overflow-visible">
          {TABS.map(({ id: tabId, label, Icon }) => {
            const active = tab === tabId
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => setTab(tabId)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition-all duration-150 sm:px-4 sm:text-sm ${active
                    ? 'dm-border-soft border-2 border-slate-900 bg-gradient-to-r from-sky-300 via-violet-300 to-pink-300 text-slate-950 shadow-[0_2px_0_#0f172a]'
                    : 'dm-body border-2 border-transparent text-slate-600 hover:bg-sky-50 hover:text-slate-950'
                  }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      </section>

      {!canEdit && (
        <div className="glass-pill px-4 py-2 text-xs text-neutral-700">
          Read-only Viewer access in this room.
        </div>
      )}

      {tab === 'Memories' && <MemoriesWall roomId={id} user={user} canEdit={canEdit} />}
      {tab === 'Timeline' && <Timeline roomId={id} user={user} canEdit={canEdit} />}
      {tab === 'Whiteboard' && <Whiteboard roomId={id} user={user} canEdit={canEdit} />}
      {tab === 'Music' && <MusicMemories roomId={id} user={user} canEdit={canEdit} />}
      {tab === 'Videos' && <VideoMemories roomId={id} user={user} canEdit={canEdit} />}
      {tab === 'Time Capsule' && <TimeCapsule roomId={id} user={user} canEdit={canEdit} />}
    </div>
  )
}
