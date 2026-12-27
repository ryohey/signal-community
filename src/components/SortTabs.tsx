import { Link } from "wouter"
import { SORTS, type Sort } from "@/lib/queries"
import { cn } from "@/lib/utils"
import { useLocalization } from "@/localize/useLocalization"

/** The current one is null while people look at the results of a search */
export function SortTabs({ current }: { current: Sort | null }) {
  const localized = useLocalization()
  return (
    <nav className="flex flex-wrap gap-1">
      {SORTS.map((sort) => (
        <Link
          key={sort}
          href={sort === "newest" ? "/home" : `/home?sort=${sort}`}
          aria-current={sort === current ? "page" : undefined}
          className={cn(
            "rounded-md px-3 py-1.5 font-medium outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
            sort === current ? "bg-accent" : "text-muted-foreground",
          )}
        >
          {localized[`sort-${sort}`]}
        </Link>
      ))}
    </nav>
  )
}
