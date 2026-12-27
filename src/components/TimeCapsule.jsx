import { useEffect, useState } from 'react'
import {
  addGroupCapsuleEntry,
  addTimeCapsule,
  deleteTimeCapsule,
  fetchUnlockedCapsuleEntries,
  subscribeSubcollection,
} from '../store'
import { StickerCapsule } from './CartoonDoodles'

function getDaysRemaining(unlockDate) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(`${unlockDate}T00:00:00`)
  if (Number.isNaN(target.getTime())) return 0
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24))
}

export default function TimeCapsule({ roomId, user, canEdit, isOwner = false }) {
  const [capsules, setCapsules] = useState([])
  const [secrets, setSecrets] = useState({})
  const [title, setTitle] = useState('')
  const [unlockDate, setUnlockDate] = useState('2028-01-01')
  const [content, setContent] = useState('')
  const [isGroupPrompt, setIsGroupPrompt] = useState(false)
  const [replyDrafts, setReplyDrafts] = useState({})
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const todayStr = new Date().toLocaleDateString('en-CA')

  useEffect(() => subscribeSubcollection(roomId, 'capsules', user, setCapsules, 'unlockDate'), [roomId, user])

  useEffect(() => {
    capsules.forEach(cap => {
      if (getDaysRemaining(cap.unlockDate) <= 0 && !cap.content && secrets[cap.id] === undefined) {
        fetchUnlockedCapsuleEntries(roomId, cap.id).then(entries => {
          setSecrets(prev => ({ ...prev, [cap.id]: entries }))
        })
      }
    })
  }, [capsules, roomId, secrets])

  const sealCapsule = async e => {
    e.preventDefault()
    if (!canEdit || !content.trim() || !unlockDate || busy) return
    setBusy(true)
    setStatus('')
    setError('')
    try {
      await addTimeCapsule(roomId, user, { title, unlockDate, content, isGroupPrompt })
      setTitle('')
      setContent('')
      setIsGroupPrompt(false)
      setStatus(`Capsule sealed until ${unlockDate}!`)
    } catch (err) {
      setError(err?.message || 'Unable to seal capsule.')
    } finally {
      setBusy(false)
    }
  }

  const handleGroupReply = async (e, cap) => {
    e.preventDefault()
    const reply = (replyDrafts[cap.id] || '').trim()
    if (!reply || !canEdit) return
    try {
      await addGroupCapsuleEntry(roomId, user, {
        capId: cap.id,
        unlockDate: cap.unlockDate,
        content: reply,
      })
      setReplyDrafts(d => ({ ...d, [cap.id]: '' }))
      setStatus('Your sealed answer was added to the group capsule!')
    } catch (err) {
      setError(err?.message || 'Could not add your sealed answer.')
    }
  }

  return (
    <div className="space-y-6">
      {canEdit && (
        <form onSubmit={sealCapsule} className="glass-surface dm-border-soft space-y-3.5 border-violet-200/80">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="dm-heading font-cartoon text-base font-bold text-neutral-900">Seal a Time Capsule</h2>
              <p className="dm-muted text-xs font-medium text-neutral-500">
                Locked on the server until the unlock date arrives.
              </p>
            </div>
            <span className="glass-pill dm-chip-active bg-violet-100 text-[11px] text-violet-900">Sealed by Date</span>
          </div>

          {status && (
            <div className="rounded-2xl border-2 border-slate-900 bg-emerald-100 px-3.5 py-2 text-xs font-bold text-slate-900">
              {status}
            </div>
          )}
          {error && (
            <div className="rounded-2xl border-2 border-slate-900 bg-pink-100 px-3.5 py-2 text-xs font-bold text-slate-900">
              {error}
            </div>
          )}

          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              className="input"
              placeholder="Title (e.g. Message for Future Us)"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <div className="flex items-center gap-2.5">
              <label className="dm-body whitespace-nowrap font-mono text-xs font-bold text-neutral-600" htmlFor="unlock-date">
                Unlock
              </label>
              <input
                id="unlock-date"
                type="date"
                required
                min={todayStr}
                className="input"
                value={unlockDate}
                onChange={e => setUnlockDate(e.target.value)}
              />
            </div>
          </div>
          <textarea
            className="input min-h-[88px]"
            required
            placeholder={
              isGroupPrompt
                ? 'Write your own answer to this group prompt (others can add theirs too, hidden until unlock)...'
                : 'Write something to your future selves...'
            }
            value={content}
            onChange={e => setContent(e.target.value)}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="dm-body flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={isGroupPrompt}
                onChange={e => setIsGroupPrompt(e.target.checked)}
                className="h-4 w-4 rounded border-slate-900 accent-violet-600"
              />
              Group Ritual Prompt (let everyone seal their own answer)
            </label>
            <button className="btn px-6" disabled={busy || !content.trim()}>
              {busy ? 'Sealing…' : isGroupPrompt ? 'Start Group Capsule' : 'Seal Time Capsule'}
            </button>
          </div>
        </form>
      )}

      {capsules.length === 0 ? (
        <div className="glass-surface dm-muted py-14 text-center text-sm font-semibold text-neutral-500">
          No time capsules sealed yet. Seal a letter for the future above!
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {capsules.map(cap => {
            const daysLeft = getDaysRemaining(cap.unlockDate)
            const isLocked = daysLeft > 0
            const unlockedEntries = secrets[cap.id] || (cap.content ? [{ id: cap.id, author: cap.author, content: cap.content }] : [])
            const canManage = isOwner || !cap.userId || cap.userId === user.uid
            const authorLabel = user.displayName || user.email
            const alreadyReplied = Array.isArray(cap.contributors) && cap.contributors.includes(authorLabel)
            return (
              <div
                key={cap.id}
                className={`glass-surface space-y-3.5 ${isLocked ? 'border-violet-200' : 'border-emerald-200'
                  }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <StickerCapsule locked={isLocked} className="h-11 w-11 shrink-0" />
                    <div>
                      <span
                        className={`glass-pill ${isLocked ? 'dm-chip-active bg-violet-200 text-slate-900' : 'dm-chip-mint bg-emerald-200 text-slate-900'
                          }`}
                      >
                        {isLocked ? `Locked · ${daysLeft}d left` : 'Unlocked'}
                      </span>
                      <h3 className="dm-heading mt-2 font-cartoon text-lg font-bold text-slate-950">{cap.title}</h3>
                    </div>
                  </div>
                  {canEdit && canManage && (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Delete this time capsule?')) {
                          deleteTimeCapsule(roomId, cap.id)
                        }
                      }}
                      className="dm-delete-btn rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-neutral-500 transition hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600"
                    >
                      Delete
                    </button>
                  )}
                </div>

                {isLocked ? (
                  <div className="space-y-3">
                    <div className="dm-capsule-locked rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50/70 p-4 text-center text-xs text-violet-950">
                      {cap.isGroupPrompt ? (
                        <>
                          Group Ritual · <strong>{cap.contributors?.length || 1}</strong> sealed answer(s) so far.
                        </>
                      ) : (
                        <>
                          Sealed by <strong>{cap.author}</strong> on {cap.createdAt}.
                        </>
                      )}
                      <div className="dm-accent mt-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-violet-700">
                        Unlocks {cap.unlockDate}
                      </div>
                    </div>

                    {cap.isGroupPrompt && canEdit && !alreadyReplied && (
                      <form onSubmit={e => handleGroupReply(e, cap)} className="flex gap-2">
                        <input
                          type="text"
                          className="input py-1.5 text-xs"
                          placeholder="Add your sealed answer (hidden until unlock)…"
                          value={replyDrafts[cap.id] || ''}
                          onChange={e => setReplyDrafts(d => ({ ...d, [cap.id]: e.target.value }))}
                        />
                        <button className="btn whitespace-nowrap px-3.5 py-1.5 text-xs" disabled={!(replyDrafts[cap.id] || '').trim()}>
                          Seal Mine
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {unlockedEntries.length > 0 ? (
                      unlockedEntries.map(entry => (
                        <div
                          key={entry.id}
                          className="dm-capsule-open rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 text-sm leading-relaxed text-neutral-800"
                        >
                          <p className="whitespace-pre-wrap">{entry.content}</p>
                          {entry.author && (
                            <p className="dm-muted mt-1.5 font-mono text-[10px] font-bold text-emerald-800">
                              — {entry.author}
                            </p>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="dm-capsule-open rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 text-sm text-neutral-600">
                        Opening capsule…
                      </p>
                    )}
                    <p className="dm-muted font-mono text-[11px] text-neutral-500">
                      Started by {cap.author} · Unlocked {cap.unlockDate}
                    </p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
