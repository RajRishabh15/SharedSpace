import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth, isFirebaseConfigured } from './firebase'
import LoadingScreen from './components/LoadingScreen'
import { FloatingStickers } from './components/CartoonDoodles'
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
    <header className="pointer-events-none fixed inset-x-0 top-4 z-40 mx-auto w-full max-w-4xl px-4">
      <nav className="glass-nav pointer-events-auto flex items-center justify-between gap-3 px-2.5 py-2">
        <div className="flex items-center gap-2.5">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 transition hover:bg-violet-50/70"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-900 bg-gradient-to-br from-sky-300 via-violet-300 to-pink-300 shadow-[0_2px_0_#0f172a]">
              <span className="h-2.5 w-2.5 rounded-full border border-slate-900 bg-white" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-slate-900">Memory Rooms</span>
          </Link>

          {user && isRoom && (
            <Link
              to="/"
              className="hidden rounded-full border border-sky-200 bg-white/80 px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-sky-50 hover:text-slate-950 sm:inline-flex"
            >
              Rooms
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden max-w-[160px] truncate text-xs text-slate-600 sm:inline">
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
  const [user, setUser] = useState(isFirebaseConfigured ? undefined : null)
  const [introReady, setIntroReady] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIntroReady(true), 1200)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, setUser)
  }, [])

  const handleSignOut = async () => {
    if (auth) await signOut(auth)
  }

  const isLoading = user === undefined || !introReady

  return (
    <div className="relative min-h-screen overflow-x-clip bg-gradient-to-br from-sky-50 via-violet-50/60 to-pink-50 text-slate-900">
      <AnimatePresence>
        {isLoading && (
          <motion.div
            key="loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="fixed inset-0 z-50"
          >
            <LoadingScreen fullScreen label="Loading Memory Rooms…" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bright pastel ambient mesh (light blue, light green, light lavender, light pink) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-sky-200/60 blur-3xl" />
        <div className="absolute right-[-6rem] top-12 h-[26rem] w-[26rem] rounded-full bg-pink-200/55 blur-3xl" />
        <div className="absolute bottom-[-8rem] left-1/4 h-[28rem] w-[28rem] rounded-full bg-emerald-200/45 blur-3xl" />
        <div className="absolute bottom-10 right-1/4 h-[24rem] w-[24rem] rounded-full bg-violet-200/55 blur-3xl" />
      </div>
      <FloatingStickers />

      <div className="relative z-10 flex min-h-screen flex-col">
        <FloatingNav user={user === undefined ? null : user} onSignOut={handleSignOut} />

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-24 sm:px-6">
          {user !== undefined && (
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
