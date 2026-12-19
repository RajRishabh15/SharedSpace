import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { subscribeSubcollection } from '../store'
import { DoodleHeart, StickerCamera } from './CartoonDoodles'

const MODES = [
  { id: 'months', label: 'Months' },
  { id: 'years', label: 'Years' },
  { id: 'all', label: 'All Photos' },
]

function formatMonthLabel(dateStr) {
  if (!dateStr) return 'Undated'
  const d = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(d.getTime())) return dateStr.slice(0, 7)
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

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

export default function Timeline({ roomId, user }) {
  const [items, setItems] = useState([])
  const [mode, setMode] = useState('months')
  const [selectedYear, setSelectedYear] = useState('all')
  const [activeItem, setActiveItem] = useState(null)

  useEffect(() => subscribeSubcollection(roomId, 'memories', user, setItems, 'date'), [roomId, user])

  const photoItems = useMemo(() => items.filter(m => m.mediaUrl || m.text), [items])

  const filteredItems = useMemo(() => {
    if (selectedYear === 'all') return photoItems
    return photoItems.filter(m => (m.date || '').startsWith(selectedYear))
  }, [photoItems, selectedYear])

  const activeIdx = activeItem ? filteredItems.findIndex(i => i.id === activeItem.id) : -1
  const stepLightbox = dir => {
    if (activeIdx < 0 || filteredItems.length === 0) return
    const nextIdx = (activeIdx + dir + filteredItems.length) % filteredItems.length
    setActiveItem(filteredItems[nextIdx])
  }

  useEffect(() => {
    if (!activeItem) return
    const onKey = e => {
      if (e.key === 'Escape') setActiveItem(null)
      else if (e.key === 'ArrowRight') stepLightbox(1)
      else if (e.key === 'ArrowLeft') stepLightbox(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const monthGroups = useMemo(() => {
    const map = new Map()
    filteredItems.forEach(item => {
      const key = (item.date || '').slice(0, 7) || 'undated'
      if (!map.has(key)) {
        map.set(key, { key, label: formatMonthLabel(item.date), items: [] })
      }
      map.get(key).items.push(item)
    })
    return Array.from(map.values())
  }, [filteredItems])

  const yearGroups = useMemo(() => {
    const map = new Map()
    photoItems.forEach(item => {
      const y = (item.date || '').slice(0, 4) || 'Other'
      if (!map.has(y)) {
        map.set(y, { year: y, items: [], photos: [] })
      }
      const g = map.get(y)
      g.items.push(item)
      if (item.mediaUrl) g.photos.push(item)
    })
    return Array.from(map.values())
  }, [photoItems])

  if (photoItems.length === 0) {
    return (
      <div className="glass-surface dm-muted flex flex-col items-center gap-3 py-16 text-center text-sm font-semibold text-neutral-500">
        <StickerCamera className="h-12 w-12" />
        <span>No photos or memories on the timeline yet. Save one in the Memories tab!</span>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Apple Photos-Style Top Library Switcher */}
      <div className="glass-surface flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex items-center gap-2">
          <div className="dm-chip flex items-center gap-1 rounded-full border-2 border-slate-900 bg-white p-1">
            {MODES.map(m => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id)
                  if (m.id === 'years') setSelectedYear('all')
                }}
                className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                  mode === m.id
                    ? 'dm-border-soft border border-slate-900 bg-gradient-to-r from-sky-300 via-violet-300 to-pink-300 text-slate-950 shadow-sm'
                    : 'dm-body text-slate-600 hover:text-slate-950'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {selectedYear !== 'all' && mode !== 'years' && (
            <button
              type="button"
              onClick={() => setSelectedYear('all')}
              className="glass-pill dm-chip-pink bg-pink-100 text-[11px] text-slate-900"
            >
              {selectedYear} ×
            </button>
          )}
        </div>

        <span className="dm-muted font-mono text-xs font-bold text-slate-500">
          {filteredItems.filter(i => i.mediaUrl).length} photos · {filteredItems.length} memories
        </span>
      </div>

      {/* Years Overview Mode */}
      {mode === 'years' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {yearGroups.map(group => {
            const hero = group.photos[0]
            return (
              <motion.button
                key={group.year}
                type="button"
                whileHover={{ y: -4, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setSelectedYear(group.year)
                  setMode('months')
                }}
                className="glass-surface dm-card group relative overflow-hidden p-0 text-left"
              >
                <div className="relative h-52 w-full overflow-hidden bg-gradient-to-br from-sky-100 via-violet-100 to-pink-100">
                  {hero ? (
                    <img
                      src={hero.mediaUrl}
                      alt={group.year}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <DoodleHeart className="h-14 w-14 opacity-70" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                    <div>
                      <p className="font-cartoon text-3xl font-bold leading-none">{group.year}</p>
                      <p className="mt-1 text-xs font-semibold text-white/85">
                        {group.photos.length} photos · {group.items.length} memories
                      </p>
                    </div>
                    <span className="rounded-full bg-white/25 px-3 py-1 text-[11px] font-bold backdrop-blur-md">
                      Open →
                    </span>
                  </div>
                </div>
              </motion.button>
            )
          })}
        </div>
      )}

      {/* Months Grouped Apple Timeline Mode */}
      {mode === 'months' && (
        <div className="space-y-7">
          {monthGroups.map(group => (
            <section key={group.key} className="space-y-3">
              <div className="flex items-baseline justify-between px-1">
                <h2 className="dm-heading font-cartoon text-2xl font-bold tracking-tight text-slate-950">
                  {group.label}
                </h2>
                <span className="dm-muted font-mono text-[11px] font-bold text-slate-500">
                  {group.items.length} {group.items.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                {group.items.map(item => (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveItem(item)}
                    className="group relative aspect-square overflow-hidden rounded-2xl border-2 border-slate-900 bg-white text-left shadow-[0_3px_0_#0f172a] focus:outline-none"
                  >
                    {item.mediaUrl ? (
                      <>
                        <img
                          src={item.mediaUrl}
                          alt={item.text || item.date}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent p-2.5 opacity-95 transition group-hover:opacity-100">
                          <p className="font-mono text-[10px] font-bold text-white/90">{item.date}</p>
                          {item.text && <p className="truncate text-xs font-bold text-white">{item.text}</p>}
                        </div>
                      </>
                    ) : (
                      <div className="dm-card flex h-full flex-col justify-between bg-gradient-to-br from-sky-50 via-violet-50 to-pink-50 p-3">
                        <span className="font-mono text-[10px] font-bold text-slate-500">{item.date}</span>
                        <p className="dm-heading line-clamp-4 text-xs font-bold leading-snug text-slate-800">
                          {item.text}
                        </p>
                        <span className="dm-muted text-[10px] font-semibold text-slate-500">{item.author}</span>
                      </div>
                    )}
                  </motion.button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* All Photos Edge-to-Edge Grid */}
      {mode === 'all' && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {filteredItems.map(item => (
            <motion.button
              key={item.id}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveItem(item)}
              className="group relative aspect-square overflow-hidden rounded-2xl border-2 border-slate-900 bg-white text-left shadow-[0_3px_0_#0f172a] focus:outline-none"
            >
              {item.mediaUrl ? (
                <>
                  <img
                    src={item.mediaUrl}
                    alt={item.text || item.date}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 to-transparent p-2">
                    <span className="font-mono text-[10px] font-bold text-white">{item.date}</span>
                  </div>
                </>
              ) : (
                <div className="dm-card flex h-full flex-col justify-between bg-violet-50 p-3">
                  <span className="font-mono text-[10px] font-bold text-slate-500">{item.date}</span>
                  <p className="dm-heading line-clamp-4 text-xs font-bold text-slate-800">{item.text}</p>
                  <span className="dm-muted text-[10px] font-semibold text-slate-500">{item.author}</span>
                </div>
              )}
            </motion.button>
          ))}
        </div>
      )}

      {/* Apple Photos Lightbox Modal */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="glass-panel max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto p-4 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="glass-pill dm-chip bg-sky-100 text-xs text-slate-900">{activeItem.date}</span>
                  <span className="dm-muted ml-2 text-xs font-bold text-slate-500">by {activeItem.author}</span>
                </div>
                <div className="flex items-center gap-2">
                  {filteredItems.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => stepLightbox(-1)}
                        className="btn-secondary px-3 py-1.5 text-xs"
                        aria-label="Previous memory"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        onClick={() => stepLightbox(1)}
                        className="btn-secondary px-3 py-1.5 text-xs"
                        aria-label="Next memory"
                      >
                        →
                      </button>
                    </>
                  )}
                  {activeItem.mediaUrl && (
                    <button
                      type="button"
                      onClick={() => downloadImage(activeItem.mediaUrl, `memory-${activeItem.date || 'photo'}.jpg`)}
                      className="btn px-4 py-1.5 text-xs"
                    >
                      Save Image ↓
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveItem(null)}
                    className="btn-secondary px-3.5 py-1.5 text-xs"
                  >
                    Close ×
                  </button>
                </div>
              </div>

              {activeItem.mediaUrl && (
                <div className="overflow-hidden rounded-2xl border-2 border-slate-900 bg-black/5">
                  <img
                    src={activeItem.mediaUrl}
                    alt={activeItem.text || 'memory'}
                    className="max-h-[58vh] w-full object-contain"
                  />
                </div>
              )}

              {activeItem.text && (
                <p className="dm-body whitespace-pre-wrap text-sm font-semibold leading-relaxed text-slate-800">
                  {activeItem.text}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
