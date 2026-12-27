import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  clearPresence,
  deleteRoom,
  disableInviteCode,
  generateInviteCode,
  getUserRole,
  inviteMember,
  isSafeHttpUrl,
  normalizeHttpUrl,
  removeMember,
  ROOM_CATEGORIES,
  subscribePresence,
  subscribeRoom,
  subscribeSubcollection,
  touchPresence,
  updateMemberRole,
  updateRoomCover,
} from '../store'
import LoadingScreen from '../components/LoadingScreen'
import {
  DoodleCloud,
  DoodleFilmStrip,
  DoodleMusicNote,
  DoodleSquiggle,
  StickerCamera,
  StickerCapsule,
  StickerPlane,
  StickerStar,
} from '../components/CartoonDoodles'

const MemoriesWall = lazy(() => import('../components/MemoriesWall'))
const Timeline = lazy(() => import('../components/Timeline'))
const Whiteboard = lazy(() => import('../components/Whiteboard'))
const MusicMemories = lazy(() => import('../components/MusicMemories'))
const VideoMemories = lazy(() => import('../components/VideoMemories'))
const TimeCapsule = lazy(() => import('../components/TimeCapsule'))
const MemoryMap = lazy(() => import('../components/MemoryMap'))
const ScrapbookZine = lazy(() => import('../components/ScrapbookZine'))
const FilmRoll = lazy(() => import('../components/FilmRoll'))
const MemoryThreads = lazy(() => import('../components/MemoryThreads'))
const MemoryReceipt = lazy(() => import('../components/MemoryReceipt'))
const SlimeBuddy = lazy(() => import('../components/SlimeBuddy'))

const TABS = [
  { id: 'Memories', label: 'Memories', Icon: StickerCamera },
  { id: 'Timeline', label: 'Timeline', Icon: StickerStar },
  { id: 'Zine', label: 'Zine', Icon: DoodleSquiggle },
  { id: 'Film Roll', label: 'Film Roll', Icon: StickerCamera },
  { id: 'Whiteboard', label: 'Whiteboard', Icon: StickerPlane },
  { id: 'Music', label: 'Music', Icon: DoodleMusicNote },
  { id: 'Videos', label: 'Videos', Icon: DoodleFilmStrip },
  { id: 'Threads', label: 'Threads', Icon: StickerStar },
  { id: 'Time Capsule', label: 'Time Capsule', Icon: StickerCapsule },
  { id: 'Map', label: 'Map', Icon: DoodleCloud },
]

const COVER_GRADIENTS = {
  travel: 'from-sky-200 via-emerald-100 to-violet-200',
  milestones: 'from-violet-200 via-pink-100 to-sky-200',
  family: 'from-emerald-200 via-sky-100 to-pink-100',
  college: 'from-sky-200 via-violet-100 to-emerald-100',
  birthday: 'from-pink-200 via-violet-100 to-sky-200',
  friends: 'from-emerald-200 via-pink-100 to-sky-200',
}

export default function Room({ user, isDark = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [room, setRoom] = useState(undefined)
  const [tab, setTab] = useState('Memories')
  const [showMembers, setShowMembers] = useState(false)
  const [showCoverEdit, setShowCoverEdit] = useState(false)
  const [coverDraft, setCoverDraft] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('member')
  const [inviting, setInviting] = useState(false)
  const [inviteNotice, setInviteNotice] = useState('')
  const [inviteError, setInviteError] = useState('')
  const [lastInvited, setLastInvited] = useState(null)
  const [copiedLink, setCopiedLink] = useState(false)
  const [activeMembers, setActiveMembers] = useState([])
  const [memoriesList, setMemoriesList] = useState([])
  const [songsList, setSongsList] = useState([])
  const [radioIndex, setRadioIndex] = useState(0)
  const [radioPlaying, setRadioPlaying] = useState(false)
  const [showReceipt, setShowReceipt] = useState(false)
  const [showRoomMemo, setShowRoomMemo] = useState(false)
  const [counts, setCounts] = useState({
    Memories: 0,
    Timeline: 0,
    Zine: 0,
    'Film Roll': 0,
    Whiteboard: 0,
    Music: 0,
    Videos: 0,
    Threads: 0,
    'Time Capsule': 0,
    Map: 0,
  })

  useEffect(() => subscribeRoom(id, user, setRoom), [id, user])

  // Real-time presence heartbeat
  useEffect(() => {
    if (!room?.id || !user?.uid) return
    touchPresence(room.id, user)
    const interval = setInterval(() => touchPresence(room.id, user), 25_000)
    const unsub = subscribePresence(room.id, setActiveMembers)
    return () => {
      clearInterval(interval)
      unsub()
      clearPresence(room.id, user)
    }
  }, [room?.id, user])

  // Live item counts for tab pills
  useEffect(() => {
    if (!room?.id) return
    const unsubs = [
      subscribeSubcollection(room.id, 'memories', user, list => {
        setMemoriesList(list)
        const mapped = list.filter(m => m.location || (typeof m.lat === 'number' && typeof m.lng === 'number')).length
        setCounts(prev => ({ ...prev, Memories: list.length, Timeline: list.length, Map: mapped }))
      }),
      subscribeSubcollection(room.id, 'zine', user, list =>
        setCounts(prev => ({ ...prev, Zine: list.length }))
      ),
      subscribeSubcollection(room.id, 'filmRoll', user, list =>
        setCounts(prev => ({ ...prev, 'Film Roll': list.length }))
      ),
      subscribeSubcollection(room.id, 'strokes', user, list =>
        setCounts(prev => ({ ...prev, Whiteboard: list.length }))
      ),
      subscribeSubcollection(room.id, 'music', user, list => {
        setSongsList(list)
        setCounts(prev => ({ ...prev, Music: list.length }))
      }),
      subscribeSubcollection(room.id, 'videos', user, list =>
        setCounts(prev => ({ ...prev, Videos: list.length }))
      ),
      subscribeSubcollection(room.id, 'threads', user, list =>
        setCounts(prev => ({ ...prev, Threads: list.length }))
      ),
      subscribeSubcollection(room.id, 'capsules', user, list =>
        setCounts(prev => ({ ...prev, 'Time Capsule': list.length }))
      ),
    ]
    return () => unsubs.forEach(u => u())
  }, [room?.id, user])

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
  const coverGrad = COVER_GRADIENTS[cat.id] || COVER_GRADIENTS.travel
  const safeCover = room.coverUrl && isSafeHttpUrl(room.coverUrl) ? room.coverUrl : ''

  const handleInvite = async e => {
    e.preventDefault()
    const clean = inviteEmail.trim().toLowerCase()
    if (!clean || inviting) return
    setInviteError('')
    setInviteNotice('')
    setLastInvited(null)
    if (clean === user.email?.toLowerCase()) {
      setInviteError('You are already the owner of this room.')
      return
    }
    setInviting(true)
    try {
      await inviteMember(id, user, clean, inviteRole)
      const code = room.inviteCode || (await generateInviteCode(id))
      const inviteUrl = `${window.location.origin}/join/${id}?code=${code}`
      setInviteEmail('')

      let emailSent = false
      try {
        const res = await fetch('/api/send-invite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            toEmail: clean,
            roomTitle: room.title,
            inviterName: user.displayName || user.email,
            inviteUrl,
            role: inviteRole,
          }),
        })
        if (res.ok) {
          const data = await res.json()
          emailSent = Boolean(data?.sent)
        }
      } catch {
        // Fallback to manual mailto / link share
      }

      if (emailSent) {
        setInviteNotice(`Invited ${clean} as ${inviteRole} and sent an email invite!`)
      } else {
        setLastInvited({ email: clean, url: inviteUrl })
        setInviteNotice(`Added ${clean} as ${inviteRole} — they'll see the room on login, or click Send Email below!`)
      }
    } catch (err) {
      setInviteError(err?.message || 'Unable to invite member.')
    } finally {
      setInviting(false)
    }
  }

  const handleCopyInviteLink = async () => {
    setInviteError('')
    setInviteNotice('')
    try {
      const code = room.inviteCode || (await generateInviteCode(id))
      const url = `${window.location.origin}/join/${id}?code=${code}`
      try {
        await navigator.clipboard?.writeText(url)
        setCopiedLink(true)
        setInviteNotice('Shareable invite link copied to clipboard!')
        setTimeout(() => setCopiedLink(false), 2500)
      } catch {
        setInviteNotice('Invite link ready below — tap to copy and share!')
      }
    } catch (err) {
      setInviteError(err?.message || 'Could not generate invite link.')
    }
  }

  const handleSaveCover = async e => {
    e.preventDefault()
    const trimmed = coverDraft.trim()
    const normalized = trimmed ? normalizeHttpUrl(trimmed) : ''
    if (normalized && !isSafeHttpUrl(normalized)) {
      alert('Please enter a valid http:// or https:// image URL.')
      return
    }
    await updateRoomCover(id, normalized)
    setShowCoverEdit(false)
  }

  const handleDeleteRoom = async () => {
    if (!isOwner) return
    if (!window.confirm(`Delete "${room.title}" and all its memories? This cannot be undone.`)) return
    try {
      await deleteRoom(id)
      navigate('/')
    } catch (err) {
      alert(err?.message || 'Unable to delete room.')
    }
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Album Header Card with Cover Banner */}
      <section className="glass-panel overflow-hidden p-0">
        <div
          className={`relative h-24 w-full border-b-2 border-slate-900 bg-gradient-to-r ${coverGrad} sm:h-36`}
        >
          {safeCover && (
            <img src={safeCover} alt={room.title} className="h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />

          <div className="absolute left-4 right-4 top-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/"
                className="dm-chip inline-flex items-center gap-1 rounded-full border-2 border-slate-900 bg-white/95 px-3 py-0.5 text-[11px] font-bold text-slate-900 shadow-[0_2px_0_#0f172a] transition hover:-translate-y-0.5"
              >
                ← All Rooms
              </Link>
              <span className={`glass-pill ${cat.badge}`}>
                <span className={`h-2 w-2 rounded-full border border-slate-900 ${cat.dot}`} />
                {cat.label}
              </span>
              <span className="glass-pill dm-chip bg-white/95 capitalize text-slate-800">{role}</span>
            </div>

            <div className="flex items-center gap-2">
              {activeMembers.length > 0 && (
                <span
                  className="glass-pill bg-emerald-200/95 text-[11px] text-slate-950"
                  title={activeMembers.map(m => m.name).join(', ')}
                >
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-600" />
                  {activeMembers.length} active
                </span>
              )}
              {isOwner && (
                <button
                  type="button"
                  onClick={() => {
                    setCoverDraft(room.coverUrl || '')
                    setShowCoverEdit(v => !v)
                  }}
                  className="dm-chip rounded-full border-2 border-slate-900 bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-slate-900 shadow-[0_2px_0_#0f172a]"
                >
                  {showCoverEdit ? 'Close Cover' : 'Cover Photo'}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {showCoverEdit && isOwner && (
            <form onSubmit={handleSaveCover} className="dm-card flex flex-col gap-2 rounded-2xl border-2 border-slate-900/15 bg-sky-50/70 p-3 sm:flex-row">
              <input
                type="text"
                className="input py-1.5 text-xs"
                placeholder="Paste cover image URL (https://...) or leave blank for pastel banner"
                value={coverDraft}
                onChange={e => setCoverDraft(e.target.value)}
              />
              <button className="btn whitespace-nowrap px-4 py-1.5 text-xs">Save Cover</button>
            </form>
          )}

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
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

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowReceipt(true)}
                className="btn-secondary px-3.5 py-2 text-xs"
              >
                Receipt 🧾
              </button>
              <button
                type="button"
                onClick={() => setShowRoomMemo(v => !v)}
                className="btn-secondary px-3.5 py-2 text-xs"
              >
                {showRoomMemo ? 'Hide Memo' : 'Room Memo'}
              </button>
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

          {/* Expandable Members & Shareable Invite Link Drawer */}
          <AnimatePresence initial={false}>
            {showMembers && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="dm-card space-y-3.5 rounded-2xl border-2 border-slate-900/15 bg-sky-50/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="dm-accent font-mono text-[10px] font-bold uppercase tracking-widest text-violet-600">
                      Room Circle · {room.members?.length || 1} member(s)
                    </span>
                    {isOwner && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleCopyInviteLink}
                          className="btn px-3.5 py-1 text-xs"
                        >
                          {copiedLink ? 'Copied Link ✓' : 'Copy Invite Link'}
                        </button>
                        {room.inviteCode && (
                          <button
                            type="button"
                            onClick={() => disableInviteCode(id)}
                            className="btn-secondary px-3 py-1 text-xs text-pink-600"
                          >
                            Disable Link
                          </button>
                        )}
                      </div>
                    )}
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

                  {isOwner && room.inviteCode && (
                    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        readOnly
                        onClick={e => e.currentTarget.select()}
                        value={`${window.location.origin}/join/${id}?code=${room.inviteCode}`}
                        className="input py-1.5 font-mono text-[11px]"
                        aria-label="Shareable invite link"
                      />
                    </div>
                  )}

                  {inviteError && (
                    <p className="rounded-xl border border-pink-300 bg-pink-100 px-3 py-1.5 text-xs font-bold text-slate-900">
                      {inviteError}
                    </p>
                  )}
                  {inviteNotice && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-100 px-3 py-1.5 text-xs font-bold text-slate-900">
                      <span>{inviteNotice}</span>
                      {lastInvited && (
                        <a
                          href={`mailto:${encodeURIComponent(lastInvited.email)}?subject=${encodeURIComponent(
                            `Join "${room.title}" on Memory Rooms`
                          )}&body=${encodeURIComponent(
                            `Hey! I added you to "${room.title}" on Memory Rooms.\n\nOpen the room here:\n${lastInvited.url}`
                          )}`}
                          className="rounded-full border border-slate-900 bg-white px-3 py-0.5 text-[11px] font-bold text-slate-900 hover:bg-sky-50"
                        >
                          Send Email ✉️
                        </a>
                      )}
                    </div>
                  )}

                  {isOwner && (
                    <form onSubmit={handleInvite} className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="email"
                        required
                        className="input"
                        placeholder="Or invite by Google email (e.g. friend@gmail.com)"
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

          {/* Album Section Tab Dock with Counts */}
          <div className="dm-chip flex w-full snap-x snap-mandatory gap-1.5 overflow-x-auto rounded-full border-2 border-slate-900 bg-white/85 p-1.5 shadow-[0_3px_0_#0f172a] sm:inline-flex sm:w-auto sm:flex-wrap sm:overflow-visible">
            {TABS.map(({ id: tabId, label, Icon }) => {
              const active = tab === tabId
              const count = counts[tabId] || 0
              return (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => setTab(tabId)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition-all duration-150 sm:px-3.5 sm:text-sm ${
                    active
                      ? 'dm-border-soft border-2 border-slate-900 bg-gradient-to-r from-sky-300 via-violet-300 to-pink-300 text-slate-950 shadow-[0_2px_0_#0f172a]'
                      : 'dm-body border-2 border-transparent text-slate-600 hover:bg-sky-50 hover:text-slate-950'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                  {count > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                        active ? 'bg-white/85 text-slate-900' : 'bg-slate-200/80 text-slate-700'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Ambient Room Radio Mini-Bar */}
      {songsList.length > 0 && (
        <div className="dm-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-slate-900 bg-gradient-to-r from-sky-50 via-violet-50 to-pink-50 px-4 py-2.5 shadow-[0_3px_0_#0f172a]">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-slate-900 bg-emerald-200 text-xs ${radioPlaying ? 'animate-spin' : ''}`}>
              💿
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-violet-700">
                Room Radio · {radioPlaying ? 'Vibing' : 'Paused'}
              </p>
              <p className="dm-heading truncate text-xs font-bold text-slate-950">
                {songsList[radioIndex % songsList.length]?.title || songsList[radioIndex % songsList.length]?.url}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRadioPlaying(p => !p)}
              className="btn-secondary px-3 py-1 text-[11px]"
            >
              {radioPlaying ? 'Pause' : 'Play Vibe'}
            </button>
            {songsList.length > 1 && (
              <button
                type="button"
                onClick={() => setRadioIndex(i => (i + 1) % songsList.length)}
                className="btn-secondary px-2.5 py-1 text-[11px]"
              >
                Next ⏭
              </button>
            )}
            {songsList[radioIndex % songsList.length]?.url && (
              <a
                href={songsList[radioIndex % songsList.length].url}
                target="_blank"
                rel="noreferrer"
                className="btn px-3 py-1 text-[11px]"
              >
                Open ↗
              </a>
            )}
          </div>
        </div>
      )}

      {/* Living Room Memo Mascot */}
      {showRoomMemo && (
        <div className="glass-surface dm-card flex flex-col items-center justify-between gap-4 bg-gradient-to-br from-sky-50 via-white to-pink-50 sm:flex-row">
          <div className="space-y-1 text-center sm:text-left">
            <span className="glass-pill dm-chip bg-white text-[10px] text-slate-900">Room Mascot</span>
            <h3 className="dm-heading font-cartoon text-lg font-bold text-slate-950">
              Memo is keeping an eye on {room.title}!
            </h3>
            <p className="dm-body text-xs font-semibold text-slate-600">
              Tap or drag Memo anytime — Memo reacts to your memories, film roll, and sealed capsules.
            </p>
          </div>
          <Suspense fallback={null}>
            <SlimeBuddy
              variant="mint"
              size="sm"
              name="Memo"
              quotes={[
                `We have ${counts.Memories} memory(ies) in ${room.title}!`,
                counts['Film Roll'] > 0
                  ? `${counts['Film Roll']} shot(s) on the disposable film roll!`
                  : 'Try snapping a hidden photo in Film Roll!',
                counts['Time Capsule'] > 0
                  ? `${counts['Time Capsule']} capsule(s) waiting for the future!`
                  : 'Seal a group ritual capsule for later!',
                'Pin a memory + song together in Threads!',
              ]}
            />
          </Suspense>
        </div>
      )}

      {!canEdit && (
        <div className="glass-pill px-4 py-2 text-xs text-neutral-700">
          Read-only Viewer access in this room.
        </div>
      )}

      <Suspense fallback={<LoadingScreen isDark={isDark} label={`Loading ${tab}…`} />}>
        {tab === 'Memories' && <MemoriesWall roomId={id} user={user} canEdit={canEdit} isOwner={isOwner} />}
        {tab === 'Timeline' && <Timeline roomId={id} user={user} canEdit={canEdit} />}
        {tab === 'Zine' && <ScrapbookZine roomId={id} roomTitle={room.title} user={user} canEdit={canEdit} isOwner={isOwner} />}
        {tab === 'Film Roll' && <FilmRoll room={room} user={user} canEdit={canEdit} isOwner={isOwner} />}
        {tab === 'Whiteboard' && <Whiteboard roomId={id} user={user} canEdit={canEdit} isDark={isDark} />}
        {tab === 'Music' && <MusicMemories roomId={id} user={user} canEdit={canEdit} isOwner={isOwner} />}
        {tab === 'Videos' && <VideoMemories roomId={id} user={user} canEdit={canEdit} isOwner={isOwner} />}
        {tab === 'Threads' && <MemoryThreads roomId={id} user={user} canEdit={canEdit} isOwner={isOwner} />}
        {tab === 'Time Capsule' && <TimeCapsule roomId={id} user={user} canEdit={canEdit} isOwner={isOwner} />}
        {tab === 'Map' && <MemoryMap roomId={id} user={user} />}
      </Suspense>

      {showReceipt && (
        <Suspense fallback={null}>
          <MemoryReceipt
            room={room}
            counts={counts}
            memories={memoriesList}
            onClose={() => setShowReceipt(false)}
          />
        </Suspense>
      )}
    </div>
  )
}
