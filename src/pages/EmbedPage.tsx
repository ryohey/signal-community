import { useQuery } from "@tanstack/react-query"
import { Logo } from "@/components/Logo"
import { PlayButton } from "@/components/PlayButton"
import { Button } from "@/components/ui/button"
import { ApiError, type Song, songQuery } from "@/lib/queries"
import { useLocalization } from "@/localize/useLocalization"
import { NoteRoll } from "@/player/NoteRoll"
import { usePlayback } from "@/player/playback"

/** The player that other sites show in an iframe. Links leave the iframe. */
export function EmbedPage({ id }: { id: string }) {
  const localized = useLocalization()
  const { data: song, error, refetch } = useQuery(songQuery(id))

  if (song !== undefined) {
    return <EmbeddedSong song={song} />
  }
  const isMissing = error instanceof ApiError && error.status === 404
  return (
    <div className="flex h-dvh items-center gap-3 bg-sunken p-4">
      {error !== null && (
        <>
          <p className="min-w-0 flex-1 text-muted-foreground text-sm">
            {localized[isMissing ? "song-not-found" : "load-failed"]}
          </p>
          {isMissing ? (
            <SignalLink href="/home" />
          ) : (
            <Button variant="outline" onClick={() => refetch()}>
              {localized["try-again"]}
            </Button>
          )}
        </>
      )}
    </div>
  )
}

function EmbeddedSong({ song }: { song: Song }) {
  const localized = useLocalization()
  const name = song.name || localized["untitled-song"]
  const isFailed = usePlayback(({ status }) => status === "failed")

  return (
    <article className="flex h-dvh flex-col gap-3 bg-sunken p-4">
      <title>{`${name} - signal`}</title>
      <div className="flex items-center gap-3">
        <PlayButton
          song={song}
          className="size-11 bg-primary text-primary-foreground hover:bg-primary/90"
        />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-semibold leading-snug">
            <a
              href={`/songs/${song.id}`}
              target="_blank"
              rel="noopener"
              className={linkClassName}
            >
              {name}
            </a>
          </h1>
          <p className="truncate text-muted-foreground text-sm">
            {isFailed ? (
              localized["play-failed"]
            ) : (
              <a
                href={`/users/${song.author.id}`}
                target="_blank"
                rel="noopener"
                className={linkClassName}
              >
                {song.author.name}
              </a>
            )}
          </p>
        </div>
        <div className="self-start">
          <SignalLink href={`/songs/${song.id}`} />
        </div>
      </div>
      <NoteRoll song={song} className="min-h-0 flex-1" />
    </article>
  )
}

const linkClassName =
  "rounded-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"

function SignalLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="shrink-0 rounded-sm opacity-70 outline-none hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Logo className="h-5" />
    </a>
  )
}
