import { loadPages } from "../src/server/loadPages.js"

/** The page of a person with their songs */
export async function GET(request: Request) {
  const { pages, template } = await loadPages()
  return pages.getUserPage(template, request)
}
