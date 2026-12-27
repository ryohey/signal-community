import { PencilIcon } from "lucide-react"
import { memo } from "react"
import { Link } from "wouter"
import { getEditUrl } from "@/lib/editUrl"
import { formatTimeAgo } from "@/lib/format"
import type { Song } from "@/lib/queries"
import { cn } from "@/lib/utils"
import { useLocalization } from "@/localize/useLocalization"
import { usePlayback } from "@/player/playback"
import { AuthorLink } from "./AuthorLink"
import { PlayButton } from "./PlayButton"
import { PlayCount } from "./PlayCount"
import { Button } from "./ui/button"

export const SongRow = memo(function SongRow({
  song,
  queue,
  showAuthor = true,
  canEdit = false,
  isRanking = false,
}: {
  song: Song
  queue: readonly Song[]
  showAuthor?: boolean
  canEdit?: boolean
  isRanking?: boolean
}) {
  const localized = useLocalization()
  // The date that the list is ordered by
  const date = canEdit ? song.updatedAt : (song.publishedAt ?? song.updatedAt)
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
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Link
            href={`/songs/${song.id}`}
            className="truncate rounded-sm font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {song.name || localized["untitled-song"]}
          </Link>
          {!song.isPublic && (
            <span className="shrink-0 rounded-sm border px-1.5 text-muted-foreground text-xs leading-5">
              {localized.private}
            </span>
          )}
        </div>
        {showAuthor && <AuthorLink song={song} className="text-sm" />}
      </div>
      {canEdit && (
        <Button
          variant="ghost"
          size="icon"
          asChild
          className="text-muted-foreground"
        >
          <a href={getEditUrl(song)} aria-label={localized.edit}>
            <PencilIcon />
          </a>
        </Button>
      )}
      <PlayCount
        count={song.playCount}
        className={cn(
          "shrink-0 text-right sm:block sm:w-28",
          // Small screens only have space for what the list is ordered by
          !isRanking && "hidden",
        )}
      />
      <time
        dateTime={date}
        className={cn(
          "w-24 shrink-0 text-right text-muted-foreground text-sm",
          isRanking && "hidden sm:block",
        )}
      >
        {formatTimeAgo(date)}
      </time>
    </li>
  )
})
