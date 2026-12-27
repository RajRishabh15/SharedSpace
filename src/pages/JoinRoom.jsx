import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { joinRoomByInvite } from '../store'
import LoadingScreen from '../components/LoadingScreen'

export const PENDING_INVITE_KEY = 'memory_rooms_pending_invite'

export default function JoinRoom({ user, isDark = false }) {
  const { roomId } = useParams()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const code = searchParams.get('code') || ''
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user?.uid) {
      try {
        sessionStorage.setItem(PENDING_INVITE_KEY, `${location.pathname}${location.search}`)
      } catch {
        // ignore storage error
      }
      return
    }
    try {
      sessionStorage.removeItem(PENDING_INVITE_KEY)
    } catch {
      // ignore storage error
    }
    let active = true
    joinRoomByInvite(roomId, code, user)
      .then(() => {
        if (active) navigate(`/room/${roomId}`, { replace: true })
      })
      .catch(err => {
        if (active) setError(err?.message || 'Unable to join room.')
      })
    return () => {
      active = false
    }
  }, [roomId, code, user, navigate, location.pathname, location.search])

  if (!user) {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="glass-panel space-y-4 text-center">
          <h1 className="dm-heading font-cartoon text-2xl font-bold text-slate-950">You&apos;re Invited!</h1>
          <p className="dm-body text-sm font-semibold text-slate-600">
            Sign in first and we&apos;ll take you straight into this Memory Room.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            <Link to="/login" className="btn px-6 text-xs">
              Log in to Join →
            </Link>
            <Link to="/tester" className="btn-secondary px-5 text-xs">
              Join Beta Waitlist
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!error) {
    return <LoadingScreen isDark={isDark} label="Joining Memory Room…" />
  }

  return (
    <div className="mx-auto max-w-md py-12">
      <div className="glass-panel space-y-4 text-center">
        <h1 className="dm-heading font-cartoon text-2xl font-bold text-slate-950">Invite Link Error</h1>
        <p className="dm-body text-sm font-semibold text-slate-600">{error}</p>
        <Link to="/" className="btn inline-flex px-6">
          Back to Rooms
        </Link>
      </div>
    </div>
  )
}
