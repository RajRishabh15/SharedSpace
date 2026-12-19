import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  addSubItem,
  deleteSubItem,
  subscribeSubcollection,
  updateSubItem,
  uploadRoomAudio,
  uploadRoomImage,
} from '../store'
import { DoodleHeart, DoodleSparkles, StickerCamera } from './CartoonDoodles'

const REACTIONS = ['❤️', '😂', '🥹', '🔥']

function downloadImage(url, filename = 'memory.jpg') {
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.target = '_blank'
  a.rel = 'noreferrer'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

export default function MemoriesWall({ roomId, user, canEdit, isOwner = false }) {
  const [items, setItems] = useState([])
  const [text, setText] = useState('')
  const [location, setLocation] = useState('')
  const [coords, setCoords] = useState(null)
  const [locating, setLocating] = useState(false)
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [audioBlob, setAudioBlob] = useState(null)
  const [audioPreview, setAudioPreview] = useState('')
  const [recording, setRecording] = useState(false)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const recordTimerRef = useRef(null)
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA'))
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [commentDrafts, setCommentDrafts] = useState({})
  const [editingId, setEditingId] = useState(null)
  const [editDraft, setEditDraft] = useState({ text: '', date: '', location: '' })
  const [composerOpen, setComposerOpen] = useState(false)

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

  useEffect(() => {
    if (!audioBlob) {
      setAudioPreview('')
      return
    }
    const url = URL.createObjectURL(audioBlob)
    setAudioPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [audioBlob])

  useEffect(() => {
    return () => {
      clearTimeout(recordTimerRef.current)
      if (recorderRef.current?.state === 'recording') {
        recorderRef.current.stop()
      }
    }
  }, [])

  const startRecording = async () => {
    if (recording) {
      recorderRef.current?.stop()
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Voice recording is not supported in this browser.')
      return
    }
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = new MediaRecorder(stream)
      chunksRef.current = []
      rec.ondataavailable = ev => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data)
      }
      rec.onstop = () => {
        clearTimeout(recordTimerRef.current)
        stream.getTracks().forEach(t => t.stop())
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' })
        setAudioBlob(blob)
        setRecording(false)
      }
      recorderRef.current = rec
      rec.start()
      setRecording(true)
      recordTimerRef.current = setTimeout(() => {
        if (rec.state === 'recording') rec.stop()
      }, 30_000)
    } catch {
      setError('Microphone permission is required to record a voice note.')
    }
  }

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported in this browser.')
      return
    }
    setLocating(true)
    setError('')
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const lat = Number(pos.coords.latitude.toFixed(5))
        const lng = Number(pos.coords.longitude.toFixed(5))
        setCoords({ lat, lng })
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`)
          const data = await res.json()
          const place =
            data?.address?.city ||
            data?.address?.town ||
            data?.address?.village ||
            data?.address?.state ||
            data?.display_name?.split(',').slice(0, 2).join(', ')
          if (place) setLocation(place)
          else setLocation(`${lat}, ${lng}`)
        } catch {
          setLocation(`${lat}, ${lng}`)
        } finally {
          setLocating(false)
        }
      },
      () => {
        setLocating(false)
        setError('Could not access location permission.')
      },
      { timeout: 8000 }
    )
  }

  const save = async e => {
    e.preventDefault()
    if (!canEdit || busy) return
    if (!text.trim() && !file && !audioBlob) {
      setError('Attach a photo, record a voice note, or write a memory note first.')
      return
    }
    setBusy(true)
    setStatus('')
    setError('')
    try {
      const [mediaUrl, audioUrl] = await Promise.all([
        uploadRoomImage(roomId, user, file),
        uploadRoomAudio(roomId, user, audioBlob),
      ])
      await addSubItem(roomId, 'memories', user, {
        text: text.trim(),
        mediaUrl,
        audioUrl,
        location: location.trim(),
        lat: coords?.lat ?? null,
        lng: coords?.lng ?? null,
        date,
        userId: user.uid,
        author: user.displayName || user.email,
        reactionsByUser: {},
        comments: [],
      })
      setText('')
      setLocation('')
      setCoords(null)
      setFile(null)
      setAudioBlob(null)
      e.target.reset()
      setStatus('Memory saved! It also appears in your Timeline & Map.')
    } catch (err) {
      setError(err?.message || 'Unable to save memory.')
    } finally {
      setBusy(false)
    }
  }

  const toggleReaction = async (item, emoji) => {
    if (!canEdit) return
    const currentMap = { ...(item.reactionsByUser || {}) }
    const users = Array.isArray(currentMap[emoji]) ? [...currentMap[emoji]] : []
    const idx = users.indexOf(user.uid)
    if (idx >= 0) {
      users.splice(idx, 1)
    } else {
      users.push(user.uid)
    }
    currentMap[emoji] = users
    try {
      await updateSubItem(roomId, 'memories', item.id, user, { reactionsByUser: currentMap })
    } catch (err) {
      setError(err?.message || 'Unable to update reaction.')
    }
  }

  const startEdit = item => {
    setEditingId(item.id)
    setEditDraft({
      text: item.text || '',
      date: item.date || '',
      location: item.location || '',
    })
  }

  const saveEdit = async (e, itemId) => {
    e.preventDefault()
    try {
      await updateSubItem(roomId, 'memories', itemId, user, {
        text: editDraft.text.trim(),
        date: editDraft.date,
        location: editDraft.location.trim(),
      })
      setEditingId(null)
    } catch (err) {
      setError(err?.message || 'Unable to update memory.')
    }
  }

  const handleDelete = async item => {
    if (!window.confirm('Delete this memory?')) return
    try {
      await deleteSubItem(roomId, 'memories', item.id, user)
    } catch (err) {
      setError(err?.message || 'Unable to delete memory.')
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

  const showForm = composerOpen || items.length === 0

  return (
    <div className="space-y-6">
      {canEdit && (
        <div className="space-y-3">
          {items.length > 0 && (
            <div className="flex justify-end sm:hidden">
              <button
                type="button"
                onClick={() => setComposerOpen(o => !o)}
                className="btn px-5 py-2 text-xs"
              >
                {composerOpen ? 'Hide Form ×' : '+ Add Photo / Voice Memory'}
              </button>
            </div>
          )}

          <form
            onSubmit={save}
            className={`glass-surface space-y-3.5 ${showForm ? 'block' : 'hidden sm:block'}`}
          >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <StickerCamera className="h-7 w-7" />
              <div>
                <h2 className="dm-heading font-cartoon text-base font-bold text-slate-950">Save a Photo or Voice Memory</h2>
                <p className="dm-muted text-[11px] font-semibold text-slate-500">
                  Saved images automatically organize into Timeline &amp; Map
                </p>
              </div>
            </div>
            <DoodleSparkles className="h-6 w-6 shrink-0" />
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
            className="input min-h-[78px]"
            placeholder="Caption or story behind this snapshot..."
            value={text}
            onChange={e => setText(e.target.value)}
          />

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              className="input text-xs"
              placeholder="Location (optional, e.g. Anjuna Beach, Goa)"
              value={location}
              onChange={e => {
                setLocation(e.target.value)
                setCoords(null)
              }}
            />
            <button
              type="button"
              onClick={detectLocation}
              disabled={locating}
              className="btn-secondary whitespace-nowrap px-4 py-2 text-xs"
            >
              {locating ? 'Locating…' : 'Use My GPS'}
            </button>
            <button
              type="button"
              onClick={startRecording}
              className={`whitespace-nowrap rounded-full border-2 border-slate-900 px-4 py-2 text-xs font-bold shadow-[0_3px_0_#0f172a] transition ${
                recording
                  ? 'animate-pulse bg-pink-300 text-slate-950'
                  : 'dm-chip bg-violet-100 text-slate-900 hover:bg-violet-200'
              }`}
            >
              {recording ? 'Stop Recording ■' : 'Record Voice (30s)'}
            </button>
          </div>

          {(previewUrl || audioPreview) && (
            <div className="flex flex-wrap items-center gap-3">
              {previewUrl && (
                <div className="relative inline-block">
                  <img
                    src={previewUrl}
                    alt="Selected preview"
                    className="h-24 w-36 rounded-2xl border-2 border-slate-900 object-cover shadow-[0_3px_0_#0f172a]"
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
              {audioPreview && (
                <div className="dm-card flex items-center gap-2 rounded-2xl border-2 border-slate-900 bg-violet-50 px-3 py-2">
                  <audio controls src={audioPreview} className="h-8 max-w-[210px]" />
                  <button
                    type="button"
                    onClick={() => setAudioBlob(null)}
                    className="rounded-full border border-slate-900 bg-pink-200 px-2 py-0.5 text-[11px] font-bold text-slate-900"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="file"
              accept="image/*"
              className="dm-file text-xs font-semibold text-neutral-600 file:mr-3 file:cursor-pointer file:rounded-full file:border-2 file:border-slate-900 file:bg-pink-100 file:px-3.5 file:py-1.5 file:text-xs file:font-bold file:text-slate-900 hover:file:bg-pink-200"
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
              <button className="btn whitespace-nowrap px-6" disabled={busy || (!text.trim() && !file && !audioBlob)}>
                {busy ? 'Saving…' : 'Save Memory'}
              </button>
            </div>
          </div>
          </form>
        </div>
      )}

      {items.length === 0 ? (
        <div className="glass-surface dm-muted flex flex-col items-center gap-2.5 py-14 text-center text-sm font-semibold text-neutral-500">
          <DoodleHeart className="h-11 w-11" />
          <span>No memories saved yet. Drop your first photo, voice note, or story above!</span>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {items.map(m => {
            const canManage = isOwner || (m.userId && m.userId === user.uid)
            const isEditing = editingId === m.id
            return (
              <article key={m.id} className="glass-surface flex flex-col justify-between gap-3.5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="glass-pill dm-chip bg-sky-50 text-[11px] text-slate-800">{m.date}</span>
                        {m.location && (
                          <span className="glass-pill dm-chip-mint bg-emerald-100 text-[11px] text-slate-900">
                            📍 {m.location}
                          </span>
                        )}
                      </div>
                      <p className="dm-muted mt-1 text-xs font-bold text-slate-500">by {m.author}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {m.mediaUrl && (
                        <button
                          type="button"
                          onClick={() => downloadImage(m.mediaUrl, `memory-${m.date || 'photo'}.jpg`)}
                          className="dm-chip rounded-full border border-slate-900 bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-900 transition hover:bg-emerald-200"
                          title="Save image file"
                        >
                          Save Image ↓
                        </button>
                      )}
                      {canEdit && canManage && (
                        <>
                          <button
                            type="button"
                            onClick={() => (isEditing ? setEditingId(null) : startEdit(m))}
                            className="dm-chip rounded-full border border-slate-900/30 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-sky-50"
                          >
                            {isEditing ? 'Cancel' : 'Edit'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(m)}
                            className="dm-delete-btn rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-neutral-500 transition hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {m.mediaUrl && (
                    <div className="overflow-hidden rounded-2xl border-2 border-slate-900 bg-white p-1.5 shadow-[0_4px_0_#0f172a]">
                      <img
                        src={m.mediaUrl}
                        alt={m.text || 'memory'}
                        className="max-h-72 w-full rounded-xl object-cover"
                      />
                    </div>
                  )}

                  {m.audioUrl && (
                    <div className="dm-card rounded-2xl border border-violet-200 bg-violet-50/70 p-2.5">
                      <p className="dm-accent mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-violet-700">
                        Voice Note
                      </p>
                      <audio controls src={m.audioUrl} className="h-9 w-full" />
                    </div>
                  )}

                  {isEditing ? (
                    <form onSubmit={e => saveEdit(e, m.id)} className="space-y-2">
                      <textarea
                        className="input min-h-[68px] text-xs"
                        value={editDraft.text}
                        onChange={e => setEditDraft(d => ({ ...d, text: e.target.value }))}
                      />
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="date"
                          className="input flex-1 py-1.5 text-xs"
                          value={editDraft.date}
                          onChange={e => setEditDraft(d => ({ ...d, date: e.target.value }))}
                        />
                        <input
                          className="input flex-1 py-1.5 text-xs"
                          placeholder="Location"
                          value={editDraft.location}
                          onChange={e => setEditDraft(d => ({ ...d, location: e.target.value }))}
                        />
                        <button className="btn px-4 py-1.5 text-xs">Save</button>
                      </div>
                    </form>
                  ) : (
                    m.text && (
                      <p className="dm-body whitespace-pre-wrap text-sm font-semibold leading-relaxed text-neutral-800">
                        {m.text}
                      </p>
                    )
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {REACTIONS.map(emoji => {
                      const userList = Array.isArray(m.reactionsByUser?.[emoji]) ? m.reactionsByUser[emoji] : []
                      const legacyCount = m.reactions?.[emoji] || 0
                      const count = userList.length + legacyCount
                      const reacted = userList.includes(user.uid)
                      return (
                        <motion.button
                          key={emoji}
                          type="button"
                          disabled={!canEdit}
                          whileTap={canEdit ? { scale: 1.25 } : undefined}
                          onClick={() => toggleReaction(m, emoji)}
                          className={`rounded-full border-2 border-slate-900 px-3 py-0.5 text-xs font-bold shadow-[0_2px_0_#0f172a] transition disabled:cursor-default disabled:opacity-80 ${
                            reacted
                              ? 'dm-chip-pink bg-pink-200 text-slate-950 ring-2 ring-pink-300'
                              : count > 0
                                ? 'dm-chip-sky bg-sky-100 text-slate-900'
                                : 'dm-chip bg-white text-slate-700 hover:bg-sky-100'
                          }`}
                        >
                          {emoji} {count > 0 ? count : ''}
                        </motion.button>
                      )
                    })}
                  </div>

                  {(m.comments?.length > 0 || canEdit) && (
                    <div className="dm-divider space-y-2 border-t border-violet-100 pt-2.5">
                      {m.comments?.map(c => (
                        <div key={c.id} className="dm-card rounded-2xl border border-sky-100 bg-sky-50/60 px-3 py-1.5 text-xs">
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
                          <button className="btn-secondary px-3.5 py-1.5 text-xs">Reply</button>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
