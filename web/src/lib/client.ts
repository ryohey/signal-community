import { createClient } from "@signal-app/client"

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
          apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
          authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
          projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        },
      },
)
