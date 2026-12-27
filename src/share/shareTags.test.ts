import { expect, test } from "vitest"
import { addShareTags } from "./shareTags"

const HTML = "<html>\n  <head>\n    <title>signal</title>\n  </head>\n</html>"

const song = {
  id: "abc",
  name: "Morning",
  updatedAt: "2026-12-27T00:00:00.000Z",
  author: { id: "someone", name: "Ann" },
  description: "",
}

test("adds the name, the author and the picture", () => {
  const html = addShareTags(HTML, song)
  expect(html).toContain('<meta property="og:title" content="Morning" />')
  expect(html).toContain('content="A song by Ann on signal"')
  expect(html).toContain(
    'content="https://signalmidi.app/songs/abc/card.png?v=1798329600000"',
  )
  expect(html).toContain("<title>signal</title>")
  expect(html.endsWith("\n  </head>\n</html>")).toBe(true)
})

test("does not let people add HTML", () => {
  const html = addShareTags(HTML, {
    ...song,
    name: '"><script>alert(1)</script>$&',
    author: { id: "someone", name: '"><img src=x>' },
  })
  expect(html).not.toContain("<script>")
  expect(html).not.toContain("<img")
  expect(html).toContain("&lt;/script&gt;$&amp;")
})

test("has words for songs and authors without a name", () => {
  const html = addShareTags(HTML, {
    ...song,
    name: "",
    author: { id: "someone", name: null },
  })
  expect(html).toContain('content="Untitled song"')
  expect(html).toContain('content="Listen to this song on signal"')
})

test("shows the beginning of the description", () => {
  const withDescription = (description: string) =>
    addShareTags(HTML, { ...song, description })
  expect(withDescription('For "Casio"\n<b>only</b>')).toContain(
    '<meta property="og:description" content="For &quot;Casio&quot; &lt;b&gt;only&lt;/b&gt;" />',
  )
  expect(withDescription("🎹".repeat(300))).toContain(
    `<meta property="og:description" content="${"🎹".repeat(199)}…" />`,
  )
})
