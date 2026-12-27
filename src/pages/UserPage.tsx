import { useInfiniteQuery, useQuery } from "@tanstack/react-query"
import { useMemo } from "react"
import { Link } from "wouter"
import { Message } from "@/components/Message"
import { SongList } from "@/components/SongList"
import { Button } from "@/components/ui/button"
import { UserHead } from "@/head/PageHead"
import { useAccount } from "@/lib/account"
import { ApiError, userQuery, userSongsQuery } from "@/lib/queries"
import { useLocalization } from "@/localize/useLocalization"

export function UserPage({ id }: { id: string }) {
  const localized = useLocalization()
  const account = useAccount()
  const user = useQuery(userQuery(id))
  const { data, error, refetch, hasNextPage, isFetching, fetchNextPage } =
    useInfiniteQuery(userSongsQuery(id))
  const songs = useMemo(() => data?.pages.flatMap((page) => page.songs), [data])
  const isOwn = account?.id === id

  if (user.error instanceof ApiError && user.error.status === 404) {
    return (
      <Message title={localized["user-not-found"]}>
        <Button asChild>
          <Link href="/home">{localized["see-recent-songs"]}</Link>
        </Button>
      </Message>
    )
  }
  if (
    (user.error !== null && user.data === undefined) ||
    (error !== null && songs === undefined)
  ) {
    return (
      <Message title={localized["load-failed"]}>
        <Button
          onClick={() => {
            void user.refetch()
            void refetch()
          }}
        >
          {localized["try-again"]}
        </Button>
      </Message>
    )
  }
  if (user.data === undefined || songs === undefined) {
    return <div aria-busy="true" />
  }

  const { name, bio } = user.data
  return (
    <>
      <UserHead user={user.data} />
      <div className="flex items-start gap-4 pt-4 sm:pt-8">
        <h1 className="wrap-anywhere mr-auto text-balance font-semibold text-3xl leading-tight tracking-tight sm:text-4xl">
          {name}
        </h1>
        {isOwn && (
          <Button variant="outline" asChild>
            <Link href="/profile">{localized["edit-profile"]}</Link>
          </Button>
        )}
      </div>
      {bio !== "" && (
        <p className="wrap-anywhere mt-4 max-w-prose whitespace-pre-wrap">
          {bio}
        </p>
      )}
      <h2 className="mt-12 mb-3 font-semibold text-xl">{localized.songs}</h2>
      {songs.length === 0 ? (
        <p className="text-muted-foreground">
          {localized[isOwn ? "no-own-songs" : "no-songs-of-user"]}
        </p>
      ) : (
        <SongList
          songs={songs}
          showAuthor={false}
          canEdit={isOwn}
          hasNextPage={hasNextPage}
          isFetching={isFetching}
          fetchNextPage={fetchNextPage}
        />
      )}
    </>
  )
}
