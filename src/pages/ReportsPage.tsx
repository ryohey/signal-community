import { useQuery } from "@tanstack/react-query"
import { Link } from "wouter"
import { AuthorLink } from "@/components/AuthorLink"
import { DecisionButton } from "@/components/DecisionButton"
import { Message } from "@/components/Message"
import { PlayButton } from "@/components/PlayButton"
import { Button } from "@/components/ui/button"
import { useAccount } from "@/lib/account"
import { formatTimeAgo } from "@/lib/format"
import { isAdminQuery, reportsQuery } from "@/lib/queries"
import { useLocalization } from "@/localize/useLocalization"

/** For administrators, who decide about the songs that people reported */
export function ReportsPage() {
  const localized = useLocalization()
  const account = useAccount()
  const { data: isAdmin, isError } = useQuery(isAdminQuery(account?.id))

  if (isAdmin) {
    return <Reports />
  }
  if (account === null || isAdmin === false || isError) {
    return <Message title={localized["admins-only"]} />
  }
  return <div aria-busy="true" />
}

function Reports() {
  const localized = useLocalization()
  const { data, isError, refetch } = useQuery(reportsQuery)

  if (data === undefined) {
    return isError ? (
      <Message title={localized["load-failed"]}>
        <Button onClick={() => refetch()}>{localized["try-again"]}</Button>
      </Message>
    ) : (
      <div aria-busy="true" />
    )
  }
  return (
    <>
      <title>{`${localized.reports} - signal`}</title>
      <h1 className="pt-4 font-semibold text-3xl tracking-tight sm:pt-8">
        {localized.reports}
      </h1>
      {data.length === 0 && (
        <p className="mt-6 text-muted-foreground">{localized["no-reports"]}</p>
      )}
      <ul className="mt-4 divide-y">
        {data.map(({ song, reports }) => (
          <li key={song.id} className="flex gap-3 py-6">
            <PlayButton
              song={song}
              className="text-muted-foreground hover:bg-primary hover:text-primary-foreground"
            />
            <div className="min-w-0 flex-1">
              <Link
                href={`/songs/${song.id}`}
                className="wrap-anywhere rounded-sm font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                {song.name || localized["untitled-song"]}
              </Link>
              <AuthorLink song={song} className="text-sm" />
              <ul className="mt-3 grid gap-3 text-sm">
                {reports.map(({ reason, comment, createdAt }) => (
                  <li key={createdAt}>
                    <div>
                      {localized[`reason-${reason}`]}{" "}
                      <time
                        dateTime={createdAt}
                        className="text-muted-foreground"
                      >
                        {formatTimeAgo(createdAt)}
                      </time>
                    </div>
                    {comment !== "" && (
                      <p className="wrap-anywhere max-w-prose whitespace-pre-wrap text-muted-foreground">
                        {comment}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <DecisionButton song={song} decision="hide" />
                <DecisionButton song={song} decision="keep" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
