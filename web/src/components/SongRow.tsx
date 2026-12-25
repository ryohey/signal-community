import { memo } from "react"
import { Link } from "wouter"
import { formatTimeAgo } from "@/lib/format"
import type { Song } from "@/lib/queries"
import { cn } from "@/lib/utils"
import { useLocalization } from "@/localize/useLocalization"
import { usePlayback } from "@/player/playback"
import { PlayButton } from "./PlayButton"
import { PlayCount } from "./PlayCount"

export const SongRow = memo(function SongRow({
  song,
  queue,
}: {
  song: Song
  queue: readonly Song[]
}) {
  const localized = useLocalization()
  const isCurrent = usePlayback((state) => state.song?.id === song.id)

  return (
    <li
      className={cn(
        "-mx-3 flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-accent",
        isCurrent && "bg-accent",
      )}
    >
      <PlayButton
        song={song}
        queue={queue}
        className={cn(
          "hover:bg-primary hover:text-primary-foreground",
          isCurrent
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground",
        )}
      />
      <Link
        href={`/songs/${song.id}`}
        className="min-w-0 flex-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="block truncate font-medium">
          {song.name || localized["untitled-song"]}
        </span>
        <span className="block truncate text-muted-foreground text-sm">
          {song.author.name}
        </span>
      </Link>
      <PlayCount
        count={song.playCount}
        className="hidden w-28 text-right sm:block"
      />
      <time
        dateTime={song.publishedAt ?? song.createdAt}
        className="w-24 shrink-0 text-right text-muted-foreground text-sm"
      >
        {formatTimeAgo(song.publishedAt ?? song.createdAt)}
      </time>
    </li>
  )
})
