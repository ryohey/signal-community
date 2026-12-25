import { queryOptions } from "@tanstack/react-query"
import { midiQuery, queryClient, type Song } from "@/lib/queries"

export interface Note {
  /** MIDI note number */
  pitch: number
  /** Seconds */
  start: number
  length: number
}

export interface SongNotes {
  duration: number
  /** One list per channel that has notes */
  parts: Note[][]
}

const DRUM_CHANNEL = 9

/** What to draw of a song. Drums are left out, their pitches mean nothing. */
export const readNotes = async (midi: ArrayBuffer): Promise<SongNotes> => {
  const { BasicMIDI } = await import("spessasynth_core")
  const file = BasicMIDI.fromArrayBuffer(midi.slice(0))
  const channels = file.getNoteTimes()
  const melodic = channels.filter(
    (notes, channel) => notes.length > 0 && channel % 16 !== DRUM_CHANNEL,
  )
  const parts =
    melodic.length > 0 ? melodic : channels.filter((notes) => notes.length > 0)

  return {
    duration: file.duration,
    parts: parts.map((notes) =>
      notes.map(({ midiNote, start, length }) => ({
        pitch: midiNote,
        start,
        length,
      })),
    ),
  }
}

export const notesQuery = (song: Pick<Song, "id" | "updatedAt">) =>
  queryOptions({
    queryKey: ["songs", "notes", song.id, song.updatedAt],
    queryFn: async () =>
      readNotes(await queryClient.fetchQuery(midiQuery(song))),
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  })
