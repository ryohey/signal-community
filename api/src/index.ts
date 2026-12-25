import { getRequestListener } from "@hono/node-server"
import { initializeApp } from "firebase-admin/app"
import { getAuth } from "firebase-admin/auth"
import { getFirestore } from "firebase-admin/firestore"
import { onRequest } from "firebase-functions/v2/https"
import { createApp } from "./app.js"

const firebase = initializeApp()
const app = createApp({ db: getFirestore(firebase), auth: getAuth(firebase) })

export const communityApi = onRequest(getRequestListener(app.fetch))
