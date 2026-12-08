import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../firebase'
import { ROOM_CATEGORIES } from '../store'
import NeonGlyphs from '../components/NeonGlyphs'

const FEATURES = [
  { icon: '🕰️', title: 'Living Timeline', desc: 'Every photo and note automatically organizes by year so you can relive your story chronologically.' },
  { icon: '🎨', title: 'Shared Whiteboard', desc: 'Draw together and pin colorful sticky notes in real time — part Excalidraw, part digital scrapbook.' },
  { icon: '🎵', title: 'Music Memories', desc: 'Save Spotify, Apple Music, or YouTube Music tracks with the exact moment they remind you of.' },
  { icon: '📺', title: 'YouTube Collection', desc: 'Collect trip vlogs, hostel laughs, and shared playlists with instant embedded previews.' },
  { icon: '⏳', title: 'Time Capsule', desc: 'Write letters and lock memories until a future unlock date — sealed until the day arrives.' },
  { icon: '🔐', title: 'Private Roles', desc: 'Invite friends or family as Owners, Members, or read-only Viewers in your own private spaces.' },
]

export default function Landing({ onEnterDemo }) {
  const handleGoogleSignIn = () => {
    if (!auth) return
    signInWithPopup(auth, new GoogleAuthProvider()).catch(e => alert(e.message))
  }

  return (
    <div className="min-h-screen px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500 text-xl text-white shadow-sm">
              ✨
            </span>
            <span className="text-xl font-bold tracking-tight text-slate-900">Memory Rooms</span>
          </div>
          <span className="rounded-full border border-rose-200 bg-white/80 px-3 py-1 text-xs font-medium text-rose-600">
            {isFirebaseConfigured ? 'Firebase Connected' : 'Local Demo Ready'}
          </span>
        </header>

        <section className="relative mb-10 overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 p-8 text-center text-white shadow-xl sm:p-14">
          <div className="pointer-events-none absolute inset-0">
            <NeonGlyphs
              colors={['#a6f3fa', '#ea6fe0', '#6fd6f7', '#d351b6', '#5aaef0']}
              cellSize={16}
              depth={12}
              tilt={25}
              turn={0}
              perspective={60}
              sway={0.5}
              density={0.1}
              speed={0.15}
              trails={0.25}
              glow={0.75}
              scramble={0.5}
              fade={0.75}
              aberration={0.5}
              mouseInteraction={true}
              burstOnClick={true}
            />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/35 via-slate-950/55 to-slate-950/80" />

          <div className="relative z-10">
            <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-cyan-200 backdrop-blur">
              Private Digital Spaces · Timelines · Whiteboards · Time Capsules
            </p>
            <h1 className="mx-auto mb-4 max-w-2xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Preserve Memories Together
            </h1>
            <p className="mx-auto mb-8 max-w-2xl text-base text-slate-200 sm:text-lg">
              Create private digital spaces for friends, couples, families, and classmates.
              Collect photos, songs, YouTube videos, shared doodles, and sealed time capsules in one living timeline.
            </p>

            {!isFirebaseConfigured && (
              <div className="mx-auto mb-6 max-w-xl rounded-xl border border-amber-300/30 bg-amber-950/60 px-4 py-3 text-left text-xs text-amber-100 backdrop-blur">
                <p className="font-semibold text-amber-200">Running without Firebase `.env` config</p>
                <p className="mt-0.5 text-amber-100/90">
                  No `.env` file was found, so Google Sign-In is disabled. You can explore the full app right now in{' '}
                  <strong>Local Demo Mode</strong> (saved in your browser), or copy <code>.env.example</code> to <code>.env</code> with your Firebase keys.
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              {isFirebaseConfigured && (
                <button className="btn px-6 py-3 text-base" onClick={handleGoogleSignIn}>
                  Continue with Google
                </button>
              )}
              <button
                className={
                  isFirebaseConfigured
                    ? 'btn-secondary border-white/20 bg-white/10 px-6 py-3 text-base text-white hover:bg-white/20'
                    : 'btn px-6 py-3 text-base'
                }
                onClick={onEnterDemo}
              >
                {isFirebaseConfigured ? 'Try Interactive Demo' : 'Open Memory Rooms (Demo Mode)'}
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
              {ROOM_CATEGORIES.map(cat => (
                <span key={cat.id} className={`rounded-full border px-3 py-1 text-xs font-medium shadow-sm ${cat.badge}`}>
                  {cat.emoji} {cat.label}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(f => (
            <div key={f.title} className="card transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="mb-2 text-2xl">{f.icon}</div>
              <h2 className="mb-1 text-base font-bold text-slate-900">{f.title}</h2>
              <p className="text-sm leading-relaxed text-slate-600">{f.desc}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}
