import { Hono } from "hono"

// Routes are chained so that the client can infer them from AppType
export const app = new Hono()
  .basePath("/api")
  .get("/health", (c) => c.json({ ok: true }))

export type AppType = typeof app
