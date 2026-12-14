import { useEffect, useState } from 'react'
import { addSubItem, deleteSubItem, isSafeHttpUrl, subscribeSubcollection } from '../store'
import { StickerCassette, DoodleMusicNote } from './CartoonDoodles'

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
  const [busy, setBusy] = useState(false)

  useEffect(() => subscribeSubcollection(roomId, 'music', user, setSongs, 'date'), [roomId, user])

  const saveSong = async e => {
    e.preventDefault()
    if (!canEdit || !url.trim() || busy) return
    if (!isSafeHttpUrl(url)) {
      alert('Please enter a valid http:// or https:// music link.')
      return
    }
    setBusy(true)
    try {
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
    } catch (err) {
      alert(err?.message || 'Unable to save song.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      {canEdit && (
        <form onSubmit={saveSong} className="glass-surface space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DoodleMusicNote className="h-6 w-6" />
              <h2 className="dm-heading text-sm font-bold text-neutral-900">Save a Song Memory</h2>
            </div>
            <span className="dm-muted font-mono text-[11px] uppercase tracking-wider text-neutral-400">Spotify · Apple · YT Music</span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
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
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              className="input"
              placeholder="What moment does this song bring back?"
              value={note}
              onChange={e => setNote(e.target.value)}
            />
            <button className="btn whitespace-nowrap px-6" disabled={busy}>
              {busy ? 'Saving…' : 'Save Song'}
            </button>
          </div>
        </form>
      )}

      {songs.length === 0 ? (
        <div className="glass-surface dm-muted py-14 text-center text-sm text-neutral-500">
          No music memories yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {songs.map(song => {
            const embedUrl = getSpotifyEmbedUrl(song.url)
            return (
              <div key={song.id} className="glass-surface flex flex-col justify-between gap-3.5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <StickerCassette className="h-10 w-10 shrink-0" />
                      <div>
                        <span className="glass-pill dm-chip-pink bg-pink-200 text-slate-900">{song.platform}</span>
                        <h3 className="dm-heading mt-2 font-cartoon text-lg font-bold text-slate-950">{song.title}</h3>
                      </div>
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => deleteSubItem(roomId, 'music', song.id, user)}
                        className="dm-delete-btn rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[11px] text-neutral-500 transition hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  {song.note && (
                    <p className="dm-card rounded-2xl border border-sky-200/80 bg-sky-50/70 px-3.5 py-2.5 text-sm italic text-neutral-700">
                      &ldquo;{song.note}&rdquo;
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
                      className="dm-border-soft rounded-2xl border border-neutral-200"
                    />
                  )}
                </div>
                <div className="dm-muted flex items-center justify-between text-xs text-neutral-500">
                  <span>{song.author}</span>
                  {isSafeHttpUrl(song.url) && (
                    <a
                      href={song.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary px-3.5 py-1 text-xs"
                    >
                      Open ↗
                    </a>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
