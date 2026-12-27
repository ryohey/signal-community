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

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        // The answer to a wrong address or a private song stays the same
        retry: (count, error) =>
          count < 2 && !(error instanceof ApiError && error.status < 500),
      },
    },
  })

/** Only for the browser. The server needs a new one for every page. */
export const queryClient = createQueryClient()

export const SORTS = ["newest", "popular-month", "popular"] as const

export type Sort = (typeof SORTS)[number]

/** From an address, where people can write anything */
export const parseSort = (value: string | null): Sort =>
  SORTS.find((sort) => sort === value) ?? "newest"

/** Public songs in some order, or those of a tag or a search, newest first */
export type SongFilter = { sort: Sort } | { tag: string } | { q: string }

export const songsQuery = (filter: SongFilter) =>
  infiniteQueryOptions({
    queryKey: ["songs", "list", filter],
    queryFn: async ({ pageParam }) => {
      const res = await api.songs.$get({
        query: { ...filter, ...(pageParam !== null && { cursor: pageParam }) },
      })
      if (!res.ok) {
        throw new ApiError(res.status)
      }
      return res.json()
    },
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextCursor,
  })

export const userSongsQuery = (userId: string) =>
  infiniteQueryOptions({
    queryKey: ["songs", "of-user", userId],
    queryFn: async ({ pageParam }) => {
      const res = await api.users[":id"].songs.$get({
        param: { id: userId },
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

export const userQuery = (id: string) =>
  queryOptions({
    queryKey: ["users", id],
    queryFn: async () => {
      const res = await api.users[":id"].$get({ param: { id } })
      if (!res.ok) {
        throw new ApiError(res.status)
      }
      return res.json()
    },
  })

export const saveProfile = async (json: { name: string; bio: string }) => {
  const res = await api.profile.$put({ json })
  if (!res.ok) {
    throw new ApiError(res.status)
  }
  const user = await res.json()
  queryClient.setQueryData(userQuery(user.id).queryKey, user)
  // The songs show the name too
  void queryClient.invalidateQueries({ queryKey: ["songs"] })
}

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

export type User = Awaited<
  ReturnType<NonNullable<ReturnType<typeof userQuery>["queryFn"]>>
>

/** A part of a list */
export interface SongsPage {
  songs: Song[]
  nextCursor: string | null
}

/** Only for the author of the song */
export const saveDetails = async (
  { id }: Pick<Song, "id">,
  json: Pick<Song, "description" | "tags">,
) => {
  const res = await api.songs[":id"].details.$put({ param: { id }, json })
  if (!res.ok) {
    throw new ApiError(res.status)
  }
  const details = await res.json()
  queryClient.setQueryData(
    songQuery(id).queryKey,
    (song) => song && { ...song, ...details },
  )
  void queryClient.invalidateQueries({ queryKey: ["songs", "list"] })
}

/** Whether the person who signed in is an administrator */
export const isAdminQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["account", userId],
    queryFn: async () => {
      const res = await api.account.$get()
      if (!res.ok) {
        throw new ApiError(res.status)
      }
      return (await res.json()).isAdmin
    },
    enabled: userId !== undefined,
    staleTime: Number.POSITIVE_INFINITY,
  })

export const REPORT_REASONS = [
  "copyright",
  "inappropriate",
  "spam",
  "other",
] as const

export type ReportReason = (typeof REPORT_REASONS)[number]

export const reportSong = async (
  { id }: Pick<Song, "id">,
  json: { reason: ReportReason; comment: string },
) => {
  const res = await api.songs[":id"].reports.$post({ param: { id }, json })
  if (!res.ok) {
    throw new ApiError(res.status)
  }
}

export const reportsQuery = queryOptions({
  queryKey: ["reports"],
  queryFn: async () => {
    const res = await api.reports.$get()
    if (!res.ok) {
      throw new ApiError(res.status)
    }
    return (await res.json()).songs
  },
})

/** What an administrator can do with a song. "keep" only deletes its reports. */
export type Decision = "keep" | "hide" | "unhide"

export const decide = async ({ id }: Pick<Song, "id">, decision: Decision) => {
  const song = api.songs[":id"]
  const args = { param: { id } }
  const res = await (decision === "keep"
    ? song.reports.$delete(args)
    : song[decision].$post(args))
  if (!res.ok) {
    throw new ApiError(res.status)
  }
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["reports"] }),
    queryClient.invalidateQueries({ queryKey: ["songs", "one", id] }),
    queryClient.invalidateQueries({ queryKey: ["songs", "list"] }),
  ])
}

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
