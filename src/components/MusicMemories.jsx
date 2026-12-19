import { useEffect, useState } from 'react'
import { addSubItem, deleteSubItem, isSafeHttpUrl, normalizeHttpUrl, subscribeSubcollection } from '../store'
import { DoodleMusicNote, StickerCassette } from './CartoonDoodles'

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

export default function MusicMemories({ roomId, user, canEdit, isOwner = false }) {
  const [songs, setSongs] = useState([])
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  useEffect(() => subscribeSubcollection(roomId, 'music', user, setSongs, 'date'), [roomId, user])

  const saveSong = async e => {
    e.preventDefault()
    if (!canEdit || busy) return
    const normalizedUrl = normalizeHttpUrl(url)
    if (!normalizedUrl || !isSafeHttpUrl(normalizedUrl)) {
      setError('Please enter a valid http:// or https:// music link.')
      return
    }
    setBusy(true)
    setStatus('')
    setError('')
    try {
      await addSubItem(roomId, 'music', user, {
        title: title.trim() || 'Shared Track',
        url: normalizedUrl,
        platform: detectPlatform(normalizedUrl),
        note: note.trim(),
        userId: user.uid,
        author: user.displayName || user.email,
        date: new Date().toLocaleDateString('en-CA'),
      })
      setTitle('')
      setUrl('')
      setNote('')
      setStatus('Song memory saved!')
    } catch (err) {
      setError(err?.message || 'Unable to save song.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      {canEdit && (
        <form onSubmit={saveSong} className="glass-surface space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DoodleMusicNote className="h-6 w-6" />
              <h2 className="dm-heading font-cartoon text-base font-bold text-neutral-900">Save a Song Memory</h2>
            </div>
            <span className="glass-pill dm-chip bg-pink-50 text-[11px] text-slate-700">Spotify · Apple · YT Music</span>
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
              placeholder="Song & Artist (e.g. Ilahi — Arijit Singh)"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <input
              type="text"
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
            <button className="btn whitespace-nowrap px-6" disabled={busy || !url.trim()}>
              {busy ? 'Saving…' : 'Save Song'}
            </button>
          </div>
        </form>
      )}

      {songs.length === 0 ? (
        <div className="glass-surface dm-muted py-14 text-center text-sm font-semibold text-neutral-500">
          No music memories yet. Save your first soundtrack link above!
        </div>
      ) : (
        <div className="space-y-3.5">
          {songs.map((song, idx) => {
            const embedUrl = getSpotifyEmbedUrl(song.url)
            return (
              <div key={song.id} className="glass-surface flex flex-col gap-3.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <span className="dm-chip flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-slate-900 bg-gradient-to-br from-pink-200 to-violet-200 font-mono text-xs font-extrabold text-slate-900 shadow-[0_2px_0_#0f172a]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <StickerCassette className="h-10 w-10 shrink-0" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="glass-pill dm-chip-pink bg-pink-200 py-0.5 text-[10px] text-slate-900">
                          {song.platform}
                        </span>
                        <span className="dm-muted font-mono text-[11px] font-semibold text-slate-500">
                          {song.date} · {song.author}
                        </span>
                      </div>
                      <h3 className="dm-heading mt-1 font-cartoon text-lg font-bold text-slate-950">{song.title}</h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isSafeHttpUrl(song.url) && (
                      <a
                        href={song.url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary px-3.5 py-1 text-xs"
                      >
                        Play ↗
                      </a>
                    )}
                    {canEdit && (isOwner || !song.userId || song.userId === user.uid) && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('Delete this song memory?')) {
                            deleteSubItem(roomId, 'music', song.id, user)
                          }
                        }}
                        className="dm-delete-btn rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-neutral-500 transition hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600"
                      >
                        Delete
                      </button>
                    )}
                  </div>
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
            )
          })}
        </div>
      )}
    </div>
  )
}
