import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ROOM_CATEGORIES } from '../store'

const CHAPTERS = [
  { id: 'Memories', label: '01 · Photo Spread', folio: 'Pages 01 — 02' },
  { id: 'Sketchbook', label: '02 · Sketchbook', folio: 'Pages 03 — 04' },
  { id: 'Soundtrack', label: '03 · Liner Notes', folio: 'Pages 05 — 06' },
  { id: 'Capsule', label: '04 · Sealed Letter', folio: 'Pages 07 — 08' },
]

const EDITIONS = [
  { title: 'Travel Logs', desc: 'Trip snapshots, road-trip playlists, and shared route notes in one volume.' },
  { title: 'Family Archives', desc: 'Year-by-year gatherings and milestones with read-only invites for relatives.' },
  { title: 'College Years', desc: 'Hostel vlogs, hackathon nights, and farewell signatures kept intact.' },
  { title: 'Close Friends', desc: 'Inside jokes, sketches, and sealed letters waiting for your next reunion.' },
]

export default function Landing({ isColorful = false, onActivateColor }) {
  const [chapterIndex, setChapterIndex] = useState(0)
  const chapter = CHAPTERS[chapterIndex]

  const prevChapter = () => setChapterIndex(i => (i - 1 + CHAPTERS.length) % CHAPTERS.length)
  const nextChapter = () => setChapterIndex(i => (i + 1) % CHAPTERS.length)

  return (
    <div className="space-y-8 pb-10 pt-3 sm:pt-8">
      {/* Open Photo Album Spread */}
      <section className="glass-panel relative overflow-hidden p-3 sm:p-5">
        <div
          className={`relative grid overflow-hidden rounded-[1.5rem] border transition-colors duration-500 lg:grid-cols-2 ${
            isColorful ? 'border-rose-200/70 bg-white/65' : 'border-neutral-900/[0.12] bg-white/75'
          }`}
        >
          {/* Center Book Spine / Binding Seam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-8 -translate-x-1/2 lg:flex lg:flex-col lg:items-center lg:justify-evenly"
          >
            <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-neutral-900/15" />
            <div className="absolute inset-y-0 w-full bg-gradient-to-r from-transparent via-neutral-900/[0.06] to-transparent" />
            {[0, 1, 2, 3, 4].map(stitch => (
              <span
                key={stitch}
                className="relative h-3 w-1.5 rounded-full border border-neutral-900/20 bg-white/90 shadow-sm"
              />
            ))}
          </div>

          {/* Left Album Page: Title, Dedication & Actions */}
          <div className="relative flex flex-col justify-between gap-8 border-b border-neutral-900/10 p-6 sm:p-9 lg:border-b-0 lg:border-r lg:border-neutral-900/10">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-neutral-400">
              <span>Volume I · Keepsake Edition</span>
              <span>Memory Rooms</span>
            </div>

            <div className="space-y-5">
              <div className="inline-flex">
                <span
                  className={`glass-pill font-mono text-[11px] uppercase tracking-widest ${
                    isColorful
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : 'border-neutral-900/15 bg-neutral-900/[0.04] text-neutral-800'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isColorful ? 'bg-rose-500' : 'bg-neutral-900'
                    }`}
                  />
                  Collaborative Photo Book
                </span>
              </div>

              <h1 className="font-serif text-4xl font-medium leading-[1.12] tracking-tight text-neutral-950 sm:text-5xl">
                A living photo album for the moments you keep.
              </h1>

              <p className="max-w-md text-sm leading-relaxed text-neutral-600 sm:text-base">
                Create private keepsake books with your friends, classmates, and family. Mount trip photos on a
                year-by-year timeline, sketch in the margins, pin songs to pages, and seal letters for future years.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/signup" onClick={onActivateColor} className="btn px-7 py-3 text-sm">
                  Start a Memory
                </Link>
                <Link to="/login" onClick={onActivateColor} className="btn-secondary px-7 py-3 text-sm">
                  Log in
                </Link>
              </div>
            </div>

            <div className="space-y-3 border-t border-neutral-900/10 pt-5">
              <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">Album Shelves</p>
              <div className="flex flex-wrap gap-2">
                {ROOM_CATEGORIES.map(cat => (
                  <span
                    key={cat.id}
                    className={`glass-pill ${
                      isColorful
                        ? cat.badge
                        : 'border-neutral-900/[0.12] bg-neutral-900/[0.04] text-neutral-800'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isColorful ? cat.dot : 'bg-neutral-800'
                      }`}
                    />
                    {cat.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Album Page: Interactive Scrapbook & Chapter Viewer */}
          <div className="relative flex flex-col justify-between gap-6 bg-neutral-900/[0.02] p-6 sm:p-9">
            {/* Chapter Header + Page Flip Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p
                  className={`font-mono text-[11px] uppercase tracking-widest ${
                    isColorful ? 'text-rose-600' : 'text-neutral-500'
                  }`}
                >
                  {chapter.folio}
                </p>
                <h2 className="mt-0.5 font-serif text-xl font-medium text-neutral-950">Goa Trip &apos;24</h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prevChapter}
                  className="btn-icon text-xs"
                  aria-label="Previous album page"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={nextChapter}
                  className="btn-icon text-xs"
                  aria-label="Next album page"
                >
                  →
                </button>
              </div>
            </div>

            {/* Chapter Content Spread */}
            <div className="min-h-[290px]">
              {chapter.id === 'Memories' && (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {/* Mounted Polaroid Frame 1 */}
                    <div className="-rotate-1 rounded-2xl border border-neutral-900/[0.12] bg-white p-2.5 shadow-[0_14px_28px_rgba(15,23,42,0.1)]">
                      <div
                        className={`relative h-36 overflow-hidden rounded-xl border p-3 transition-all duration-500 ${
                          isColorful
                            ? 'border-rose-200/60 bg-gradient-to-b from-indigo-900 via-rose-500/80 to-amber-300'
                            : 'border-neutral-900/10 bg-gradient-to-b from-neutral-900 via-neutral-600 to-neutral-300'
                        }`}
                      >
                        <div
                          className={`absolute bottom-4 left-4 right-4 h-10 rounded-full blur-xl ${
                            isColorful ? 'bg-amber-200/70' : 'bg-white/40'
                          }`}
                        />
                        <span className="relative font-mono text-[10px] uppercase tracking-wider text-white/90">
                          Anjuna · 18:14
                        </span>
                      </div>
                      <div className="px-1 pb-1 pt-2.5">
                        <p className="font-serif text-sm text-neutral-950">Golden hour on the rocks</p>
                        <p className="mt-0.5 font-mono text-[10px] text-neutral-500">Feb 14, 2024 · Maya</p>
                      </div>
                    </div>

                    {/* Mounted Polaroid Frame 2 */}
                    <div className="rotate-1 rounded-2xl border border-neutral-900/[0.12] bg-white p-2.5 shadow-[0_14px_28px_rgba(15,23,42,0.1)] sm:mt-4">
                      <div
                        className={`relative h-36 overflow-hidden rounded-xl border p-3 transition-all duration-500 ${
                          isColorful
                            ? 'border-sky-200/60 bg-gradient-to-br from-slate-800 via-sky-600 to-emerald-400'
                            : 'border-neutral-900/10 bg-gradient-to-br from-neutral-800 via-neutral-500 to-neutral-200'
                        }`}
                      >
                        <div
                          className={`absolute right-4 top-6 h-12 w-12 rounded-full blur-xl ${
                            isColorful ? 'bg-sky-200/60' : 'bg-white/45'
                          }`}
                        />
                        <span className="relative font-mono text-[10px] uppercase tracking-wider text-white/90">
                          NH-66 · 04:40
                        </span>
                      </div>
                      <div className="px-1 pb-1 pt-2.5">
                        <p className="font-serif text-sm text-neutral-950">Filter coffee before sunrise</p>
                        <p className="mt-0.5 font-mono text-[10px] text-neutral-500">Feb 12, 2024 · Sam</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-neutral-900/10 bg-white/80 px-4 py-2.5 text-xs">
                    <span className="italic text-neutral-700">&ldquo;Nobody wanted the evening to end.&rdquo;</span>
                    <div className="flex gap-1.5">
                      <span
                        className={`glass-pill py-0.5 ${
                          isColorful
                            ? 'border-rose-200 bg-rose-50 text-rose-700'
                            : 'border-neutral-900/15 bg-neutral-900 text-white'
                        }`}
                      >
                        {isColorful ? '❤️ 4' : '♥ 4'}
                      </span>
                      <span className="glass-pill py-0.5">{isColorful ? '🥹 2' : '★ 2'}</span>
                    </div>
                  </div>
                </div>
              )}

              {chapter.id === 'Sketchbook' && (
                <div className="space-y-4">
                  <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-2xl border border-neutral-900/[0.12] bg-white p-4">
                    <svg viewBox="0 0 360 140" className="h-full w-full" aria-hidden="true">
                      <path
                        d="M24 96 C 72 30, 128 118, 178 58 S 280 28, 332 82"
                        fill="none"
                        stroke={isColorful ? '#e11d48' : '#111827'}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M52 114 Q 160 72, 290 110"
                        fill="none"
                        stroke={isColorful ? '#f59e0b' : '#737373'}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray="6 6"
                      />
                    </svg>
                    <span className="glass-pill absolute bottom-3 left-3 text-[11px]">Margin Sketch Canvas</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div
                      className={`rounded-2xl border p-3.5 text-xs ${
                        isColorful
                          ? 'border-amber-200 bg-amber-50 text-amber-950'
                          : 'border-neutral-900/[0.12] bg-white text-neutral-900'
                      }`}
                    >
                      <p className="font-medium">Next volume: Coorg coffee estate in Nov</p>
                      <p className="mt-1.5 text-neutral-500">— Alex</p>
                    </div>
                    <div
                      className={`rounded-2xl border p-3.5 text-xs ${
                        isColorful
                          ? 'border-rose-200 bg-rose-50 text-rose-950'
                          : 'border-neutral-900/[0.12] bg-neutral-100 text-neutral-900'
                      }`}
                    >
                      <p className="font-medium">Pack two extra 35mm film rolls</p>
                      <p className="mt-1.5 text-neutral-500">— Maya</p>
                    </div>
                  </div>
                </div>
              )}

              {chapter.id === 'Soundtrack' && (
                <div className="space-y-4">
                  <div className="glass-surface space-y-3 bg-white/85">
                    <div className="flex items-center justify-between">
                      <span
                        className={`glass-pill ${
                          isColorful ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : ''
                        }`}
                      >
                        Spotify Track
                      </span>
                      <span className="font-mono text-[11px] text-neutral-400">Side A · Track 01</span>
                    </div>
                    <div>
                      <h3 className="font-serif text-lg text-neutral-950">Ilahi — Yeh Jawaani Hai Deewani</h3>
                      <p className="mt-1 text-xs italic text-neutral-600">
                        &ldquo;Played on repeat as soon as we crossed the state border at 5 AM.&rdquo;
                      </p>
                    </div>
                    <div className="flex h-9 items-end gap-1 pt-1" aria-hidden="true">
                      {[35, 70, 50, 90, 60, 80, 45, 95, 65, 50, 75, 40, 85, 55, 70, 45].map((h, idx) => (
                        <span
                          key={idx}
                          className={`flex-1 rounded-full ${
                            isColorful
                              ? 'bg-gradient-to-t from-rose-500 to-amber-400'
                              : 'bg-neutral-800'
                          }`}
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-neutral-900/10 bg-white/80 px-4 py-3 text-xs text-neutral-600">
                    Save YouTube vlogs, hostel recordings, and Spotify songs directly inside any album chapter.
                  </div>
                </div>
              )}

              {chapter.id === 'Capsule' && (
                <div className="space-y-4">
                  <div
                    className={`glass-surface space-y-3 bg-white/85 ${
                      isColorful ? 'border-amber-200' : 'border-neutral-900/15'
                    }`}
                  >
                    <span
                      className={`glass-pill ${
                        isColorful
                          ? 'border-amber-200 bg-amber-50 text-amber-800'
                          : 'bg-neutral-900 text-white'
                      }`}
                    >
                      Sealed · Unlocks Jan 1, 2028
                    </span>
                    <h3 className="font-serif text-lg text-neutral-950">Letter for Future Us</h3>
                    <div className="space-y-2 rounded-2xl border border-dashed border-neutral-900/20 bg-neutral-900/[0.02] p-4">
                      <div className="h-2.5 w-4/5 rounded-full bg-neutral-900/15 blur-[2px]" />
                      <div className="h-2.5 w-3/5 rounded-full bg-neutral-900/10 blur-[2px]" />
                      <p className="pt-1 font-mono text-[11px] text-neutral-500">
                        Tucked into the back cover · Hidden until unlock date
                      </p>
                    </div>
                  </div>
                  <div
                    className={`rounded-2xl border p-4 text-xs ${
                      isColorful
                        ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                        : 'border-neutral-900/[0.12] bg-white text-neutral-800'
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] uppercase tracking-wider ${
                        isColorful ? 'text-emerald-700' : 'text-neutral-500'
                      }`}
                    >
                      Opened Feb 14, 2025
                    </span>
                    <p className="mt-1.5 leading-relaxed text-neutral-700">
                      &ldquo;If you&apos;re reading this, it&apos;s been a full year since Anjuna Beach. Call everyone tonight.&rdquo;
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Chapter Selector Strip */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-neutral-900/10 pt-4">
              {CHAPTERS.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setChapterIndex(idx)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium backdrop-blur-md transition-all duration-200 ${
                    chapterIndex === idx
                      ? isColorful
                        ? 'border border-rose-300/60 bg-gradient-to-b from-rose-500 to-amber-500 text-white shadow-sm'
                        : 'border border-neutral-900 bg-neutral-900 text-white shadow-sm'
                      : 'border border-neutral-900/10 bg-white/80 text-neutral-600 hover:bg-white hover:text-neutral-950'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Album Editions Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {EDITIONS.map(ed => (
          <div key={ed.title} className="glass-surface space-y-1.5 transition duration-200 hover:border-neutral-900/20">
            <h3 className="font-serif text-base font-medium text-neutral-950">{ed.title}</h3>
            <p className="text-xs leading-relaxed text-neutral-600">{ed.desc}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
