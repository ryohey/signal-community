import { useMutation } from "@tanstack/react-query"
import { type FormEvent, type ReactNode, useId, useState } from "react"
import { toast } from "sonner"
import {
  REPORT_REASONS,
  type ReportReason,
  reportSong,
  type Song,
} from "@/lib/queries"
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
export function ReportDialog({
  song,
  children,
}: {
  song: Song
  children: ReactNode
}) {
  const localized = useLocalization()
  const commentId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const { mutate, isPending } = useMutation({
    mutationFn: (report: { reason: ReportReason; comment: string }) =>
      reportSong(song, report),
    onSuccess: () => {
      setIsOpen(false)
      toast.success(localized["report-sent"])
    },
    onError: (e) => {
      console.error(e)
      toast.error(localized["report-failed"])
    },
  })

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const reason = REPORT_REASONS.find((r) => r === form.get("reason"))
    if (reason !== undefined) {
      mutate({ reason, comment: String(form.get("comment")).trim() })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent closeLabel={localized.close}>
        <DialogTitle>{localized["report-song"]}</DialogTitle>
        <DialogDescription>{localized["report-hint"]}</DialogDescription>
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-1">
            {REPORT_REASONS.map((reason) => (
              <label key={reason} className="flex items-center gap-2 py-1">
                <input
                  type="radio"
                  name="reason"
                  value={reason}
                  required
                  className="size-4 accent-primary"
                />
                {localized[`reason-${reason}`]}
              </label>
            ))}
          </div>
          <div className="grid gap-2">
            <label htmlFor={commentId} className="font-medium text-sm">
              {localized["report-comment"]}
            </label>
            <Textarea id={commentId} name="comment" maxLength={1000} />
          </div>
          <Button
            type="submit"
            disabled={isPending}
            className="justify-self-start"
          >
            {localized["send-report"]}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
