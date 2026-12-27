import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { type Decision, decide, type Song } from "@/lib/queries"
import { useLocalization } from "@/localize/useLocalization"
import { Button } from "./ui/button"

/** Only administrators should see it, the API refuses everyone else */
export function DecisionButton({
  song,
  decision,
}: {
  song: Song
  decision: Decision
}) {
  const localized = useLocalization()
  const { mutate, isPending } = useMutation({
    mutationFn: () => decide(song, decision),
    onSuccess: () => toast.success(localized[`${decision}-done`]),
    onError: (e) => {
      console.error(e)
      toast.error(localized["decision-failed"])
    },
  })

  return (
    <Button variant="outline" disabled={isPending} onClick={() => mutate()}>
      {localized[`${decision}-song`]}
    </Button>
  )
}
