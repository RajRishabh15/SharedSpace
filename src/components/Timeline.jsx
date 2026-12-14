import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { addSubItem, deleteSubItem, subscribeSubcollection, updateSubItem, uploadRoomImage } from '../store'
import { DoodleHeart, DoodleSparkles } from './CartoonDoodles'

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
    if (!canEdit) return
    const reactions = { ...(item.reactions || {}) }
    reactions[emoji] = (reactions[emoji] || 0) + 1
    try {
      await updateSubItem(roomId, 'memories', item.id, user, { reactions })
    } catch (err) {
      alert(err?.message || 'Unable to update reaction.')
    }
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
    try {
      await updateSubItem(roomId, 'memories', item.id, user, { comments: nextComments })
      setCommentDrafts(prev => ({ ...prev, [item.id]: '' }))
    } catch (err) {
      alert(err?.message || 'Unable to post comment.')
    }
  }

  return (
    <div className="space-y-6">
      {canEdit && (
        <form onSubmit={save} className="glass-surface space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DoodleSparkles className="h-6 w-6" />
              <h2 className="text-sm font-medium text-neutral-900 dark:text-white">Add to Timeline</h2>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-400 dark:text-slate-400">Photo &amp; Note</span>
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
              className="text-xs text-neutral-600 dark:text-slate-300 file:mr-3 file:cursor-pointer file:rounded-full file:border file:border-violet-200 file:bg-violet-50 file:px-3.5 file:py-1.5 file:text-xs file:font-medium file:text-violet-700 hover:file:bg-violet-100 dark:file:border-violet-400/50 dark:file:bg-violet-500/25 dark:file:text-violet-200 dark:hover:file:bg-violet-500/40"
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
        <div className="glass-surface flex flex-col items-center gap-2.5 py-14 text-center text-sm font-semibold text-neutral-500 dark:text-slate-400">
          <DoodleHeart className="h-11 w-11" />
          <span>No memories on this timeline yet.</span>
        </div>
      ) : (
        <div className="space-y-6 border-l-4 border-dashed border-violet-300 pl-4 dark:border-violet-400/50 sm:pl-6">
          {items.map((m, i) => {
            const year = (m.date || '').slice(0, 4)
            const prevYear = (items[i - 1]?.date || '').slice(0, 4)
            return (
              <div key={m.id} className="relative">
                {year && year !== prevYear && (
                  <div className="mb-3 -ml-7 flex items-center sm:-ml-10">
                    <span className="glass-pill -rotate-2 bg-gradient-to-r from-sky-300 via-violet-300 to-pink-300 px-3.5 py-1 font-mono text-xs font-extrabold text-slate-950">
                      {year}
                    </span>
                  </div>
                )}
                <article className="glass-surface space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-mono text-xs text-neutral-400 dark:text-slate-400">
                      {m.date} · <span className="text-neutral-700 dark:text-slate-200">{m.author}</span>
                    </p>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => deleteSubItem(roomId, 'memories', m.id, user)}
                        className="rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[11px] text-neutral-500 transition hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600 dark:border-violet-300/35 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-pink-400/60 dark:hover:bg-pink-950/40 dark:hover:text-pink-300"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  {m.text && <p className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-800 dark:text-slate-200">{m.text}</p>}
                  {m.mediaUrl && (
                    <img
                      src={m.mediaUrl}
                      alt={m.text || 'memory'}
                      className="max-h-96 w-full rounded-2xl border-2 border-slate-900 object-cover shadow-[0_4px_0_#0f172a]"
                    />
                  )}

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {REACTIONS.map(emoji => {
                      const count = m.reactions?.[emoji] || 0
                      return (
                        <motion.button
                          key={emoji}
                          type="button"
                          disabled={!canEdit}
                          whileTap={canEdit ? { scale: 1.25 } : undefined}
                          onClick={() => toggleReaction(m, emoji)}
                          className={`rounded-full border-2 border-slate-900 px-3 py-1 text-xs font-bold shadow-[0_2px_0_#0f172a] transition disabled:cursor-default disabled:opacity-80 dark:border-violet-300/50 dark:shadow-[0_2px_0_#020617] ${count > 0
                            ? 'bg-pink-200 text-slate-950 dark:bg-pink-500/35 dark:text-pink-100'
                            : 'bg-white text-slate-700 hover:bg-sky-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                            }`}
                        >
                          {emoji} {count > 0 ? count : ''}
                        </motion.button>
                      )
                    })}
                  </div>

                  {(m.comments?.length > 0 || canEdit) && (
                    <div className="space-y-2 border-t border-violet-100 pt-3 dark:border-violet-300/20">
                      {m.comments?.map(c => (
                        <div key={c.id} className="rounded-2xl border border-sky-100 bg-sky-50/60 px-3.5 py-2 text-xs dark:border-sky-300/25 dark:bg-slate-800/80">
                          <span className="font-semibold text-violet-700 dark:text-violet-300">{c.author}: </span>
                          <span className="text-neutral-700 dark:text-slate-200">{c.text}</span>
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
