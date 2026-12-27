import type { Song } from "../lib/queries"

/** Longer than a cold start of the API usually takes */
const TIMEOUT = 5000

// The client of @signal-app/api needs a browser, so this calls the API itself
const fetchApi = async (path: string) => {
  const { FIREBASE_PROJECT_ID } = process.env
  const res = await fetch(
    `https://us-central1-${FIREBASE_PROJECT_ID}.cloudfunctions.net/api${path}`,
    { signal: AbortSignal.timeout(TIMEOUT) },
  )
  if (res.status === 404) {
    return null
  }
  if (!res.ok) {
    throw new Error(`The API answered ${res.status} to ${path}`)
  }
  return res
}

/** From the address that vercel.json rewrites to. Null when it is no ID. */
export const getSongId = (request: Request) => {
  const id = new URL(request.url).searchParams.get("id")
  return id !== null && /^[\w-]+$/.test(id) ? id : null
}

/** Null for songs that do not exist or are private, as nobody is signed in */
export const fetchPublicSong = async (id: string) => {
  const res = await fetchApi(`/songs/${id}`)
  return res === null ? null : ((await res.json()) as Song)
}

export const fetchPublicMidi = async (id: string) => {
  const res = await fetchApi(`/songs/${id}/midi`)
  return res === null ? null : res.arrayBuffer()
}
