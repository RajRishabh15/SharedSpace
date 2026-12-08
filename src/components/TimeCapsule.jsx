import { useEffect, useState } from 'react'
import { addSubItem, deleteSubItem, subscribeSubcollection } from '../store'

function getDaysRemaining(unlockDate) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(`${unlockDate}T00:00:00`)
  const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24))
  return diff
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
        <form onSubmit={sealCapsule} className="card space-y-3 border-amber-200 bg-gradient-to-br from-white to-amber-50/50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-800">⏳ Seal a New Time Capsule</h2>
              <p className="text-xs text-slate-500">Nobody can read the message until the unlock date arrives.</p>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              className="input"
              placeholder="Title (e.g. Message for Future Us)"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <div className="flex items-center gap-2">
              <label className="whitespace-nowrap text-xs font-medium text-slate-600" htmlFor="unlock-date">
                Unlock on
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
            className="input min-h-[84px]"
            required
            placeholder="Write something to your future selves..."
            value={content}
            onChange={e => setContent(e.target.value)}
          />
          <button className="btn">Seal Time Capsule</button>
        </form>
      )}

      {capsules.length === 0 ? (
        <div className="card py-12 text-center text-slate-500">
          No time capsules sealed yet. Write a letter to the future!
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {capsules.map(cap => {
            const daysLeft = getDaysRemaining(cap.unlockDate)
            const isLocked = daysLeft > 0
            return (
              <div
                key={cap.id}
                className={`card space-y-3 ${
                  isLocked
                    ? 'border-amber-200 bg-gradient-to-br from-amber-50/70 to-white'
                    : 'border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isLocked ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isLocked ? `🔒 Locked · ${daysLeft} day(s) left` : '🔓 Unlocked'}
                    </span>
                    <h3 className="mt-1.5 font-bold text-slate-900">{cap.title}</h3>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => deleteSubItem(roomId, 'capsules', cap.id, user)}
                      className="text-xs text-slate-400 hover:text-rose-600"
                    >
                      Delete
                    </button>
                  )}
                </div>

                {isLocked ? (
                  <div className="rounded-xl border border-dashed border-amber-300 bg-white/80 p-4 text-center text-sm text-amber-900">
                    Sealed by <strong>{cap.author}</strong> on {cap.createdAt}.
                    <div className="mt-1 text-xs text-amber-700">Unlocks on {cap.unlockDate}</div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="whitespace-pre-wrap rounded-xl bg-white/80 p-3 text-sm text-slate-800">
                      {cap.content}
                    </p>
                    <p className="text-xs text-slate-500">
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
