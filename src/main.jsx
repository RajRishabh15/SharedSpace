import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth, isFirebaseConfigured } from './firebase'
import { DEMO_USER } from './store'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Room from './pages/Room'
import './index.css'

const DEMO_SESSION_KEY = 'memory_rooms_demo_active'

function App() {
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

  if (firebaseUser === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8 text-slate-500">
        Loading Memory Rooms…
      </div>
    )
  }

  const activeUser = firebaseUser || (demoActive ? DEMO_USER : null)

  if (!activeUser) {
    return <Landing onEnterDemo={enterDemo} />
  }

  return (
    <BrowserRouter>
      <nav className="sticky top-0 z-20 border-b border-rose-100 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 font-bold text-rose-600">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500 text-sm text-white">✨</span>
              <span>Memory Rooms</span>
            </Link>
            <span className="hidden rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 sm:inline-block">
              {activeUser.isDemo ? 'Demo Mode (Local)' : 'Live Firebase'}
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-500 sm:inline">{activeUser.displayName || activeUser.email}</span>
            <button onClick={handleSignOut} className="btn-secondary px-3 py-1.5 text-xs">
              {activeUser.isDemo ? 'Exit Demo' : 'Sign out'}
            </button>
          </div>
        </div>
      </nav>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <Routes>
          <Route path="/" element={<Dashboard user={activeUser} />} />
          <Route path="/room/:id" element={<Room user={activeUser} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
