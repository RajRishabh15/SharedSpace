import { useEffect, useRef, useState } from 'react'
import { addSubItem, deleteSubItem, subscribeSubcollection } from '../store'
import { DoodleCloud, DoodleSquiggle } from './CartoonDoodles'

const PALETTE = ['#38bdf8', '#34d399', '#8b5cf6', '#f472b6', '#0284c7', '#1e293b']
const BRUSH_SIZES = [
  { label: 'Fine', value: 2 },
  { label: 'Medium', value: 4 },
  { label: 'Bold', value: 8 },
]
const NOTE_COLORS = [
  'border-2 border-slate-900 bg-sky-100 text-slate-900 shadow-[0_3px_0_#0f172a]',
  'border-2 border-slate-900 bg-emerald-100 text-slate-900 shadow-[0_3px_0_#0f172a]',
  'border-2 border-slate-900 bg-violet-100 text-slate-900 shadow-[0_3px_0_#0f172a]',
  'border-2 border-slate-900 bg-pink-100 text-slate-900 shadow-[0_3px_0_#0f172a]',
]

export default function Whiteboard({ roomId, user, canEdit }) {
  const canvasRef = useRef(null)
  const points = useRef(null)
  const [strokes, setStrokes] = useState([])
  const [notes, setNotes] = useState([])
  const [color, setColor] = useState('#8b5cf6')
  const [size, setSize] = useState(4)
  const [noteText, setNoteText] = useState('')
  const [noteColor, setNoteColor] = useState(NOTE_COLORS[0])
  const [savingNote, setSavingNote] = useState(false)
  const [boardStatus, setBoardStatus] = useState('')
  const [boardError, setBoardError] = useState('')

  useEffect(() => {
    const unsubStrokes = subscribeSubcollection(roomId, 'strokes', user, setStrokes)
    const unsubNotes = subscribeSubcollection(roomId, 'notes', user, setNotes)
    return () => {
      unsubStrokes()
      unsubNotes()
    }
  }, [roomId, user])

  const drawStroke = ({ color: strokeColor, size: strokeSize = 3, points: p }) => {
    const canvas = canvasRef.current
    if (!canvas || !p || p.length < 2) return
    const ctx = canvas.getContext('2d')
    ctx.strokeStyle = strokeColor
    ctx.lineWidth = strokeSize
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(p[0], p[1])
    for (let i = 2; i < p.length; i += 2) {
      ctx.lineTo(p[i], p[i + 1])
    }
    ctx.stroke()
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, 800, 460)
    strokes.forEach(drawStroke)
  }, [strokes])

  const getPos = e => {
    const r = canvasRef.current.getBoundingClientRect()
    return [((e.clientX - r.left) * 800) / r.width, ((e.clientY - r.top) * 460) / r.height]
  }

  const onPointerDown = e => {
    if (!canEdit) return
    e.target.setPointerCapture(e.pointerId)
    points.current = getPos(e)
  }

  const onPointerMove = e => {
    if (!canEdit || !points.current) return
    points.current.push(...getPos(e))
    drawStroke({ color, size, points: points.current.slice(-4) })
  }

  const onPointerUp = async () => {
    if (!canEdit || !points.current) return
    const pts = points.current
    points.current = null
    if (pts.length >= 2) {
      setBoardError('')
      setBoardStatus('Saving stroke…')
      try {
        await addSubItem(roomId, 'strokes', user, { color, size, points: pts })
        setBoardStatus('Synced')
      } catch (err) {
        setBoardStatus('')
        setBoardError(err?.message || 'Unable to save drawing stroke.')
      }
    }
  }

  const undoStroke = async () => {
    if (!canEdit) return
    const last = strokes[strokes.length - 1]
    if (last) {
      setBoardError('')
      try {
        await deleteSubItem(roomId, 'strokes', last.id, user)
      } catch (err) {
        setBoardError(err?.message || 'Unable to undo stroke.')
      }
    }
  }

  const clearBoard = async () => {
    if (!canEdit || strokes.length === 0) return
    setBoardError('')
    try {
      await Promise.all(strokes.map(s => deleteSubItem(roomId, 'strokes', s.id, user)))
    } catch (err) {
      setBoardError(err?.message || 'Unable to clear board.')
    }
  }

  const addNote = async e => {
    e.preventDefault()
    if (!canEdit || !noteText.trim() || savingNote) return
    setSavingNote(true)
    setBoardError('')
    try {
      await addSubItem(roomId, 'notes', user, {
        text: noteText.trim(),
        color: noteColor,
        author: user.displayName || user.email,
        createdAt: new Date().toISOString(),
      })
      setNoteText('')
    } catch (err) {
      setBoardError(err?.message || 'Unable to pin note.')
    } finally {
      setSavingNote(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="glass-surface space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {PALETTE.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-7 w-7 rounded-full border-2 transition ${
                  color === c ? 'scale-110 border-slate-900 ring-2 ring-violet-300' : 'border-white shadow'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Select color ${c}`}
              />
            ))}
            <div className="dm-chip ml-1 flex items-center gap-1 rounded-full border-2 border-slate-900 bg-white p-0.5">
              {BRUSH_SIZES.map(b => (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => setSize(b.value)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                    size === b.value ? 'dm-chip-active bg-violet-200 text-slate-950' : 'dm-body text-slate-600'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {boardStatus && (
              <span className="dm-muted font-mono text-[11px] font-bold text-slate-500">{boardStatus}</span>
            )}
            {canEdit && (
              <div className="flex gap-2">
                <button type="button" onClick={undoStroke} className="btn-secondary px-4 py-1.5 text-xs">
                  Undo
                </button>
                <button type="button" onClick={clearBoard} className="btn-secondary px-4 py-1.5 text-xs text-pink-600">
                  Clear
                </button>
              </div>
            )}
          </div>
        </div>

        {boardError && (
          <div className="rounded-2xl border-2 border-slate-900 bg-pink-100 px-3.5 py-2 text-xs font-bold text-slate-900">
            {boardError}
          </div>
        )}

        <canvas
          ref={canvasRef}
          width="800"
          height="460"
          className={`dm-border-soft w-full touch-none rounded-2xl border-2 border-slate-900 bg-white shadow-[0_4px_0_#0f172a] ${
            canEdit ? 'cursor-crosshair' : 'cursor-default'
          }`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
      </div>

      <div className="glass-surface space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DoodleCloud className="h-7 w-10" />
            <div>
              <h3 className="dm-heading font-cartoon text-base font-bold text-neutral-900">Sticky Notes</h3>
              <DoodleSquiggle className="h-2.5 w-20" />
            </div>
          </div>
          <span className="glass-pill dm-chip bg-white text-xs text-neutral-600">{notes.length} note(s)</span>
        </div>

        {canEdit && (
          <form onSubmit={addNote} className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <input
              className="input"
              placeholder="Pin a sticky note, inside joke, or trip reminder…"
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
            />
            <div className="flex flex-wrap items-center gap-2">
              {NOTE_COLORS.map(nc => (
                <button
                  key={nc}
                  type="button"
                  onClick={() => setNoteColor(nc)}
                  className={`h-7 w-7 rounded-full border transition ${nc} ${
                    noteColor === nc ? 'ring-2 ring-violet-500' : 'opacity-80 hover:opacity-100'
                  }`}
                  aria-label="Choose sticky note color"
                />
              ))}
              <button className="btn flex-1 whitespace-nowrap px-5 sm:flex-none" disabled={savingNote || !noteText.trim()}>
                {savingNote ? 'Pinning…' : 'Pin Note'}
              </button>
            </div>
          </form>
        )}

        {notes.length === 0 ? (
          <p className="dm-muted text-sm font-semibold text-neutral-500">No sticky notes yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map(n => (
              <div
                key={n.id}
                className={`rounded-2xl border p-4 shadow-sm ${
                  n.color && n.color.includes('bg-') ? n.color : NOTE_COLORS[0]
                }`}
              >
                <p className="whitespace-pre-wrap text-sm font-semibold leading-relaxed">{n.text}</p>
                <div className="mt-3 flex items-center justify-between text-xs opacity-75">
                  <span>{n.author}</span>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => deleteSubItem(roomId, 'notes', n.id, user)}
                      className="rounded-full border border-black/15 bg-white/70 px-2.5 py-0.5 text-[11px] font-bold transition hover:border-pink-400 hover:text-pink-700"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
