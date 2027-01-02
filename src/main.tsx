import { QueryClientProvider } from "@tanstack/react-query"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./App"
import { startAnalytics } from "./lib/analytics"
import { readPageData, removeServerHead } from "./lib/pageData"
import { queryClient } from "./lib/queries"
import "./index.css"

const root = document.querySelector("#root")
if (root === null) {
  throw new Error("Root element '#root' was not found")
}

readPageData(queryClient)
removeServerHead()

// Not hydrateRoot, because the HTML of the server is in English, has other time
// zones, and nobody is signed in there. This puts the page of the person in its
// place at once, since the data is there.
createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)

startAnalytics()
