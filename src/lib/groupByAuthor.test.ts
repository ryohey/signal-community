import { expect, test } from "vitest"
import { groupByAuthor } from "./groupByAuthor"

const group = (authors: string) =>
  groupByAuthor([...authors].map((id) => ({ author: { id, name: null } }))).map(
    (songs) => songs.map(({ author }) => author.id).join(""),
  )

test("groups three or more songs in a row by the same author", () => {
  expect(group("abbbbcaaa")).toEqual(["a", "bbbb", "c", "aaa"])
})

test("leaves shorter runs alone", () => {
  expect(group("aabba")).toEqual(["a", "a", "b", "b", "a"])
  expect(group("")).toEqual([])
})
