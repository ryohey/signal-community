import { QueryClientProvider } from "@tanstack/react-query"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./App"
import { queryClient } from "./lib/queries"
import "./index.css"

const root = document.querySelector("#root")
if (root === null) {
  throw new Error("Root element '#root' was not found")
}

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
