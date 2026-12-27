import { useEffect, useState } from 'react'
import { addSubItem, deleteSubItem, subscribeSubcollection } from '../store'
import { DoodleSparkles } from './CartoonDoodles'

const THREAD_COLORS = [
  { id: 'sky', label: 'Sky Yarn', pill: 'bg-sky-100 border-sky-400 text-sky-900', line: '#38bdf8' },
  { id: 'pink', label: 'Pink Yarn', pill: 'bg-pink-100 border-pink-400 text-pink-900', line: '#f472b6' },
  { id: 'mint', label: 'Mint Yarn', pill: 'bg-emerald-100 border-emerald-400 text-emerald-900', line: '#34d399' },
  { id: 'violet', label: 'Lavender Yarn', pill: 'bg-violet-100 border-violet-400 text-violet-900', line: '#a78bfa' },
]

export default function MemoryThreads({ roomId, user, canEdit, isOwner = false }) {
  const [threads, setThreads] = useState([])
  const [memories, setMemories] = useState([])
  const [songs, setSongs] = useState([])
  const [videos, setVideos] = useState([])
  const [title, setTitle] = useState('')
  const [colorId, setColorId] = useState('violet')
  const [selectedMemoryId, setSelectedMemoryId] = useState('')
  const [selectedSongId, setSelectedSongId] = useState('')
  const [selectedVideoId, setSelectedVideoId] = useState('')
  const [storyNote, setStoryNote] = useState('')

  useEffect(() => subscribeSubcollection(roomId, 'threads', user, setThreads, 'createdAt'), [roomId, user])
  useEffect(() => subscribeSubcollection(roomId, 'memories', user, setMemories, 'date'), [roomId, user])
  useEffect(() => subscribeSubcollection(roomId, 'music', user, setSongs, 'createdAt'), [roomId, user])
  useEffect(() => subscribeSubcollection(roomId, 'videos', user, setVideos, 'createdAt'), [roomId, user])

  const createThread = async e => {
    e.preventDefault()
    if (!canEdit || !title.trim()) return
    const mem = memories.find(m => m.id === selectedMemoryId)
    const song = songs.find(s => s.id === selectedSongId)
    const vid = videos.find(v => v.id === selectedVideoId)

    const links = []
    if (mem) links.push({ kind: 'Photo / Memory', label: mem.text?.slice(0, 48) || mem.date || 'Memory', mediaUrl: mem.mediaUrl || '' })
    if (song) links.push({ kind: 'Song', label: song.title || song.url, url: song.url || '' })
    if (vid) links.push({ kind: 'Video', label: vid.title || vid.url, url: vid.url || '' })

    if (links.length === 0) return

    await addSubItem(roomId, 'threads', user, {
      title: title.trim(),
      colorId,
      note: storyNote.trim(),
      links,
    })
    setTitle('')
    setStoryNote('')
    setSelectedMemoryId('')
    setSelectedSongId('')
    setSelectedVideoId('')
  }

  return (
    <div className="space-y-5">
      {canEdit && (
        <form onSubmit={createThread} className="glass-surface dm-card space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="dm-heading font-cartoon text-base font-bold text-slate-950">
                Memory Threads · Connect Moments
              </h2>
              <p className="dm-muted text-xs font-medium text-slate-500">
                Tie a photo, a song, and a video together into one story thread.
              </p>
            </div>
            <DoodleSparkles className="h-7 w-7" />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              required
              className="input"
              placeholder="Thread title (e.g. Night 2 at Anjuna)"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {THREAD_COLORS.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColorId(c.id)}
                  className={`rounded-full border-2 px-3 py-1 text-[11px] font-bold transition ${
                    colorId === c.id ? `${c.pill} border-slate-950 shadow-[0_2px_0_#0f172a]` : 'dm-chip border-slate-300 bg-white text-slate-600'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            <select
              className="input text-xs"
              value={selectedMemoryId}
              onChange={e => setSelectedMemoryId(e.target.value)}
            >
              <option value="">+ Link a Memory / Photo</option>
              {memories.map(m => (
                <option key={m.id} value={m.id}>
                  {(m.text || m.location || m.date || 'Memory').slice(0, 42)}
                </option>
              ))}
            </select>

            <select
              className="input text-xs"
              value={selectedSongId}
              onChange={e => setSelectedSongId(e.target.value)}
            >
              <option value="">+ Link a Song</option>
              {songs.map(s => (
                <option key={s.id} value={s.id}>
                  {(s.title || s.url || 'Song').slice(0, 42)}
                </option>
              ))}
            </select>

            <select
              className="input text-xs"
              value={selectedVideoId}
              onChange={e => setSelectedVideoId(e.target.value)}
            >
              <option value="">+ Link a Video</option>
              {videos.map(v => (
                <option key={v.id} value={v.id}>
                  {(v.title || v.url || 'Video').slice(0, 42)}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            className="input text-xs"
            placeholder="Why are these connected? (optional story note)"
            value={storyNote}
            onChange={e => setStoryNote(e.target.value)}
          />

          <button
            className="btn px-6 text-xs"
            disabled={!title.trim() || (!selectedMemoryId && !selectedSongId && !selectedVideoId)}
          >
            Tie Story Thread 🧵
          </button>
        </form>
      )}

      {threads.length === 0 ? (
        <div className="glass-surface dm-muted py-12 text-center text-sm font-semibold text-slate-500">
          No memory threads yet. Link a photo and a song above to weave your first story!
        </div>
      ) : (
        <div className="space-y-4">
          {threads.map(th => {
            const theme = THREAD_COLORS.find(c => c.id === th.colorId) || THREAD_COLORS[3]
            const canDelete = isOwner || !th.userId || th.userId === user.uid
            return (
              <div key={th.id} className="glass-surface dm-card space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className={`inline-flex rounded-full border-2 px-2.5 py-0.5 text-[10px] font-bold ${theme.pill}`}>
                      Story Thread
                    </span>
                    <h3 className="dm-heading mt-1.5 font-cartoon text-lg font-bold text-slate-950">{th.title}</h3>
                    {th.note && <p className="dm-body mt-0.5 text-xs font-medium text-slate-600">{th.note}</p>}
                  </div>
                  {canEdit && canDelete && (
                    <button
                      type="button"
                      onClick={() => deleteSubItem(roomId, 'threads', th.id, user)}
                      className="dm-delete-btn rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-neutral-500 hover:border-pink-300 hover:text-pink-600"
                    >
                      Delete
                    </button>
                  )}
                </div>

                {/* Connected Cards with Yarn Line */}
                <div className="relative flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                  {(th.links || []).map((lnk, idx) => (
                    <div key={idx} className="relative flex flex-1 items-center gap-2">
                      {idx > 0 && (
                        <div
                          aria-hidden="true"
                          className="hidden h-1 w-6 shrink-0 rounded-full sm:block"
                          style={{ backgroundColor: theme.line }}
                        />
                      )}
                      <div className="dm-chip flex flex-1 items-center gap-2.5 rounded-2xl border-2 border-slate-900 bg-white p-2.5 shadow-[0_3px_0_#0f172a]">
                        {lnk.mediaUrl && (
                          <img src={lnk.mediaUrl} alt="" className="h-11 w-11 shrink-0 rounded-xl border border-slate-900 object-cover" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-violet-700">
                            {lnk.kind}
                          </p>
                          <p className="dm-heading truncate text-xs font-bold text-slate-900">{lnk.label}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
