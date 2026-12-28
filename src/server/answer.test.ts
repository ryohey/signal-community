import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { answer } from "./answer"
import * as pages from "./pages"

vi.mock("@signal-app/api", () => import("./noClient"))

const TEMPLATE = '<title>signal</title><div id="root"></div>'

const get = (path: string, init?: RequestInit) =>
  answer(new Request(`https://signalmidi.app${path}`, init), {
    template: TEMPLATE,
    pages,
  })

/** The paths of the API that were asked for */
let asked: string[] = []

beforeEach(() => {
  asked = []
  vi.stubEnv("FIREBASE_PROJECT_ID", "test")
  vi.stubGlobal("fetch", async (url: string) => {
    asked.push(url.replace(/^.*\/api(?=\/)/, ""))
    return url.endsWith("/sitemap")
      ? Response.json({ songs: [], users: [] })
      : new Response(null, { status: 404 })
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

test.each([
  ["/songs/abc", ["/songs/abc"]],
  ["/users/ann", ["/users/ann", "/users/ann/songs"]],
])("asks the API for %s", async (path, expected) => {
  expect((await get(path)).status).toBe(404)
  expect(asked).toEqual(expected)
})

test("asks for the order of the list", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  await get("/home?sort=popular")
  expect(asked).toEqual(["/songs?sort=popular"])
})

test("does not ask the API for something that is no ID", async () => {
  expect((await get("/songs/%2e%2e%2fx")).status).toBe(404)
  expect(asked).toEqual([])
})

test("has a sitemap", async () => {
  const res = await get("/community-sitemap.xml")
  expect(res.headers.get("Content-Type")).toContain("application/xml")
})

test.each([
  "/home?q=a",
  "/home?tag=calm",
  "/embed/abc",
  "/profile",
  "/reports",
])("search engines leave out %s, which the browser fills", async (path) => {
  const res = await get(path)
  expect(res.status).toBe(200)
  expect(res.headers.get("X-Robots-Tag")).toBe("noindex")
  expect(await res.text()).toBe(TEMPLATE)
  expect(asked).toEqual([])
})

test("a file of an older version is missing", async () => {
  expect((await get("/community-assets/old.js")).status).toBe(404)
})

test("only answers to GET and HEAD", async () => {
  expect((await get("/home", { method: "POST" })).status).toBe(405)
})
