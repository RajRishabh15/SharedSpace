import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { joinRoomByInvite } from '../store'
import LoadingScreen from '../components/LoadingScreen'

export default function JoinRoom({ user, isDark = false }) {
  const { roomId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const code = searchParams.get('code') || ''
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user?.uid) return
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
  }, [roomId, code, user, navigate])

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
