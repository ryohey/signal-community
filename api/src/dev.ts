import { serve } from "@hono/node-server"
import { initializeApp } from "firebase-admin/app"
import { getAuth } from "firebase-admin/auth"
import { getFirestore } from "firebase-admin/firestore"
import { createApp } from "./app.js"

// Uses the emulators that `pnpm run firebase` starts in the signal repository
process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080"
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= "127.0.0.1:9099"

const firebase = initializeApp({
  projectId: process.env.FIREBASE_PROJECT_ID ?? "signal-9546d",
})
const app = createApp({ db: getFirestore(firebase), auth: getAuth(firebase) })

serve({ fetch: app.fetch, port: 8787 })
