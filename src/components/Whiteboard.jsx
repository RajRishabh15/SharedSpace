import { useEffect, useRef, useState } from 'react'
import { addDoc, collection, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'

export default function Whiteboard({ roomId }) {
  const canvas = useRef()
  const points = useRef(null)
  const [strokes, setStrokes] = useState([])
  const [color, setColor] = useState('#e11d48')

  useEffect(() => onSnapshot(collection(db, 'rooms', roomId, 'strokes'),
    s => setStrokes(s.docs.map(d => d.data()))), [roomId])

  const draw = ({ color, points: p }) => {
    const ctx = canvas.current.getContext('2d')
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(p[0], p[1])
    for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1])
    ctx.stroke()
  }

  useEffect(() => {
    canvas.current.getContext('2d').clearRect(0, 0, 800, 500)
    strokes.forEach(draw)
  }, [strokes])

  const pos = e => {
    const r = canvas.current.getBoundingClientRect()
    return [(e.clientX - r.left) * 800 / r.width, (e.clientY - r.top) * 500 / r.height]
  }
  const move = e => {
    if (!points.current) return
    points.current.push(...pos(e))
    draw({ color, points: points.current.slice(-4) })
  }
  const end = () => {
    if (points.current) addDoc(collection(db, 'rooms', roomId, 'strokes'), { color, points: points.current })
    points.current = null
  }

  return (
    <div className="card">
      <input type="color" value={color} onChange={e => setColor(e.target.value)} className="mb-2" />
      <canvas ref={canvas} width="800" height="500" className="w-full touch-none rounded-lg border"
        onPointerDown={e => { e.target.setPointerCapture(e.pointerId); points.current = pos(e) }}
        onPointerMove={move} onPointerUp={end} onPointerCancel={end} />
    </div>
  )
}
