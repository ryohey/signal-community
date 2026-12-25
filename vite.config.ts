import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

const requiredEnv = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
]

export default defineConfig(({ command, mode }) => {
  if (command === "build") {
    // Without these the build succeeds, but every page stays blank
    const env = loadEnv(mode, import.meta.dirname)
    const missing = requiredEnv.filter((name) => !env[name])
    if (missing.length > 0) {
      throw new Error(
        `Environment variables are missing: ${missing.join(", ")}`,
      )
    }
  }
  return {
    plugins: [react(), tailwindcss()],
    build: {
      // The editor is on the same domain and has its files in /assets
      assetsDir: "community-assets",
    },
    resolve: {
      alias: { "@": path.resolve(import.meta.dirname, "src") },
    },
  }
})
