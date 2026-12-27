import { loadPages } from "../src/server/loadPages.js"

/** The lists of songs */
export async function GET(request: Request) {
  const { pages, template } = await loadPages()
  return pages.getHomePage(template, request)
}
