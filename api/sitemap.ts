import { fetchSitemap } from "../src/server/publicApi.js"
import { createSitemap } from "../src/server/sitemap.js"

/** Every page that search engines should know about */
export async function GET() {
  try {
    const sitemap = await fetchSitemap()
    if (sitemap === null) {
      throw new Error("The API has no sitemap")
    }
    return new Response(createSitemap(sitemap), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
        "Vercel-CDN-Cache-Control": "max-age=3600",
      },
    })
  } catch (e) {
    console.error(e)
    return new Response("The sitemap could not be loaded", { status: 503 })
  }
}
