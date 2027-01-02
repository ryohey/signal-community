import { useQuery } from "@tanstack/react-query"
import {
  CodeIcon,
  DownloadIcon,
  FlagIcon,
  LinkIcon,
  PencilIcon,
  TagIcon,
} from "lucide-react"
import { toast } from "sonner"
import { Link } from "wouter"
import { AuthorLink } from "@/components/AuthorLink"
import { DecisionButton } from "@/components/DecisionButton"
import { DetailsDialog } from "@/components/DetailsDialog"
import { EmbedDialog } from "@/components/EmbedDialog"
import { Message } from "@/components/Message"
import { PlayButton } from "@/components/PlayButton"
import { PlayCount } from "@/components/PlayCount"
import { ReportDialog } from "@/components/ReportDialog"
import { SignInDialog } from "@/components/SignInDialog"
import { Button } from "@/components/ui/button"
import { SongHead } from "@/head/PageHead"
import { useAccount } from "@/lib/account"
import { usePauseAnalytics } from "@/lib/analytics"
import { downloadFile } from "@/lib/downloadFile"
import { getEditUrl } from "@/lib/editUrl"
import { formatDate, formatDuration, toFileName } from "@/lib/format"
import {
  ApiError,
  isAdminQuery,
  midiQuery,
  queryClient,
  type Song,
  songQuery,
} from "@/lib/queries"
import { useLocalization } from "@/localize/useLocalization"
import { NoteRoll } from "@/player/NoteRoll"
import { notesQuery } from "@/player/notes"

export function SongPage({ id }: { id: string }) {
  const localized = useLocalization()
  const { data: song, error, refetch } = useQuery(songQuery(id))

  // First, because the server can still have a song that became private
  if (error instanceof ApiError && error.status === 404) {
    return (
      <Message
        title={localized["song-not-found"]}
        description={localized["song-not-found-hint"]}
      >
        <Button asChild>
          <Link href="/home">{localized["see-recent-songs"]}</Link>
        </Button>
      </Message>
    )
  }
  if (song !== undefined) {
    return <SongDetail song={song} />
  }
  if (error !== null) {
    return (
      <Message title={localized["load-failed"]}>
        <Button onClick={() => refetch()}>{localized["try-again"]}</Button>
      </Message>
    )
  }
  return <div aria-busy="true" />
}

function SongDetail({ song }: { song: Song }) {
  const localized = useLocalization()
  const account = useAccount()
  const { data: notes } = useQuery(notesQuery(song))
  const { data: isAdmin } = useQuery(isAdminQuery(account?.id))
  const isOwn = account?.id === song.author.id
  const name = song.name || localized["untitled-song"]
  usePauseAnalytics(!song.isPublic)

  const download = async () => {
    try {
      const midi = await queryClient.fetchQuery(midiQuery(song))
      downloadFile(midi, "audio/midi", toFileName(song.name))
    } catch (e) {
      console.error(e)
      toast.error(localized["download-failed"])
    }
  }

  const copyLink = async () => {
    await navigator.clipboard.writeText(
      `${window.location.origin}/songs/${song.id}`,
    )
    toast(localized.copied)
  }

  return (
    <article>
      <SongHead song={song} />
      <div className="flex items-center gap-4 pt-4 sm:gap-6 sm:pt-8">
        <PlayButton
          song={song}
          className="size-14 bg-primary text-primary-foreground hover:bg-primary/90 sm:size-18"
        />
        <div className="min-w-0">
          <h1 className="wrap-anywhere text-balance font-semibold text-3xl leading-tight tracking-tight sm:text-4xl">
            {name}
          </h1>
          <AuthorLink song={song} className="mt-1" />
        </div>
      </div>
      {song.isHidden && (
        <p className="mt-6 text-pretty">
          {localized["hidden-notice"]}{" "}
          <a href="/support" className="underline">
            {localized.contact}
          </a>
        </p>
      )}
      <div className="mt-8 rounded-xl bg-sunken p-4 sm:p-6">
        <NoteRoll song={song} className="h-48 sm:h-72" />
      </div>
      <div className="mt-3 flex gap-4 text-muted-foreground text-sm tabular-nums">
        <PlayCount count={song.playCount} />
        {!song.isPublic && <span>{localized.private}</span>}
        {notes !== undefined && (
          <span className="ml-auto">{formatDuration(notes.duration)}</span>
        )}
      </div>
      {song.description !== "" && (
        // Plain text, so that addresses in it are no links that spammers want
        <p className="wrap-anywhere mt-6 max-w-prose whitespace-pre-wrap">
          {song.description}
        </p>
      )}
      {song.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label={localized.tags}>
          {song.tags.map((tag) => (
            <li key={tag}>
              <Link
                href={`/home?${new URLSearchParams({ tag })}`}
                className="wrap-anywhere block rounded-md bg-accent px-2 py-0.5 text-muted-foreground text-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                {tag}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-8 flex flex-wrap gap-2">
        <Button variant="outline" asChild>
          <a href={getEditUrl(song)}>
            <PencilIcon />
            {isOwn ? localized.edit : localized["open-in-editor"]}
          </a>
        </Button>
        {isOwn && (
          <DetailsDialog song={song}>
            <Button variant="outline">
              <TagIcon />
              {localized["edit-details"]}
            </Button>
          </DetailsDialog>
        )}
        <Button variant="outline" onClick={download}>
          <DownloadIcon />
          {localized.download}
        </Button>
        {song.isPublic && (
          <>
            <Button variant="outline" onClick={copyLink}>
              <LinkIcon />
              {localized["copy-link"]}
            </Button>
            <EmbedDialog song={song}>
              <Button variant="outline">
                <CodeIcon />
                {localized.embed}
              </Button>
            </EmbedDialog>
            {!isOwn && <ReportButton song={song} />}
          </>
        )}
        {isAdmin && (song.isPublic || song.isHidden) && (
          <DecisionButton
            song={song}
            decision={song.isHidden ? "unhide" : "hide"}
          />
        )}
      </div>
      <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm [&_dt]:text-muted-foreground">
        {song.publishedAt !== null && (
          <>
            <dt>{localized["published-at"]}</dt>
            <dd>{formatDate(song.publishedAt)}</dd>
          </>
        )}
        <dt>{localized["updated-at"]}</dt>
        <dd>{formatDate(song.updatedAt)}</dd>
        <dt>{localized["created-at"]}</dt>
        <dd>{formatDate(song.createdAt)}</dd>
      </dl>
    </article>
  )
}

function ReportButton({ song }: { song: Song }) {
  const localized = useLocalization()
  const account = useAccount()
  const button = (
    <Button variant="ghost" className="text-muted-foreground">
      <FlagIcon />
      {localized.report}
    </Button>
  )
  return account ? (
    <ReportDialog song={song}>{button}</ReportDialog>
  ) : (
    <SignInDialog>{button}</SignInDialog>
  )
}
