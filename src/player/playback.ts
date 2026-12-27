import { useSyncExternalStore } from "react"
import { api } from "@/lib/client"
import { midiQuery, queryClient, type Song } from "@/lib/queries"
import { SongPlayer } from "./SongPlayer"

const SOUND_FONT_URL =
  "https://cdn.jsdelivr.net/gh/ryohey/signal@4569a31/public/A320U.sf2"

/** Skipping through a list does not count as playing the songs */
const COUNTED_AFTER_MS = 5000

const player = new SongPlayer({
  loadSoundFont: async () => {
    const res = await fetch(SOUND_FONT_URL)
    if (!res.ok) {
      throw new Error(`The SoundFont answered ${res.status}`)
    }
    return res.arrayBuffer()
  },
})

export interface PlaybackState {
  song: Song | null
  /** The list the song was chosen from, for previous and next */
  queue: readonly Song[]
  status: "loading" | "playing" | "paused" | "failed"
}

let state: PlaybackState = { song: null, queue: [], status: "paused" }
/** The song inside the player, which is not state.song while that one loads */
let loadedSong: Song | null = null
let countTimer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

const setState = (next: Partial<PlaybackState>) => {
  state = { ...state, ...next }
  for (const listener of listeners) {
    listener()
  }
}

player.subscribe(() =>
  setState({ status: player.getIsPlaying() ? "playing" : "paused" }),
)

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Re-renders only when the selected value changes */
export const usePlayback = <T>(selector: (state: PlaybackState) => T): T =>
  useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state),
  )

/** Seconds. Read it in animation frames, because it changes all the time. */
export const getCurrentTime = () =>
  loadedSong === null ? 0 : player.currentTime

export const onSeeked = player.onSeeked

const countPlayLater = (song: Song) => {
  if (song.isPublic) {
    countTimer = setTimeout(() => {
      api.songs[":id"].plays
        .$post({ param: { id: song.id } })
        .catch((e) => console.error(e))
    }, COUNTED_AFTER_MS)
  }
}

/** Call it right in the handler of a click */
export const playSong = async (
  song: Song,
  { queue = [song], from = 0 }: { queue?: readonly Song[]; from?: number } = {},
) => {
  player.unlock()
  player.pause()
  loadedSong = null
  clearTimeout(countTimer)
  setState({ song, queue, status: "loading" })
  const isCurrent = () => state.song === song && state.status === "loading"
  try {
    const midi = await queryClient.fetchQuery(midiQuery(song))
    if (!isCurrent()) {
      return
    }
    await player.playSong(midi)
    if (state.song === song && state.status === "playing") {
      loadedSong = song
      countPlayLater(song)
      if (from > 0) {
        player.seek(from)
      }
    }
  } catch (e) {
    console.error(e)
    if (isCurrent()) {
      setState({ status: "failed" })
    }
  }
}

export const togglePlay = () => {
  const { song, queue, status } = state
  switch (status) {
    case "playing":
      player.pause()
      break
    case "loading":
      player.pause()
      setState({ status: "paused" })
      break
    case "paused":
      // Not loaded when it was paused while loading
      if (song !== null && loadedSong !== song) {
        void playSong(song, { queue })
      } else {
        player.unlock()
        player.resume()
      }
      break
    case "failed":
      if (song !== null) {
        void playSong(song, { queue })
      }
      break
  }
}

/** Plays the song, or pauses it when it is the current one */
export const toggleSong = (song: Song, queue?: readonly Song[]) => {
  if (state.song?.id === song.id) {
    togglePlay()
  } else {
    void playSong(song, queue === undefined ? {} : { queue })
  }
}

export const seek = (seconds: number) => {
  if (loadedSong !== null) {
    player.seek(seconds)
  }
}

/** Goes around at both ends of the list */
export const skip = (offset: 1 | -1) => {
  const { song, queue } = state
  const index = queue.findIndex(({ id }) => id === song?.id)
  const next = queue.at((index + offset) % queue.length)
  if (next !== undefined) {
    void playSong(next, { queue })
  }
}
