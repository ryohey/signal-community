import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // The editor is on the same domain and has its files in /assets
    assetsDir: "community-assets",
  },
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
})
