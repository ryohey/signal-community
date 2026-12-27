import type { Account } from "@signal-app/api"
import { useSyncExternalStore } from "react"
import { auth } from "./client"
import { queryClient } from "./queries"

/** undefined until the account of the last visit is restored */
let account: Account | null | undefined
const listeners = new Set<() => void>()

auth.onAccountChanged((next) => {
  const isChanged = account !== undefined && account?.id !== next?.id
  account = next
  if (isChanged) {
    // Private songs are only visible to their owner
    queryClient.resetQueries()
  }
  for (const listener of listeners) {
    listener()
  }
})

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useAccount = () =>
  useSyncExternalStore(
    subscribe,
    () => account,
    () => undefined,
  )
