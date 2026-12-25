import { LoaderCircleIcon, PauseIcon, PlayIcon } from "lucide-react"
import type { Song } from "@/lib/queries"
import { cn } from "@/lib/utils"
import { useLocalization } from "@/localize/useLocalization"
import { toggleSong, usePlayback } from "@/player/playback"

/** Plays the song, or pauses it when it is playing */
export function PlayButton({
  song,
  queue,
  className,
}: {
  song: Song
  queue?: readonly Song[]
  className?: string
}) {
  const localized = useLocalization()
  const status = usePlayback((state) =>
    state.song?.id === song.id ? state.status : "paused",
  )
  const isActive = status === "playing" || status === "loading"

  return (
    <button
      type="button"
      aria-label={isActive ? localized.pause : localized.play}
      onClick={() => toggleSong(song, queue)}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-1/2",
        className,
      )}
    >
      {status === "loading" ? (
        <LoaderCircleIcon className="animate-spin" />
      ) : status === "playing" ? (
        <PauseIcon fill="currentColor" strokeWidth={0} />
      ) : (
        <PlayIcon
          fill="currentColor"
          strokeWidth={0}
          className="translate-x-[6%]"
        />
      )}
    </button>
  )
}
