import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { addSubItem, deleteSubItem, subscribeSubcollection, updateSubItem, uploadRoomImage } from '../store'
import { DoodleHeart, DoodleSparkles } from './CartoonDoodles'

const REACTIONS = ['❤️', '😂', '🥹', '🔥']

export default function Timeline({ roomId, user, canEdit }) {
  const [items, setItems] = useState([])
  const [text, setText] = useState('')
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA'))
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [commentDrafts, setCommentDrafts] = useState({})

  useEffect(() => subscribeSubcollection(roomId, 'memories', user, setItems, 'date'), [roomId, user])

  useEffect(() => {
    if (!file) {
      setPreviewUrl('')
      return
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const save = async e => {
    e.preventDefault()
    if (!canEdit || busy) return
    if (!text.trim() && !file) {
      setError('Write a memory note or attach a photo first.')
      return
    }
    setBusy(true)
    setStatus('')
    setError('')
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
      setStatus('Memory posted to timeline!')
    } catch (err) {
      setError(err?.message || 'Unable to save memory.')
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
      setError(err?.message || 'Unable to update reaction.')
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
      setError(err?.message || 'Unable to post comment.')
    }
  }

  return (
    <div className="space-y-6">
      {canEdit && (
        <form onSubmit={save} className="glass-surface space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DoodleSparkles className="h-6 w-6" />
              <h2 className="dm-heading font-cartoon text-base font-bold text-slate-950">Add to Timeline</h2>
            </div>
            <span className="glass-pill dm-chip bg-sky-50 text-[11px] text-slate-700">Photo &amp; Note</span>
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

          <textarea
            className="input min-h-[88px]"
            placeholder="Write what happened..."
            value={text}
            onChange={e => setText(e.target.value)}
          />

          {previewUrl && (
            <div className="relative inline-block">
              <img
                src={previewUrl}
                alt="Selected preview"
                className="h-28 w-40 rounded-2xl border-2 border-slate-900 object-cover shadow-[0_3px_0_#0f172a]"
              />
              <button
                type="button"
                onClick={() => setFile(null)}
                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-slate-900 bg-pink-200 text-xs font-bold text-slate-900 shadow"
                aria-label="Remove selected photo"
              >
                ×
              </button>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="file"
              accept="image/*"
              className="dm-file text-xs font-semibold text-neutral-600 file:mr-3 file:cursor-pointer file:rounded-full file:border-2 file:border-slate-900 file:bg-violet-100 file:px-3.5 file:py-1.5 file:text-xs file:font-bold file:text-slate-900 hover:file:bg-violet-200"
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
              <button className="btn whitespace-nowrap px-6" disabled={busy || (!text.trim() && !file)}>
                {busy ? 'Saving…' : 'Post Memory'}
              </button>
            </div>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="glass-surface dm-muted flex flex-col items-center gap-2.5 py-14 text-center text-sm font-semibold text-neutral-500">
          <DoodleHeart className="h-11 w-11" />
          <span>No memories on this timeline yet. Post the first one above!</span>
        </div>
      ) : (
        <div className="dm-divider space-y-6 border-l-4 border-dashed border-violet-300 pl-4 sm:pl-6">
          {items.map((m, i) => {
            const year = (m.date || '').slice(0, 4)
            const prevYear = (items[i - 1]?.date || '').slice(0, 4)
            return (
              <div key={m.id} className="relative">
                {year && year !== prevYear && (
                  <div className="mb-3 -ml-7 flex items-center sm:-ml-10">
                    <span className="glass-pill dm-border-soft -rotate-2 bg-gradient-to-r from-sky-300 via-violet-300 to-pink-300 px-3.5 py-1 font-mono text-xs font-extrabold text-slate-950">
                      {year}
                    </span>
                  </div>
                )}
                <article className="glass-surface space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="dm-muted font-mono text-xs text-neutral-400">
                      {m.date} · <span className="dm-body font-bold text-neutral-700">{m.author}</span>
                    </p>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => deleteSubItem(roomId, 'memories', m.id, user)}
                        className="dm-delete-btn rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-neutral-500 transition hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  {m.text && <p className="dm-body whitespace-pre-wrap text-sm font-medium leading-relaxed text-neutral-800">{m.text}</p>}
                  {m.mediaUrl && (
                    <div className="overflow-hidden rounded-2xl border-2 border-slate-900 bg-white p-1.5 shadow-[0_4px_0_#0f172a]">
                      <img
                        src={m.mediaUrl}
                        alt={m.text || 'memory'}
                        className="max-h-96 w-full rounded-xl object-cover"
                      />
                    </div>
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
                          className={`rounded-full border-2 border-slate-900 px-3 py-1 text-xs font-bold shadow-[0_2px_0_#0f172a] transition disabled:cursor-default disabled:opacity-80 ${
                            count > 0
                              ? 'dm-chip-pink bg-pink-200 text-slate-950'
                              : 'dm-chip bg-white text-slate-700 hover:bg-sky-100'
                          }`}
                        >
                          {emoji} {count > 0 ? count : ''}
                        </motion.button>
                      )
                    })}
                  </div>

                  {(m.comments?.length > 0 || canEdit) && (
                    <div className="dm-divider space-y-2 border-t border-violet-100 pt-3">
                      {m.comments?.map(c => (
                        <div key={c.id} className="dm-card rounded-2xl border border-sky-100 bg-sky-50/60 px-3.5 py-2 text-xs">
                          <span className="dm-accent font-semibold text-violet-700">{c.author}: </span>
                          <span className="dm-body text-neutral-700">{c.text}</span>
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
