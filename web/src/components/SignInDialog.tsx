import { SignInError, type SignInProvider } from "@signal-app/client"
import { UserRoundIcon } from "lucide-react"
import { useState } from "react"
import { auth } from "@/lib/client"
import { useLocalization } from "@/localize/useLocalization"
import { Button } from "./ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog"

const PROVIDERS = [
  "google",
  "github",
  "apple",
] as const satisfies readonly SignInProvider[]

export function SignInDialog() {
  const localized = useLocalization()
  const [error, setError] = useState<string | null>(null)

  const signIn = async (provider: SignInProvider) => {
    setError(null)
    try {
      await auth.signIn(provider)
    } catch (e) {
      const reason = e instanceof SignInError ? e.reason : "unknown"
      if (reason !== "cancelled") {
        console.error(e)
        setError(localized[reason === "unknown" ? "sign-in-failed" : reason])
      }
    }
  }

  return (
    <Dialog onOpenChange={() => setError(null)}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="max-sm:size-9 max-sm:px-0">
          <UserRoundIcon className="sm:hidden" />
          <span className="max-sm:sr-only">{localized["sign-in"]}</span>
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={localized.close}>
        <DialogTitle>{localized["sign-in"]}</DialogTitle>
        <DialogDescription>{localized["sign-in-hint"]}</DialogDescription>
        <div className="grid gap-2">
          {PROVIDERS.map((provider) => (
            <Button
              key={provider}
              variant="outline"
              className="h-11"
              onClick={() => signIn(provider)}
            >
              {localized[`continue-${provider}`]}
            </Button>
          ))}
        </div>
        {error !== null && (
          <p role="alert" className="text-sm">
            {error}
          </p>
        )}
      </DialogContent>
    </Dialog>
  )
}
