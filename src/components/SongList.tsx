import type { Song } from "@/lib/queries"
import { useLocalization } from "@/localize/useLocalization"
import { SongRow } from "./SongRow"
import { Button } from "./ui/button"

export function SongList({
  songs,
  showAuthor,
  canEdit,
  hasNextPage,
  isFetching,
  fetchNextPage,
}: {
  songs: readonly Song[]
  showAuthor?: boolean
  canEdit?: boolean
  hasNextPage: boolean
  isFetching: boolean
  fetchNextPage: () => void
}) {
  const localized = useLocalization()
  return (
    <>
      <ul>
        {songs.map((song) => (
          <SongRow
            key={song.id}
            song={song}
            queue={songs}
            showAuthor={showAuthor}
            canEdit={canEdit}
          />
        ))}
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
