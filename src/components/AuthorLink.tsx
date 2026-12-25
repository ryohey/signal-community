import { Link } from "wouter"
import type { Song } from "@/lib/queries"
import { cn } from "@/lib/utils"

export function AuthorLink({
  song: { author },
  className,
}: {
  song: Song
  className?: string
}) {
  return (
    <Link
      href={`/users/${author.id}`}
      className={cn(
        "block w-fit max-w-full truncate rounded-sm text-muted-foreground outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {author.name}
    </Link>
  )
}
