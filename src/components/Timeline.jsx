import { useEffect, useState } from 'react'
import { addDoc, collection, onSnapshot, orderBy, query } from 'firebase/firestore'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { db, storage } from '../firebase'

export default function Timeline({ roomId, user }) {
  const [items, setItems] = useState([])
  const [text, setText] = useState('')
  const [file, setFile] = useState(null)
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA'))
  const [busy, setBusy] = useState(false)

  useEffect(() => onSnapshot(
    query(collection(db, 'rooms', roomId, 'memories'), orderBy('date', 'desc')),
    s => setItems(s.docs.map(d => ({ id: d.id, ...d.data() })))
  ), [roomId])

  const save = async e => {
    e.preventDefault()
    const form = e.target
    if (!text.trim() && !file) return
    setBusy(true)
    try {
      let mediaUrl = ''
      if (file) {
        const r = ref(storage, `rooms/${roomId}/${crypto.randomUUID()}`)
        await uploadBytes(r, file)
        mediaUrl = await getDownloadURL(r)
      }
      await addDoc(collection(db, 'rooms', roomId, 'memories'), { text, mediaUrl, date, userId: user.uid, author: user.displayName })
      setText(''); setFile(null); form.reset()
    } catch (err) { alert(err.message) }
    setBusy(false)
  }

  return (
    <>
      <form onSubmit={save} className="card mb-6 space-y-2">
        <textarea className="input" placeholder="Remember this trip?" value={text} onChange={e => setText(e.target.value)} />
        <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} />
        <div className="flex gap-2">
          <input type="date" required className="input" value={date} onChange={e => setDate(e.target.value)} />
          <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Add'}</button>
        </div>
      </form>
      <div className="space-y-4 border-l-2 border-rose-300 pl-4">
        {items.map((m, i) => (
          <div key={m.id}>
            {m.date.slice(0, 4) !== items[i - 1]?.date.slice(0, 4) && <h2 className="mb-2 text-xl font-bold">{m.date.slice(0, 4)}</h2>}
            <article className="card">
              <p className="text-xs text-slate-400">{m.date} · {m.author}</p>
              <p className="whitespace-pre-wrap">{m.text}</p>
              {m.mediaUrl && <img src={m.mediaUrl} alt={m.text || 'memory'} className="mt-2 max-h-96 rounded-lg" />}
            </article>
          </div>
        ))}
      </div>
    </>
  )
}
