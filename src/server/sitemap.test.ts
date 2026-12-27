import { expect, test } from "vitest"
import { createSitemap } from "./sitemap"

const updatedAt = "2026-12-27T00:00:00.000Z"

test("lists the pages of songs and people", () => {
  const xml = createSitemap({
    songs: [{ id: "abc", updatedAt }],
    users: [{ id: "ann", updatedAt }],
  })
  expect(xml.match(/<loc>.*?<\/loc>/g)).toEqual([
    "<loc>https://signalmidi.app/home</loc>",
    "<loc>https://signalmidi.app/songs/abc</loc>",
    "<loc>https://signalmidi.app/users/ann</loc>",
  ])
  expect(xml).toContain(`<lastmod>${updatedAt}</lastmod>`)
})

test("leaves out IDs that would need escaping", () => {
  const xml = createSitemap({ songs: [{ id: "a&<b>", updatedAt }], users: [] })
  expect(xml.match(/<url>/g)).toHaveLength(1)
})
