import { useEffect, useState } from 'react'
import { addSubItem, deleteSubItem, subscribeSubcollection } from '../store'

function getDaysRemaining(unlockDate) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(`${unlockDate}T00:00:00`)
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24))
}

export default function TimeCapsule({ roomId, user, canEdit }) {
  const [capsules, setCapsules] = useState([])
  const [title, setTitle] = useState('')
  const [unlockDate, setUnlockDate] = useState('2028-01-01')
  const [content, setContent] = useState('')

  useEffect(() => subscribeSubcollection(roomId, 'capsules', user, setCapsules, 'unlockDate'), [roomId, user])

  const sealCapsule = async e => {
    e.preventDefault()
    if (!canEdit || !content.trim() || !unlockDate) return
    await addSubItem(roomId, 'capsules', user, {
      title: title.trim() || 'Message for Future Us',
      unlockDate,
      content: content.trim(),
      author: user.displayName || user.email,
      createdAt: new Date().toLocaleDateString('en-CA'),
    })
    setTitle('')
    setContent('')
  }

  return (
    <div className="space-y-6">
      {canEdit && (
        <form onSubmit={sealCapsule} className="glass-surface space-y-3 border-fuchsia-300/20">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium text-white/90">Seal a Time Capsule</h2>
              <p className="text-xs text-white/50">Locked to every member until the unlock date arrives.</p>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-fuchsia-200/80">Encrypted by Date</span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              className="input"
              placeholder="Title (e.g. Message for Future Us)"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <div className="flex items-center gap-2.5">
              <label className="whitespace-nowrap font-mono text-xs text-white/60" htmlFor="unlock-date">
                Unlock
              </label>
              <input
                id="unlock-date"
                type="date"
                required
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
          <button className="btn px-6">Seal Time Capsule</button>
        </form>
      )}

      {capsules.length === 0 ? (
        <div className="glass-surface py-14 text-center text-sm text-white/60">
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
                className={`glass-surface space-y-3.5 ${
                  isLocked ? 'border-amber-300/25' : 'border-emerald-300/25'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`glass-pill ${
                        isLocked
                          ? 'border-amber-300/35 bg-amber-400/10 text-amber-200'
                          : 'border-emerald-300/35 bg-emerald-400/10 text-emerald-200'
                      }`}
                    >
                      {isLocked ? `Locked · ${daysLeft}d left` : 'Unlocked'}
                    </span>
                    <h3 className="mt-2 text-base font-medium text-white">{cap.title}</h3>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => deleteSubItem(roomId, 'capsules', cap.id, user)}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-white/55 transition hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200"
                    >
                      Delete
                    </button>
                  )}
                </div>

                {isLocked ? (
                  <div className="rounded-2xl border border-dashed border-amber-300/30 bg-white/[0.03] p-5 text-center text-xs text-amber-100/80">
                    Sealed by <strong className="text-white">{cap.author}</strong> on {cap.createdAt}.
                    <div className="mt-1.5 font-mono text-[11px] uppercase tracking-wider text-amber-200">
                      Unlocks {cap.unlockDate}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="whitespace-pre-wrap rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-sm leading-relaxed text-white/90">
                      {cap.content}
                    </p>
                    <p className="font-mono text-[11px] text-white/50">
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
