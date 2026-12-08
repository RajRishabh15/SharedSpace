# Memory Rooms

A private digital space where friends, couples, families, and classmates can preserve memories together — combining a chronological timeline, shared whiteboard & sticky notes, music memories, YouTube collection, and time capsules.

## Quick Start (Works Immediately in Demo Mode)
```bash
npm install
npm run dev
```
Open the URL printed by Vite (typically `http://localhost:5173`). Without a `.env` file, the app automatically supports **Local Demo Mode** (persisted in `localStorage`) with sample rooms, memories, whiteboard strokes, music links, videos, and time capsules.

## Connect Live Firebase (Optional)
1. Create a Firebase project and a Web App. Enable **Google Sign-In**, **Firestore**, and **Storage**.
2. Copy `.env.example` to `.env` and fill in your Firebase Web App config (`VITE_API_KEY`, `VITE_AUTH_DOMAIN`, `VITE_PROJECT_ID`, `VITE_STORAGE_BUCKET`, `VITE_APP_ID`).
3. Paste `firestore.rules` and `storage.rules` into the Firebase Console and publish.
4. Restart `npm run dev` and click **Continue with Google**.
