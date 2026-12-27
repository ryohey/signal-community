import { SearchIcon } from "lucide-react"
import type { FormEvent } from "react"
import { useLocation } from "wouter"
import { useLocalization } from "@/localize/useLocalization"
import { Input } from "./ui/input"

export function SongSearch({ q }: { q: string }) {
  const localized = useLocalization()
  const [, navigate] = useLocation()

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const text = String(new FormData(e.currentTarget).get("q")).trim()
    navigate(
      text === "" ? "/home" : `/home?${new URLSearchParams({ q: text })}`,
    )
  }

  return (
    <search className="w-full sm:w-64">
      <form onSubmit={onSubmit} className="relative">
        <SearchIcon
          aria-hidden
          className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
        />
        <Input
          // Shows the text of the address again after going back
          key={q}
          type="search"
          name="q"
          defaultValue={q}
          maxLength={100}
          enterKeyHint="search"
          aria-label={localized["search-songs"]}
          placeholder={localized["search-songs"]}
          className="pl-9"
        />
      </form>
    </search>
  )
}
