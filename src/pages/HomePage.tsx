import { useInfiniteQuery } from "@tanstack/react-query"
import { type ReactNode, useMemo } from "react"
import { Link, useSearchParams } from "wouter"
import { AuthorLink } from "@/components/AuthorLink"
import { Message } from "@/components/Message"
import { PlayButton } from "@/components/PlayButton"
import { SongList } from "@/components/SongList"
import { SongSearch } from "@/components/SongSearch"
import { SortTabs } from "@/components/SortTabs"
import { Button } from "@/components/ui/button"
import { SITE_DESCRIPTION } from "@/head/describe"
import { PageHead } from "@/head/PageHead"
import {
  parseSort,
  type Song,
  type SongFilter,
  songsQuery,
} from "@/lib/queries"
import { useLocalization } from "@/localize/useLocalization"
import { NoteRoll } from "@/player/NoteRoll"

/** From the address, so that going back and sharing it work */
const useSongFilter = (): SongFilter => {
  const [params] = useSearchParams()
  const q = params.get("q")?.trim()
  const tag = params.get("tag")?.trim()
  if (q) {
    return { q }
  }
  return tag ? { tag } : { sort: parseSort(params.get("sort")) }
}

const getPath = (filter: SongFilter) =>
  "sort" in filter && filter.sort === "newest"
    ? "/home"
    : `/home?${new URLSearchParams(filter)}`

export function HomePage() {
  const localized = useLocalization()
  const filter = useSongFilter()
  const title =
    "sort" in filter
      ? filter.sort === "newest"
        ? localized["midi-songs"]
        : `${localized[`sort-${filter.sort}`]} - ${localized["midi-songs"]}`
      : "tag" in filter
        ? `${localized.tag}: ${filter.tag}`
        : `${localized["search-results"]}: ${filter.q}`

  return (
    <>
      <PageHead
        title={title}
        description={SITE_DESCRIPTION}
        path={getPath(filter)}
      />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 sm:pt-2">
        <SortTabs current={"sort" in filter ? filter.sort : null} />
        <SongSearch q={"q" in filter ? filter.q : ""} />
      </div>
      <h1
        className={
          "sort" in filter
            ? "sr-only"
            : "wrap-anywhere mt-8 mb-3 font-semibold text-xl"
        }
      >
        {title}
      </h1>
      <Songs filter={filter} />
    </>
  )
}

function Songs({ filter }: { filter: SongFilter }): ReactNode {
  const localized = useLocalization()
  const { data, isError, refetch, hasNextPage, fetchNextPage, isFetching } =
    useInfiniteQuery(songsQuery(filter))
  const songs = useMemo(() => {
    const all = data?.pages.flatMap((page) => page.songs) ?? []
    // A song can move to the next page when it is played in the meantime
    return [...new Map(all.map((song) => [song.id, song])).values()]
  }, [data])
  const [first] = songs
  const isNewest = "sort" in filter && filter.sort === "newest"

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
  if (first === undefined) {
    return (
      <Message title={localized[isNewest ? "no-songs" : "no-songs-found"]} />
    )
  }

  return (
    <>
      {"sort" in filter && (
        <div className="mb-8">
          <FirstSong song={first} queue={songs} />
        </div>
      )}
      <SongList
        songs={songs}
        groupAuthors={isNewest}
        isRanking={"sort" in filter && !isNewest}
        hasNextPage={hasNextPage}
        isFetching={isFetching}
        fetchNextPage={fetchNextPage}
      />
    </>
  )
}

function FirstSong({ song, queue }: { song: Song; queue: readonly Song[] }) {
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
