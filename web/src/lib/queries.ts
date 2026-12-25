import {
  infiniteQueryOptions,
  QueryClient,
  queryOptions,
} from "@tanstack/react-query"
import { api } from "./client"

export class ApiError extends Error {
  override readonly name = "ApiError"

  constructor(readonly status: number) {
    super(`The API answered ${status}`)
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      // The answer to a wrong address or a private song stays the same
      retry: (count, error) =>
        count < 2 && !(error instanceof ApiError && error.status < 500),
    },
  },
})

export const songsQuery = infiniteQueryOptions({
  queryKey: ["songs", "list"],
  queryFn: async ({ pageParam }) => {
    const res = await api.songs.$get({
      query: pageParam === null ? {} : { cursor: pageParam },
    })
    if (!res.ok) {
      throw new ApiError(res.status)
    }
    return res.json()
  },
  initialPageParam: null as string | null,
  getNextPageParam: (page) => page.nextCursor,
})

export const songQuery = (id: string) =>
  queryOptions({
    queryKey: ["songs", "one", id],
    queryFn: async () => {
      const res = await api.songs[":id"].$get({ param: { id } })
      if (!res.ok) {
        throw new ApiError(res.status)
      }
      return res.json()
    },
  })

export type Song = Awaited<
  ReturnType<NonNullable<ReturnType<typeof songQuery>["queryFn"]>>
>

export const midiQuery = (song: Pick<Song, "id" | "updatedAt">) =>
  queryOptions({
    // Changes with the song, so an edited song is not played from the cache
    queryKey: ["songs", "midi", song.id, song.updatedAt],
    queryFn: async () => {
      const res = await api.songs[":id"].midi.$get({ param: { id: song.id } })
      if (!res.ok) {
        throw new ApiError(res.status)
      }
      return res.arrayBuffer()
    },
    staleTime: Number.POSITIVE_INFINITY,
  })
