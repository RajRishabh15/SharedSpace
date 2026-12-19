import { useEffect, useState } from 'react'
import { addSubItem, deleteSubItem, isSafeHttpUrl, normalizeHttpUrl, subscribeSubcollection } from '../store'
import { DoodleFilmStrip } from './CartoonDoodles'

function extractYouTubeId(rawUrl) {
  try {
    const u = new URL(rawUrl)
    if (u.hostname.includes('youtu.be')) {
      return u.pathname.slice(1).split('/')[0] || null
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.searchParams.get('v')) return u.searchParams.get('v')
      const parts = u.pathname.split('/').filter(Boolean)
      if (['shorts', 'embed'].includes(parts[0]) && parts[1]) return parts[1]
    }
    return null
  } catch {
    return null
  }
}

export default function VideoMemories({ roomId, user, canEdit, isOwner = false }) {
  const [videos, setVideos] = useState([])
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  useEffect(() => subscribeSubcollection(roomId, 'videos', user, setVideos, 'date'), [roomId, user])

  const saveVideo = async e => {
    e.preventDefault()
    if (!canEdit || busy) return
    const normalizedUrl = normalizeHttpUrl(url)
    if (!normalizedUrl || !isSafeHttpUrl(normalizedUrl)) {
      setError('Please enter a valid http:// or https:// video link.')
      return
    }
    setBusy(true)
    setStatus('')
    setError('')
    try {
      await addSubItem(roomId, 'videos', user, {
        title: title.trim() || 'Saved Video Memory',
        url: normalizedUrl,
        note: note.trim(),
        userId: user.uid,
        author: user.displayName || user.email,
        date: new Date().toLocaleDateString('en-CA'),
      })
      setTitle('')
      setUrl('')
      setNote('')
      setStatus('Video memory added!')
    } catch (err) {
      setError(err?.message || 'Unable to save video.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      {canEdit && (
        <form onSubmit={saveVideo} className="glass-surface space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DoodleFilmStrip className="h-7 w-7" />
              <h2 className="dm-heading font-cartoon text-base font-bold text-neutral-900">Add a YouTube Memory</h2>
            </div>
            <span className="glass-pill dm-chip bg-emerald-50 text-[11px] text-slate-700">Video Collection</span>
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
              placeholder="Video title (e.g. Hostel Karaoke Night)"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <input
              type="text"
              required
              className="input"
              placeholder="https://www.youtube.com/watch?v=..."
              value={url}
              onChange={e => setUrl(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              className="input"
              placeholder="Add a memory note about this video..."
              value={note}
              onChange={e => setNote(e.target.value)}
            />
            <button className="btn whitespace-nowrap px-6" disabled={busy || !url.trim()}>
              {busy ? 'Adding…' : 'Add Video'}
            </button>
          </div>
        </form>
      )}

      {videos.length === 0 ? (
        <div className="glass-surface dm-muted py-14 text-center text-sm font-semibold text-neutral-500">
          No video memories saved yet. Add a YouTube link above!
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {videos.map((v, idx) => {
            const ytId = extractYouTubeId(v.url)
            return (
              <div key={v.id} className="glass-surface overflow-hidden p-0">
                {/* Cinema Film Strip Header */}
                <div className="dm-divider flex items-center justify-between border-b-2 border-slate-900 bg-slate-950 px-4 py-2 text-white">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-sky-300">
                    Reel #{String(idx + 1).padStart(2, '0')} · {v.date}
                  </span>
                  {canEdit && (isOwner || !v.userId || v.userId === user.uid) && (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Delete this video memory?')) {
                          deleteSubItem(roomId, 'videos', v.id, user)
                        }
                      }}
                      className="rounded-full border border-white/25 px-2.5 py-0.5 text-[11px] font-semibold text-white/80 transition hover:border-pink-400 hover:text-pink-300"
                    >
                      Delete
                    </button>
                  )}
                </div>

                {ytId ? (
                  <div className="aspect-video bg-black">
                    <iframe
                      title={v.title}
                      src={`https://www.youtube.com/embed/${ytId}`}
                      className="h-full w-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                ) : isSafeHttpUrl(v.url) ? (
                  <div className="p-4">
                    <a
                      href={v.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary inline-flex px-4 py-2 text-xs"
                    >
                      Open Video Link ↗
                    </a>
                  </div>
                ) : null}

                <div className="space-y-1.5 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="dm-heading font-cartoon text-lg font-bold text-neutral-950">{v.title}</h3>
                    <span className="dm-muted font-mono text-[11px] font-semibold text-neutral-400">{v.author}</span>
                  </div>
                  {v.note && <p className="dm-body text-sm font-medium leading-relaxed text-neutral-600">{v.note}</p>}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
