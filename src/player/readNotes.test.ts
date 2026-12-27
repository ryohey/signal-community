import { expect, test } from "vitest"
import { readNotes } from "./readNotes"

/** A MIDI file at 120 BPM with one quarter note after another */
const createMidi = (channel: number, pitches: number[]) => {
  const track = pitches.flatMap((pitch) => [
    ...[0, 0x90 | channel, pitch, 100],
    ...[0x83, 0x60, 0x80 | channel, pitch, 0],
  ])
  track.push(0, 0xff, 0x2f, 0)
  return new Uint8Array([
    ...new TextEncoder().encode("MThd"),
    ...[0, 0, 0, 6, 0, 0, 0, 1, 1, 0xe0],
    ...new TextEncoder().encode("MTrk"),
    ...[0, 0, track.length >> 8, track.length & 0xff],
    ...track,
  ]).buffer
}

test("reads pitches and times", async () => {
  const { duration, parts } = await readNotes(createMidi(0, [60, 64]))
  expect(duration).toBeCloseTo(1)
  expect(parts).toHaveLength(1)
  expect(parts[0]?.map(({ pitch }) => pitch)).toEqual([60, 64])
  expect(parts[0]?.[1]?.start).toBeCloseTo(0.5)
  expect(parts[0]?.[1]?.length).toBeCloseTo(0.5)
})

test("shows drums only when there is nothing else", async () => {
  const { parts } = await readNotes(createMidi(9, [36, 38]))
  expect(parts).toHaveLength(1)
})
