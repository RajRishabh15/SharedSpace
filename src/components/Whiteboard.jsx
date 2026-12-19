import { useEffect, useRef, useState } from 'react'
import { addSubItem, deleteSubItem, subscribeSubcollection } from '../store'
import { DoodleCloud, DoodleSquiggle } from './CartoonDoodles'

const PALETTE = ['#1e293b', '#8b5cf6', '#38bdf8', '#10b981', '#f472b6', '#f59e0b']
const BRUSH_SIZES = [
  { label: 'S', value: 2 },
  { label: 'M', value: 4 },
  { label: 'L', value: 8 },
]
const TOOLS = [
  { id: 'pen', label: 'Pen' },
  { id: 'line', label: 'Line' },
  { id: 'arrow', label: 'Arrow' },
  { id: 'rect', label: 'Rect' },
  { id: 'circle', label: 'Circle' },
  { id: 'text', label: 'Text' },
  { id: 'eraser', label: 'Erase' },
]
const NOTE_COLORS = [
  'border-2 border-slate-900 bg-sky-100 text-slate-900 shadow-[0_3px_0_#0f172a]',
  'border-2 border-slate-900 bg-emerald-100 text-slate-900 shadow-[0_3px_0_#0f172a]',
  'border-2 border-slate-900 bg-violet-100 text-slate-900 shadow-[0_3px_0_#0f172a]',
  'border-2 border-slate-900 bg-pink-100 text-slate-900 shadow-[0_3px_0_#0f172a]',
]

function drawElement(ctx, el) {
  if (!el) return
  const tool = el.tool || 'pen'
  const strokeColor = el.color || '#1e293b'
  const strokeSize = el.size || 3

  ctx.save()
  ctx.strokeStyle = strokeColor
  ctx.fillStyle = strokeColor
  ctx.lineWidth = strokeSize
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  if (tool === 'pen') {
    const p = el.points
    if (!p || p.length < 2) {
      ctx.restore()
      return
    }
    ctx.beginPath()
    ctx.moveTo(p[0], p[1])
    for (let i = 2; i < p.length; i += 2) {
      ctx.lineTo(p[i], p[i + 1])
    }
    ctx.stroke()
  } else if (tool === 'line' || tool === 'arrow') {
    const { x1 = 0, y1 = 0, x2 = 0, y2 = 0 } = el
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
    if (tool === 'arrow') {
      const angle = Math.atan2(y2 - y1, x2 - x1)
      const headLen = Math.max(12, strokeSize * 3.5)
      ctx.beginPath()
      ctx.moveTo(x2, y2)
      ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6))
      ctx.moveTo(x2, y2)
      ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6))
      ctx.stroke()
    }
  } else if (tool === 'rect') {
    const x = Math.min(el.x1 || 0, el.x2 || 0)
    const y = Math.min(el.y1 || 0, el.y2 || 0)
    const w = Math.abs((el.x2 || 0) - (el.x1 || 0))
    const h = Math.abs((el.y2 || 0) - (el.y1 || 0))
    ctx.beginPath()
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, 8)
    } else {
      ctx.rect(x, y, w, h)
    }
    if (el.filled) {
      ctx.globalAlpha = 0.22
      ctx.fill()
      ctx.globalAlpha = 1
    }
    ctx.stroke()
  } else if (tool === 'circle') {
    const cx = ((el.x1 || 0) + (el.x2 || 0)) / 2
    const cy = ((el.y1 || 0) + (el.y2 || 0)) / 2
    const rx = Math.abs((el.x2 || 0) - (el.x1 || 0)) / 2
    const ry = Math.abs((el.y2 || 0) - (el.y1 || 0)) / 2
    ctx.beginPath()
    ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2)
    if (el.filled) {
      ctx.globalAlpha = 0.22
      ctx.fill()
      ctx.globalAlpha = 1
    }
    ctx.stroke()
  } else if (tool === 'text' && el.text) {
    const fontSize = Math.max(16, strokeSize * 4 + 8)
    ctx.font = `700 ${fontSize}px "Fredoka", "Nunito", sans-serif`
    ctx.textBaseline = 'top'
    ctx.fillText(el.text, el.x1 || 0, el.y1 || 0)
  }

  ctx.restore()
}

function hitTestElement(el, px, py) {
  const tool = el.tool || 'pen'
  const pad = 16
  if (tool === 'pen' && el.points?.length >= 2) {
    for (let i = 0; i < el.points.length; i += 2) {
      if (Math.hypot(el.points[i] - px, el.points[i + 1] - py) <= pad) return true
    }
    return false
  }
  if (tool === 'text') {
    const w = Math.max(40, (el.text?.length || 1) * 12)
    return px >= (el.x1 || 0) - 8 && px <= (el.x1 || 0) + w && py >= (el.y1 || 0) - 8 && py <= (el.y1 || 0) + 32
  }
  const minX = Math.min(el.x1 || 0, el.x2 || 0) - pad
  const maxX = Math.max(el.x1 || 0, el.x2 || 0) + pad
  const minY = Math.min(el.y1 || 0, el.y2 || 0) - pad
  const maxY = Math.max(el.y1 || 0, el.y2 || 0) + pad
  return px >= minX && px <= maxX && py >= minY && py <= maxY
}

export default function Whiteboard({ roomId, user, canEdit, isDark = false }) {
  const canvasRef = useRef(null)
  const draftRef = useRef(null)
  const [elements, setElements] = useState([])
  const [redoStack, setRedoStack] = useState([])
  const [notes, setNotes] = useState([])
  const [tool, setTool] = useState('pen')
  const [color, setColor] = useState('#8b5cf6')
  const [size, setSize] = useState(4)
  const [filled, setFilled] = useState(false)
  const [darkBoard, setDarkBoard] = useState(isDark)
  const [textDraft, setTextDraft] = useState(null)
  const [noteText, setNoteText] = useState('')
  const [noteColor, setNoteColor] = useState(NOTE_COLORS[0])
  const [savingNote, setSavingNote] = useState(false)
  const [boardStatus, setBoardStatus] = useState('')
  const [boardError, setBoardError] = useState('')

  useEffect(() => {
    const unsubStrokes = subscribeSubcollection(roomId, 'strokes', user, setElements)
    const unsubNotes = subscribeSubcollection(roomId, 'notes', user, setNotes)
    return () => {
      unsubStrokes()
      unsubNotes()
    }
  }, [roomId, user])

  const redrawCanvas = (preview = null) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, 960, 520)
    elements.forEach(el => drawElement(ctx, el))
    if (preview) drawElement(ctx, preview)
  }

  useEffect(() => {
    redrawCanvas(null)
  }, [elements])

  const getPos = e => {
    const r = canvasRef.current.getBoundingClientRect()
    return [((e.clientX - r.left) * 960) / r.width, ((e.clientY - r.top) * 520) / r.height]
  }

  const saveElement = async payload => {
    setBoardError('')
    setBoardStatus('Saving…')
    try {
      await addSubItem(roomId, 'strokes', user, payload)
      setBoardStatus('Synced')
    } catch (err) {
      setBoardStatus('')
      setBoardError(err?.message || 'Unable to save drawing.')
    }
  }

  const onPointerDown = async e => {
    if (!canEdit) return
    const [x, y] = getPos(e)

    if (tool === 'eraser') {
      const target = [...elements].reverse().find(el => hitTestElement(el, x, y))
      if (target) {
        setBoardError('')
        try {
          await deleteSubItem(roomId, 'strokes', target.id, user)
        } catch (err) {
          setBoardError(err?.message || 'Unable to erase element.')
        }
      }
      return
    }

    if (tool === 'text') {
      const r = canvasRef.current.getBoundingClientRect()
      setTextDraft({
        x1: x,
        y1: y,
        leftPct: ((e.clientX - r.left) / r.width) * 100,
        topPct: ((e.clientY - r.top) / r.height) * 100,
        value: '',
      })
      return
    }

    e.target.setPointerCapture(e.pointerId)
    if (tool === 'pen') {
      draftRef.current = { tool: 'pen', color, size, points: [x, y] }
    } else {
      draftRef.current = { tool, color, size, filled, x1: x, y1: y, x2: x, y2: y }
    }
    redrawCanvas(draftRef.current)
  }

  const onPointerMove = e => {
    if (!canEdit || !draftRef.current) return
    const [x, y] = getPos(e)
    if (draftRef.current.tool === 'pen') {
      draftRef.current.points.push(x, y)
    } else {
      draftRef.current.x2 = x
      draftRef.current.y2 = y
    }
    redrawCanvas(draftRef.current)
  }

  const onPointerUp = async () => {
    if (!canEdit || !draftRef.current) return
    const draft = draftRef.current
    draftRef.current = null

    if (draft.tool === 'pen' && draft.points.length >= 2) {
      await saveElement(draft)
    } else if (draft.tool !== 'pen' && Math.hypot(draft.x2 - draft.x1, draft.y2 - draft.y1) > 4) {
      await saveElement(draft)
    } else {
      redrawCanvas(null)
    }
  }

  const commitText = async () => {
    if (!textDraft) return
    const val = textDraft.value.trim()
    const { x1, y1 } = textDraft
    setTextDraft(null)
    if (val) {
      await saveElement({ tool: 'text', color, size, x1, y1, text: val })
    }
  }

  const undoLast = async () => {
    if (!canEdit) return
    const last = elements[elements.length - 1]
    if (last) {
      setBoardError('')
      try {
        const { id: _id, ...rest } = last
        setRedoStack(prev => [...prev, rest])
        await deleteSubItem(roomId, 'strokes', last.id, user)
      } catch (err) {
        setBoardError(err?.message || 'Unable to undo.')
      }
    }
  }

  const redoLast = async () => {
    if (!canEdit || redoStack.length === 0) return
    const next = redoStack[redoStack.length - 1]
    setRedoStack(prev => prev.slice(0, -1))
    await saveElement(next)
  }

  const clearBoard = async () => {
    if (!canEdit || elements.length === 0) return
    setBoardError('')
    try {
      await Promise.all(elements.map(s => deleteSubItem(roomId, 'strokes', s.id, user)))
    } catch (err) {
      setBoardError(err?.message || 'Unable to clear board.')
    }
  }

  const exportPng = () => {
    const src = canvasRef.current
    if (!src) return
    const out = document.createElement('canvas')
    out.width = src.width
    out.height = src.height
    const ctx = out.getContext('2d')
    ctx.fillStyle = darkBoard ? '#0f172a' : '#ffffff'
    ctx.fillRect(0, 0, out.width, out.height)
    ctx.drawImage(src, 0, 0)
    const a = document.createElement('a')
    a.href = out.toDataURL('image/png')
    a.download = 'memory-whiteboard.png'
    a.click()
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
      {/* Excalidraw-Style Canvas Studio */}
      <div className="glass-surface space-y-3.5 p-4">
        {/* Top Tool Dock */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {canEdit && (
            <div className="dm-chip flex flex-wrap items-center gap-1 rounded-2xl border-2 border-slate-900 bg-white p-1 shadow-[0_2px_0_#0f172a]">
              {TOOLS.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTool(t.id)
                    setTextDraft(null)
                  }}
                  className={`rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                    tool === t.id
                      ? 'dm-border-soft border border-slate-900 bg-gradient-to-r from-sky-200 via-violet-200 to-pink-200 text-slate-950 shadow-sm'
                      : 'dm-body text-slate-600 hover:bg-sky-50 hover:text-slate-950'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {canEdit && (
              <>
                <div className="flex items-center gap-1.5">
                  {PALETTE.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`h-6 w-6 rounded-full border-2 transition ${
                        color === c ? 'scale-110 border-slate-900 ring-2 ring-violet-300' : 'border-white shadow'
                      }`}
                      style={{ backgroundColor: c }}
                      aria-label={`Select color ${c}`}
                    />
                  ))}
                </div>
                <div className="dm-chip flex items-center gap-1 rounded-full border-2 border-slate-900 bg-white p-0.5">
                  {BRUSH_SIZES.map(b => (
                    <button
                      key={b.value}
                      type="button"
                      onClick={() => setSize(b.value)}
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold transition ${
                        size === b.value ? 'dm-chip-active bg-violet-200 text-slate-950' : 'dm-body text-slate-600'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
                {(tool === 'rect' || tool === 'circle') && (
                  <button
                    type="button"
                    onClick={() => setFilled(f => !f)}
                    className={`rounded-full border-2 border-slate-900 px-2.5 py-0.5 text-[11px] font-bold transition ${
                      filled ? 'dm-chip-active bg-violet-200 text-slate-950' : 'dm-chip bg-white text-slate-600'
                    }`}
                  >
                    {filled ? 'Filled' : 'Outline'}
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => setDarkBoard(d => !d)}
              className="dm-chip rounded-full border-2 border-slate-900 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-700"
              title="Toggle canvas paper/slate background"
            >
              {darkBoard ? 'Slate' : 'Paper'}
            </button>

            {boardStatus && (
              <span className="dm-muted font-mono text-[11px] font-bold text-slate-500">{boardStatus}</span>
            )}

            <div className="flex gap-1.5">
              {canEdit && (
                <>
                  <button type="button" onClick={undoLast} className="btn-secondary px-3 py-1 text-xs">
                    Undo
                  </button>
                  <button
                    type="button"
                    onClick={redoLast}
                    disabled={redoStack.length === 0}
                    className="btn-secondary px-3 py-1 text-xs"
                  >
                    Redo
                  </button>
                  <button type="button" onClick={clearBoard} className="btn-secondary px-3 py-1 text-xs text-pink-600">
                    Clear
                  </button>
                </>
              )}
              <button type="button" onClick={exportPng} className="btn px-3.5 py-1 text-xs">
                Save PNG ↓
              </button>
            </div>
          </div>
        </div>

        {boardError && (
          <div className="rounded-2xl border-2 border-slate-900 bg-pink-100 px-3.5 py-2 text-xs font-bold text-slate-900">
            {boardError}
          </div>
        )}

        {/* Excalidraw Dot-Grid Canvas */}
        <div
          className={`dm-border-soft relative overflow-hidden rounded-2xl border-2 border-slate-900 shadow-[0_4px_0_#0f172a] ${
            darkBoard ? 'bg-slate-900' : 'bg-white'
          }`}
          style={{
            backgroundImage: `radial-gradient(${darkBoard ? '#334155' : '#cbd5e1'} 1.25px, transparent 1.25px)`,
            backgroundSize: '20px 20px',
          }}
        >
          <canvas
            ref={canvasRef}
            width="960"
            height="520"
            className={`block min-h-[280px] w-full touch-none sm:min-h-0 ${
              !canEdit
                ? 'cursor-default'
                : tool === 'text'
                  ? 'cursor-text'
                  : tool === 'eraser'
                    ? 'cursor-pointer'
                    : 'cursor-crosshair'
            }`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          />

          {textDraft && (
            <input
              autoFocus
              type="text"
              value={textDraft.value}
              onChange={e => setTextDraft(prev => ({ ...prev, value: e.target.value }))}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  commitText()
                } else if (e.key === 'Escape') {
                  setTextDraft(null)
                }
              }}
              onBlur={commitText}
              placeholder="Type text & press Enter…"
              style={{
                left: `${Math.min(72, Math.max(2, textDraft.leftPct))}%`,
                top: `${Math.min(82, Math.max(4, textDraft.topPct))}%`,
                color,
              }}
              className="absolute z-20 min-w-[140px] rounded-xl border-2 border-violet-400 bg-white/95 px-2.5 py-1 text-sm font-bold shadow outline-none"
            />
          )}
        </div>
      </div>

      {/* Sticky Notes Pinboard */}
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
