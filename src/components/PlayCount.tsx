import { cn } from "@/lib/utils"
import { useLocalization } from "@/localize/useLocalization"

export function PlayCount({
  count,
  className,
}: {
  count: number
  className?: string
}) {
  const localized = useLocalization()
  return (
    <span
      className={cn("text-muted-foreground text-sm tabular-nums", className)}
    >
      {count.toLocaleString()}{" "}
      {localized[count === 1 ? "play-count-1" : "play-count"]}
    </span>
  )
}
