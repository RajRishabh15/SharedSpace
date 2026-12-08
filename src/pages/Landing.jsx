import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { auth } from '../firebase'

export default function Landing() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-4xl font-bold">Preserve Memories Together</h1>
      <p className="text-slate-500">Create digital spaces for moments that matter.</p>
      <button className="btn" onClick={() => signInWithPopup(auth, new GoogleAuthProvider()).catch(e => alert(e.message))}>
        Continue with Google
      </button>
    </div>
  )
}
