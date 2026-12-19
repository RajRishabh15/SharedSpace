import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../firebase'
import { BETA_LOCK_LOGIN, startTesterSession } from '../store'
import {
  CartoonBeachScene,
  DoodleCloud,
  DoodleHeart,
  DoodleMusicNote,
  DoodleSparkles,
  DoodleSquiggle,
  StickerCamera,
  StickerCapsule,
  StickerCassette,
} from '../components/CartoonDoodles'
import SlimeBuddy from '../components/SlimeBuddy'

function formatAuthError(err) {
  switch (err?.code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email or password.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.'
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing.'
    default:
      return err?.message || 'Unable to sign in.'
  }
}

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [hidingEyes, setHidingEyes] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [ownerUnlocked, setOwnerUnlocked] = useState(!BETA_LOCK_LOGIN)
  const isLocked = BETA_LOCK_LOGIN && !ownerUnlocked

  const handleJoinTester = () => {
    startTesterSession('Beta Tester')
    navigate('/')
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setNotice('')
    if (!auth) {
      setError('Firebase is not configured yet. Add your Firebase keys to .env first.')
      return
    }
    setBusy(true)
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
      navigate('/')
    } catch (err) {
      setError(formatAuthError(err))
    } finally {
      setBusy(false)
    }
  }

  const handleGoogle = async () => {
    setError('')
    setNotice('')
    if (!auth) {
      setError('Firebase is not configured yet. Add your Firebase keys to .env first.')
      return
    }
    setBusy(true)
    try {
      await signInWithPopup(auth, new GoogleAuthProvider())
      navigate('/')
    } catch (err) {
      setError(formatAuthError(err))
    } finally {
      setBusy(false)
    }
  }

  const handleResetPassword = async () => {
    setError('')
    setNotice('')
    if (!auth) {
      setError('Firebase is not configured yet.')
      return
    }
    if (!email.trim()) {
      setError('Enter your email address above to receive a password reset link.')
      return
    }
    setBusy(true)
    try {
      await sendPasswordResetEmail(auth, email.trim())
      setNotice('Password reset link sent. Check your inbox.')
    } catch (err) {
      setError(formatAuthError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[72vh] max-w-4xl items-center justify-center py-6">
      <div className="glass-panel grid w-full overflow-hidden p-0 md:grid-cols-2">
        {/* Left Scrapbook Doodle Showcase */}
        <div className="dm-panel-grad hidden flex-col justify-between border-r-2 border-slate-900 bg-gradient-to-br from-sky-100/85 via-violet-100/75 to-pink-100/85 p-6 sm:p-7 md:flex">
          <div className="flex items-center justify-between">
            <span className="glass-pill dm-chip bg-white text-slate-900">Your Rooms Missed You</span>
            <DoodleCloud className="h-9 w-14" />
          </div>

          <div className="relative my-2 flex flex-col items-center gap-3">
            <div className="flex items-center gap-3">
              <StickerCassette className="h-10 w-10 -rotate-6" />
              <motion.div
                whileHover={{ rotate: 0, scale: 1.03 }}
                className="dm-card relative w-48 -rotate-2 rounded-2xl border-2 border-slate-900 bg-white p-2 shadow-[0_5px_0_#0f172a]"
              >
                <span className="dm-border-soft absolute -top-2.5 left-1/2 h-4 w-12 -translate-x-1/2 rounded border-2 border-slate-900 bg-pink-200" />
                <div className="dm-border-soft h-24 overflow-hidden rounded-xl border-2 border-slate-900">
                  <CartoonBeachScene />
                </div>
                <p className="dm-heading mt-1.5 font-cartoon text-sm font-bold text-slate-900">Goa Trip &apos;24</p>
                <p className="dm-muted font-mono text-[10px] font-bold text-slate-500">14 photos · 2 doodles</p>
              </motion.div>
              <DoodleHeart className="h-9 w-9 rotate-6" />
            </div>

            <SlimeBuddy initialTheme={0} coverEyes={hidingEyes} />
          </div>

          <div className="dm-divider flex items-center justify-between border-t-2 border-dashed border-slate-900/15 pt-4">
            <div className="flex items-center gap-2">
              <StickerCapsule locked={false} className="h-8 w-8" />
              <span className="dm-body text-xs font-bold text-slate-700">Jump back into your timeline</span>
            </div>
            <DoodleMusicNote className="h-7 w-7" />
          </div>
        </div>

        {/* Right Login Form */}
        <div className="space-y-5 p-5 sm:space-y-6 sm:p-9">
          <div className="flex justify-center md:hidden">
            <SlimeBuddy initialTheme={0} coverEyes={hidingEyes} />
          </div>
          <div className="space-y-1.5 text-center">
            <div className="mx-auto hidden items-center justify-center gap-2 md:flex">
              <StickerCamera className="h-11 w-11" />
              <DoodleSparkles className="h-7 w-7" />
            </div>
            <p className="dm-accent font-mono text-[11px] font-bold uppercase tracking-widest text-violet-600">
              Welcome Back
            </p>
            <h1 className="dm-heading font-cartoon text-3xl font-bold tracking-tight text-slate-950">
              Log in to Memory Rooms
            </h1>
            <DoodleSquiggle className="mx-auto h-3 w-32" />
            <p className="dm-body text-sm font-semibold text-slate-600">Access your shared timelines, boards, and capsules.</p>
          </div>

          {isLocked && (
            <div className="dm-card space-y-3 rounded-2xl border-2 border-slate-900 bg-gradient-to-br from-sky-100 via-violet-100 to-pink-100 p-4 text-center shadow-[0_4px_0_#0f172a]">
              <span className="glass-pill bg-white text-[11px] text-slate-900">Closed Beta · Testing Mode</span>
              <p className="dm-heading text-sm font-bold text-slate-900">
                Public login is locked for the beta release. Jump right in as a tester!
              </p>
              <button
                type="button"
                onClick={handleJoinTester}
                className="btn w-full py-2.5 text-sm"
              >
                Join as a Tester →
              </button>
            </div>
          )}

          {!isFirebaseConfigured && !isLocked && (
            <div className="rounded-2xl border-2 border-slate-900 bg-sky-100 px-4 py-3 text-xs font-semibold text-slate-900">
              Firebase config missing: copy <code>.env.example</code> to <code>.env</code> and add your project credentials to enable sign-in.
            </div>
          )}

          {error && (
            <div className="rounded-2xl border-2 border-slate-900 bg-pink-100 px-4 py-2.5 text-xs font-bold text-slate-900">
              {error}
            </div>
          )}

          {notice && (
            <div className="rounded-2xl border-2 border-slate-900 bg-emerald-100 px-4 py-2.5 text-xs font-bold text-slate-900">
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} className={`space-y-4 ${isLocked ? 'pointer-events-none opacity-45' : ''}`}>
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="dm-body block text-xs font-bold text-slate-700">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="dm-body block text-xs font-bold text-slate-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleResetPassword}
                  className="dm-accent text-xs font-bold text-violet-600 transition hover:text-violet-800"
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                className="input"
                placeholder="Enter your password"
                value={password}
                onFocus={() => setHidingEyes(true)}
                onBlur={() => setHidingEyes(false)}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn w-full py-2.5" disabled={busy || !isFirebaseConfigured || isLocked}>
              {isLocked ? 'Login Locked (Beta)' : busy ? 'Signing in…' : 'Log in'}
            </button>
          </form>

          <div className="flex items-center gap-3">
            <div className="dm-line h-0.5 flex-1 bg-slate-900/10" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">or</span>
            <div className="dm-line h-0.5 flex-1 bg-slate-900/10" />
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={busy || !isFirebaseConfigured || isLocked}
            className="btn-secondary w-full py-2.5"
          >
            Continue with Google
          </button>

          {BETA_LOCK_LOGIN && (
            <p className="text-center">
              <button
                type="button"
                onClick={() => setOwnerUnlocked(u => !u)}
                className="dm-muted text-[11px] font-semibold text-slate-400 underline hover:text-slate-600"
              >
                {ownerUnlocked ? 'Lock login again' : 'Owner? Unlock sign-in'}
              </button>
            </p>
          )}

          <p className="dm-body text-center text-xs font-semibold text-slate-600">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="dm-accent font-bold text-violet-700 hover:underline">
              Start a Memory
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
