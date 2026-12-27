import { useState } from 'react'

export default function MemoryReceipt({ room, counts, memories = [], onClose }) {
  const [downloading, setDownloading] = useState(false)

  const contributorMap = {}
  memories.forEach(m => {
    const who = m.author || 'Member'
    contributorMap[who] = (contributorMap[who] || 0) + 1
  })
  const topContributor =
    Object.entries(contributorMap).sort((a, b) => b[1] - a[1])[0]?.[0] || room.members?.[0] || 'You'

  const reactionTotals = {}
  memories.forEach(m => {
    if (m.reactions && typeof m.reactions === 'object') {
      Object.entries(m.reactions).forEach(([emoji, list]) => {
        if (Array.isArray(list)) reactionTotals[emoji] = (reactionTotals[emoji] || 0) + list.length
      })
    }
  })
  const topEmoji = Object.entries(reactionTotals).sort((a, b) => b[1] - a[1])[0]?.[0] || '❤️'

  const totalItems =
    (counts.Memories || 0) +
    (counts.Whiteboard || 0) +
    (counts.Music || 0) +
    (counts.Videos || 0) +
    (counts['Time Capsule'] || 0) +
    (counts.Zine || 0) +
    (counts['Film Roll'] || 0)

  const rows = [
    ['MEMORIES & PHOTOS', counts.Memories || 0],
    ['DOODLE STROKES', counts.Whiteboard || 0],
    ['SAVED SONGS', counts.Music || 0],
    ['VIDEO CLIPS', counts.Videos || 0],
    ['TIME CAPSULES', counts['Time Capsule'] || 0],
    ['ZINE CUTOUTS', counts.Zine || 0],
    ['FILM EXPOSURES', counts['Film Roll'] || 0],
    ['STORY THREADS', counts.Threads || 0],
  ]

  const downloadReceipt = () => {
    setDownloading(true)
    try {
      const canvas = document.createElement('canvas')
      canvas.width = 640
      canvas.height = 860
      const ctx = canvas.getContext('2d')

      ctx.fillStyle = '#fffdf7'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.strokeStyle = '#0f172a'
      ctx.lineWidth = 4
      ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36)

      ctx.fillStyle = '#0f172a'
      ctx.textAlign = 'center'
      ctx.font = 'bold 28px monospace'
      ctx.fillText('MEMORY ROOMS RECEIPT', 320, 74)
      ctx.font = '16px monospace'
      ctx.fillText((room.title || 'MEMORY ROOM').toUpperCase().slice(0, 32), 320, 108)
      ctx.fillText('----------------------------------------', 320, 140)

      ctx.textAlign = 'left'
      ctx.font = 'bold 18px monospace'
      let y = 185
      rows.forEach(([label, val]) => {
        ctx.fillText(label, 54, y)
        ctx.textAlign = 'right'
        ctx.fillText(String(val), 586, y)
        ctx.textAlign = 'left'
        y += 42
      })

      ctx.textAlign = 'center'
      ctx.fillText('----------------------------------------', 320, y + 10)
      y += 52
      ctx.font = 'bold 22px monospace'
      ctx.fillText(`TOTAL MOMENTS SAVED: ${totalItems}`, 320, y)
      y += 42
      ctx.font = '16px monospace'
      ctx.fillText(`TOP STORYTELLER: ${String(topContributor).slice(0, 22)}`, 320, y)
      y += 32
      ctx.fillText(`ROOM VIBE: ${topEmoji}  |  MEMBERS: ${room.members?.length || 1}`, 320, y)

      // Retro barcode
      y += 60
      for (let i = 0; i < 48; i++) {
        const w = (i % 3) + 2
        ctx.fillRect(110 + i * 9, y, w, 58)
      }
      ctx.font = '13px monospace'
      ctx.fillText('THANK YOU FOR KEEPING THESE MEMORIES', 320, y + 88)

      const a = document.createElement('a')
      a.download = `${(room.title || 'memory-room').toLowerCase().replace(/\s+/g, '-')}-receipt.png`
      a.href = canvas.toDataURL('image/png')
      a.click()
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border-2 border-slate-900 bg-[#fffdf7] p-6 font-mono text-slate-900 shadow-[0_10px_0_#0f172a]"
      >
        <div className="border-b-2 border-dashed border-slate-900/25 pb-4 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-violet-700">
            Trip Wrapped · Keepsake
          </p>
          <h2 className="mt-1 text-lg font-extrabold tracking-tight text-slate-950">
            {room.title}
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {room.members?.length || 1} member(s) · Issued {new Date().toLocaleDateString()}
          </p>
        </div>

        <div className="space-y-2 border-b-2 border-dashed border-slate-900/25 py-4 text-xs">
          {rows.map(([label, val]) => (
            <div key={label} className="flex items-center justify-between">
              <span className="font-semibold text-slate-600">{label}</span>
              <span className="font-extrabold text-slate-950">{val}</span>
            </div>
          ))}
        </div>

        <div className="space-y-1.5 border-b-2 border-dashed border-slate-900/25 py-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-700">TOTAL SAVED</span>
            <span className="rounded-full border border-slate-900 bg-emerald-200 px-2.5 py-0.5 font-extrabold">
              {totalItems} moments
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600">TOP CONTRIBUTOR</span>
            <span className="font-bold">{topContributor}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600">FAVORITE REACTION</span>
            <span className="text-base">{topEmoji}</span>
          </div>
        </div>

        {/* Barcode */}
        <div className="py-4 text-center">
          <div className="mx-auto flex h-10 w-56 items-stretch justify-between">
            {Array.from({ length: 32 }).map((_, i) => (
              <span
                key={i}
                className="bg-slate-900"
                style={{ width: i % 3 === 0 ? '3px' : i % 2 === 0 ? '2px' : '1px' }}
              />
            ))}
          </div>
          <p className="mt-2 text-[10px] font-bold tracking-widest text-slate-400">
            KEEPING MEMORIES ALIVE
          </p>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={downloadReceipt}
            disabled={downloading}
            className="btn flex-1 text-xs"
          >
            {downloading ? 'Rendering…' : 'Download Receipt PNG ↓'}
          </button>
          <button type="button" onClick={onClose} className="btn-secondary px-4 text-xs">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
