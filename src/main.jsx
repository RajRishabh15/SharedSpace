import { lazy, StrictMode, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth, isFirebaseConfigured } from './firebase'
import {
  APP_THEMES,
  BETA_LOCK_LOGIN,
  DEFAULT_PREFS,
  endTesterSession,
  readTesterSession,
  saveUserPrefs,
  startTesterSession,
  subscribeTesterSession,
  subscribeUserPrefs,
} from './store'
import LoadingScreen from './components/LoadingScreen'
import { AvatarBadge, FloatingStickers } from './components/CartoonDoodles'
import './index.css'

const Landing = lazy(() => import('./pages/Landing'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Room = lazy(() => import('./pages/Room'))
const Account = lazy(() => import('./pages/Account'))
const JoinRoom = lazy(() => import('./pages/JoinRoom'))

const GUEST_THEME_KEY = 'memory_rooms_guest_theme'

function readGuestTheme() {
  try {
    return localStorage.getItem(GUEST_THEME_KEY) || DEFAULT_PREFS.theme
  } catch {
    return DEFAULT_PREFS.theme
  }
}

function FloatingNav({ user, prefs, isDark, onToggleDark, onSignOut }) {
  const location = useLocation()
  const isRoom = location.pathname.startsWith('/room/')
  const isAccount = location.pathname === '/account'

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 mx-auto w-full max-w-4xl px-3 sm:top-4 sm:px-4">
      <nav className="glass-nav pointer-events-auto flex items-center justify-between gap-2 px-2 py-1.5 sm:gap-3 sm:px-2.5 sm:py-2">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <Link
            to="/"
            className="dm-nav-brand flex min-w-0 items-center gap-2 rounded-full py-0.5 pl-0.5 pr-2 transition hover:bg-violet-50/70 sm:gap-2.5 sm:py-1 sm:pl-1 sm:pr-3"
          >
            <span className="dm-border-soft flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-slate-900 bg-gradient-to-br from-sky-300 via-violet-300 to-pink-300 shadow-[0_2px_0_#0f172a] sm:h-8 sm:w-8">
              <span className="h-2 w-2 rounded-full border border-slate-900 bg-white sm:h-2.5 sm:w-2.5" />
            </span>
            <span className="dm-heading truncate text-xs font-bold tracking-tight text-slate-900 sm:text-sm">
              Memory Rooms
            </span>
          </Link>

          {user && (isRoom || isAccount) && (
            <Link
              to="/"
              className="dm-chip hidden shrink-0 rounded-full border-2 border-slate-900 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-800 shadow-[0_2px_0_#0f172a] transition hover:bg-sky-50 md:inline-flex md:px-3 md:py-1 md:text-xs"
            >
              Rooms
            </Link>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleDark}
            title={isDark ? 'Switch back to light theme' : 'Switch to Midnight Dark theme'}
            aria-label={isDark ? 'Switch back to light theme' : 'Switch to Midnight Dark theme'}
            className={`dm-theme-toggle h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-slate-900 bg-white text-slate-800 shadow-[0_2px_0_#0f172a] transition hover:-translate-y-0.5 hover:bg-violet-100 sm:h-9 sm:w-9 ${
              user ? 'hidden md:flex' : 'flex'
            }`}
          >
            {isDark ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          {user ? (
            <>
              <Link
                to="/account"
                className={`hidden items-center gap-1.5 rounded-full border-2 border-slate-900 py-0.5 pl-0.5 pr-1 md:flex sm:gap-2 sm:pl-1 sm:pr-3 text-xs font-bold transition hover:-translate-y-0.5 ${isAccount ? 'dm-chip-active bg-violet-200 text-slate-950' : 'dm-chip bg-white text-slate-800 hover:bg-sky-50'
                  } shadow-[0_2px_0_#0f172a]`}
                title="Account, Profile & Themes"
              >
                <AvatarBadge avatarId={prefs.avatarId} customPhotoUrl={prefs.customPhotoUrl} size="sm" />
                <span className="hidden max-w-[130px] truncate sm:inline">
                  {prefs.displayName || user.displayName || user.email}
                </span>
              </Link>
              <button onClick={onSignOut} className="btn-secondary whitespace-nowrap px-3 py-1 text-[11px] sm:px-4 sm:py-1.5 sm:text-xs">
                {user.isTester ? 'Exit Beta' : 'Sign out'}
              </button>
            </>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login" className="btn-secondary whitespace-nowrap px-4 py-1.5 text-xs">
                Log in
              </Link>
              {BETA_LOCK_LOGIN ? (
                <button
                  type="button"
                  onClick={() => startTesterSession('Beta Tester')}
                  className="btn whitespace-nowrap px-4 py-1.5 text-xs"
                >
                  Join as a Tester
                </button>
              ) : (
                <Link to="/signup" className="btn whitespace-nowrap px-4 py-1.5 text-xs">
                  Start a Memory
                </Link>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}

function MobileBottomBar({ user, prefs, isDark, onToggleDark }) {
  const location = useLocation()
  const isHome = location.pathname === '/'
  const isAccount = location.pathname === '/account'

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.65rem+env(safe-area-inset-bottom))] md:hidden">
      <nav className="glass-nav pointer-events-auto mx-auto flex max-w-md items-center justify-around gap-1 px-2 py-1.5">
        <Link
          to="/"
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-bold transition ${
            isHome
              ? 'dm-chip-active bg-violet-200/90 text-slate-950'
              : 'dm-body text-slate-700 hover:bg-sky-50'
          }`}
        >
          <span>{user ? 'Rooms' : 'Home'}</span>
        </Link>

        {user ? (
          <Link
            to="/account"
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-1 text-xs font-bold transition ${
              isAccount
                ? 'dm-chip-active bg-violet-200/90 text-slate-950'
                : 'dm-body text-slate-700 hover:bg-sky-50'
            }`}
          >
            <AvatarBadge avatarId={prefs.avatarId} customPhotoUrl={prefs.customPhotoUrl} size="sm" />
            <span>Profile</span>
          </Link>
        ) : (
          <>
            <Link
              to="/login"
              className="dm-body flex flex-1 items-center justify-center rounded-full py-1.5 text-xs font-bold text-slate-700"
            >
              Log in
            </Link>
            {BETA_LOCK_LOGIN ? (
              <button
                type="button"
                onClick={() => startTesterSession('Beta Tester')}
                className="btn flex-1 whitespace-nowrap px-3 py-1.5 text-xs"
              >
                Join as Tester
              </button>
            ) : (
              <Link to="/signup" className="btn flex-1 whitespace-nowrap px-3 py-1.5 text-xs">
                Start
              </Link>
            )}
          </>
        )}

        {user && (
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="dm-chip flex items-center justify-center rounded-full border border-slate-900/25 bg-white/80 px-3 py-1.5 text-xs font-bold text-slate-800"
          >
            {isDark ? '☀️' : '🌙'}
          </button>
        )}
      </nav>
    </div>
  )
}

function AppShell() {
  const [firebaseUser, setFirebaseUser] = useState(isFirebaseConfigured ? undefined : null)
  const [testerUser, setTesterUser] = useState(() => readTesterSession())
  const user = testerUser || firebaseUser
  const [prefs, setPrefs] = useState(() => ({ ...DEFAULT_PREFS, theme: readGuestTheme() }))
  const [lastLightTheme, setLastLightTheme] = useState(() => {
    const saved = readGuestTheme()
    const found = APP_THEMES.find(t => t.id === saved)
    return found && !found.isDark ? saved : DEFAULT_PREFS.theme
  })
  const [introReady, setIntroReady] = useState(false)
  const [, setRefreshTick] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setIntroReady(true), 1200)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => subscribeTesterSession(setTesterUser), [])

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, setFirebaseUser)
  }, [])

  useEffect(() => {
    if (!user?.uid) {
      setPrefs({ ...DEFAULT_PREFS, theme: readGuestTheme() })
      return
    }
    return subscribeUserPrefs(user.uid, setPrefs)
  }, [user?.uid])

  const activeTheme = APP_THEMES.find(t => t.id === prefs.theme) || APP_THEMES[0]
  const isDark = Boolean(activeTheme.isDark)

  useEffect(() => {
    if (!activeTheme.isDark) {
      setLastLightTheme(activeTheme.id)
    }
  }, [activeTheme.id, activeTheme.isDark])

  useEffect(() => {
    document.documentElement.classList.toggle('theme-dark', isDark)
  }, [isDark])

  const handleToggleDark = async () => {
    const nextTheme = isDark ? lastLightTheme || DEFAULT_PREFS.theme : 'midnight-dark'
    try {
      localStorage.setItem(GUEST_THEME_KEY, nextTheme)
    } catch {
      // ignore storage errors
    }
    if (user?.uid) {
      await saveUserPrefs(user.uid, { theme: nextTheme })
    } else {
      setPrefs(prev => ({ ...prev, theme: nextTheme }))
    }
  }

  const handleSignOut = async () => {
    if (testerUser) {
      endTesterSession()
      return
    }
    if (auth) await signOut(auth)
  }

  const isLoading = user === undefined || !introReady

  return (
    <div className={`relative min-h-screen overflow-x-clip transition-colors duration-500 ${activeTheme.pageBg} text-slate-900`}>
      <AnimatePresence>
        {isLoading && (
          <motion.div
            key="loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="fixed inset-0 z-50"
          >
            <LoadingScreen fullScreen isDark={isDark} label="Loading Memory Rooms…" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Theme Ambient Pastel Mesh */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className={`absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full blur-3xl transition-colors duration-500 ${activeTheme.blobs[0]}`} />
        <div className={`absolute right-[-6rem] top-12 h-[26rem] w-[26rem] rounded-full blur-3xl transition-colors duration-500 ${activeTheme.blobs[1]}`} />
        <div className={`absolute bottom-[-8rem] left-1/4 h-[28rem] w-[28rem] rounded-full blur-3xl transition-colors duration-500 ${activeTheme.blobs[2]}`} />
        <div className={`absolute bottom-10 right-1/4 h-[24rem] w-[24rem] rounded-full blur-3xl transition-colors duration-500 ${activeTheme.blobs[3]}`} />
      </div>
      {prefs.showFloatingDoodles !== false && <FloatingStickers />}

      <div className="relative z-10 flex min-h-screen flex-col">
        <FloatingNav
          user={user === undefined ? null : user}
          prefs={prefs}
          isDark={isDark}
          onToggleDark={handleToggleDark}
          onSignOut={handleSignOut}
        />

        <main className="mx-auto w-full max-w-5xl flex-1 px-3 pb-28 pt-20 sm:px-6 md:pb-16 sm:pt-24">
          {user !== undefined && (
            <Suspense fallback={<LoadingScreen isDark={isDark} label="Opening page…" />}>
              <Routes>
                <Route path="/" element={user ? <Dashboard user={user} prefs={prefs} /> : <Landing />} />
                <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
                <Route path="/signup" element={user ? <Navigate to="/" replace /> : <Signup />} />
                <Route path="/room/:id" element={user ? <Room user={user} isDark={isDark} /> : <Navigate to="/login" replace />} />
                <Route path="/join/:roomId" element={user ? <JoinRoom user={user} isDark={isDark} /> : <Navigate to="/login" replace />} />
                <Route
                  path="/account"
                  element={
                    user ? (
                      <Account
                        user={user}
                        prefs={prefs}
                        onUserUpdated={() => setRefreshTick(t => t + 1)}
                      />
                    ) : (
                      <Navigate to="/login" replace />
                    )
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          )}
        </main>

        <MobileBottomBar
          user={user === undefined ? null : user}
          prefs={prefs}
          isDark={isDark}
          onToggleDark={handleToggleDark}
        />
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
