import { ChevronDownIcon } from "lucide-react"
import { useRef, useState } from "react"
import { flushSync } from "react-dom"
import type { Song } from "@/lib/queries"
import { cn } from "@/lib/utils"
import { useLocalization } from "@/localize/useLocalization"
import { SongRow } from "./SongRow"

/** Stays open when people come back from the page of a song */
const openGroups = new Set<string>()

/** Several songs in a row by one author. Shows the first until it is opened. */
export function SongGroup({
  first,
  rest,
  queue,
}: {
  first: Song
  rest: readonly Song[]
  queue: readonly Song[]
}) {
  const localized = useLocalization()
  const [isOpen, setIsOpen] = useState(() => openGroups.has(first.id))

  const buttonRef = useRef<HTMLButtonElement>(null)

  const toggle = () => {
    if (isOpen) {
      openGroups.delete(first.id)
    } else {
      openGroups.add(first.id)
    }
    flushSync(() => setIsOpen(!isOpen))
    if (isOpen) {
      // Above the visible part when many songs were hidden
      buttonRef.current?.scrollIntoView({ block: "nearest" })
    }
  }

  return (
    <>
      <SongRow song={first} queue={queue} />
      {isOpen &&
        rest.map((song) => <SongRow key={song.id} song={song} queue={queue} />)}
      <li>
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={isOpen}
          onClick={toggle}
          // Starts below the names of the songs
          className="mb-1 ml-11 flex items-center gap-1 rounded-sm px-2 py-1 text-muted-foreground text-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          {isOpen
            ? localized["show-less"]
            : `${localized["more-of-author"]} (${rest.length})`}
          <ChevronDownIcon
            className={cn("size-4", isOpen && "rotate-180")}
            aria-hidden
          />
        </button>
      </li>
    </>
  )
}
