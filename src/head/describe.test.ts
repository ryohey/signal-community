import { expect, test } from "vitest"
import { describeSong, describeUser } from "./describe"

const author = { id: "someone", name: "Ann" }

test("has words for songs without a description or an author", () => {
  expect(describeSong({ author, description: "" })).toMatch(
    /^A MIDI song by Ann on signal\./,
  )
  expect(
    describeSong({ author: { id: "someone", name: null }, description: " " }),
  ).toMatch(/^A MIDI song on signal\./)
  expect(describeUser({ name: "Ann", bio: "" })).toMatch(/^MIDI songs by Ann /)
})

test("shows the beginning of what people wrote", () => {
  expect(describeSong({ author, description: 'For "Casio"\nonly' })).toBe(
    'For "Casio" only',
  )
  expect(describeUser({ name: "Ann", bio: "🎹".repeat(300) })).toBe(
    `${"🎹".repeat(199)}…`,
  )
})
