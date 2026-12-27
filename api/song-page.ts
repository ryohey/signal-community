import { loadPages } from "../src/server/loadPages.js"

/** The page of a song */
export async function GET(request: Request) {
  const { pages, template } = await loadPages()
  return pages.getSongPage(template, request)
}
