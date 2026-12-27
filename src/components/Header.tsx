import { useQuery } from "@tanstack/react-query"
import { UserRoundIcon } from "lucide-react"
import { Link } from "wouter"
import { useAccount } from "@/lib/account"
import { auth } from "@/lib/client"
import { isAdminQuery } from "@/lib/queries"
import { useLocalization } from "@/localize/useLocalization"
import { Logo } from "./Logo"
import { SignInDialog } from "./SignInDialog"
import { Button } from "./ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"

export function Header() {
  const localized = useLocalization()
  const account = useAccount()
  const { data: isAdmin } = useQuery(isAdminQuery(account?.id))

  return (
    <header className="mx-auto flex h-18 w-full max-w-5xl items-center gap-2 px-4 sm:px-6">
      <Link
        href="/home"
        className="mr-auto rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Logo className="h-7" />
      </Link>
      {account === null && (
        <SignInDialog>
          <Button variant="ghost" className="max-sm:size-9 max-sm:px-0">
            <UserRoundIcon className="sm:hidden" />
            <span className="max-sm:sr-only">{localized["sign-in"]}</span>
          </Button>
        </SignInDialog>
      )}
      {account && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label={localized.account}
              className="rounded-full"
            >
              {account.photoURL === null ? (
                <UserRoundIcon />
              ) : (
                <img
                  src={account.photoURL}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="size-7 rounded-full"
                />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/users/${account.id}`}>{localized.profile}</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/profile">{localized["edit-profile"]}</Link>
            </DropdownMenuItem>
            {isAdmin && (
              <DropdownMenuItem asChild>
                <Link href="/reports">{localized.reports}</Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={() => auth.signOut()}>
              {localized["sign-out"]}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <Button asChild>
        <a href="/edit">{localized["open-editor"]}</a>
      </Button>
    </header>
  )
}
