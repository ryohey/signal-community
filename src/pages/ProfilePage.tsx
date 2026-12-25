import { useMutation, useQuery } from "@tanstack/react-query"
import { type FormEvent, useId } from "react"
import { toast } from "sonner"
import { useLocation } from "wouter"
import { Message } from "@/components/Message"
import { SignInDialog } from "@/components/SignInDialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useAccount } from "@/lib/account"
import { saveProfile, userQuery } from "@/lib/queries"
import { useLocalization } from "@/localize/useLocalization"

export function ProfilePage() {
  const localized = useLocalization()
  const account = useAccount()

  if (account === undefined) {
    return <div aria-busy="true" />
  }
  if (account === null) {
    return (
      <Message title={localized["signin-to-edit-profile"]}>
        <SignInDialog>
          <Button>{localized["sign-in"]}</Button>
        </SignInDialog>
      </Message>
    )
  }
  return <Profile key={account.id} userId={account.id} />
}

function Profile({ userId }: { userId: string }) {
  const localized = useLocalization()
  const { data: user, isError, refetch } = useQuery(userQuery(userId))

  if (user !== undefined) {
    return <ProfileForm user={user} />
  }
  if (isError) {
    return (
      <Message title={localized["load-failed"]}>
        <Button onClick={() => refetch()}>{localized["try-again"]}</Button>
      </Message>
    )
  }
  return <div aria-busy="true" />
}

function ProfileForm({
  user,
}: {
  user: { id: string; name: string; bio: string }
}) {
  const localized = useLocalization()
  const [, navigate] = useLocation()
  const nameId = useId()
  const bioId = useId()
  const { mutate, isPending } = useMutation({
    mutationFn: saveProfile,
    onSuccess: () => {
      toast.success(localized.saved)
      navigate(`/users/${user.id}`)
    },
    onError: (e) => {
      console.error(e)
      toast.error(localized["save-failed"])
    },
  })

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    mutate({
      name: String(form.get("name")).trim(),
      bio: String(form.get("bio")).trim(),
    })
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-md gap-6 pt-4 sm:pt-8">
      <title>{`${localized["edit-profile"]} - signal`}</title>
      <h1 className="font-semibold text-3xl tracking-tight">
        {localized["edit-profile"]}
      </h1>
      <div className="grid gap-2">
        <label htmlFor={nameId} className="font-medium text-sm">
          {localized["display-name"]}
        </label>
        <Input
          id={nameId}
          name="name"
          defaultValue={user.name}
          required
          // Something other than spaces
          pattern=".*\S.*"
          maxLength={100}
          autoComplete="nickname"
        />
      </div>
      <div className="grid gap-2">
        <label htmlFor={bioId} className="font-medium text-sm">
          {localized.bio}
        </label>
        <Textarea
          id={bioId}
          name="bio"
          defaultValue={user.bio}
          maxLength={2000}
        />
      </div>
      <Button type="submit" disabled={isPending} className="justify-self-start">
        {localized.save}
      </Button>
    </form>
  )
}
