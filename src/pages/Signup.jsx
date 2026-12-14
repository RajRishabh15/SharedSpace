import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../firebase'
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
        <div className="hidden flex-col justify-between border-r-2 border-slate-900 bg-gradient-to-br from-emerald-100/75 via-sky-100/80 to-pink-100/80 p-6 dark:border-violet-300/40 dark:from-slate-900 dark:via-[#141f2e] dark:to-[#1e1530] sm:p-7 md:flex">
          <div className="flex items-center justify-between">
            <span className="glass-pill bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-100">Start Your First Room</span>
            <DoodleCoffee className="h-10 w-10" />
          </div>

          <div className="relative my-2 flex flex-col items-center gap-3">
            <SlimeBuddy quotes={SIGNUP_QUOTES} initialTheme={2} coverEyes={hidingEyes} />

            <div className="grid w-full grid-cols-2 gap-2">
              <div className="flex items-center gap-2 rounded-2xl border-2 border-slate-900 bg-pink-100 px-3 py-2 text-xs font-bold text-slate-900 shadow-[0_3px_0_#0f172a] dark:border-pink-300/50 dark:bg-pink-500/20 dark:text-pink-100 dark:shadow-[0_3px_0_#020617]">
                <StickerCamera className="h-6 w-6 shrink-0" />
                <span>Photo Wall</span>
              </div>
              <div className="flex items-center gap-2 rounded-2xl border-2 border-slate-900 bg-sky-100 px-3 py-2 text-xs font-bold text-slate-900 shadow-[0_3px_0_#0f172a] dark:border-sky-300/50 dark:bg-sky-500/20 dark:text-sky-100 dark:shadow-[0_3px_0_#020617]">
                <StickerPlane className="h-6 w-6 shrink-0" />
                <span>Doodle Board</span>
              </div>
              <div className="flex items-center gap-2 rounded-2xl border-2 border-slate-900 bg-emerald-100 px-3 py-2 text-xs font-bold text-slate-900 shadow-[0_3px_0_#0f172a] dark:border-emerald-300/50 dark:bg-emerald-500/20 dark:text-emerald-100 dark:shadow-[0_3px_0_#020617]">
                <DoodleFilmStrip className="h-6 w-6 shrink-0" />
                <span>Videos &amp; Songs</span>
              </div>
              <div className="flex items-center gap-2 rounded-2xl border-2 border-slate-900 bg-violet-100 px-3 py-2 text-xs font-bold text-slate-900 shadow-[0_3px_0_#0f172a] dark:border-violet-300/50 dark:bg-violet-500/20 dark:text-violet-100 dark:shadow-[0_3px_0_#020617]">
                <StickerCapsule locked={true} className="h-6 w-6 shrink-0" />
                <span>Time Capsule</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t-2 border-dashed border-slate-900/15 pt-4 dark:border-violet-300/20">
            <div className="flex items-center gap-2">
              <DoodleHeart className="h-7 w-7" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Invite friends with just an email</span>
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
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">
              Get Started
            </p>
            <h1 className="font-cartoon text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
              Create your account
            </h1>
            <DoodleSquiggle className="mx-auto h-3 w-32" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Start a private Memory Room in seconds.</p>
          </div>

          {!isFirebaseConfigured && (
            <div className="rounded-2xl border-2 border-slate-900 bg-sky-100 px-4 py-3 text-xs font-semibold text-slate-900">
              Firebase config missing: copy <code>.env.example</code> to <code>.env</code> and add your project credentials to enable sign-up.
            </div>
          )}

          {error && (
            <div className="rounded-2xl border-2 border-slate-900 bg-pink-100 px-4 py-2.5 text-xs font-bold text-slate-900">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="signup-name" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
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
              <label htmlFor="signup-email" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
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
                <label htmlFor="signup-password" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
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
                <label htmlFor="signup-confirm" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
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

            <button type="submit" className="btn w-full py-2.5" disabled={busy || !isFirebaseConfigured}>
              {busy ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <div className="flex items-center gap-3">
            <div className="h-0.5 flex-1 bg-slate-900/10 dark:bg-violet-300/20" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">or</span>
            <div className="h-0.5 flex-1 bg-slate-900/10 dark:bg-violet-300/20" />
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={busy || !isFirebaseConfigured}
            className="btn-secondary w-full py-2.5"
          >
            Continue with Google
          </button>

          <p className="text-center text-xs font-semibold text-slate-600 dark:text-slate-300">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-violet-700 hover:underline dark:text-violet-300">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
