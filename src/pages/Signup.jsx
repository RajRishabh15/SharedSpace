import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../firebase'
import { BETA_LOCK_LOGIN, startTesterSession } from '../store'
import {
  DoodleCloud,
  DoodleCoffee,
  DoodleFilmStrip,
  DoodleHeart,
  DoodleSparkles,
  DoodleSquiggle,
  StickerCamera,
  StickerCapsule,
  StickerPlane,
  StickerStar,
} from '../components/CartoonDoodles'
import SlimeBuddy from '../components/SlimeBuddy'

const SIGNUP_QUOTES = [
  "Hi! I'm Memo, your memory-keeping slime buddy!",
  'Ready to turn messy group-chat photos into an album?',
  'You can doodle together on a live shared board!',
  'Seal a letter today and unlock it in 2028!',
  'Tap me anytime to change my mood & color!',
]

function formatSignupError(err) {
  switch (err?.code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.'
    case 'auth/popup-closed-by-user':
      return 'Sign-up popup was closed before completing.'
    default:
      return err?.message || 'Unable to create account.'
  }
}

export default function Signup() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [hidingEyes, setHidingEyes] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [ownerUnlocked, setOwnerUnlocked] = useState(!BETA_LOCK_LOGIN)
  const isLocked = BETA_LOCK_LOGIN && !ownerUnlocked

  const handleJoinTester = () => {
    startTesterSession(name.trim() || 'Beta Tester')
    navigate('/')
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    if (!auth) {
      setError('Firebase is not configured yet. Add your Firebase keys to .env first.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() })
        await cred.user.reload()
      }
      navigate('/')
    } catch (err) {
      setError(formatSignupError(err))
    } finally {
      setBusy(false)
    }
  }

  const handleGoogle = async () => {
    setError('')
    if (!auth) {
      setError('Firebase is not configured yet. Add your Firebase keys to .env first.')
      return
    }
    setBusy(true)
    try {
      await signInWithPopup(auth, new GoogleAuthProvider())
      navigate('/')
    } catch (err) {
      setError(formatSignupError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[72vh] max-w-4xl items-center justify-center py-6">
      <div className="glass-panel grid w-full overflow-hidden p-0 md:grid-cols-2">
        {/* Left Scrapbook Doodle Showcase */}
        <div className="dm-panel-grad hidden flex-col justify-between border-r-2 border-slate-900 bg-gradient-to-br from-emerald-100/75 via-sky-100/80 to-pink-100/80 p-6 sm:p-7 md:flex">
          <div className="flex items-center justify-between">
            <span className="glass-pill dm-chip bg-white text-slate-900">Start Your First Room</span>
            <DoodleCoffee className="h-10 w-10" />
          </div>

          <div className="relative my-2 flex flex-col items-center gap-3">
            <SlimeBuddy quotes={SIGNUP_QUOTES} initialTheme={2} coverEyes={hidingEyes} />

            <div className="grid w-full grid-cols-2 gap-2">
              <div className="dm-chip-pink flex items-center gap-2 rounded-2xl border-2 border-slate-900 bg-pink-100 px-3 py-2 text-xs font-bold text-slate-900 shadow-[0_3px_0_#0f172a]">
                <StickerCamera className="h-6 w-6 shrink-0" />
                <span>Photo Wall</span>
              </div>
              <div className="dm-chip-sky flex items-center gap-2 rounded-2xl border-2 border-slate-900 bg-sky-100 px-3 py-2 text-xs font-bold text-slate-900 shadow-[0_3px_0_#0f172a]">
                <StickerPlane className="h-6 w-6 shrink-0" />
                <span>Doodle Board</span>
              </div>
              <div className="dm-chip-mint flex items-center gap-2 rounded-2xl border-2 border-slate-900 bg-emerald-100 px-3 py-2 text-xs font-bold text-slate-900 shadow-[0_3px_0_#0f172a]">
                <DoodleFilmStrip className="h-6 w-6 shrink-0" />
                <span>Videos &amp; Songs</span>
              </div>
              <div className="dm-chip-active flex items-center gap-2 rounded-2xl border-2 border-slate-900 bg-violet-100 px-3 py-2 text-xs font-bold text-slate-900 shadow-[0_3px_0_#0f172a]">
                <StickerCapsule locked={true} className="h-6 w-6 shrink-0" />
                <span>Time Capsule</span>
              </div>
            </div>
          </div>

          <div className="dm-divider flex items-center justify-between border-t-2 border-dashed border-slate-900/15 pt-4">
            <div className="flex items-center gap-2">
              <DoodleHeart className="h-7 w-7" />
              <span className="dm-body text-xs font-bold text-slate-700">Invite friends with just an email</span>
            </div>
            <DoodleCloud className="h-7 w-10" />
          </div>
        </div>

        {/* Right Sign Up Form */}
        <div className="space-y-5 p-5 sm:space-y-6 sm:p-9">
          <div className="flex justify-center md:hidden">
            <SlimeBuddy quotes={SIGNUP_QUOTES} initialTheme={2} coverEyes={hidingEyes} />
          </div>
          <div className="space-y-1.5 text-center">
            <div className="mx-auto hidden items-center justify-center gap-2 md:flex">
              <StickerStar className="h-11 w-11" />
              <DoodleSparkles className="h-7 w-7" />
            </div>
            <p className="dm-accent font-mono text-[11px] font-bold uppercase tracking-widest text-violet-600">
              Get Started
            </p>
            <h1 className="dm-heading font-cartoon text-3xl font-bold tracking-tight text-slate-950">
              Create your account
            </h1>
            <DoodleSquiggle className="mx-auto h-3 w-32" />
            <p className="dm-body text-sm font-semibold text-slate-600">Start a private Memory Room in seconds.</p>
          </div>

          {isLocked && (
            <div className="dm-card space-y-3 rounded-2xl border-2 border-slate-900 bg-gradient-to-br from-emerald-100 via-sky-100 to-pink-100 p-4 text-center shadow-[0_4px_0_#0f172a]">
              <span className="glass-pill bg-white text-[11px] text-slate-900">Closed Beta · Testing Mode</span>
              <p className="dm-heading text-sm font-bold text-slate-900">
                Public sign-up is locked for beta. Try Memory Rooms instantly as a tester!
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
              Firebase config missing: copy <code>.env.example</code> to <code>.env</code> and add your project credentials to enable sign-up.
            </div>
          )}

          {error && (
            <div className="rounded-2xl border-2 border-slate-900 bg-pink-100 px-4 py-2.5 text-xs font-bold text-slate-900">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className={`space-y-4 ${isLocked ? 'pointer-events-none opacity-45' : ''}`}>
            <div className="space-y-1.5">
              <label htmlFor="signup-name" className="dm-body block text-xs font-bold text-slate-700">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                autoComplete="name"
                className="input"
                placeholder="Alex Rivera"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-email" className="dm-body block text-xs font-bold text-slate-700">
                Email
              </label>
              <input
                id="signup-email"
                type="email"
                required
                autoComplete="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="signup-password" className="dm-body block text-xs font-bold text-slate-700">
                  Password
                </label>
                <input
                  id="signup-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="input"
                  placeholder="Min 6 chars"
                  value={password}
                  onFocus={() => setHidingEyes(true)}
                  onBlur={() => setHidingEyes(false)}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="signup-confirm" className="dm-body block text-xs font-bold text-slate-700">
                  Confirm
                </label>
                <input
                  id="signup-confirm"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="input"
                  placeholder="Repeat password"
                  value={confirm}
                  onFocus={() => setHidingEyes(true)}
                  onBlur={() => setHidingEyes(false)}
                  onChange={e => setConfirm(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn w-full py-2.5" disabled={busy || !isFirebaseConfigured || isLocked}>
              {isLocked ? 'Sign-up Locked (Beta)' : busy ? 'Creating account…' : 'Create Account'}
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
                {ownerUnlocked ? 'Lock sign-up again' : 'Owner? Unlock sign-up'}
              </button>
            </p>
          )}

          <p className="dm-body text-center text-xs font-semibold text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="dm-accent font-bold text-violet-700 hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
