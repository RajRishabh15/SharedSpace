import { useEffect, useState } from 'react'
import {
  addSubItem,
  deleteSubItem,
  developFilmRoll,
  subscribeSubcollection,
  uploadRoomImage,
} from '../store'
import { StickerCamera } from './CartoonDoodles'

const MAX_SHOTS = 24

export default function FilmRoll({ room, user, canEdit, isOwner = false }) {
  const [shots, setShots] = useState([])
  const [caption, setCaption] = useState('')
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => subscribeSubcollection(room.id, 'filmRoll', user, setShots, 'createdAt'), [room.id, user])

  const isDeveloped = Boolean(room.filmDeveloped) || shots.length >= MAX_SHOTS
  const remaining = Math.max(0, MAX_SHOTS - shots.length)

  const handleSnap = async e => {
    e.preventDefault()
    if (!canEdit || !file || busy || shots.length >= MAX_SHOTS) return
    setBusy(true)
    setError('')
    try {
      const mediaUrl = await uploadRoomImage(room.id, file)
      await addSubItem(room.id, 'filmRoll', user, {
        mediaUrl,
        caption: caption.trim(),
        shotNumber: shots.length + 1,
        takenAt: new Date().toLocaleDateString('en-CA'),
      })
      setFile(null)
      setCaption('')
      if (shots.length + 1 >= MAX_SHOTS) {
        await developFilmRoll(room.id, user, true)
      }
    } catch (err) {
      setError(err?.message || 'Could not save film shot.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="glass-surface dm-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <StickerCamera className="h-10 w-10 shrink-0" />
            <div>
              <h2 className="dm-heading font-cartoon text-lg font-bold text-slate-950">
                Pass the Camera · Disposable Film Roll
              </h2>
              <p className="dm-muted text-xs font-medium text-slate-500">
                {isDeveloped
                  ? 'Roll developed! Every shot on this reel is now revealed.'
                  : `Photos stay hidden until ${MAX_SHOTS} shots are taken (or the owner develops it early).`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="glass-pill dm-chip-active bg-violet-100 font-mono text-xs text-slate-900">
              {shots.length} / {MAX_SHOTS} exposures
            </span>
            {isOwner && !isDeveloped && shots.length > 0 && (
              <button
                type="button"
                onClick={() => developFilmRoll(room.id, user, true)}
                className="btn px-4 py-1.5 text-xs"
              >
                Develop Roll Now ✨
              </button>
            )}
          </div>
        </div>

        {/* Film Progress Bar */}
        <div className="h-3 w-full overflow-hidden rounded-full border-2 border-slate-900 bg-slate-100">
          <div
            className="h-full bg-gradient-to-r from-sky-300 via-violet-300 to-pink-300 transition-all duration-300"
            style={{ width: `${Math.min(100, (shots.length / MAX_SHOTS) * 100)}%` }}
          />
        </div>

        {canEdit && !isDeveloped && remaining > 0 && (
          <form onSubmit={handleSnap} className="space-y-2.5 border-t-2 border-dashed border-slate-900/15 pt-3.5">
            {error && (
              <div className="rounded-2xl border-2 border-slate-900 bg-pink-100 px-3 py-2 text-xs font-bold text-slate-900">
                {error}
              </div>
            )}
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="dm-chip flex cursor-pointer items-center justify-center rounded-2xl border-2 border-slate-900 bg-sky-100 px-4 py-2 text-xs font-bold text-slate-900 shadow-[0_2px_0_#0f172a] hover:bg-sky-200">
                {file ? `Selected: ${file.name.slice(0, 20)}` : '📷 Choose Photo for Film'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => setFile(e.target.files?.[0] || null)}
                />
              </label>
              <input
                type="text"
                className="input flex-1"
                placeholder="Quick whisper/caption (revealed when developed)…"
                value={caption}
                onChange={e => setCaption(e.target.value)}
              />
              <button className="btn whitespace-nowrap px-5 text-xs" disabled={busy || !file}>
                {busy ? 'Exposing…' : `Snap Shot #${shots.length + 1}`}
              </button>
            </div>
          </form>
        )}
      </div>

      {shots.length === 0 ? (
        <div className="glass-surface dm-muted py-12 text-center text-sm font-semibold text-slate-500">
          Film roll is fresh — snap the first hidden exposure above!
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shots.map((shot, idx) => {
            const canDelete = isOwner || !shot.userId || shot.userId === user.uid
            return (
              <div
                key={shot.id}
                className="glass-surface dm-card space-y-2.5 border-2 border-slate-900 bg-white p-3 shadow-[0_4px_0_#0f172a]"
              >
                <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  <span>FRAME #{String(shot.shotNumber || idx + 1).padStart(2, '0')}</span>
                  {canEdit && canDelete && (
                    <button
                      type="button"
                      onClick={() => deleteSubItem(room.id, 'filmRoll', shot.id, user)}
                      className="text-pink-600 hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </div>

                {isDeveloped ? (
                  <>
                    <div className="overflow-hidden rounded-xl border-2 border-slate-900 bg-slate-950">
                      <img
                        src={shot.mediaUrl}
                        alt={shot.caption || `Frame ${idx + 1}`}
                        className="h-48 w-full object-cover"
                      />
                    </div>
                    {shot.caption && (
                      <p className="dm-heading font-cartoon text-sm font-semibold text-slate-950">{shot.caption}</p>
                    )}
                    <p className="dm-muted font-mono text-[10px] text-slate-500">
                      Shot by {shot.author} · {shot.takenAt}
                    </p>
                  </>
                ) : (
                  <div className="dm-capsule-locked flex h-48 flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-900/40 bg-slate-900/90 p-4 text-center text-white">
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-pink-300">
                      Undeveloped Negative
                    </span>
                    <p className="mt-1.5 text-xs text-slate-300">
                      Taken by <span className="font-bold text-white">{shot.author}</span>
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-slate-400">
                      {remaining} shot(s) left to reveal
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
