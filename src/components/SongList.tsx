import { groupByAuthor } from "@/lib/groupByAuthor"
import type { Song } from "@/lib/queries"
import { useLocalization } from "@/localize/useLocalization"
import { SongGroup } from "./SongGroup"
import { SongRow } from "./SongRow"
import { Button } from "./ui/button"

export function SongList({
  songs,
  showAuthor,
  canEdit,
  groupAuthors = false,
  hasNextPage,
  isFetching,
  fetchNextPage,
}: {
  songs: readonly Song[]
  showAuthor?: boolean
  canEdit?: boolean
  /** Shows songs in a row by the same author as one */
  groupAuthors?: boolean
  hasNextPage: boolean
  isFetching: boolean
  fetchNextPage: () => void
}) {
  const localized = useLocalization()
  const groups = groupAuthors
    ? groupByAuthor(songs)
    : songs.map((song) => [song])
  return (
    <>
      <ul>
        {groups.map(
          ([song, ...rest]) =>
            song !== undefined &&
            (rest.length > 0 ? (
              <SongGroup key={song.id} first={song} rest={rest} queue={songs} />
            ) : (
              <SongRow
                key={song.id}
                song={song}
                queue={songs}
                showAuthor={showAuthor}
                canEdit={canEdit}
              />
            )),
        )}
      </ul>
      {hasNextPage && (
        <Button
          variant="outline"
          className="mt-6"
          disabled={isFetching}
          onClick={() => fetchNextPage()}
        >
          {localized["load-more"]}
        </Button>
      )}
    </>
  )
}
