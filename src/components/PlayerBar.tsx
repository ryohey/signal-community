import { SkipBackIcon, SkipForwardIcon } from "lucide-react"
import { Link } from "wouter"
import { useLocalization } from "@/localize/useLocalization"
import { NoteRoll } from "@/player/NoteRoll"
import { skip, usePlayback } from "@/player/playback"
import { PlayButton } from "./PlayButton"
import { Button } from "./ui/button"

/** Stays at the bottom of every page once a song was chosen */
export function PlayerBar() {
  const localized = useLocalization()
  const song = usePlayback((state) => state.song)
  const hasQueue = usePlayback(({ queue }) => queue.length > 1)
  const isFailed = usePlayback(({ status }) => status === "failed")
  if (song === null) {
    return null
  }

  return (
    <section
      aria-label={song.name}
      className="sticky bottom-0 border-t bg-background"
    >
      <div className="mx-auto flex h-18 max-w-5xl items-center gap-2 px-4 sm:gap-4 sm:px-6">
        <div className="flex items-center">
          {hasQueue && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={localized.previous}
              onClick={() => skip(-1)}
              className="hidden sm:inline-flex"
            >
              <SkipBackIcon fill="currentColor" />
            </Button>
          )}
          <PlayButton song={song} className="hover:bg-accent" />
          {hasQueue && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={localized.next}
              onClick={() => skip(1)}
            >
              <SkipForwardIcon fill="currentColor" />
            </Button>
          )}
        </div>
        <Link
          href={`/songs/${song.id}`}
          className="min-w-0 flex-1 rounded-sm text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-48 sm:flex-none"
        >
          <span className="block truncate font-medium">
            {song.name || localized["untitled-song"]}
          </span>
          <span className="block truncate text-muted-foreground">
            {isFailed ? localized["play-failed"] : song.author.name}
          </span>
        </Link>
        <NoteRoll
          key={song.id}
          song={song}
          className="h-10 w-28 rounded-sm sm:w-auto sm:flex-1"
        />
      </div>
    </section>
  )
}
