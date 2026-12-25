import { createClient } from "@signal-app/api"

export const { api, auth } = createClient(
  import.meta.env.DEV
    ? {
        firebaseConfig: {
          apiKey: "emulator",
          authDomain: "localhost",
          projectId: "signal-9546d",
        },
        emulatorHost: "localhost",
      }
    : {
        firebaseConfig: {
          apiKey: import.meta.env.FIREBASE_API_KEY,
          authDomain: import.meta.env.FIREBASE_AUTH_DOMAIN,
          projectId: import.meta.env.FIREBASE_PROJECT_ID,
        },
      },
)
