import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from './firebase'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Room from './pages/Room'
import './index.css'

function App() {
  const [user, setUser] = useState()
  useEffect(() => onAuthStateChanged(auth, setUser), [])
  if (user === undefined) return <p className="p-8">Loading…</p>
  if (!user) return <Landing />
  return (
    <BrowserRouter>
      <nav className="flex justify-between bg-white px-6 py-3 shadow-sm">
        <Link to="/" className="font-bold text-rose-500">Memory Rooms</Link>
        <button onClick={() => signOut(auth)}>Sign out</button>
      </nav>
      <main className="mx-auto max-w-4xl p-4">
        <Routes>
          <Route path="/" element={<Dashboard user={user} />} />
          <Route path="/room/:id" element={<Room user={user} />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
