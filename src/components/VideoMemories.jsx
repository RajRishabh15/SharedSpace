import { useEffect, useState } from 'react'
import { addSubItem, deleteSubItem, isSafeHttpUrl, subscribeSubcollection } from '../store'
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

export default function VideoMemories({ roomId, user, canEdit }) {
  const [videos, setVideos] = useState([])
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => subscribeSubcollection(roomId, 'videos', user, setVideos, 'date'), [roomId, user])

  const saveVideo = async e => {
    e.preventDefault()
    if (!canEdit || !url.trim() || busy) return
    if (!isSafeHttpUrl(url)) {
      alert('Please enter a valid http:// or https:// video link.')
      return
    }
    setBusy(true)
    try {
      await addSubItem(roomId, 'videos', user, {
        title: title.trim() || 'Saved Video Memory',
        url: url.trim(),
        note: note.trim(),
        author: user.displayName || user.email,
        date: new Date().toLocaleDateString('en-CA'),
      })
      setTitle('')
      setUrl('')
      setNote('')
    } catch (err) {
      alert(err?.message || 'Unable to save video.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      {canEdit && (
        <form onSubmit={saveVideo} className="glass-surface space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DoodleFilmStrip className="h-7 w-7" />
              <h2 className="text-sm font-bold text-neutral-900 dark:text-white">Add a YouTube Memory</h2>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-400 dark:text-slate-400">Video Collection</span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              className="input"
              placeholder="Video title (e.g. Hostel Karaoke Night)"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <input
              type="url"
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
            <button className="btn whitespace-nowrap px-6" disabled={busy}>
              {busy ? 'Adding…' : 'Add Video'}
            </button>
          </div>
        </form>
      )}

      {videos.length === 0 ? (
        <div className="glass-surface py-14 text-center text-sm text-neutral-500 dark:text-slate-400">
          No video memories saved yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {videos.map(v => {
            const ytId = extractYouTubeId(v.url)
            return (
              <div key={v.id} className="glass-surface space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-lg font-medium text-neutral-950 dark:text-white">{v.title}</h3>
                    <p className="mt-0.5 font-mono text-xs text-neutral-400 dark:text-slate-400">
                      {v.date} · {v.author}
                    </p>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => deleteSubItem(roomId, 'videos', v.id, user)}
                      className="rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[11px] text-neutral-500 transition hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600 dark:border-violet-300/35 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-pink-400/60 dark:hover:bg-pink-950/40 dark:hover:text-pink-300"
                    >
                      Delete
                    </button>
                  )}
                </div>
                {ytId ? (
                  <div className="aspect-video overflow-hidden rounded-2xl border-2 border-slate-900 bg-slate-900 shadow-[0_4px_0_#0f172a]">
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
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary inline-flex px-4 py-2 text-xs"
                  >
                    Open Video Link ↗
                  </a>
                ) : null}
                {v.note && <p className="text-sm leading-relaxed text-neutral-600 dark:text-slate-300">{v.note}</p>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
