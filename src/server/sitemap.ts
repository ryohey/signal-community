import { ORIGIN } from "@/head/describe"
import { CACHE_HEADER, fetchSitemap, type SitemapEntry } from "./publicApi"

/** IDs only have characters that need no escaping, all others are left out */
const isId = ({ id }: SitemapEntry) => /^[\w-]+$/.test(id)

/** See https://www.sitemaps.org/protocol.html */
export const createSitemap = ({
  songs,
  users,
}: {
  songs: readonly SitemapEntry[]
  users: readonly SitemapEntry[]
}) => {
  const urls = [
    `<url><loc>${ORIGIN}/home</loc></url>`,
    ...(
      [
        ["songs", songs],
        ["users", users],
      ] as const
    ).flatMap(([path, entries]) =>
      entries
        .filter(isId)
        .map(
          ({ id, updatedAt }) =>
            `<url><loc>${ORIGIN}/${path}/${id}</loc><lastmod>${new Date(updatedAt).toISOString()}</lastmod></url>`,
        ),
    ),
  ]
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`
}

/** Every page that search engines should know about */
export const getSitemap = async () => {
  try {
    const sitemap = await fetchSitemap()
    if (sitemap === null) {
      throw new Error("The API has no sitemap")
    }
    return new Response(createSitemap(sitemap), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
        [CACHE_HEADER]: "max-age=3600",
      },
    })
  } catch (e) {
    console.error(e)
    return new Response("The sitemap could not be loaded", { status: 503 })
  }
}
