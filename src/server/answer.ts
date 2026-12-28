import { getSitemap } from "./sitemap"

/** What `pnpm build` makes of the pages */
export interface Build {
  /** index.html */
  template: string
  pages: typeof import("./pages")
}

/** Not for search engines, which should read the lists and songs instead */
const isUnindexed = ({ pathname, searchParams }: URL) =>
  /^\/(embed\/.*|profile|reports)$/.test(pathname) ||
  (pathname === "/home" && (searchParams.has("q") || searchParams.has("tag")))

/** A page without data, which the browser fills */
const getEmptyPage = (template: string, url: URL) =>
  new Response(template, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      ...(isUnindexed(url) && { "X-Robots-Tag": "noindex" }),
    },
  })

/** Everything that is not a file of the build */
export const answer = async (
  request: Request,
  { template, pages }: Build,
): Promise<Response> => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "GET, HEAD" },
    })
  }
  const url = new URL(request.url)
  const [, page, name = "", file, ...rest] = url.pathname.split("/")
  // Null when it cannot be an ID
  const id = /^[\w-]+$/.test(name) ? name : null

  if (page === "community-assets") {
    // Of an older version. A page in its place would only confuse the browser.
    return new Response("Not found", { status: 404 })
  }
  if (url.pathname === "/community-sitemap.xml") {
    return getSitemap()
  }
  if (url.pathname === "/home" && !isUnindexed(url)) {
    return pages.getHomePage(template, url.searchParams.get("sort"))
  }
  if (page === "songs" && file === "card.png" && rest.length === 0) {
    // Imported here, because the tests cannot load its WebAssembly
    const { getSongCard } = await import("./songCard")
    return getSongCard(id)
  }
  if (name !== "" && file === undefined) {
    if (page === "songs") {
      return pages.getSongPage(template, id)
    }
    if (page === "users") {
      return pages.getUserPage(template, id)
    }
  }
  return getEmptyPage(template, url)
}
