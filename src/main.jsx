import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth, isFirebaseConfigured } from './firebase'
import NeonGlyphs from './components/NeonGlyphs'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Room from './pages/Room'
import './index.css'

const BW_COLORS = ['#111827', '#3f3f46', '#52525b', '#71717a', '#18181b']
const LIGHT_COLORFUL_PALETTE = ['#e11d48', '#f59e0b', '#0284c7', '#8b5cf6', '#10b981']

function FloatingNav({ user, isColorful, onActivateColor, onSignOut }) {
  const location = useLocation()
  const isRoom = location.pathname.startsWith('/room/')

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-40 mx-auto w-full max-w-4xl px-4">
      <nav className="glass-nav pointer-events-auto flex items-center justify-between gap-3 px-2.5 py-2">
        <div className="flex items-center gap-2.5">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 transition hover:bg-black/[0.04]"
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-500 ${
                isColorful
                  ? 'border-rose-300/70 bg-gradient-to-br from-rose-500 via-amber-400 to-sky-400 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.6)]'
                  : 'border-neutral-900/20 bg-neutral-900 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.3)]'
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-white shadow-sm" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-neutral-900">Memory Rooms</span>
          </Link>

          {user && isRoom && (
            <Link
              to="/"
              className="hidden rounded-full border border-neutral-900/[0.12] bg-white/70 px-3 py-1 text-xs font-medium text-neutral-700 transition hover:bg-white hover:text-neutral-950 sm:inline-flex"
            >
              Rooms
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden max-w-[160px] truncate text-xs text-neutral-600 sm:inline">
                {user.displayName || user.email}
              </span>
              <button onClick={onSignOut} className="btn-secondary px-4 py-1.5 text-xs">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={onActivateColor} className="btn-secondary px-4 py-1.5 text-xs">
                Log in
              </Link>
              <Link to="/signup" onClick={onActivateColor} className="btn px-4 py-1.5 text-xs">
                Start a Memory
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

function AppShell() {
  const location = useLocation()
  const [user, setUser] = useState(isFirebaseConfigured ? undefined : null)
  const [colorUnlocked, setColorUnlocked] = useState(false)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, setUser)
  }, [])

  const isColorful =
    Boolean(user) ||
    colorUnlocked ||
    location.pathname === '/login' ||
    location.pathname === '/signup' ||
    location.pathname.startsWith('/room/')

  const activateColor = () => setColorUnlocked(true)

  const handleSignOut = async () => {
    if (auth) await signOut(auth)
  }

  return (
    <div
      data-theme={isColorful ? 'color' : 'bw'}
      className={`relative min-h-screen overflow-x-clip transition-colors duration-700 ${
        isColorful
          ? 'bg-gradient-to-br from-rose-50 via-amber-50/70 to-sky-50 text-slate-900'
          : 'bg-[#f6f6f7] text-neutral-900'
      }`}
    >
      <div className="pointer-events-none fixed inset-0 z-0 transform-gpu will-change-transform">
        <NeonGlyphs
          colors={isColorful ? LIGHT_COLORFUL_PALETTE : BW_COLORS}
          characters="MEMORYROOMS0123456789✦★♡∞·"
          cellSize={18}
          depth={5}
          tilt={12}
          turn={0}
          perspective={60}
          sway={0.2}
          density={0.08}
          speed={0.11}
          trails={0}
          glow={0.35}
          scramble={0.3}
          fade={0.75}
          aberration={isColorful ? 0.2 : 0}
          mouseInteraction={true}
          burstOnClick={true}
          lightMode={true}
          dpr={1}
          opacity={isColorful ? 0.52 : 0.42}
        />
        <div
          className={`absolute inset-0 transition-colors duration-700 ${
            isColorful
              ? 'bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.22),rgba(255,248,246,0.65)_68%,rgba(255,243,245,0.88))]'
              : 'bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.22),rgba(246,246,247,0.68)_68%,rgba(242,242,244,0.9))]'
          }`}
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <FloatingNav
          user={user === undefined ? null : user}
          isColorful={isColorful}
          onActivateColor={activateColor}
          onSignOut={handleSignOut}
        />

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-24 sm:px-6">
          {user === undefined ? (
            <div className="flex min-h-[60vh] items-center justify-center">
              <div className="glass-pill px-5 py-2.5 text-sm text-neutral-700">Initializing workspace…</div>
            </div>
          ) : (
            <Routes>
              <Route
                path="/"
                element={
                  user ? (
                    <Dashboard user={user} />
                  ) : (
                    <Landing isColorful={isColorful} onActivateColor={activateColor} />
                  )
                }
              />
              <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
              <Route path="/signup" element={user ? <Navigate to="/" replace /> : <Signup />} />
              <Route path="/room/:id" element={user ? <Room user={user} /> : <Navigate to="/login" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          )}
        </main>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  </StrictMode>
)
