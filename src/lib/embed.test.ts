import { expect, test } from "vitest"
import { getEmbedCode } from "./embed"

const ORIGIN = "https://signalmidi.app"

test("getEmbedCode", () => {
  expect(getEmbedCode({ id: "abc", name: "Morning" }, ORIGIN)).toBe(
    '<iframe src="https://signalmidi.app/embed/abc" title="Morning" width="100%" height="200" style="border:0;border-radius:12px" loading="lazy"></iframe>',
  )
})

test("getEmbedCode does not let the name of a song add HTML", () => {
  const code = getEmbedCode(
    { id: "abc", name: '"><script>alert("&")</script>' },
    ORIGIN,
  )
  expect(code).toContain(
    'title="&quot;&gt;&lt;script&gt;alert(&quot;&amp;&quot;)&lt;/script&gt;"',
  )
  expect(code).not.toContain("<script>")
})

test("getEmbedCode has a title for songs without a name", () => {
  expect(getEmbedCode({ id: "abc", name: "" }, ORIGIN)).toContain(
    'title="signal"',
  )
})
