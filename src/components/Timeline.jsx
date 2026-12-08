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
        <form onSubmit={save} className="card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700">Add a Memory</h2>
            <span className="text-xs text-slate-400">Photos, stories & milestones</span>
          </div>
          <textarea
            className="input min-h-[84px]"
            placeholder="Remember this trip? Write what happened..."
            value={text}
            onChange={e => setText(e.target.value)}
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="file"
              accept="image/*"
              className="text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-rose-50 file:px-3 file:py-1.5 file:font-medium file:text-rose-600 hover:file:bg-rose-100"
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
              <button className="btn whitespace-nowrap" disabled={busy}>
                {busy ? 'Saving…' : 'Post Memory'}
              </button>
            </div>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="card py-12 text-center text-slate-500">
          No memories on this timeline yet. Share the first moment above!
        </div>
      ) : (
        <div className="space-y-5 border-l-2 border-rose-300 pl-5">
          {items.map((m, i) => {
            const year = (m.date || '').slice(0, 4)
            const prevYear = (items[i - 1]?.date || '').slice(0, 4)
            return (
              <div key={m.id} className="relative">
                {year && year !== prevYear && (
                  <div className="mb-3 -ml-8 flex items-center gap-2">
                    <span className="rounded-full bg-rose-500 px-3 py-0.5 text-xs font-bold text-white shadow-sm">
                      {year}
                    </span>
                  </div>
                )}
                <article className="card space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-medium text-slate-400">
                      {m.date} · <span className="text-slate-600">{m.author}</span>
                    </p>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => deleteSubItem(roomId, 'memories', m.id, user)}
                        className="text-xs text-slate-400 hover:text-rose-600"
                        title="Delete memory"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  {m.text && <p className="whitespace-pre-wrap text-slate-800">{m.text}</p>}
                  {m.mediaUrl && (
                    <img
                      src={m.mediaUrl}
                      alt={m.text || 'memory'}
                      className="max-h-96 w-full rounded-xl object-cover"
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
                          className={`rounded-full border px-2.5 py-0.5 text-xs transition ${
                            count > 0
                              ? 'border-rose-200 bg-rose-50 text-rose-700'
                              : 'border-slate-200 bg-white text-slate-500 hover:border-rose-200'
                          }`}
                        >
                          {emoji} {count > 0 ? count : ''}
                        </button>
                      )
                    })}
                  </div>

                  {(m.comments?.length > 0 || canEdit) && (
                    <div className="space-y-2 border-t border-rose-100 pt-3">
                      {m.comments?.map(c => (
                        <div key={c.id} className="rounded-xl bg-rose-50/50 px-3 py-1.5 text-xs">
                          <span className="font-semibold text-slate-700">{c.author}: </span>
                          <span className="text-slate-600">{c.text}</span>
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
                          <button className="btn-secondary px-3 py-1.5 text-xs">Reply</button>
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
