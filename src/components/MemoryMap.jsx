import { useEffect, useMemo, useState } from 'react'
import { subscribeSubcollection } from '../store'
import { StickerPlane } from './CartoonDoodles'

const geocodeCache = new Map()

function buildOsmEmbedUrl(lat, lng) {
  const delta = 0.04
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat},${lng}`
}

export default function MemoryMap({ roomId, user }) {
  const [items, setItems] = useState([])
  const [resolvedCoords, setResolvedCoords] = useState({})
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => subscribeSubcollection(roomId, 'memories', user, setItems, 'date'), [roomId, user])

  const locatedItems = useMemo(
    () => items.filter(m => m.location || (typeof m.lat === 'number' && typeof m.lng === 'number')),
    [items]
  )

  useEffect(() => {
    let active = true
    locatedItems.forEach(async item => {
      if (typeof item.lat === 'number' && typeof item.lng === 'number') return
      if (!item.location || resolvedCoords[item.id]) return
      if (geocodeCache.has(item.location)) {
        const cached = geocodeCache.get(item.location)
        if (active && cached) setResolvedCoords(prev => ({ ...prev, [item.id]: cached }))
        return
      }
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(item.location)}`
        )
        const data = await res.json()
        if (data?.[0]) {
          const coords = { lat: Number(data[0].lat), lng: Number(data[0].lon) }
          geocodeCache.set(item.location, coords)
          if (active) setResolvedCoords(prev => ({ ...prev, [item.id]: coords }))
        }
      } catch {
        // ignore network lookup errors
      }
    })
    return () => {
      active = false
    }
  }, [locatedItems, resolvedCoords])

  const activeItem =
    locatedItems.find(i => i.id === selectedId) || locatedItems[0] || null

  const activeCoords = activeItem
    ? typeof activeItem.lat === 'number' && typeof activeItem.lng === 'number'
      ? { lat: activeItem.lat, lng: activeItem.lng }
      : resolvedCoords[activeItem.id] || null
    : null

  if (locatedItems.length === 0) {
    return (
      <div className="glass-surface dm-muted flex flex-col items-center gap-3 py-16 text-center text-sm font-semibold text-neutral-500">
        <StickerPlane className="h-12 w-12" />
        <span>
          No locations pinned yet. Add a location or tap &ldquo;Use My GPS&rdquo; when posting a memory!
        </span>
      </div>
    )
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Left: Pinned Places List */}
      <div className="space-y-2.5 lg:col-span-5">
        {locatedItems.map(item => {
          const isSelected = activeItem?.id === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`glass-surface flex w-full items-center gap-3 p-3.5 text-left transition ${
                isSelected ? 'dm-card-active ring-2 ring-violet-400' : 'dm-card hover:-translate-y-0.5'
              }`}
            >
              {item.mediaUrl ? (
                <img
                  src={item.mediaUrl}
                  alt={item.location || item.date}
                  className="h-14 w-14 shrink-0 rounded-xl border-2 border-slate-900 object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 bg-sky-100 text-lg">
                  📍
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="dm-heading truncate font-cartoon text-base font-bold text-slate-950">
                  {item.location || `${item.lat}, ${item.lng}`}
                </p>
                <p className="dm-muted font-mono text-[10px] font-bold text-slate-500">
                  {item.date} · {item.author}
                </p>
                {item.text && (
                  <p className="dm-body mt-0.5 truncate text-xs font-semibold text-slate-600">{item.text}</p>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* Right: Interactive OpenStreetMap View */}
      <div className="glass-surface overflow-hidden p-0 lg:col-span-7">
        {activeCoords ? (
          <iframe
            title={activeItem?.location || 'Memory Map'}
            src={buildOsmEmbedUrl(activeCoords.lat, activeCoords.lng)}
            className="h-[380px] w-full border-0 sm:h-[440px]"
            loading="lazy"
          />
        ) : (
          <div className="dm-muted flex h-[380px] items-center justify-center p-6 text-center text-sm font-semibold text-slate-500">
            Locating &ldquo;{activeItem?.location}&rdquo; on OpenStreetMap…
          </div>
        )}
        {activeItem && (
          <div className="dm-divider flex flex-wrap items-center justify-between gap-2 border-t-2 border-slate-900/15 p-3.5 text-xs">
            <span className="dm-heading font-bold text-slate-900">
              📍 {activeItem.location || `${activeItem.lat}, ${activeItem.lng}`}
            </span>
            {activeCoords && (
              <a
                href={`https://www.openstreetmap.org/?mlat=${activeCoords.lat}&mlon=${activeCoords.lng}#map=14/${activeCoords.lat}/${activeCoords.lng}`}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary px-3 py-1 text-[11px]"
              >
                Open in OpenStreetMap ↗
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
