import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { db, isFirebaseConfigured, storage } from './firebase'

export const ROOM_CATEGORIES = [
  { id: 'travel', label: 'Travel', dot: 'bg-cyan-300', badge: 'border-cyan-300/30 bg-cyan-400/10 text-cyan-200' },
  { id: 'couple', label: 'Couple', dot: 'bg-fuchsia-300', badge: 'border-fuchsia-300/30 bg-fuchsia-400/10 text-fuchsia-200' },
  { id: 'family', label: 'Family', dot: 'bg-amber-300', badge: 'border-amber-300/30 bg-amber-400/10 text-amber-200' },
  { id: 'college', label: 'College', dot: 'bg-indigo-300', badge: 'border-indigo-300/30 bg-indigo-400/10 text-indigo-200' },
  { id: 'birthday', label: 'Birthday', dot: 'bg-pink-300', badge: 'border-pink-300/30 bg-pink-400/10 text-pink-200' },
  { id: 'friends', label: 'Friends', dot: 'bg-emerald-300', badge: 'border-emerald-300/30 bg-emerald-400/10 text-emerald-200' },
]

export const DEMO_USER = {
  uid: 'demo-user',
  email: 'alex@memoryrooms.demo',
  displayName: 'Alex Rivera',
  isDemo: true,
}

const DEMO_STORAGE_KEY = 'memory_rooms_demo_v2'
const DEMO_EVENT = 'memory-rooms-demo-update'

function createInitialDemoData() {
  return {
    rooms: [
      {
        id: 'goa-trip',
        title: 'Goa Trip 2024',
        category: 'travel',
        ownerId: 'demo-user',
        members: ['alex@memoryrooms.demo', 'sam@memoryrooms.demo', 'maya@memoryrooms.demo'],
        roles: {
          'alex@memoryrooms.demo': 'owner',
          'sam@memoryrooms.demo': 'member',
          'maya@memoryrooms.demo': 'member',
        },
        createdAt: '2024-02-10T10:00:00.000Z',
      },
      {
        id: 'college-gang',
        title: 'College Gang',
        category: 'college',
        ownerId: 'demo-user',
        members: ['alex@memoryrooms.demo', 'rohan@memoryrooms.demo'],
        roles: {
          'alex@memoryrooms.demo': 'owner',
          'rohan@memoryrooms.demo': 'member',
        },
        createdAt: '2023-08-18T14:30:00.000Z',
      },
      {
        id: 'family-album',
        title: 'Family Album',
        category: 'family',
        ownerId: 'demo-user',
        members: ['alex@memoryrooms.demo', 'mom@memoryrooms.demo'],
        roles: {
          'alex@memoryrooms.demo': 'owner',
          'mom@memoryrooms.demo': 'viewer',
        },
        createdAt: '2023-12-25T09:00:00.000Z',
      },
    ],
    subcollections: {
      'goa-trip': {
        memories: [
          {
            id: 'm1',
            date: '2024-02-14',
            text: 'Golden hour at Anjuna Beach — nobody wanted the evening to end. Remember when the waves soaked our sneakers?',
            mediaUrl: '',
            userId: 'demo-user',
            author: 'Alex Rivera',
            reactions: { '❤️': 3, '🥹': 2 },
            comments: [
              { id: 'c1', author: 'Sam', text: 'Best sunset of the whole year!', createdAt: '2024-02-14T19:00:00Z' },
            ],
          },
          {
            id: 'm2',
            date: '2023-11-05',
            text: 'Planning the Hyderabad-to-Goa road trip playlist at midnight over filter coffee.',
            mediaUrl: '',
            userId: 'sam-uid',
            author: 'Sam Kapoor',
            reactions: { '🔥': 2, '😂': 1 },
            comments: [],
          },
        ],
        strokes: [
          { id: 's1', color: '#a6f3fa', size: 4, points: [120, 140, 160, 110, 210, 140, 260, 105, 310, 145] },
          { id: 's2', color: '#ea6fe0', size: 3, points: [100, 320, 200, 300, 300, 320, 400, 300, 500, 320] },
        ],
        notes: [
          { id: 'n1', text: 'Next trip: Coorg coffee estate!', color: 'border-amber-300/30 bg-amber-400/[0.09]', x: 60, y: 40, author: 'Alex Rivera' },
          { id: 'n2', text: 'Never forget the scooter flat tire 😂', color: 'border-fuchsia-300/30 bg-fuchsia-400/[0.09]', x: 340, y: 120, author: 'Maya' },
        ],
        music: [
          {
            id: 'mu1',
            title: 'Ilahi — Yeh Jawaani Hai Deewani',
            platform: 'Spotify',
            url: 'https://open.spotify.com/track/5cgKosPPj5Cs9a2JQufUc1',
            note: 'Played this on repeat as soon as we crossed the state border.',
            author: 'Alex Rivera',
            date: '2024-02-12',
          },
          {
            id: 'mu2',
            title: 'Sunset Lover — Petit Biscuit',
            platform: 'YouTube Music',
            url: 'https://music.youtube.com/watch?v=4fQeaM62mOY',
            note: 'Reminds me of watching the tide come in at Chapora Fort.',
            author: 'Maya',
            date: '2024-02-14',
          },
        ],
        videos: [
          {
            id: 'v1',
            title: 'Our Road Trip Anthem & Chill Vibes',
            url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
            note: 'The lofi stream we kept on while editing trip photos together.',
            author: 'Alex Rivera',
            date: '2024-02-15',
          },
        ],
        capsules: [
          {
            id: 'cap1',
            title: 'Message for Future Us',
            unlockDate: '2028-01-01',
            content: 'Hope we are all still taking unplanned road trips together in 2028!',
            author: 'Alex Rivera',
            createdAt: '2024-02-16',
          },
          {
            id: 'cap2',
            title: 'One-Year Goa Check-In',
            unlockDate: '2025-02-14',
            content: 'If you are reading this, it has been a full year since Anjuna Beach. Call everyone tonight!',
            author: 'Sam Kapoor',
            createdAt: '2024-02-14',
          },
        ],
      },
      'college-gang': {
        memories: [
          {
            id: 'm3',
            date: '2024-05-20',
            text: 'College farewell night — signed each other’s shirts and stayed on the steps until 4 AM.',
            mediaUrl: '',
            userId: 'demo-user',
            author: 'Alex Rivera',
            reactions: { '🥹': 5, '❤️': 4 },
            comments: [],
          },
          {
            id: 'm4',
            date: '2023-09-10',
            text: 'First hackathon! Survived on instant noodles and 3 hours of sleep.',
            mediaUrl: '',
            userId: 'rohan-uid',
            author: 'Rohan',
            reactions: { '🔥': 3 },
            comments: [],
          },
        ],
        strokes: [],
        notes: [{ id: 'n3', text: 'Reunion in December!', color: 'border-cyan-300/30 bg-cyan-400/[0.09]', x: 90, y: 80, author: 'Rohan' }],
        music: [],
        videos: [],
        capsules: [],
      },
      'family-album': {
        memories: [
          {
            id: 'm5',
            date: '2023-12-25',
            text: 'Christmas brunch at Grandma’s house. Tried her secret cinnamon roll recipe.',
            mediaUrl: '',
            userId: 'demo-user',
            author: 'Alex Rivera',
            reactions: { '❤️': 4 },
            comments: [],
          },
        ],
        strokes: [],
        notes: [],
        music: [],
        videos: [],
        capsules: [],
      },
    },
  }
}

function readDemoStore() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY)
    if (!raw) {
      const init = createInitialDemoData()
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(init))
      return init
    }
    return JSON.parse(raw)
  } catch {
    return createInitialDemoData()
  }
}

function writeDemoStore(data) {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(data))
  window.dispatchEvent(new CustomEvent(DEMO_EVENT))
}

function isDemoMode(user) {
  return Boolean(user?.isDemo || !isFirebaseConfigured)
}

export function getUserRole(room, user) {
  if (!room || !user) return 'viewer'
  if (room.ownerId === user.uid) return 'owner'
  const email = user.email?.toLowerCase()
  return room.roles?.[email] || 'member'
}

export function subscribeRooms(user, cb) {
  if (isDemoMode(user)) {
    const emit = () => {
      const store = readDemoStore()
      const email = user.email.toLowerCase()
      cb(store.rooms.filter(r => r.members.includes(email)))
    }
    emit()
    window.addEventListener(DEMO_EVENT, emit)
    return () => window.removeEventListener(DEMO_EVENT, emit)
  }
  return onSnapshot(
    query(collection(db, 'rooms'), where('members', 'array-contains', user.email.toLowerCase())),
    s => cb(s.docs.map(d => ({ id: d.id, ...d.data() })))
  )
}

export async function createRoom(user, { title, category = 'travel' }) {
  const email = user.email.toLowerCase()
  const payload = {
    title: title.trim(),
    category,
    ownerId: user.uid,
    members: [email],
    roles: { [email]: 'owner' },
    createdAt: new Date().toISOString(),
  }
  if (isDemoMode(user)) {
    const store = readDemoStore()
    const id = `room-${crypto.randomUUID().slice(0, 8)}`
    store.rooms.unshift({ id, ...payload })
    store.subcollections[id] = { memories: [], strokes: [], notes: [], music: [], videos: [], capsules: [] }
    writeDemoStore(store)
    return id
  }
  const refDoc = await addDoc(collection(db, 'rooms'), payload)
  return refDoc.id
}

export function subscribeRoom(roomId, user, cb) {
  if (isDemoMode(user)) {
    const emit = () => {
      const store = readDemoStore()
      cb(store.rooms.find(r => r.id === roomId) || null)
    }
    emit()
    window.addEventListener(DEMO_EVENT, emit)
    return () => window.removeEventListener(DEMO_EVENT, emit)
  }
  return onSnapshot(doc(db, 'rooms', roomId), s => cb(s.exists() ? { id: s.id, ...s.data() } : null))
}

export async function inviteMember(roomId, user, rawEmail, role = 'member') {
  const email = rawEmail.trim().toLowerCase()
  if (!email) return
  if (isDemoMode(user)) {
    const store = readDemoStore()
    const room = store.rooms.find(r => r.id === roomId)
    if (!room) return
    if (!room.members.includes(email)) room.members.push(email)
    room.roles = { ...(room.roles || {}), [email]: role }
    writeDemoStore(store)
    return
  }
  await updateDoc(doc(db, 'rooms', roomId), {
    members: arrayUnion(email),
    [`roles.${email}`]: role,
  })
}

export async function updateMemberRole(roomId, user, rawEmail, role) {
  const email = rawEmail.trim().toLowerCase()
  if (isDemoMode(user)) {
    const store = readDemoStore()
    const room = store.rooms.find(r => r.id === roomId)
    if (!room) return
    room.roles = { ...(room.roles || {}), [email]: role }
    writeDemoStore(store)
    return
  }
  await updateDoc(doc(db, 'rooms', roomId), {
    [`roles.${email}`]: role,
  })
}

export function subscribeSubcollection(roomId, subName, user, cb, orderField = null) {
  if (isDemoMode(user)) {
    const emit = () => {
      const store = readDemoStore()
      const list = [...(store.subcollections[roomId]?.[subName] || [])]
      if (orderField) {
        list.sort((a, b) => String(b[orderField] || '').localeCompare(String(a[orderField] || '')))
      }
      cb(list)
    }
    emit()
    window.addEventListener(DEMO_EVENT, emit)
    return () => window.removeEventListener(DEMO_EVENT, emit)
  }
  const colRef = collection(db, 'rooms', roomId, subName)
  const q = orderField ? query(colRef, orderBy(orderField, 'desc')) : colRef
  return onSnapshot(q, s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))))
}

export async function addSubItem(roomId, subName, user, data) {
  if (isDemoMode(user)) {
    const store = readDemoStore()
    if (!store.subcollections[roomId]) {
      store.subcollections[roomId] = { memories: [], strokes: [], notes: [], music: [], videos: [], capsules: [] }
    }
    if (!store.subcollections[roomId][subName]) {
      store.subcollections[roomId][subName] = []
    }
    const id = `${subName}-${crypto.randomUUID().slice(0, 8)}`
    store.subcollections[roomId][subName].push({ id, ...data })
    writeDemoStore(store)
    return id
  }
  const refDoc = await addDoc(collection(db, 'rooms', roomId, subName), data)
  return refDoc.id
}

export async function updateSubItem(roomId, subName, docId, user, patch) {
  if (isDemoMode(user)) {
    const store = readDemoStore()
    const list = store.subcollections[roomId]?.[subName] || []
    const idx = list.findIndex(item => item.id === docId)
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...patch }
      writeDemoStore(store)
    }
    return
  }
  await updateDoc(doc(db, 'rooms', roomId, subName, docId), patch)
}

export async function deleteSubItem(roomId, subName, docId, user) {
  if (isDemoMode(user)) {
    const store = readDemoStore()
    const list = store.subcollections[roomId]?.[subName] || []
    store.subcollections[roomId][subName] = list.filter(item => item.id !== docId)
    writeDemoStore(store)
    return
  }
  await deleteDoc(doc(db, 'rooms', roomId, subName, docId))
}

export async function uploadRoomImage(roomId, user, file) {
  if (!file) return ''
  if (isDemoMode(user)) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('Failed to read image file'))
      reader.readAsDataURL(file)
    })
  }
  const r = ref(storage, `rooms/${roomId}/${crypto.randomUUID()}`)
  await uploadBytes(r, file)
  return getDownloadURL(r)
}

export function resetDemoData() {
  const init = createInitialDemoData()
  writeDemoStore(init)
}
