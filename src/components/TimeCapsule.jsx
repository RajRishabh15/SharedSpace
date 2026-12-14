import { useEffect, useState } from 'react'
import { addSubItem, deleteSubItem, subscribeSubcollection } from '../store'
import { StickerCapsule } from './CartoonDoodles'

function getDaysRemaining(unlockDate) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(`${unlockDate}T00:00:00`)
  if (Number.isNaN(target.getTime())) return 0
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24))
}

export default function TimeCapsule({ roomId, user, canEdit }) {
  const [capsules, setCapsules] = useState([])
  const [title, setTitle] = useState('')
  const [unlockDate, setUnlockDate] = useState('2028-01-01')
  const [content, setContent] = useState('')
  const [busy, setBusy] = useState(false)
  const todayStr = new Date().toLocaleDateString('en-CA')

  useEffect(() => subscribeSubcollection(roomId, 'capsules', user, setCapsules, 'unlockDate'), [roomId, user])

  const sealCapsule = async e => {
    e.preventDefault()
    if (!canEdit || !content.trim() || !unlockDate || busy) return
    setBusy(true)
    try {
      await addSubItem(roomId, 'capsules', user, {
        title: title.trim() || 'Message for Future Us',
        unlockDate,
        content: content.trim(),
        author: user.displayName || user.email,
        createdAt: new Date().toLocaleDateString('en-CA'),
      })
      setTitle('')
      setContent('')
    } catch (err) {
      alert(err?.message || 'Unable to seal capsule.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      {canEdit && (
        <form onSubmit={sealCapsule} className="glass-surface space-y-3 border-violet-200/80 dark:border-violet-300/40">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium text-neutral-900 dark:text-white">Seal a Time Capsule</h2>
              <p className="text-xs text-neutral-500 dark:text-slate-400">Locked to every member until the unlock date arrives.</p>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-violet-700 dark:text-violet-300">Sealed by Date</span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              className="input"
              placeholder="Title (e.g. Message for Future Us)"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <div className="flex items-center gap-2.5">
              <label className="whitespace-nowrap font-mono text-xs text-neutral-600 dark:text-slate-300" htmlFor="unlock-date">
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
            placeholder="Write something to your future selves..."
            value={content}
            onChange={e => setContent(e.target.value)}
          />
          <button className="btn px-6" disabled={busy}>
            {busy ? 'Sealing…' : 'Seal Time Capsule'}
          </button>
        </form>
      )}

      {capsules.length === 0 ? (
        <div className="glass-surface py-14 text-center text-sm text-neutral-500 dark:text-slate-400">
          No time capsules sealed yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {capsules.map(cap => {
            const daysLeft = getDaysRemaining(cap.unlockDate)
            const isLocked = daysLeft > 0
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
                        className={`glass-pill ${isLocked
                          ? 'bg-violet-200 text-slate-900 dark:bg-violet-500/35 dark:text-violet-100'
                          : 'bg-emerald-200 text-slate-900 dark:bg-emerald-500/30 dark:text-emerald-100'
                          }`}
                      >
                        {isLocked ? `Locked · ${daysLeft}d left` : 'Unlocked'}
                      </span>
                      <h3 className="mt-2 font-cartoon text-lg font-bold text-slate-950 dark:text-white">{cap.title}</h3>
                    </div>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => deleteSubItem(roomId, 'capsules', cap.id, user)}
                      className="rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[11px] text-neutral-500 transition hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600 dark:border-violet-300/35 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-pink-400/60 dark:hover:bg-pink-950/40 dark:hover:text-pink-300"
                    >
                      Delete
                    </button>
                  )}
                </div>

                {isLocked ? (
                  <div className="rounded-2xl border border-dashed border-violet-300 bg-violet-50/70 p-5 text-center text-xs text-violet-950 dark:border-violet-400/50 dark:bg-violet-950/40 dark:text-violet-100">
                    Sealed by <strong>{cap.author}</strong> on {cap.createdAt}.
                    <div className="mt-1.5 font-mono text-[11px] uppercase tracking-wider text-violet-700 dark:text-violet-300">
                      Unlocks {cap.unlockDate}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="whitespace-pre-wrap rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 text-sm leading-relaxed text-neutral-800 dark:border-emerald-400/40 dark:bg-emerald-950/35 dark:text-emerald-100">
                      {cap.content}
                    </p>
                    <p className="font-mono text-[11px] text-neutral-500 dark:text-slate-400">
                      Sealed by {cap.author} · Unlocked {cap.unlockDate}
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
