import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const env = import.meta.env
const firebaseConfig = {
  apiKey: env.VITE_API_KEY?.trim(),
  authDomain: env.VITE_AUTH_DOMAIN?.trim(),
  projectId: env.VITE_PROJECT_ID?.trim(),
  storageBucket: env.VITE_STORAGE_BUCKET?.trim(),
  appId: env.VITE_APP_ID?.trim(),
}

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.appId
)

let app = null
let auth = null
let db = null
let storage = null

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig)
  auth = getAuth(app)
  db = getFirestore(app)
  storage = getStorage(app)
}

export { auth, db, storage }
