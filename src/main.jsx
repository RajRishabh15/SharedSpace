import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, isFirebaseConfigured } from './firebase'
import { DEMO_USER } from './store'
import NeonGlyphs from './components/NeonGlyphs'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Room from './pages/Room'
import './index.css'

const DEMO_SESSION_KEY = 'memory_rooms_demo_active'

function FloatingNav({ user, onEnterDemo, onSignOut }) {
  const location = useLocation()
  const isRoom = location.pathname.startsWith('/room/')

  const handleGoogleSignIn = () => {
    if (!auth) return
    signInWithPopup(auth, new GoogleAuthProvider()).catch(e => alert(e.message))
  }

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
              <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-cyan-200/80 sm:inline-flex">
                {user.isDemo ? 'Demo' : 'Live'}
              </span>
              <span className="hidden max-w-[140px] truncate text-xs text-white/65 md:inline">
                {user.displayName || user.email}
              </span>
              <button onClick={onSignOut} className="btn-secondary px-4 py-1.5 text-xs">
                {user.isDemo ? 'Exit Demo' : 'Sign out'}
              </button>
            </>
          ) : (
            <>
              {isFirebaseConfigured && (
                <button onClick={handleGoogleSignIn} className="btn-secondary px-4 py-1.5 text-xs">
                  Sign in
                </button>
              )}
              <button onClick={onEnterDemo} className="btn px-4 py-1.5 text-xs">
                Open Space
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

function AppShell() {
  const [firebaseUser, setFirebaseUser] = useState(isFirebaseConfigured ? undefined : null)
  const [demoActive, setDemoActive] = useState(() => {
    try {
      return localStorage.getItem(DEMO_SESSION_KEY) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, setFirebaseUser)
  }, [])

  const enterDemo = () => {
    localStorage.setItem(DEMO_SESSION_KEY, '1')
    setDemoActive(true)
  }

  const handleSignOut = async () => {
    if (demoActive) {
      localStorage.removeItem(DEMO_SESSION_KEY)
      setDemoActive(false)
      return
    }
    if (auth) await signOut(auth)
  }

  const activeUser = firebaseUser === undefined ? null : firebaseUser || (demoActive ? DEMO_USER : null)

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#05060b] text-slate-100">
      {/* Whole-page interactive WebGL NeonGlyphs background */}
      <div className="pointer-events-none fixed inset-0 z-0">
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
          opacity={0.78}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(111,214,247,0.08),rgba(5,6,11,0.52)_68%,rgba(5,6,11,0.82))]" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <FloatingNav user={activeUser} onEnterDemo={enterDemo} onSignOut={handleSignOut} />

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-8 sm:px-6">
          {firebaseUser === undefined ? (
            <div className="flex min-h-[60vh] items-center justify-center">
              <div className="glass-pill px-5 py-2.5 text-sm text-white/80">Initializing workspace…</div>
            </div>
          ) : !activeUser ? (
            <Landing onEnterDemo={enterDemo} />
          ) : (
            <Routes>
              <Route path="/" element={<Dashboard user={activeUser} />} />
              <Route path="/room/:id" element={<Room user={activeUser} />} />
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
