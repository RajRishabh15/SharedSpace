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
  { id: 'travel', label: 'Travel', dot: 'bg-sky-500', badge: 'border-sky-200 bg-sky-50/90 text-sky-800' },
  { id: 'milestones', label: 'Milestones', dot: 'bg-fuchsia-500', badge: 'border-fuchsia-200 bg-fuchsia-50/90 text-fuchsia-800' },
  { id: 'family', label: 'Family', dot: 'bg-amber-500', badge: 'border-amber-200 bg-amber-50/90 text-amber-800' },
  { id: 'college', label: 'College', dot: 'bg-indigo-500', badge: 'border-indigo-200 bg-indigo-50/90 text-indigo-800' },
  { id: 'birthday', label: 'Birthday', dot: 'bg-rose-500', badge: 'border-rose-200 bg-rose-50/90 text-rose-800' },
  { id: 'friends', label: 'Friends', dot: 'bg-emerald-500', badge: 'border-emerald-200 bg-emerald-50/90 text-emerald-800' },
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
