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
import { db, storage } from './firebase'

export const ROOM_CATEGORIES = [
  { id: 'travel', label: 'Travel', dot: 'bg-cyan-300', badge: 'border-cyan-300/30 bg-cyan-400/10 text-cyan-200' },
  { id: 'couple', label: 'Couple', dot: 'bg-fuchsia-300', badge: 'border-fuchsia-300/30 bg-fuchsia-400/10 text-fuchsia-200' },
  { id: 'family', label: 'Family', dot: 'bg-amber-300', badge: 'border-amber-300/30 bg-amber-400/10 text-amber-200' },
  { id: 'college', label: 'College', dot: 'bg-indigo-300', badge: 'border-indigo-300/30 bg-indigo-400/10 text-indigo-200' },
  { id: 'birthday', label: 'Birthday', dot: 'bg-pink-300', badge: 'border-pink-300/30 bg-pink-400/10 text-pink-200' },
  { id: 'friends', label: 'Friends', dot: 'bg-emerald-300', badge: 'border-emerald-300/30 bg-emerald-400/10 text-emerald-200' },
]

export function getUserRole(room, user) {
  if (!room || !user) return 'viewer'
  if (room.ownerId === user.uid) return 'owner'
  const email = user.email?.toLowerCase()
  return room.roles?.[email] || 'member'
}

export function subscribeRooms(user, cb) {
  if (!db || !user?.email) {
    cb([])
    return () => {}
  }
  return onSnapshot(
    query(collection(db, 'rooms'), where('members', 'array-contains', user.email.toLowerCase())),
    s => cb(s.docs.map(d => ({ id: d.id, ...d.data() })))
  )
}

export async function createRoom(user, { title, category = 'travel' }) {
  if (!db) throw new Error('Firebase is not configured.')
  const email = user.email.toLowerCase()
  const refDoc = await addDoc(collection(db, 'rooms'), {
    title: title.trim(),
    category,
    ownerId: user.uid,
    members: [email],
    roles: { [email]: 'owner' },
    createdAt: new Date().toISOString(),
  })
  return refDoc.id
}

export function subscribeRoom(roomId, _user, cb) {
  if (!db) {
    cb(null)
    return () => {}
  }
  return onSnapshot(doc(db, 'rooms', roomId), s => cb(s.exists() ? { id: s.id, ...s.data() } : null))
}

export async function inviteMember(roomId, _user, rawEmail, role = 'member') {
  if (!db) throw new Error('Firebase is not configured.')
  const email = rawEmail.trim().toLowerCase()
  if (!email) return
  await updateDoc(doc(db, 'rooms', roomId), {
    members: arrayUnion(email),
    [`roles.${email}`]: role,
  })
}

export async function updateMemberRole(roomId, _user, rawEmail, role) {
  if (!db) throw new Error('Firebase is not configured.')
  const email = rawEmail.trim().toLowerCase()
  await updateDoc(doc(db, 'rooms', roomId), {
    [`roles.${email}`]: role,
  })
}

export function subscribeSubcollection(roomId, subName, _user, cb, orderField = null) {
  if (!db) {
    cb([])
    return () => {}
  }
  const colRef = collection(db, 'rooms', roomId, subName)
  const q = orderField ? query(colRef, orderBy(orderField, 'desc')) : colRef
  return onSnapshot(q, s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))))
}

export async function addSubItem(roomId, subName, _user, data) {
  if (!db) throw new Error('Firebase is not configured.')
  const refDoc = await addDoc(collection(db, 'rooms', roomId, subName), data)
  return refDoc.id
}

export async function updateSubItem(roomId, subName, docId, _user, patch) {
  if (!db) throw new Error('Firebase is not configured.')
  await updateDoc(doc(db, 'rooms', roomId, subName, docId), patch)
}

export async function deleteSubItem(roomId, subName, docId, _user) {
  if (!db) throw new Error('Firebase is not configured.')
  await deleteDoc(doc(db, 'rooms', roomId, subName, docId))
}

export async function uploadRoomImage(roomId, _user, file) {
  if (!file) return ''
  if (!storage) throw new Error('Firebase Storage is not configured.')
  const r = ref(storage, `rooms/${roomId}/${crypto.randomUUID()}`)
  await uploadBytes(r, file)
  return getDownloadURL(r)
}
