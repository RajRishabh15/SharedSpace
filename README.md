# Memory Rooms

A private digital space where friends, couples, families, and classmates can preserve memories together — combining a chronological timeline, shared whiteboard & sticky notes, music memories, YouTube collection, and time capsules.

## Setup
1. Create a Firebase project and a Web App.
2. In Firebase Authentication, enable **Email/Password** and **Google** sign-in providers.
3. Enable **Firestore** and **Storage**.
4. Copy `.env.example` to `.env` and fill in your Firebase Web App config (`VITE_API_KEY`, `VITE_AUTH_DOMAIN`, `VITE_PROJECT_ID`, `VITE_STORAGE_BUCKET`, `VITE_APP_ID`).
5. Paste `firestore.rules` and `storage.rules` into the Firebase Console and publish.
6. Run:
```bash
npm install
npm run dev
```
