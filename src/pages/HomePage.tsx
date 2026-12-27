import { useInfiniteQuery } from "@tanstack/react-query"
import { useMemo } from "react"
import { Link } from "wouter"
import { AuthorLink } from "@/components/AuthorLink"
import { Message } from "@/components/Message"
import { PlayButton } from "@/components/PlayButton"
import { SongList } from "@/components/SongList"
import { Button } from "@/components/ui/button"
import { type Song, songsQuery } from "@/lib/queries"
import { useLocalization } from "@/localize/useLocalization"
import { NoteRoll } from "@/player/NoteRoll"

export function HomePage() {
  const localized = useLocalization()
  const { data, isError, refetch, hasNextPage, fetchNextPage, isFetching } =
    useInfiniteQuery(songsQuery)
  const songs = useMemo(
    () => data?.pages.flatMap((page) => page.songs) ?? [],
    [data],
  )
  const [newest] = songs

  if (isError && data === undefined) {
    return (
      <Message title={localized["load-failed"]}>
        <Button onClick={() => refetch()}>{localized["try-again"]}</Button>
      </Message>
    )
  }
  if (data === undefined) {
    return <div aria-busy="true" />
  }
  if (newest === undefined) {
    return <Message title={localized["no-songs"]} />
  }

  return (
    <>
      <title>{`${localized["recent-songs"]} - signal`}</title>
      <NewestSong song={newest} queue={songs} />
      <h1 className="mt-12 mb-3 font-semibold text-xl">
        {localized["recent-songs"]}
      </h1>
      <SongList
        songs={songs}
        groupAuthors
        hasNextPage={hasNextPage}
        isFetching={isFetching}
        fetchNextPage={fetchNextPage}
      />
    </>
  )
}

function NewestSong({ song, queue }: { song: Song; queue: readonly Song[] }) {
  const localized = useLocalization()
  return (
    <div className="overflow-hidden rounded-xl bg-sunken">
      <NoteRoll
        song={song}
        queue={queue}
        className="mx-4 mt-4 h-36 sm:mx-6 sm:mt-6 sm:h-52"
      />
      <div className="flex items-center gap-4 p-4 sm:p-6">
        <PlayButton
          song={song}
          queue={queue}
          className="size-14 bg-primary text-primary-foreground hover:bg-primary/90"
        />
        <div className="min-w-0">
          <Link
            href={`/songs/${song.id}`}
            className="block w-fit max-w-full truncate rounded-sm font-semibold text-2xl tracking-tight outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {song.name || localized["untitled-song"]}
          </Link>
          <AuthorLink song={song} />
        </div>
      </div>
    </div>
  )
}
