import { useMutation } from "@tanstack/react-query"
import { type FormEvent, type ReactNode, useId, useState } from "react"
import { toast } from "sonner"
import { parseTags } from "@/lib/parseTags"
import { type Song, saveDetails } from "@/lib/queries"
import { useLocalization } from "@/localize/useLocalization"
import { Button } from "./ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog"
import { Input } from "./ui/input"
import { Textarea } from "./ui/textarea"

/** The child opens the dialog. Only for the author of the song. */
export function DetailsDialog({
  song,
  children,
}: {
  song: Song
  children: ReactNode
}) {
  const localized = useLocalization()
  const descriptionId = useId()
  const tagsId = useId()
  const tagsHintId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const { mutate, isPending } = useMutation({
    mutationFn: (details: Pick<Song, "description" | "tags">) =>
      saveDetails(song, details),
    onSuccess: () => {
      setIsOpen(false)
      toast.success(localized.saved)
    },
    onError: (e) => {
      console.error(e)
      toast.error(localized["details-failed"])
    },
  })

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    mutate({
      description: String(form.get("description")).trim(),
      tags: parseTags(String(form.get("tags"))),
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent closeLabel={localized.close}>
        <DialogTitle>{localized["edit-details"]}</DialogTitle>
        <DialogDescription>{localized["details-hint"]}</DialogDescription>
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <label htmlFor={descriptionId} className="font-medium text-sm">
              {localized.description}
            </label>
            <Textarea
              id={descriptionId}
              name="description"
              defaultValue={song.description}
              maxLength={2000}
            />
          </div>
          <div className="grid gap-2">
            <label htmlFor={tagsId} className="font-medium text-sm">
              {localized.tags}
            </label>
            <Input
              id={tagsId}
              name="tags"
              defaultValue={song.tags.join(", ")}
              aria-describedby={tagsHintId}
              autoComplete="off"
            />
            <p id={tagsHintId} className="text-muted-foreground text-sm">
              {localized["tags-hint"]}
            </p>
          </div>
          <Button
            type="submit"
            disabled={isPending}
            className="justify-self-start"
          >
            {localized.save}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
