import type { ReactNode } from "react"
import { toast } from "sonner"
import { EMBED_HEIGHT, getEmbedCode, getEmbedUrl } from "@/lib/embed"
import type { Song } from "@/lib/queries"
import { useLocalization } from "@/localize/useLocalization"
import { Button } from "./ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog"
import { Textarea } from "./ui/textarea"

/** The child opens the dialog */
export function EmbedDialog({
  song,
  children,
}: {
  song: Song
  children: ReactNode
}) {
  const localized = useLocalization()
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent closeLabel={localized.close} className="sm:max-w-xl">
        <EmbedForm song={song} />
      </DialogContent>
    </Dialog>
  )
}

/** Only rendered while the dialog is open, so never by the server */
function EmbedForm({ song }: { song: Song }) {
  const localized = useLocalization()
  const { origin } = window.location
  const code = getEmbedCode(song, origin)

  const copy = async () => {
    await navigator.clipboard.writeText(code)
    toast(localized.copied)
  }

  return (
    <>
      <DialogTitle>{localized.embed}</DialogTitle>
      <DialogDescription>{localized["embed-hint"]}</DialogDescription>
      <iframe
        src={getEmbedUrl(song, origin)}
        title={song.name || localized["untitled-song"]}
        height={EMBED_HEIGHT}
        className="w-full rounded-xl"
      />
      <Textarea
        readOnly
        value={code}
        aria-label={localized["embed-code"]}
        onFocus={(e) => e.currentTarget.select()}
        className="break-all font-mono"
      />
      <Button onClick={copy} className="justify-self-start">
        {localized["copy-code"]}
      </Button>
    </>
  )
}
