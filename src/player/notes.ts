import { queryOptions } from "@tanstack/react-query"
import { midiQuery, queryClient, type Song } from "@/lib/queries"
import { readNotes } from "./readNotes"

export const notesQuery = (song: Pick<Song, "id" | "updatedAt">) =>
  queryOptions({
    queryKey: ["songs", "notes", song.id, song.updatedAt],
    queryFn: async () =>
      readNotes(await queryClient.fetchQuery(midiQuery(song))),
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  })
