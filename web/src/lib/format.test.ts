import { expect, test } from "vitest"
import { formatDuration, formatTimeAgo, toFileName } from "./format"

test("formatDuration", () => {
  expect(formatDuration(0)).toBe("0:00")
  expect(formatDuration(65.9)).toBe("1:05")
  expect(formatDuration(3600)).toBe("60:00")
})

test("formatTimeAgo", () => {
  const now = Date.parse("2026-12-25T00:00:00Z")
  const ago = (date: string) => formatTimeAgo(date, now, "en")
  expect(ago("2026-12-24T23:59:30Z")).toBe("30 seconds ago")
  expect(ago("2026-12-22T00:00:00Z")).toBe("3 days ago")
  expect(ago("2024-12-25T00:00:00Z")).toBe("2 years ago")
})

test("toFileName", () => {
  expect(toFileName("AC/DC: live")).toBe("AC_DC_ live.mid")
  expect(toFileName("")).toBe("song.mid")
})
