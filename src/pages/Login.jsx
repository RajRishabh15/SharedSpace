import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../firebase'
import { StickerCamera } from '../components/CartoonDoodles'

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
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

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
    <div className="mx-auto flex min-h-[72vh] max-w-md items-center justify-center py-8">
      <div className="glass-panel w-full space-y-6 p-7 sm:p-8">
        <div className="space-y-1.5 text-center">
          <div className="mx-auto flex justify-center">
            <StickerCamera className="h-12 w-12" />
          </div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-violet-600">Welcome Back</p>
          <h1 className="font-cartoon text-3xl font-bold tracking-tight text-slate-950">
            Log in to Memory Rooms
          </h1>
          <p className="text-sm font-semibold text-slate-600">Access your shared timelines, boards, and capsules.</p>
        </div>

        {!isFirebaseConfigured && (
          <div className="rounded-2xl border border-sky-200 bg-sky-50/90 px-4 py-3 text-xs text-sky-900">
            Firebase config missing: copy <code>.env.example</code> to <code>.env</code> and add your project credentials to enable sign-in.
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-pink-200 bg-pink-50 px-4 py-2.5 text-xs text-pink-700">
            {error}
          </div>
        )}

        {notice && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-xs font-medium text-neutral-700">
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
              <label htmlFor="login-password" className="block text-xs font-medium text-neutral-700">
                Password
              </label>
              <button
                type="button"
                onClick={handleResetPassword}
                className="text-xs font-medium text-violet-600 transition hover:text-violet-700"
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
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn w-full py-2.5" disabled={busy || !isFirebaseConfigured}>
            {busy ? 'Signing in…' : 'Log in'}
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
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-semibold text-violet-600 hover:underline">
            Start a Memory
          </Link>
        </p>
      </div>
    </div>
  )
}
