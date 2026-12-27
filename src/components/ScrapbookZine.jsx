import { useEffect, useRef, useState } from 'react'
import {
  addSubItem,
  deleteSubItem,
  subscribeSubcollection,
  updateSubItem,
  uploadRoomImage,
} from '../store'
import {
  DoodleCoffee,
  DoodleHeart,
  DoodleMusicNote,
  StickerCamera,
  StickerPlane,
  StickerStar,
} from './CartoonDoodles'

const STICKERS = [
  { id: 'camera', label: 'Camera', Icon: StickerCamera },
  { id: 'star', label: 'Star', Icon: StickerStar },
  { id: 'plane', label: 'Plane', Icon: StickerPlane },
  { id: 'heart', label: 'Heart', Icon: DoodleHeart },
  { id: 'coffee', label: 'Coffee', Icon: DoodleCoffee },
  { id: 'note', label: 'Music', Icon: DoodleMusicNote },
]

const NOTE_COLORS = [
  { id: 'bg-sky-100', label: 'Sky' },
  { id: 'bg-emerald-100', label: 'Mint' },
  { id: 'bg-violet-100', label: 'Lavender' },
  { id: 'bg-pink-100', label: 'Pink' },
  { id: 'bg-amber-100', label: 'Butter' },
]

export default function ScrapbookZine({ roomId, roomTitle, user, canEdit, isOwner = false }) {
  const [items, setItems] = useState([])
  const [memories, setMemories] = useState([])
  const [noteText, setNoteText] = useState('')
  const [noteColor, setNoteColor] = useState('bg-pink-100')
  const [uploading, setUploading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const boardRef = useRef(null)
  const dragRef = useRef(null)

  useEffect(() => subscribeSubcollection(roomId, 'zine', user, setItems, 'createdAt'), [roomId, user])
  useEffect(() => subscribeSubcollection(roomId, 'memories', user, setMemories, 'date'), [roomId, user])

  const photoMemories = memories.filter(m => m.mediaUrl)

  const addNote = async e => {
    e.preventDefault()
    if (!canEdit || !noteText.trim()) return
    await addSubItem(roomId, 'zine', user, {
      kind: 'note',
      text: noteText.trim(),
      color: noteColor,
      x: 10 + Math.round(Math.random() * 55),
      y: 12 + Math.round(Math.random() * 55),
      rotate: Math.round((Math.random() - 0.5) * 10),
    })
    setNoteText('')
  }

  const addSticker = async stickerId => {
    if (!canEdit) return
    await addSubItem(roomId, 'zine', user, {
      kind: 'sticker',
      stickerId,
      x: 15 + Math.round(Math.random() * 65),
      y: 15 + Math.round(Math.random() * 65),
      rotate: Math.round((Math.random() - 0.5) * 20),
    })
  }

  const addPhotoCutout = async (mediaUrl, caption = '') => {
    if (!canEdit || !mediaUrl) return
    await addSubItem(roomId, 'zine', user, {
      kind: 'photo',
      mediaUrl,
      text: caption,
      x: 12 + Math.round(Math.random() * 50),
      y: 10 + Math.round(Math.random() * 48),
      rotate: Math.round((Math.random() - 0.5) * 8),
    })
  }

  const handleUploadCutout = async e => {
    const file = e.target.files?.[0]
    if (!file || !canEdit) return
    setUploading(true)
    try {
      const url = await uploadRoomImage(roomId, file)
      await addPhotoCutout(url, file.name.replace(/\.[^.]+$/, ''))
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const startDrag = (e, item) => {
    if (!canEdit || !boardRef.current) return
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    const rect = boardRef.current.getBoundingClientRect()
    dragRef.current = {
      id: item.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.x ?? 20,
      origY: item.y ?? 20,
      rect,
    }
  }

  const onDragMove = e => {
    if (!dragRef.current) return
    const { id, startX, startY, origX, origY, rect } = dragRef.current
    const dxPct = ((e.clientX - startX) / rect.width) * 100
    const dyPct = ((e.clientY - startY) / rect.height) * 100
    const nx = Math.max(2, Math.min(82, Math.round(origX + dxPct)))
    const ny = Math.max(2, Math.min(82, Math.round(origY + dyPct)))
    setItems(prev => prev.map(it => (it.id === id ? { ...it, x: nx, y: ny } : it)))
    dragRef.current.lastX = nx
    dragRef.current.lastY = ny
  }

  const endDrag = async () => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag || drag.lastX === undefined) return
    await updateSubItem(roomId, 'zine', drag.id, { x: drag.lastX, y: drag.lastY })
  }

  const exportZinePng = async () => {
    setExporting(true)
    try {
      const canvas = document.createElement('canvas')
      canvas.width = 1200
      canvas.height = 800
      const ctx = canvas.getContext('2d')

      ctx.fillStyle = '#fffdf8'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)'
      ctx.lineWidth = 1
      for (let gx = 40; gx < 1200; gx += 40) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, 800)
        ctx.stroke()
      }
      for (let gy = 40; gy < 800; gy += 40) {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(1200, gy)
        ctx.stroke()
      }

      ctx.fillStyle = '#0f172a'
      ctx.font = 'bold 28px sans-serif'
      ctx.fillText(`${roomTitle || 'Memory Room'} · Scrapbook Zine`, 36, 50)

      for (const item of items) {
        const px = ((item.x ?? 20) / 100) * canvas.width
        const py = ((item.y ?? 20) / 100) * canvas.height
        ctx.save()
        ctx.translate(px + 90, py + 70)
        ctx.rotate(((item.rotate || 0) * Math.PI) / 180)
        if (item.kind === 'note') {
          ctx.fillStyle = '#fce7f3'
          ctx.strokeStyle = '#0f172a'
          ctx.lineWidth = 3
          ctx.fillRect(-90, -50, 190, 110)
          ctx.strokeRect(-90, -50, 190, 110)
          ctx.fillStyle = '#0f172a'
          ctx.font = 'bold 16px sans-serif'
          ctx.fillText((item.text || '').slice(0, 28), -75, -10)
        } else if (item.kind === 'sticker') {
          ctx.fillStyle = '#e0f2fe'
          ctx.strokeStyle = '#0f172a'
          ctx.lineWidth = 3
          ctx.beginPath()
          ctx.arc(0, 0, 34, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
          ctx.fillStyle = '#0f172a'
          ctx.font = 'bold 12px monospace'
          ctx.textAlign = 'center'
          ctx.fillText(String(item.stickerId || '★').toUpperCase(), 0, 4)
        }
        ctx.restore()
      }

      const link = document.createElement('a')
      link.download = `${(roomTitle || 'memory-room').toLowerCase().replace(/\s+/g, '-')}-zine.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-5">
      {canEdit && (
        <div className="glass-surface dm-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="dm-heading font-cartoon text-base font-bold text-slate-950">
                Collaborative Scrapbook Zine
              </h2>
              <p className="dm-muted text-xs font-medium text-slate-500">
                Drag notes, photo cutouts, and stickers anywhere on the page.
              </p>
            </div>
            <button
              type="button"
              onClick={exportZinePng}
              disabled={exporting}
              className="btn-secondary px-4 py-1.5 text-xs"
            >
              {exporting ? 'Exporting…' : 'Export Zine PNG ↓'}
            </button>
          </div>

          <form onSubmit={addNote} className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              className="input flex-1"
              placeholder="Write a ripped-paper note for the zine…"
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
            />
            <div className="flex items-center gap-1.5">
              {NOTE_COLORS.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setNoteColor(c.id)}
                  title={c.label}
                  className={`h-6 w-6 rounded-full border-2 ${c.id} ${
                    noteColor === c.id ? 'scale-110 border-slate-950' : 'border-slate-400'
                  }`}
                />
              ))}
            </div>
            <button className="btn whitespace-nowrap px-5 text-xs" disabled={!noteText.trim()}>
              + Pin Note
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <span className="dm-muted font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Stickers:
            </span>
            {STICKERS.map(st => {
              const Icon = st.Icon
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => addSticker(st.id)}
                  className="dm-chip inline-flex items-center gap-1 rounded-full border-2 border-slate-900 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-[0_2px_0_#0f172a] transition hover:-translate-y-0.5 hover:bg-sky-50"
                >
                  <Icon className="h-4 w-4" />
                  <span>{st.label}</span>
                </button>
              )
            })}

            <label className="dm-chip cursor-pointer rounded-full border-2 border-slate-900 bg-emerald-100 px-3 py-1 text-[11px] font-bold text-slate-900 shadow-[0_2px_0_#0f172a] hover:bg-emerald-200">
              {uploading ? 'Uploading…' : '+ Upload Photo Cutout'}
              <input type="file" accept="image/*" className="hidden" onChange={handleUploadCutout} />
            </label>
          </div>

          {photoMemories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="dm-muted shrink-0 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                From Wall:
              </span>
              {photoMemories.slice(0, 8).map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => addPhotoCutout(m.mediaUrl, m.text?.slice(0, 40) || m.date)}
                  className="shrink-0 overflow-hidden rounded-xl border-2 border-slate-900 bg-white p-0.5 shadow-[0_2px_0_#0f172a] transition hover:-translate-y-0.5"
                  title="Pin this photo to the zine"
                >
                  <img src={m.mediaUrl} alt="" className="h-10 w-10 rounded-lg object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Freeform Scrapbook Canvas */}
      <div
        ref={boardRef}
        onPointerMove={onDragMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="dm-card relative min-h-[440px] w-full overflow-hidden rounded-[1.75rem] border-2 border-slate-900 bg-[#fffdf8] p-4 shadow-[0_6px_0_#0f172a] sm:min-h-[520px]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(15,23,42,0.12) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div className="pointer-events-none flex items-center justify-between">
          <span className="rounded-full border border-slate-900/20 bg-white/80 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
            {roomTitle} · Zine Page
          </span>
          <span className="font-mono text-[10px] font-bold text-slate-400">
            {items.length} item(s) pinned
          </span>
        </div>

        {items.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
            <p className="dm-muted max-w-xs font-cartoon text-sm font-semibold text-slate-400">
              Pin a note, sticker, or photo cutout above — then drag them around to design your page!
            </p>
          </div>
        )}

        {items.map(item => {
          const canDelete = isOwner || !item.userId || item.userId === user.uid
          const stickerMeta = STICKERS.find(s => s.id === item.stickerId)
          const StickerIcon = stickerMeta?.Icon

          return (
            <div
              key={item.id}
              onPointerDown={e => startDrag(e, item)}
              style={{
                left: `${item.x ?? 20}%`,
                top: `${item.y ?? 20}%`,
                transform: `rotate(${item.rotate || 0}deg)`,
              }}
              className={`group absolute touch-none select-none ${canEdit ? 'cursor-grab active:cursor-grabbing' : ''}`}
            >
              {canEdit && canDelete && (
                <button
                  type="button"
                  onPointerDown={e => e.stopPropagation()}
                  onClick={() => deleteSubItem(roomId, 'zine', item.id)}
                  className="absolute -right-2 -top-2 z-20 hidden h-5 w-5 items-center justify-center rounded-full border border-slate-900 bg-pink-200 text-[10px] font-bold text-slate-900 group-hover:flex"
                  aria-label="Remove zine item"
                >
                  ×
                </button>
              )}

              {item.kind === 'note' && (
                <div
                  className={`max-w-[200px] rounded-2xl border-2 border-slate-900 px-3.5 py-2.5 text-xs font-bold text-slate-900 shadow-[0_4px_0_#0f172a] ${
                    item.color || 'bg-pink-100'
                  }`}
                >
                  <span className="mx-auto mb-1.5 block h-2.5 w-10 -rotate-2 rounded-sm border border-slate-900 bg-white/80" />
                  <p className="font-cartoon leading-snug">{item.text}</p>
                  <p className="mt-1 font-mono text-[9px] text-slate-600">— {item.author}</p>
                </div>
              )}

              {item.kind === 'sticker' && StickerIcon && (
                <div className="drop-shadow-md transition-transform group-hover:scale-110">
                  <StickerIcon className="h-14 w-14" />
                </div>
              )}

              {item.kind === 'photo' && (
                <div className="w-36 rounded-2xl border-2 border-slate-900 bg-white p-1.5 shadow-[0_4px_0_#0f172a] sm:w-44">
                  <span className="mx-auto -mt-3 mb-1 block h-3 w-12 rounded-sm border border-slate-900 bg-sky-200" />
                  <img
                    src={item.mediaUrl}
                    alt={item.text || 'zine cutout'}
                    className="h-28 w-full rounded-xl border border-slate-900 object-cover pointer-events-none"
                  />
                  {item.text && (
                    <p className="mt-1 truncate px-1 font-cartoon text-[11px] font-semibold text-slate-900">
                      {item.text}
                    </p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
