import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../firebase'
import { StickerStar } from '../components/CartoonDoodles'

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
    <div className="mx-auto flex min-h-[72vh] max-w-md items-center justify-center py-8">
      <div className="glass-panel w-full space-y-6 p-7 sm:p-8">
        <div className="space-y-1.5 text-center">
          <div className="mx-auto flex justify-center">
            <StickerStar className="h-12 w-12" />
          </div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-violet-600">Get Started</p>
          <h1 className="font-cartoon text-3xl font-bold tracking-tight text-slate-950">
            Create your account
          </h1>
          <p className="text-sm font-semibold text-slate-600">Start a private Memory Room in seconds.</p>
        </div>

        {!isFirebaseConfigured && (
          <div className="rounded-2xl border border-sky-200 bg-sky-50/90 px-4 py-3 text-xs text-sky-900">
            Firebase config missing: copy <code>.env.example</code> to <code>.env</code> and add your project credentials to enable sign-up.
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-pink-200 bg-pink-50 px-4 py-2.5 text-xs text-pink-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="signup-name" className="block text-xs font-medium text-neutral-700">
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
            <label htmlFor="signup-email" className="block text-xs font-medium text-neutral-700">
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
              <label htmlFor="signup-password" className="block text-xs font-medium text-neutral-700">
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
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-confirm" className="block text-xs font-medium text-neutral-700">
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
                onChange={e => setConfirm(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn w-full py-2.5" disabled={busy || !isFirebaseConfigured}>
            {busy ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-neutral-900/10" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">or</span>
          <div className="h-px flex-1 bg-neutral-900/10" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={busy || !isFirebaseConfigured}
          className="btn-secondary w-full py-2.5"
        >
          Continue with Google
        </button>

        <p className="text-center text-xs text-neutral-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-violet-600 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
