import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { Song } from "@/lib/queries"
import { getHomePage, getSongPage, getUserPage } from "./pages"

vi.mock("@signal-app/api", () => import("./noClient"))

const TEMPLATE = `<html>
  <head>
    <title>signal</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`

const song: Song = {
  id: "abc",
  name: "Morning",
  createdAt: "2026-12-25T00:00:00.000Z",
  updatedAt: "2026-12-27T00:00:00.000Z",
  publishedAt: "2026-12-26T00:00:00.000Z",
  isPublic: true,
  isHidden: false,
  playCount: 3,
  description: "",
  tags: [],
  author: { id: "ann", name: "Ann" },
}

/** What the API answers to a path. Everything else is a 404. */
let answers: Record<string, unknown> = {}

beforeEach(() => {
  answers = {}
  vi.stubEnv("FIREBASE_PROJECT_ID", "test")
  vi.stubGlobal("fetch", async (url: string) => {
    const path = url.replace(/^.*\/api(?=\/)/, "")
    return path in answers
      ? Response.json(answers[path])
      : new Response(null, { status: 404 })
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const request = (query: string) => new Request(`https://localhost/api?${query}`)

test("a song can be read without JavaScript", async () => {
  answers["/songs/abc"] = {
    ...song,
    description: "For the piano\nhttps://example.com",
    tags: ["calm"],
  }
  const res = await getSongPage(TEMPLATE, request("id=abc"))
  expect(res.status).toBe(200)
  const html = await res.text()
  const [head = "", body = ""] = html.split("</head>")

  expect(head.match(/<title/g)).toHaveLength(1)
  expect(head).toContain('<title data-server="">Morning - Ann - signal</title>')
  expect(head).toContain(
    '<link data-server="" rel="canonical" href="https://signalmidi.app/songs/abc"/>',
  )
  expect(head).toContain(
    'content="https://signalmidi.app/songs/abc/card.png?v=1798329600000"',
  )
  expect(head).toContain('property="og:title" content="Morning"')
  expect(head).toContain(
    'name="description" content="For the piano https://example.com"',
  )
  expect(body).toMatch(/<h1[^>]*>Morning<\/h1>/)
  expect(body).toContain('href="/users/ann"')
  expect(body).toContain('href="/home?tag=calm"')
  expect(body).not.toContain('href="https://example.com')
})

test("does not let people add HTML", async () => {
  const evil = '"></title></script><script>alert(1)</script><img src=x>$&'
  answers["/songs/abc"] = {
    ...song,
    name: evil,
    description: evil,
    tags: [evil],
    author: { id: "ann", name: evil },
  }
  answers["/users/ann"] = { id: "ann", name: evil, bio: evil }
  answers["/users/ann/songs"] = {
    songs: [answers["/songs/abc"]],
    nextCursor: null,
  }
  for (const [res, scripts] of [
    [await getSongPage(TEMPLATE, request("id=abc")), 2],
    [await getUserPage(TEMPLATE, request("id=ann")), 2],
  ] as const) {
    expect(res.status).toBe(200)
    const html = await res.text()
    // Only the structured data and the data for the browser
    expect(html.match(/<script/g)).toHaveLength(scripts)
    expect(html.match(/<\/script/g)).toHaveLength(scripts)
    expect(html).not.toContain("<img")
    expect(html).toContain("&lt;script&gt;alert(1)")
    for (const [, json = ""] of html.matchAll(
      /<script type="application\/[^>]*>(.*?)<\/script>/g,
    )) {
      expect(JSON.stringify(JSON.parse(json))).toContain(
        JSON.stringify(evil).slice(1, -1),
      )
    }
  }
})

test("a list leads to the songs and has one address per order", async () => {
  answers["/songs?sort=newest"] = { songs: [song], nextCursor: null }
  answers["/songs?sort=popular"] = { songs: [song], nextCursor: null }

  const newest = await getHomePage(TEMPLATE, request("sort=nonsense"))
  const html = await newest.text()
  expect(html).toContain('rel="canonical" href="https://signalmidi.app/home"')
  expect(html).toContain('href="/songs/abc"')

  const popular = await getHomePage(TEMPLATE, request("sort=popular"))
  expect(await popular.text()).toContain(
    'rel="canonical" href="https://signalmidi.app/home?sort=popular"',
  )
})

test("only people with public songs are in search engines", async () => {
  answers["/users/ann"] = { id: "ann", name: "Ann", bio: "" }
  answers["/users/ann/songs"] = { songs: [song], nextCursor: null }
  answers["/users/bob"] = { id: "bob", name: "Bob", bio: "" }
  answers["/users/bob/songs"] = { songs: [], nextCursor: null }

  const ann = await getUserPage(TEMPLATE, request("id=ann"))
  expect(ann.headers.get("X-Robots-Tag")).toBeNull()
  expect(await ann.text()).toContain('href="/songs/abc"')
  const bob = await getUserPage(TEMPLATE, request("id=bob"))
  expect(bob.status).toBe(200)
  expect(bob.headers.get("X-Robots-Tag")).toBe("noindex")
})

test.each(["id=none", "id=../x", ""])(
  "a missing song is a 404 with a page that still works (%s)",
  async (query) => {
    const res = await getSongPage(TEMPLATE, request(query))
    expect(res.status).toBe(404)
    expect(res.headers.get("Vercel-CDN-Cache-Control")).toBeNull()
    expect(await res.text()).toBe(TEMPLATE)
  },
)

test("the page still works while the API does not", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  for (const answer of [
    async () => new Response(null, { status: 500 }),
    async () => {
      throw new Error("No connection")
    },
  ]) {
    vi.stubGlobal("fetch", answer)
    const res = await getHomePage(TEMPLATE, request(""))
    expect(res.status).toBe(503)
    expect(res.headers.get("Vercel-CDN-Cache-Control")).toBeNull()
    expect(await res.text()).toBe(TEMPLATE)
  }
})
