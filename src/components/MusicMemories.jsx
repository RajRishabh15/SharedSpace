import { useEffect, useState } from 'react'
import { addSubItem, deleteSubItem, subscribeSubcollection } from '../store'

function getSpotifyEmbedUrl(rawUrl) {
  try {
    const u = new URL(rawUrl)
    if (!u.hostname.includes('spotify.com')) return null
    const parts = u.pathname.split('/').filter(Boolean)
    if (parts.length >= 2 && ['track', 'album', 'playlist'].includes(parts[0])) {
      return `https://open.spotify.com/embed/${parts[0]}/${parts[1]}`
    }
    return null
  } catch {
    return null
  }
}

function detectPlatform(url) {
  const lower = url.toLowerCase()
  if (lower.includes('spotify.com')) return 'Spotify'
  if (lower.includes('music.apple.com')) return 'Apple Music'
  if (lower.includes('music.youtube.com') || lower.includes('youtube.com') || lower.includes('youtu.be')) return 'YouTube Music'
  return 'Music Link'
}

export default function MusicMemories({ roomId, user, canEdit }) {
  const [songs, setSongs] = useState([])
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [note, setNote] = useState('')

  useEffect(() => subscribeSubcollection(roomId, 'music', user, setSongs, 'date'), [roomId, user])

  const saveSong = async e => {
    e.preventDefault()
    if (!canEdit || !url.trim()) return
    await addSubItem(roomId, 'music', user, {
      title: title.trim() || 'Shared Track',
      url: url.trim(),
      platform: detectPlatform(url),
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
        <form onSubmit={saveSong} className="card space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-700">Save a Song Memory</h2>
            <p className="text-xs text-slate-400">Paste a Spotify, Apple Music, or YouTube Music link</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              className="input"
              placeholder="Song & Artist (e.g. Ilahi — Arijit Singh)"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <input
              type="url"
              required
              className="input"
              placeholder="https://open.spotify.com/track/..."
              value={url}
              onChange={e => setUrl(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              className="input"
              placeholder="Why does this song matter? e.g. 'This song reminds me of our road trip.'"
              value={note}
              onChange={e => setNote(e.target.value)}
            />
            <button className="btn whitespace-nowrap">Save Song</button>
          </div>
        </form>
      )}

      {songs.length === 0 ? (
        <div className="card py-12 text-center text-slate-500">
          No music memories yet. Add the soundtrack of this room!
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {songs.map(song => {
            const embedUrl = getSpotifyEmbedUrl(song.url)
            return (
              <div key={song.id} className="card flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                        🎵 {song.platform}
                      </span>
                      <h3 className="mt-1 font-bold text-slate-900">{song.title}</h3>
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => deleteSubItem(roomId, 'music', song.id, user)}
                        className="text-xs text-slate-400 hover:text-rose-600"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  {song.note && (
                    <p className="rounded-xl bg-amber-50/70 px-3 py-2 text-sm italic text-slate-700">
                      “{song.note}”
                    </p>
                  )}
                  {embedUrl && (
                    <iframe
                      title={song.title}
                      src={embedUrl}
                      width="100%"
                      height="152"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      className="rounded-xl border-0"
                    />
                  )}
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Added by {song.author}</span>
                  <a
                    href={song.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-rose-600 hover:underline"
                  >
                    Open in {song.platform} ↗
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
