import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

// The same names as in the signal repository
const envPrefix = "FIREBASE_"
const requiredEnv = [
  "FIREBASE_API_KEY",
  "FIREBASE_AUTH_DOMAIN",
  "FIREBASE_PROJECT_ID",
]

export default defineConfig(({ command, mode, isSsrBuild }) => {
  if (command === "build") {
    // Without these the build succeeds, but every page stays blank
    const env = loadEnv(mode, import.meta.dirname, envPrefix)
    const missing = requiredEnv.filter((name) => !env[name])
    if (missing.length > 0) {
      throw new Error(
        `Environment variables are missing: ${missing.join(", ")}`,
      )
    }
  }
  return {
    envPrefix,
    plugins: [react(), tailwindcss()],
    build: {
      // The editor is on the same domain and has its files in /assets
      assetsDir: "community-assets",
      // Only one of the two builds has to have them
      copyPublicDir: !isSsrBuild,
      rolldownOptions: isSsrBuild
        ? { output: { entryFileNames: "[name].mjs" } }
        : {},
    },
    // Wrangler cannot read all that Vite can, so nothing is left for it to find
    ssr: { noExternal: true },
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "src"),
        ...(isSsrBuild && {
          "@signal-app/api": path.resolve(
            import.meta.dirname,
            "src/server/noClient.ts",
          ),
        }),
      },
    },
  }
})
