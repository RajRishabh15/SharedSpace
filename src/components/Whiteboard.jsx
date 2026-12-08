import { useEffect, useRef, useState } from 'react'
import { addSubItem, deleteSubItem, subscribeSubcollection } from '../store'

const PALETTE = ['#e11d48', '#0284c7', '#16a34a', '#d97706', '#7c3aed', '#1e293b']
const NOTE_COLORS = [
  'bg-amber-100 border-amber-300',
  'bg-rose-100 border-rose-300',
  'bg-sky-100 border-sky-300',
  'bg-emerald-100 border-emerald-300',
]

export default function Whiteboard({ roomId, user, canEdit }) {
  const canvasRef = useRef(null)
  const points = useRef(null)
  const [strokes, setStrokes] = useState([])
  const [notes, setNotes] = useState([])
  const [color, setColor] = useState('#e11d48')
  const [size, setSize] = useState(4)
  const [noteText, setNoteText] = useState('')
  const [noteColor, setNoteColor] = useState(NOTE_COLORS[0])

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
      await addSubItem(roomId, 'strokes', user, { color, size, points: pts })
    }
  }

  const undoStroke = async () => {
    const last = strokes[strokes.length - 1]
    if (last) await deleteSubItem(roomId, 'strokes', last.id, user)
  }

  const clearBoard = async () => {
    await Promise.all(strokes.map(s => deleteSubItem(roomId, 'strokes', s.id, user)))
  }

  const addNote = async e => {
    e.preventDefault()
    if (!canEdit || !noteText.trim()) return
    await addSubItem(roomId, 'notes', user, {
      text: noteText.trim(),
      color: noteColor,
      author: user.displayName || user.email,
      createdAt: new Date().toISOString(),
    })
    setNoteText('')
  }

  return (
    <div className="space-y-6">
      <div className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {PALETTE.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-7 w-7 rounded-full border-2 transition ${
                  color === c ? 'scale-110 border-slate-900' : 'border-white shadow'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Select color ${c}`}
              />
            ))}
            <select
              className="input w-28 py-1 text-xs"
              value={size}
              onChange={e => setSize(Number(e.target.value))}
              aria-label="Brush size"
            >
              <option value={2}>Fine (2px)</option>
              <option value={4}>Medium (4px)</option>
              <option value={8}>Bold (8px)</option>
            </select>
          </div>
          {canEdit && (
            <div className="flex gap-2">
              <button type="button" onClick={undoStroke} className="btn-secondary px-3 py-1 text-xs">
                Undo
              </button>
              <button type="button" onClick={clearBoard} className="btn-secondary px-3 py-1 text-xs text-rose-600">
                Clear Canvas
              </button>
            </div>
          )}
        </div>

        <canvas
          ref={canvasRef}
          width="800"
          height="460"
          className={`w-full touch-none rounded-xl border border-rose-200 bg-white ${
            canEdit ? 'cursor-crosshair' : 'cursor-default'
          }`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900">Sticky Notes Wall</h3>
          <span className="text-xs text-slate-400">{notes.length} note(s)</span>
        </div>

        {canEdit && (
          <form onSubmit={addNote} className="flex flex-col gap-2 sm:flex-row">
            <input
              className="input"
              placeholder="Pin a sticky note, inside joke, or trip reminder…"
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
            />
            <div className="flex items-center gap-2">
              {NOTE_COLORS.map(nc => (
                <button
                  key={nc}
                  type="button"
                  onClick={() => setNoteColor(nc)}
                  className={`h-7 w-7 rounded-lg border ${nc} ${noteColor === nc ? 'ring-2 ring-rose-500' : ''}`}
                  aria-label="Choose sticky note color"
                />
              ))}
              <button className="btn whitespace-nowrap">Pin Note</button>
            </div>
          </form>
        )}

        {notes.length === 0 ? (
          <p className="text-sm text-slate-500">No sticky notes yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map(n => (
              <div key={n.id} className={`rounded-2xl border p-4 shadow-sm ${n.color || NOTE_COLORS[0]}`}>
                <p className="whitespace-pre-wrap text-sm font-medium text-slate-800">{n.text}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>— {n.author}</span>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => deleteSubItem(roomId, 'notes', n.id, user)}
                      className="hover:text-rose-700"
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
