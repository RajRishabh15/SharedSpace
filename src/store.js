import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { db, storage } from './firebase'

export const ROOM_CATEGORIES = [
  { id: 'travel', label: 'Travel', dot: 'bg-sky-400', cardBg: 'bg-sky-50/90', badge: 'border-sky-200 bg-sky-50/90 text-sky-700' },
  { id: 'milestones', label: 'Milestones', dot: 'bg-violet-400', cardBg: 'bg-violet-50/90', badge: 'border-violet-200 bg-violet-50/90 text-violet-700' },
  { id: 'family', label: 'Family', dot: 'bg-emerald-400', cardBg: 'bg-emerald-50/90', badge: 'border-emerald-200 bg-emerald-50/90 text-emerald-700' },
  { id: 'college', label: 'College', dot: 'bg-sky-500', cardBg: 'bg-sky-100/75', badge: 'border-sky-200 bg-sky-100/70 text-sky-800' },
  { id: 'birthday', label: 'Birthday', dot: 'bg-pink-400', cardBg: 'bg-pink-50/90', badge: 'border-pink-200 bg-pink-50/90 text-pink-700' },
  { id: 'friends', label: 'Friends', dot: 'bg-emerald-500', cardBg: 'bg-emerald-100/75', badge: 'border-emerald-200 bg-emerald-100/70 text-emerald-800' },
]

export const APP_THEMES = [
  {
    id: 'pastel-dream',
    name: 'Pastel Dream',
    desc: 'Light blue, green, lavender & pink',
    pageBg: 'bg-gradient-to-br from-sky-50 via-violet-50/60 to-pink-50',
    blobs: ['bg-sky-200/60', 'bg-pink-200/55', 'bg-emerald-200/45', 'bg-violet-200/55'],
    swatch: ['bg-sky-300', 'bg-emerald-300', 'bg-violet-300', 'bg-pink-300'],
  },
  {
    id: 'cotton-candy',
    name: 'Cotton Candy Sky',
    desc: 'Airy sky blue & bubblegum pink',
    pageBg: 'bg-gradient-to-br from-sky-100/70 via-white to-pink-100/70',
    blobs: ['bg-sky-300/45', 'bg-pink-300/45', 'bg-sky-200/45', 'bg-pink-200/45'],
    swatch: ['bg-sky-300', 'bg-sky-200', 'bg-pink-200', 'bg-pink-300'],
  },
  {
    id: 'mint-meadow',
    name: 'Mint Meadow',
    desc: 'Fresh light green & morning sky',
    pageBg: 'bg-gradient-to-br from-emerald-50 via-sky-50/70 to-emerald-50/80',
    blobs: ['bg-emerald-200/60', 'bg-sky-200/55', 'bg-emerald-300/35', 'bg-violet-200/35'],
    swatch: ['bg-emerald-300', 'bg-emerald-200', 'bg-sky-200', 'bg-sky-300'],
  },
  {
    id: 'lavender-cloud',
    name: 'Lavender Cloud',
    desc: 'Soft lilac, periwinkle & blush',
    pageBg: 'bg-gradient-to-br from-violet-100/70 via-sky-50/60 to-pink-50/80',
    blobs: ['bg-violet-300/45', 'bg-pink-200/50', 'bg-sky-200/45', 'bg-violet-200/55'],
    swatch: ['bg-violet-300', 'bg-violet-200', 'bg-pink-200', 'bg-sky-200'],
  },
  {
    id: 'midnight-dark',
    name: 'Midnight Dark',
    desc: 'Separate dark theme with glowing pastel accents',
    isDark: true,
    pageBg: 'bg-gradient-to-br from-slate-950 via-[#121024] to-[#0b1324]',
    blobs: ['bg-sky-500/20', 'bg-pink-500/20', 'bg-emerald-500/15', 'bg-violet-500/25'],
    swatch: ['bg-slate-900', 'bg-violet-400', 'bg-sky-400', 'bg-pink-400'],
  },
]

export const AVATAR_OPTIONS = [
  { id: 'slime-mint', label: 'Mint Memo', bg: 'bg-emerald-200' },
  { id: 'slime-sky', label: 'Sky Memo', bg: 'bg-sky-200' },
  { id: 'slime-lavender', label: 'Lavender Memo', bg: 'bg-violet-200' },
  { id: 'slime-pink', label: 'Pink Memo', bg: 'bg-pink-200' },
  { id: 'camera', label: 'Camera', bg: 'bg-pink-100' },
  { id: 'star', label: 'Star', bg: 'bg-emerald-100' },
  { id: 'plane', label: 'Paper Plane', bg: 'bg-sky-100' },
  { id: 'cassette', label: 'Cassette', bg: 'bg-violet-100' },
  { id: 'coffee', label: 'Coffee Mug', bg: 'bg-violet-100' },
  { id: 'heart', label: 'Heart', bg: 'bg-pink-100' },
  { id: 'cloud', label: 'Cloud', bg: 'bg-sky-100' },
]

export const DEFAULT_PREFS = {
  theme: 'pastel-dream',
  avatarId: 'slime-mint',
  customPhotoUrl: '',
  bio: 'Collecting snapshots, doodles, and songs that stay.',
  mood: 'Ready for a trip',
  showFloatingDoodles: true,
}

export const BETA_LOCK_LOGIN = false

const PREFS_KEY_PREFIX = 'memory_rooms_prefs_'
const PREFS_EVENT = 'memory-rooms-prefs-change'
const TESTER_USER_KEY = 'memory_rooms_tester_user'
const TESTER_DB_KEY = 'memory_rooms_tester_db'
const TESTER_EVENT = 'memory-rooms-tester-change'

function makeDefaultTesterDb() {
  const roomId = 'tester-goa-trip'
  const today = new Date().toLocaleDateString('en-CA')
  return {
    rooms: {
      [roomId]: {
        id: roomId,
        title: "Goa Trip '24 (Beta)",
        category: 'travel',
        description: 'Sample beta room — try posting photos, drawing, or sealing a capsule!',
        ownerId: 'tester-beta',
        members: ['tester@memoryrooms.beta'],
        roles: { 'tester@memoryrooms.beta': 'owner' },
        createdAt: new Date().toISOString(),
      },
    },
    subs: {
      [roomId]: {
        memories: [
          {
            id: 'demo-mem-1',
            text: 'Sunset chai on the rocks at Anjuna Beach. Try editing me, reacting, or adding your own photo!',
            location: 'Anjuna Beach, Goa',
            lat: 15.5736,
            lng: 73.7407,
            date: today,
            userId: 'tester-beta',
            author: 'Beta Tester',
            reactionsByUser: { '❤️': ['tester-beta'] },
            comments: [{ id: 'c1', author: 'Maya', text: 'Best evening of the trip!' }],
          },
        ],
        strokes: [],
        notes: [
          {
            id: 'demo-note-1',
            text: 'Try the Excalidraw tools above — draw arrows, shapes, or click Text!',
            color: 'border-2 border-slate-900 bg-sky-100 text-slate-900 shadow-[0_3px_0_#0f172a]',
            author: 'Memo',
            createdAt: new Date().toISOString(),
          },
        ],
        music: [
          {
            id: 'demo-song-1',
            title: 'Ilahi — Yeh Jawaani Hai Deewani',
            url: 'https://open.spotify.com/track/5uR2M0G8aF8k1U4Z5N8B9v',
            platform: 'Spotify',
            note: 'Played on repeat on the highway at 5 AM.',
            userId: 'tester-beta',
            author: 'Beta Tester',
            date: today,
          },
        ],
        videos: [],
        capsules: [
          {
            id: 'demo-cap-1',
            title: 'Note for Future Us',
            unlockDate: '2028-01-01',
            userId: 'tester-beta',
            author: 'Beta Tester',
            createdAt: today,
          },
        ],
        capsuleSecrets: {
          'demo-cap-1': {
            content: 'Hope everyone still meets up every year!',
            unlockDate: '2028-01-01',
          },
        },
        presence: {},
      },
    },
  }
}

function readTesterDb() {
  try {
    const raw = localStorage.getItem(TESTER_DB_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  const initial = makeDefaultTesterDb()
  try {
    localStorage.setItem(TESTER_DB_KEY, JSON.stringify(initial))
  } catch {
    // ignore
  }
  return initial
}

function writeTesterDb(data) {
  try {
    localStorage.setItem(TESTER_DB_KEY, JSON.stringify(data))
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(TESTER_EVENT))
}

export function readTesterSession() {
  try {
    const raw = localStorage.getItem(TESTER_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function startTesterSession(name = 'Beta Tester') {
  const tester = {
    uid: 'tester-beta',
    email: 'tester@memoryrooms.beta',
    displayName: name.trim() || 'Beta Tester',
    isTester: true,
  }
  try {
    localStorage.setItem(TESTER_USER_KEY, JSON.stringify(tester))
  } catch {
    // ignore
  }
  readTesterDb()
  window.dispatchEvent(new CustomEvent(TESTER_EVENT))
  return tester
}

export function endTesterSession() {
  try {
    localStorage.removeItem(TESTER_USER_KEY)
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(TESTER_EVENT))
}

export function subscribeTesterSession(cb) {
  const handler = () => cb(readTesterSession())
  window.addEventListener(TESTER_EVENT, handler)
  return () => window.removeEventListener(TESTER_EVENT, handler)
}

function isTesterContext(user, roomId = '') {
  return Boolean(user?.isTester || String(roomId).startsWith('tester-') || readTesterSession())
}

export function normalizeHttpUrl(raw) {
  if (!raw || typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export function isSafeHttpUrl(raw) {
  if (!raw || typeof raw !== 'string') return false
  try {
    const parsed = new URL(raw.trim())
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function isSafeAvatarSrc(raw) {
  if (!raw || typeof raw !== 'string') return false
  if (raw.startsWith('data:image/')) return true
  return isSafeHttpUrl(raw)
}

export function readLocalPrefs(uid) {
  if (!uid) return DEFAULT_PREFS
  try {
    const raw = localStorage.getItem(`${PREFS_KEY_PREFIX}${uid}`)
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS
  } catch {
    return DEFAULT_PREFS
  }
}

export function writeLocalPrefs(uid, prefs) {
  if (!uid) return
  try {
    localStorage.setItem(`${PREFS_KEY_PREFIX}${uid}`, JSON.stringify(prefs))
    window.dispatchEvent(new CustomEvent(PREFS_EVENT, { detail: { uid, prefs } }))
  } catch {
    // ignore storage quota errors
  }
}

export function subscribeUserPrefs(uid, cb) {
  if (!uid) {
    cb(DEFAULT_PREFS)
    return () => {}
  }
  cb(readLocalPrefs(uid))

  const onLocal = e => {
    if (e.detail?.uid === uid) cb({ ...DEFAULT_PREFS, ...e.detail.prefs })
  }
  const onStorage = e => {
    if (e.key === `${PREFS_KEY_PREFIX}${uid}` && e.newValue) {
      try {
        cb({ ...DEFAULT_PREFS, ...JSON.parse(e.newValue) })
      } catch {
        // ignore invalid json
      }
    }
  }
  window.addEventListener(PREFS_EVENT, onLocal)
  window.addEventListener('storage', onStorage)

  let unsubFirestore = () => {}
  if (db) {
    getDoc(doc(db, 'users', uid))
      .then(snap => {
        if (snap.exists()) {
          const merged = { ...DEFAULT_PREFS, ...snap.data() }
          writeLocalPrefs(uid, merged)
          cb(merged)
        }
      })
      .catch(() => {})

    unsubFirestore = onSnapshot(
      doc(db, 'users', uid),
      snap => {
        if (snap.exists()) {
          const merged = { ...DEFAULT_PREFS, ...snap.data() }
          writeLocalPrefs(uid, merged)
          cb(merged)
        }
      },
      () => {}
    )
  }

  return () => {
    window.removeEventListener(PREFS_EVENT, onLocal)
    window.removeEventListener('storage', onStorage)
    unsubFirestore()
  }
}

function withTimeout(promise, ms = 10000, msg = 'Request timed out. Check your internet connection or Firebase Firestore setup.') {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(msg)), ms)),
  ])
}

export async function saveUserPrefs(uid, patch) {
  const next = { ...readLocalPrefs(uid), ...patch }
  writeLocalPrefs(uid, next)
  if (uid === 'tester-beta' || readTesterSession()?.uid === uid) {
    return { ...next, syncedToCloud: true, syncError: '' }
  }
  let syncedToCloud = false
  let syncError = ''
  if (db && uid) {
    try {
      // Merge only the changed fields so partial updates on one device never overwrite another device's fields
      await withTimeout(
        setDoc(doc(db, 'users', uid), { ...patch, updatedAt: Date.now() }, { merge: true }),
        8000
      )
      syncedToCloud = true
    } catch (err) {
      syncError = err?.message || 'Cloud sync failed.'
    }
  }
  return { ...next, syncedToCloud, syncError }
}

export function getUserRole(room, user) {
  if (!room || !user) return 'viewer'
  if (room.ownerId === user.uid) return 'owner'
  const email = user.email?.toLowerCase()
  return room.roles?.[email] || 'member'
}

export function subscribeRooms(user, cb) {
  if (user?.isTester) {
    const emit = () => {
      const store = readTesterDb()
      const list = Object.values(store.rooms || {})
      list.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      cb(list)
    }
    emit()
    window.addEventListener(TESTER_EVENT, emit)
    return () => window.removeEventListener(TESTER_EVENT, emit)
  }
  if (!db || !user?.email) {
    cb([])
    return () => {}
  }
  return onSnapshot(
    query(collection(db, 'rooms'), where('members', 'array-contains', user.email.toLowerCase())),
    s => {
      const list = s.docs.map(d => ({ id: d.id, ...d.data() }))
      list.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      cb(list)
    },
    () => cb([])
  )
}

export async function createRoom(user, { title, category = 'travel', description = '' }) {
  if (user?.isTester) {
    const store = readTesterDb()
    const id = `tester-${crypto.randomUUID().slice(0, 8)}`
    store.rooms[id] = {
      id,
      title: title.trim(),
      category,
      description: description.trim(),
      ownerId: user.uid,
      members: [user.email],
      roles: { [user.email]: 'owner' },
      createdAt: new Date().toISOString(),
    }
    store.subs[id] = { memories: [], strokes: [], notes: [], music: [], videos: [], capsules: [], capsuleSecrets: {}, presence: {} }
    writeTesterDb(store)
    return id
  }
  if (!db) throw new Error('Firebase is not configured.')
  if (!user?.email) throw new Error('Account email is required to create a room.')
  const email = user.email.toLowerCase()
  const refDoc = await withTimeout(
    addDoc(collection(db, 'rooms'), {
      title: title.trim(),
      category,
      description: description.trim(),
      ownerId: user.uid,
      members: [email],
      roles: { [email]: 'owner' },
      createdAt: new Date().toISOString(),
    })
  )
  return refDoc.id
}

export function subscribeRoom(roomId, user, cb) {
  if (isTesterContext(user, roomId)) {
    const emit = () => {
      const store = readTesterDb()
      cb(store.rooms?.[roomId] || null)
    }
    emit()
    window.addEventListener(TESTER_EVENT, emit)
    return () => window.removeEventListener(TESTER_EVENT, emit)
  }
  if (!db) {
    cb(null)
    return () => {}
  }
  return onSnapshot(
    doc(db, 'rooms', roomId),
    s => cb(s.exists() ? { id: s.id, ...s.data() } : null),
    () => cb(null)
  )
}

const ROOM_SUBCOLLECTIONS = [
  'memories',
  'strokes',
  'notes',
  'music',
  'videos',
  'capsules',
  'capsuleSecrets',
  'presence',
]

export async function deleteRoom(roomId) {
  if (String(roomId).startsWith('tester-')) {
    const store = readTesterDb()
    delete store.rooms[roomId]
    delete store.subs[roomId]
    writeTesterDb(store)
    return
  }
  if (!db) throw new Error('Firebase is not configured.')
  // Cascade delete all room subcollections in batches so no orphaned docs remain
  for (const subName of ROOM_SUBCOLLECTIONS) {
    try {
      const snap = await getDocs(collection(db, 'rooms', roomId, subName))
      if (!snap.empty) {
        for (let i = 0; i < snap.docs.length; i += 400) {
          const batch = writeBatch(db)
          snap.docs.slice(i, i + 400).forEach(d => batch.delete(d.ref))
          await batch.commit()
        }
      }
    } catch {
      // Continue deleting remaining subcollections and room doc
    }
  }
  await deleteDoc(doc(db, 'rooms', roomId))
}

export async function updateRoomCover(roomId, coverUrl) {
  if (String(roomId).startsWith('tester-')) {
    const store = readTesterDb()
    if (store.rooms[roomId]) {
      store.rooms[roomId].coverUrl = coverUrl
      writeTesterDb(store)
    }
    return
  }
  if (!db) throw new Error('Firebase is not configured.')
  await updateDoc(doc(db, 'rooms', roomId), { coverUrl })
}

export async function generateInviteCode(roomId) {
  if (String(roomId).startsWith('tester-')) {
    const code = 'beta-demo'
    const store = readTesterDb()
    if (store.rooms[roomId]) {
      store.rooms[roomId].inviteCode = code
      writeTesterDb(store)
    }
    return code
  }
  if (!db) throw new Error('Firebase is not configured.')
  const code = crypto.randomUUID().replace(/-/g, '').slice(0, 10)
  await updateDoc(doc(db, 'rooms', roomId), { inviteCode: code })
  return code
}

export async function disableInviteCode(roomId) {
  if (String(roomId).startsWith('tester-')) {
    const store = readTesterDb()
    if (store.rooms[roomId]) {
      store.rooms[roomId].inviteCode = ''
      writeTesterDb(store)
    }
    return
  }
  if (!db) throw new Error('Firebase is not configured.')
  await updateDoc(doc(db, 'rooms', roomId), { inviteCode: '' })
}

export async function joinRoomByInvite(roomId, code, user) {
  if (!db) throw new Error('Firebase is not configured.')
  if (!user?.email) throw new Error('Sign in to join this room.')
  const roomRef = doc(db, 'rooms', roomId)
  const snap = await getDoc(roomRef)
  if (!snap.exists()) throw new Error('Room not found or link expired.')
  const data = snap.data()
  if (!data.inviteCode || data.inviteCode !== code) {
    throw new Error('This invite link is invalid or has been disabled.')
  }
  const email = user.email.toLowerCase()
  if (data.members?.includes(email)) return roomId
  await setDoc(
    roomRef,
    {
      members: arrayUnion(email),
      roles: { [email]: 'member' },
    },
    { merge: true }
  )
  return roomId
}

export async function inviteMember(roomId, _user, rawEmail, role = 'member') {
  const email = rawEmail.trim().toLowerCase()
  if (!email) return
  const safeRole = role === 'viewer' ? 'viewer' : 'member'
  if (String(roomId).startsWith('tester-')) {
    const store = readTesterDb()
    const r = store.rooms?.[roomId]
    if (r) {
      if (!Array.isArray(r.members)) r.members = []
      if (!r.members.includes(email)) r.members.push(email)
      r.roles = { ...(r.roles || {}), [email]: safeRole }
      writeTesterDb(store)
    }
    return
  }
  if (!db) throw new Error('Firebase is not configured.')
  // Use setDoc with merge so emails containing '.' (e.g. .com) are stored as literal map keys instead of nested paths
  await setDoc(
    doc(db, 'rooms', roomId),
    {
      members: arrayUnion(email),
      roles: { [email]: safeRole },
    },
    { merge: true }
  )
}

export async function updateMemberRole(roomId, _user, rawEmail, role) {
  const email = rawEmail.trim().toLowerCase()
  const safeRole = role === 'viewer' ? 'viewer' : 'member'
  if (String(roomId).startsWith('tester-')) {
    const store = readTesterDb()
    const r = store.rooms?.[roomId]
    if (r) {
      r.roles = { ...(r.roles || {}), [email]: safeRole }
      writeTesterDb(store)
    }
    return
  }
  if (!db) throw new Error('Firebase is not configured.')
  await setDoc(
    doc(db, 'rooms', roomId),
    {
      roles: { [email]: safeRole },
    },
    { merge: true }
  )
}

export async function removeMember(roomId, rawEmail) {
  const email = rawEmail.trim().toLowerCase()
  if (String(roomId).startsWith('tester-')) {
    const store = readTesterDb()
    const r = store.rooms?.[roomId]
    if (r && Array.isArray(r.members)) {
      r.members = r.members.filter(m => m !== email)
      writeTesterDb(store)
    }
    return
  }
  if (!db) throw new Error('Firebase is not configured.')
  await updateDoc(doc(db, 'rooms', roomId), {
    members: arrayRemove(email),
  })
}

export function subscribeSubcollection(roomId, subName, user, cb, orderField = null) {
  if (isTesterContext(user, roomId)) {
    const emit = () => {
      const store = readTesterDb()
      const list = [...(store.subs?.[roomId]?.[subName] || [])]
      if (orderField) {
        list.sort((a, b) => String(b[orderField] || '').localeCompare(String(a[orderField] || '')))
      }
      cb(list)
    }
    emit()
    window.addEventListener(TESTER_EVENT, emit)
    return () => window.removeEventListener(TESTER_EVENT, emit)
  }
  if (!db) {
    cb([])
    return () => {}
  }
  const colRef = collection(db, 'rooms', roomId, subName)
  const q = orderField ? query(colRef, orderBy(orderField, 'desc')) : colRef
  return onSnapshot(
    q,
    s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))),
    () => cb([])
  )
}

export async function addSubItem(roomId, subName, user, data) {
  const enriched = {
    author: user?.displayName || user?.email || 'Member',
    userId: user?.uid || '',
    createdAt: new Date().toISOString(),
    ...data,
  }
  if (isTesterContext(user, roomId)) {
    const store = readTesterDb()
    const id = crypto.randomUUID().slice(0, 10)
    if (!store.subs[roomId]) store.subs[roomId] = {}
    if (!Array.isArray(store.subs[roomId][subName])) store.subs[roomId][subName] = []
    store.subs[roomId][subName].push({ id, ...enriched })
    writeTesterDb(store)
    return id
  }
  if (!db) throw new Error('Firebase is not configured.')
  const refDoc = await withTimeout(addDoc(collection(db, 'rooms', roomId, subName), enriched))
  return refDoc.id
}

export async function updateSubItem(roomId, subName, docId, user, patch) {
  if (isTesterContext(user, roomId)) {
    const store = readTesterDb()
    const list = store.subs?.[roomId]?.[subName] || []
    const idx = list.findIndex(item => item.id === docId)
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...patch }
      writeTesterDb(store)
    }
    return
  }
  if (!db) throw new Error('Firebase is not configured.')
  await withTimeout(updateDoc(doc(db, 'rooms', roomId, subName, docId), patch))
}

export async function deleteSubItem(roomId, subName, docId, user) {
  if (isTesterContext(user, roomId)) {
    const store = readTesterDb()
    if (store.subs?.[roomId]?.[subName]) {
      store.subs[roomId][subName] = store.subs[roomId][subName].filter(item => item.id !== docId)
      writeTesterDb(store)
    }
    return
  }
  if (!db) throw new Error('Firebase is not configured.')
  await withTimeout(deleteDoc(doc(db, 'rooms', roomId, subName, docId)))
}

function compressImageToDataUrl(file, maxDim = 900, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(img.width * scale))
        canvas.height = Math.max(1, Math.round(img.height * scale))
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.onerror = () => reject(new Error('Could not process image file.'))
      img.src = String(reader.result)
    }
    reader.onerror = () => reject(new Error('Failed to read image file.'))
    reader.readAsDataURL(file)
  })
}

export async function uploadRoomImage(roomId, user, file) {
  if (!file) return ''
  if (!file.type?.startsWith('image/')) {
    throw new Error('Please choose an image file.')
  }
  if (file.size >= 5 * 1024 * 1024) {
    throw new Error('Image must be smaller than 5 MB.')
  }
  if (!isTesterContext(user, roomId) && storage) {
    try {
      const r = ref(storage, `rooms/${roomId}/${crypto.randomUUID()}`)
      const uploadPromise = uploadBytes(r, file).then(() => getDownloadURL(r))
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Storage upload timed out')), 7000)
      )
      return await Promise.race([uploadPromise, timeoutPromise])
    } catch {
      // Fall back to compressed data URL when Firebase Storage is disabled or blocked on Spark plan
    }
  }
  return compressImageToDataUrl(file, 900, 0.76)
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Failed to read audio recording.'))
    reader.readAsDataURL(blob)
  })
}

export async function uploadRoomAudio(roomId, user, blob) {
  if (!blob) return ''
  if (!isTesterContext(user, roomId) && storage) {
    try {
      const r = ref(storage, `rooms/${roomId}/audio-${crypto.randomUUID()}.webm`)
      const uploadPromise = uploadBytes(r, blob).then(() => getDownloadURL(r))
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Audio upload timed out')), 7000)
      )
      return await Promise.race([uploadPromise, timeoutPromise])
    } catch {
      // Fall back to inline data URL when Storage isn't enabled
    }
  }
  return blobToDataUrl(blob)
}

export async function addTimeCapsule(roomId, user, { title, unlockDate, content, isGroupPrompt = false }) {
  const authorName = user.displayName || user.email
  if (isTesterContext(user, roomId)) {
    const store = readTesterDb()
    const id = crypto.randomUUID().slice(0, 10)
    if (!store.subs[roomId]) store.subs[roomId] = {}
    if (!Array.isArray(store.subs[roomId].capsules)) store.subs[roomId].capsules = []
    if (!store.subs[roomId].capsuleSecrets) store.subs[roomId].capsuleSecrets = {}
    store.subs[roomId].capsules.push({
      id,
      title: title.trim() || 'Message for Future Us',
      unlockDate,
      isGroupPrompt: Boolean(isGroupPrompt),
      contributors: [authorName],
      userId: user.uid,
      author: authorName,
      createdAt: new Date().toLocaleDateString('en-CA'),
    })
    store.subs[roomId].capsuleSecrets[id] = { content: content.trim(), unlockDate, author: authorName }
    writeTesterDb(store)
    return id
  }
  if (!db) throw new Error('Firebase is not configured.')
  const unlockAtDate = new Date(`${unlockDate}T00:00:00`)
  const unlockAt = Timestamp.fromDate(Number.isNaN(unlockAtDate.getTime()) ? new Date() : unlockAtDate)
  const capRef = await withTimeout(
    addDoc(collection(db, 'rooms', roomId, 'capsules'), {
      title: title.trim() || 'Message for Future Us',
      unlockDate,
      isGroupPrompt: Boolean(isGroupPrompt),
      contributors: [authorName],
      userId: user.uid,
      author: authorName,
      createdAt: new Date().toLocaleDateString('en-CA'),
    })
  )
  // Secret content lives in capsuleSecrets/{id} so Firestore rules can block reads until unlockAt
  await withTimeout(
    setDoc(doc(db, 'rooms', roomId, 'capsuleSecrets', capRef.id), {
      capsuleId: capRef.id,
      content: content.trim(),
      author: authorName,
      unlockDate,
      unlockAt,
      userId: user.uid,
    })
  )
  return capRef.id
}

export async function addGroupCapsuleEntry(roomId, user, { capId, unlockDate, content }) {
  const authorName = user.displayName || user.email
  if (isTesterContext(user, roomId)) {
    const store = readTesterDb()
    const cap = store.subs?.[roomId]?.capsules?.find(c => c.id === capId)
    if (cap) {
      const list = Array.isArray(cap.contributors) ? cap.contributors : []
      if (!list.includes(authorName)) cap.contributors = [...list, authorName]
    }
    const key = `${capId}__${user.uid}`
    if (!store.subs[roomId].capsuleSecrets) store.subs[roomId].capsuleSecrets = {}
    store.subs[roomId].capsuleSecrets[key] = {
      capsuleId: capId,
      content: content.trim(),
      author: authorName,
      unlockDate,
    }
    writeTesterDb(store)
    return
  }
  if (!db) throw new Error('Firebase is not configured.')
  const unlockAtDate = new Date(`${unlockDate}T00:00:00`)
  const unlockAt = Timestamp.fromDate(Number.isNaN(unlockAtDate.getTime()) ? new Date() : unlockAtDate)
  const secretId = `${capId}__${user.uid}`
  await withTimeout(
    setDoc(doc(db, 'rooms', roomId, 'capsuleSecrets', secretId), {
      capsuleId: capId,
      content: content.trim(),
      author: authorName,
      unlockDate,
      unlockAt,
      userId: user.uid,
    })
  )
  await withTimeout(
    updateDoc(doc(db, 'rooms', roomId, 'capsules', capId), {
      contributors: arrayUnion(authorName),
    })
  )
}

export async function fetchUnlockedCapsuleEntries(roomId, capId) {
  if (String(roomId).startsWith('tester-')) {
    const store = readTesterDb()
    const all = store.subs?.[roomId]?.capsuleSecrets || {}
    const entries = []
    if (all[capId]) entries.push({ id: capId, ...all[capId] })
    Object.entries(all).forEach(([k, val]) => {
      if (k.startsWith(`${capId}__`)) entries.push({ id: k, ...val })
    })
    return entries
  }
  if (!db) return []
  try {
    const snap = await getDocs(
      query(collection(db, 'rooms', roomId, 'capsuleSecrets'), where('capsuleId', '==', capId))
    )
    if (!snap.empty) {
      return snap.docs.map(d => ({ id: d.id, ...d.data() }))
    }
    const single = await getDoc(doc(db, 'rooms', roomId, 'capsuleSecrets', capId))
    return single.exists() ? [{ id: single.id, ...single.data() }] : []
  } catch {
    return []
  }
}

export async function developFilmRoll(roomId, user, developed = true) {
  if (isTesterContext(user, roomId)) {
    const store = readTesterDb()
    if (store.rooms?.[roomId]) {
      store.rooms[roomId].filmDeveloped = developed
      writeTesterDb(store)
    }
    return
  }
  if (!db) return
  await updateDoc(doc(db, 'rooms', roomId), { filmDeveloped: developed })
}

export async function deleteTimeCapsule(roomId, capId) {
  if (String(roomId).startsWith('tester-')) {
    const store = readTesterDb()
    if (store.subs?.[roomId]?.capsules) {
      store.subs[roomId].capsules = store.subs[roomId].capsules.filter(c => c.id !== capId)
    }
    if (store.subs?.[roomId]?.capsuleSecrets) {
      delete store.subs[roomId].capsuleSecrets[capId]
    }
    writeTesterDb(store)
    return
  }
  if (!db) throw new Error('Firebase is not configured.')
  await deleteDoc(doc(db, 'rooms', roomId, 'capsules', capId))
  try {
    await deleteDoc(doc(db, 'rooms', roomId, 'capsuleSecrets', capId))
  } catch {
    // Secret doc may not exist for legacy capsules
  }
}

export async function fetchUnlockedCapsuleSecret(roomId, capId) {
  if (String(roomId).startsWith('tester-')) {
    const store = readTesterDb()
    return store.subs?.[roomId]?.capsuleSecrets?.[capId]?.content || null
  }
  if (!db) return null
  try {
    const snap = await getDoc(doc(db, 'rooms', roomId, 'capsuleSecrets', capId))
    return snap.exists() ? snap.data().content : null
  } catch {
    return null
  }
}

export async function touchPresence(roomId, user) {
  if (isTesterContext(user, roomId)) return
  if (!db || !user?.uid) return
  try {
    await setDoc(doc(db, 'rooms', roomId, 'presence', user.uid), {
      uid: user.uid,
      name: user.displayName || user.email || 'Member',
      lastSeen: Date.now(),
    })
  } catch {
    // ignore presence errors
  }
}

export async function clearPresence(roomId, user) {
  if (isTesterContext(user, roomId)) return
  if (!db || !user?.uid) return
  try {
    await deleteDoc(doc(db, 'rooms', roomId, 'presence', user.uid))
  } catch {
    // ignore cleanup errors
  }
}

export function subscribePresence(roomId, cb) {
  if (String(roomId).startsWith('tester-')) {
    cb([{ uid: 'tester-beta', name: 'Beta Tester' }])
    return () => {}
  }
  if (!db) {
    cb([])
    return () => {}
  }
  return onSnapshot(
    collection(db, 'rooms', roomId, 'presence'),
    snap => {
      const cutoff = Date.now() - 60_000
      const active = snap.docs
        .map(d => d.data())
        .filter(p => (p.lastSeen || 0) >= cutoff)
      cb(active)
    },
    () => cb([])
  )
}

export async function fetchMemoryRewind(rooms) {
  if (!rooms?.length) return { onThisDay: [], recent: [] }
  const todayMd = new Date().toLocaleDateString('en-CA').slice(5)
  const todayYear = new Date().getFullYear().toString()
  if (rooms.some(r => String(r.id).startsWith('tester-'))) {
    const store = readTesterDb()
    const collected = []
    rooms.forEach(r => {
      const mems = store.subs?.[r.id]?.memories || []
      mems.forEach(m => collected.push({ ...m, roomId: r.id, roomTitle: r.title }))
    })
    collected.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
    const onThisDay = collected.filter(
      m => m.date && m.date.slice(5) === todayMd && m.date.slice(0, 4) !== todayYear
    )
    return { onThisDay, recent: collected.slice(0, 6) }
  }
  if (!db) return { onThisDay: [], recent: [] }
  const collected = []
  await Promise.all(
    rooms.slice(0, 8).map(async r => {
      try {
        const snap = await getDocs(query(collection(db, 'rooms', r.id, 'memories'), orderBy('date', 'desc')))
        snap.docs.slice(0, 12).forEach(d => {
          collected.push({
            id: d.id,
            roomId: r.id,
            roomTitle: r.title,
            ...d.data(),
          })
        })
      } catch {
        // ignore unreadable room
      }
    })
  )
  collected.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
  const onThisDay = collected.filter(
    m => m.date && m.date.slice(5) === todayMd && m.date.slice(0, 4) !== todayYear
  )
  return { onThisDay, recent: collected.slice(0, 6) }
}
