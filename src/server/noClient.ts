import type { createClient as createRealClient } from "@signal-app/api"

type Client = ReturnType<typeof createRealClient>

/**
 * Takes the place of @signal-app/api in the build for the server, see
 * vite.config.ts. Nobody is signed in there, and the pages get their data from
 * publicApi.ts before they are rendered, so nothing calls it.
 */
export const createClient = () => ({
  api: {} as Client["api"],
  auth: { onAccountChanged: () => {} } as unknown as Client["auth"],
})

export class SignInError extends Error {}
