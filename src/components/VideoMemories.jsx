import { useEffect, useState } from 'react'
import { addSubItem, deleteSubItem, subscribeSubcollection } from '../store'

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

  useEffect(() => subscribeSubcollection(roomId, 'videos', user, setVideos, 'date'), [roomId, user])

  const saveVideo = async e => {
    e.preventDefault()
    if (!canEdit || !url.trim()) return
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
  }

  return (
    <div className="space-y-6">
      {canEdit && (
        <form onSubmit={saveVideo} className="card space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-700">Add a YouTube Video Memory</h2>
            <p className="text-xs text-slate-400">
              First coding tutorial, funny hostel video, or trip vlog — embedded right in your room
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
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
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              className="input"
              placeholder="Add a memory note about this video..."
              value={note}
              onChange={e => setNote(e.target.value)}
            />
            <button className="btn whitespace-nowrap">Add Video</button>
          </div>
        </form>
      )}

      {videos.length === 0 ? (
        <div className="card py-12 text-center text-slate-500">
          No video memories saved yet. Paste a YouTube link above!
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {videos.map(v => {
            const ytId = extractYouTubeId(v.url)
            return (
              <div key={v.id} className="card space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900">{v.title}</h3>
                    <p className="text-xs text-slate-400">
                      {v.date} · {v.author}
                    </p>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => deleteSubItem(roomId, 'videos', v.id, user)}
                      className="text-xs text-slate-400 hover:text-rose-600"
                    >
                      Delete
                    </button>
                  )}
                </div>
                {ytId ? (
                  <div className="aspect-video overflow-hidden rounded-xl bg-slate-900">
                    <iframe
                      title={v.title}
                      src={`https://www.youtube.com/embed/${ytId}`}
                      className="h-full w-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600 hover:underline"
                  >
                    Open Video Link ↗
                  </a>
                )}
                {v.note && <p className="text-sm text-slate-600">{v.note}</p>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
