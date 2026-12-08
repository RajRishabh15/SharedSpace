import { Link } from 'react-router-dom'
import { ROOM_CATEGORIES } from '../store'

const PILLARS = [
  {
    tag: '01 · Timeline',
    title: 'Living Chronology',
    desc: 'Photos, notes, and milestones automatically arrange by year into a shared archive.',
  },
  {
    tag: '02 · Canvas',
    title: 'Shared Whiteboard',
    desc: 'Sketch freely together and pin translucent sticky notes side by side in real time.',
  },
  {
    tag: '03 · Sound & Film',
    title: 'Music & Video Vault',
    desc: 'Attach Spotify, Apple Music, or YouTube memories to the exact moments they soundtracked.',
  },
  {
    tag: '04 · Capsule',
    title: 'Time-Locked Letters',
    desc: 'Seal messages until a chosen future date — unreadable by anyone until the countdown ends.',
  },
]

export default function Landing() {
  return (
    <div className="space-y-8 pt-6 sm:pt-12">
      <section className="glass-panel relative overflow-hidden p-8 text-center sm:p-14">
        <div className="mb-5 flex justify-center">
          <span className="glass-pill font-mono text-[11px] uppercase tracking-widest text-cyan-200">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(166,243,250,0.9)]" />
            Private Shared Spaces
          </span>
        </div>

        <h1 className="mx-auto mb-4 max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          Preserve memories together.
        </h1>

        <p className="mx-auto mb-8 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
          A quiet, collaborative space for couples, close friends, and families to collect moments,
          sketch together, save songs, and seal time capsules.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/signup" className="btn px-7 py-3 text-sm">
            Get Started
          </Link>
          <Link to="/login" className="btn-secondary px-7 py-3 text-sm">
            Log in
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {ROOM_CATEGORIES.map(cat => (
            <span key={cat.id} className={`glass-pill ${cat.badge}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${cat.dot}`} />
              {cat.label}
            </span>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {PILLARS.map(item => (
          <div key={item.tag} className="glass-surface transition duration-200 hover:border-white/25 hover:bg-white/[0.07]">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-cyan-200/80">{item.tag}</p>
            <h2 className="mb-1.5 text-lg font-medium tracking-tight text-white">{item.title}</h2>
            <p className="text-sm leading-relaxed text-white/65">{item.desc}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
