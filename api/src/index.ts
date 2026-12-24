import { getRequestListener } from "@hono/node-server"
import { onRequest } from "firebase-functions/v2/https"
import { app } from "./app.js"

export const communityApi = onRequest(getRequestListener(app.fetch))
