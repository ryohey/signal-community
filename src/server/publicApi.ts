import type { Song, SongsPage, Sort, User } from "../lib/queries"

/** Longer than a cold start of the API usually takes */
const TIMEOUT = 5000

// The client of @signal-app/api needs a browser, so this calls the API itself
const fetchApi = async (path: string, timeout = TIMEOUT) => {
  const { FIREBASE_PROJECT_ID } = process.env
  const res = await fetch(
    `https://us-central1-${FIREBASE_PROJECT_ID}.cloudfunctions.net/api${path}`,
    { signal: AbortSignal.timeout(timeout) },
  )
  if (res.status === 404) {
    return null
  }
  if (!res.ok) {
    throw new Error(`The API answered ${res.status} to ${path}`)
  }
  return res
}

/** Null when there is no such thing for people who did not sign in */
const fetchJson = async <T>(path: string, timeout?: number) => {
  const res = await fetchApi(path, timeout)
  return res === null ? null : ((await res.json()) as T)
}

/** From the address that vercel.json rewrites to. Null when it is no ID. */
export const getId = (request: Request) => {
  const id = new URL(request.url).searchParams.get("id")
  return id !== null && /^[\w-]+$/.test(id) ? id : null
}

/** Null for songs that do not exist or are private, as nobody is signed in */
export const fetchPublicSong = (id: string) => fetchJson<Song>(`/songs/${id}`)

export const fetchPublicMidi = async (id: string) => {
  const res = await fetchApi(`/songs/${id}/midi`)
  return res === null ? null : res.arrayBuffer()
}

/** Gives up sooner, because the browser of the person can load it as well */
export const fetchPublicSongs = (sort: Sort) =>
  fetchJson<SongsPage>(`/songs?sort=${sort}`, 3000)

export const fetchUser = (id: string) => fetchJson<User>(`/users/${id}`)

export const fetchPublicSongsOfUser = (id: string) =>
  fetchJson<SongsPage>(`/users/${id}/songs`)

export interface SitemapEntry {
  id: string
  updatedAt: string
}

/** All public songs at once, which takes longer than one of them */
export const fetchSitemap = () =>
  fetchJson<{ songs: SitemapEntry[]; users: SitemapEntry[] }>("/sitemap", 30000)
