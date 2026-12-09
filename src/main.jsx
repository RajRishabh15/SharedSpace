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

function FloatingNav({ user, onSignOut }) {
  const location = useLocation()
  const isRoom = location.pathname.startsWith('/room/')

  return (
    <header className="sticky top-4 z-30 mx-auto w-full max-w-4xl px-4">
      <nav className="glass-nav flex items-center justify-between gap-3 px-2.5 py-2">
        <div className="flex items-center gap-2.5">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 transition hover:bg-white/[0.08]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-cyan-300/35 via-fuchsia-400/25 to-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.45)]">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-200 shadow-[0_0_12px_rgba(166,243,250,0.9)]" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-white">Memory Rooms</span>
          </Link>

          {user && isRoom && (
            <Link
              to="/"
              className="hidden rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium text-white/80 transition hover:bg-white/[0.12] hover:text-white sm:inline-flex"
            >
              Rooms
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden max-w-[160px] truncate text-xs text-white/65 sm:inline">
                {user.displayName || user.email}
              </span>
              <button onClick={onSignOut} className="btn-secondary px-4 py-1.5 text-xs">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary px-4 py-1.5 text-xs">
                Log in
              </Link>
              <Link to="/signup" className="btn px-4 py-1.5 text-xs">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

function AppShell() {
  const [user, setUser] = useState(isFirebaseConfigured ? undefined : null)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, setUser)
  }, [])

  const handleSignOut = async () => {
    if (auth) await signOut(auth)
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#05060b] text-slate-100">
      <div className="pointer-events-none fixed inset-0 z-0 transform-gpu will-change-transform">
        <NeonGlyphs
          colors={['#a6f3fa', '#ea6fe0', '#6fd6f7', '#d351b6', '#5aaef0']}
          cellSize={18}
          depth={5}
          tilt={12}
          turn={0}
          perspective={60}
          sway={0.2}
          density={0.1}
          speed={0.12}
          trails={0}
          glow={0.5}
          scramble={0.4}
          fade={0.75}
          aberration={0.25}
          mouseInteraction={true}
          burstOnClick={true}
          dpr={1}
          opacity={0.75}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(111,214,247,0.08),rgba(5,6,11,0.52)_68%,rgba(5,6,11,0.82))]" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <FloatingNav user={user === undefined ? null : user} onSignOut={handleSignOut} />

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-8 sm:px-6">
          {user === undefined ? (
            <div className="flex min-h-[60vh] items-center justify-center">
              <div className="glass-pill px-5 py-2.5 text-sm text-white/80">Initializing workspace…</div>
            </div>
          ) : (
            <Routes>
              <Route path="/" element={user ? <Dashboard user={user} /> : <Landing />} />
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
