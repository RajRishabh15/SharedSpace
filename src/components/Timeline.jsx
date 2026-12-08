import { useEffect, useState } from 'react'
import { addSubItem, deleteSubItem, subscribeSubcollection, updateSubItem, uploadRoomImage } from '../store'

const REACTIONS = ['❤️', '😂', '🥹', '🔥']

export default function Timeline({ roomId, user, canEdit }) {
  const [items, setItems] = useState([])
  const [text, setText] = useState('')
  const [file, setFile] = useState(null)
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA'))
  const [busy, setBusy] = useState(false)
  const [commentDrafts, setCommentDrafts] = useState({})

  useEffect(() => subscribeSubcollection(roomId, 'memories', user, setItems, 'date'), [roomId, user])

  const save = async e => {
    e.preventDefault()
    if (!canEdit || (!text.trim() && !file)) return
    setBusy(true)
    try {
      const mediaUrl = await uploadRoomImage(roomId, user, file)
      await addSubItem(roomId, 'memories', user, {
        text: text.trim(),
        mediaUrl,
        date,
        userId: user.uid,
        author: user.displayName || user.email,
        reactions: {},
        comments: [],
      })
      setText('')
      setFile(null)
      e.target.reset()
    } catch (err) {
      alert(err.message)
    } finally {
      setBusy(false)
    }
  }

  const toggleReaction = async (item, emoji) => {
    const reactions = { ...(item.reactions || {}) }
    reactions[emoji] = (reactions[emoji] || 0) + 1
    await updateSubItem(roomId, 'memories', item.id, user, { reactions })
  }

  const addComment = async (e, item) => {
    e.preventDefault()
    const draft = (commentDrafts[item.id] || '').trim()
    if (!canEdit || !draft) return
    const nextComments = [
      ...(item.comments || []),
      {
        id: crypto.randomUUID().slice(0, 8),
        author: user.displayName || user.email,
        text: draft,
        createdAt: new Date().toISOString(),
      },
    ]
    await updateSubItem(roomId, 'memories', item.id, user, { comments: nextComments })
    setCommentDrafts(prev => ({ ...prev, [item.id]: '' }))
  }

  return (
    <div className="space-y-6">
      {canEdit && (
        <form onSubmit={save} className="glass-surface space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-white/90">Add to Timeline</h2>
            <span className="font-mono text-[11px] uppercase tracking-wider text-white/45">Photo &amp; Note</span>
          </div>
          <textarea
            className="input min-h-[88px]"
            placeholder="Write what happened..."
            value={text}
            onChange={e => setText(e.target.value)}
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="file"
              accept="image/*"
              className="text-xs text-white/60 file:mr-3 file:cursor-pointer file:rounded-full file:border file:border-white/20 file:bg-white/10 file:px-3.5 file:py-1.5 file:text-xs file:font-medium file:text-white hover:file:bg-white/20"
              onChange={e => setFile(e.target.files?.[0] || null)}
            />
            <div className="flex flex-1 gap-2 sm:justify-end">
              <input
                type="date"
                required
                className="input sm:w-44"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
              <button className="btn whitespace-nowrap px-6" disabled={busy}>
                {busy ? 'Saving…' : 'Post Memory'}
              </button>
            </div>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="glass-surface py-14 text-center text-sm text-white/60">
          No memories on this timeline yet.
        </div>
      ) : (
        <div className="space-y-6 border-l border-white/15 pl-6">
          {items.map((m, i) => {
            const year = (m.date || '').slice(0, 4)
            const prevYear = (items[i - 1]?.date || '').slice(0, 4)
            return (
              <div key={m.id} className="relative">
                {year && year !== prevYear && (
                  <div className="mb-3 -ml-10 flex items-center">
                    <span className="glass-pill border-cyan-200/35 bg-cyan-400/15 px-3.5 py-1 font-mono text-xs font-semibold text-cyan-100">
                      {year}
                    </span>
                  </div>
                )}
                <article className="glass-surface space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-mono text-xs text-white/50">
                      {m.date} · <span className="text-white/80">{m.author}</span>
                    </p>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => deleteSubItem(roomId, 'memories', m.id, user)}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-white/55 transition hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  {m.text && <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/90">{m.text}</p>}
                  {m.mediaUrl && (
                    <img
                      src={m.mediaUrl}
                      alt={m.text || 'memory'}
                      className="max-h-96 w-full rounded-2xl border border-white/10 object-cover"
                    />
                  )}

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {REACTIONS.map(emoji => {
                      const count = m.reactions?.[emoji] || 0
                      return (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => toggleReaction(m, emoji)}
                          className={`rounded-full border px-3 py-1 text-xs backdrop-blur-xl transition ${
                            count > 0
                              ? 'border-cyan-200/35 bg-cyan-400/15 text-white'
                              : 'border-white/15 bg-white/[0.05] text-white/65 hover:border-white/30 hover:bg-white/10'
                          }`}
                        >
                          {emoji} {count > 0 ? count : ''}
                        </button>
                      )
                    })}
                  </div>

                  {(m.comments?.length > 0 || canEdit) && (
                    <div className="space-y-2 border-t border-white/10 pt-3">
                      {m.comments?.map(c => (
                        <div key={c.id} className="rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs">
                          <span className="font-medium text-cyan-200/90">{c.author}: </span>
                          <span className="text-white/80">{c.text}</span>
                        </div>
                      ))}
                      {canEdit && (
                        <form onSubmit={e => addComment(e, m)} className="flex gap-2">
                          <input
                            className="input py-1.5 text-xs"
                            placeholder="Write a comment…"
                            value={commentDrafts[m.id] || ''}
                            onChange={e => setCommentDrafts(prev => ({ ...prev, [m.id]: e.target.value }))}
                          />
                          <button className="btn-secondary px-4 py-1.5 text-xs">Reply</button>
                        </form>
                      )}
                    </div>
                  )}
                </article>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
