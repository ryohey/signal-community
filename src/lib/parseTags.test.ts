import { expect, test } from "vitest"
import { parseTags } from "./parseTags"

test("splits tags at commas, also at Japanese and Chinese ones", () => {
  expect(parseTags("casio, backing track、伴奏，ピアノ, ,")).toEqual([
    "casio",
    "backing track",
    "伴奏",
    "ピアノ",
  ])
  expect(parseTags("")).toEqual([])
})
