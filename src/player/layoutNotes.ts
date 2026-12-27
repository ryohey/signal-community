import type { SongNotes } from "./readNotes"

// One per part, in the order of the channels. Readable on both themes.
const PART_COLORS = [
  "hsl(230 80% 66%)",
  "hsl(172 60% 42%)",
  "hsl(40 85% 52%)",
  "hsl(346 72% 62%)",
  "hsl(270 65% 67%)",
  "hsl(200 75% 52%)",
  "hsl(18 82% 60%)",
  "hsl(120 38% 50%)",
]

/** Narrow songs still look like melodies and not like stripes */
const MIN_PITCHES = 24

interface NoteRect {
  x: number
  y: number
  width: number
  height: number
  radius: number
}

/** Where to draw the notes, one list per part */
export const layoutNotes = (
  { parts, duration }: SongNotes,
  { width, height }: { width: number; height: number },
): { color: string; notes: NoteRect[] }[] => {
  if (duration === 0) {
    return []
  }
  let low = 127
  let high = 0
  for (const { pitch } of parts.flat()) {
    low = Math.min(low, pitch)
    high = Math.max(high, pitch)
  }
  const pitches = Math.max(MIN_PITCHES, high - low + 1)
  const top = (low + high) / 2 + pitches / 2
  const row = height / pitches
  const noteHeight = Math.max(row, 1.5)

  return parts.map((notes, i) => ({
    color: PART_COLORS[i % PART_COLORS.length] ?? "",
    notes: notes.map(({ pitch, start, length }) => {
      const noteWidth = (length / duration) * width
      return {
        x: (start / duration) * width,
        y: (top - pitch - 0.5) * row,
        // A gap keeps repeated notes apart
        width: Math.max(noteWidth - Math.min(1, noteWidth / 4), 1.5),
        height: noteHeight,
        radius: Math.min(noteHeight / 2, 2),
      }
    }),
  }))
}
