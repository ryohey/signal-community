import { readFile } from "node:fs/promises"
import { fetchPublicSong, getSongId } from "../src/share/publicSong.js"
import { addShareTags } from "../src/share/shareTags.js"

const fetchSongToShare = async (request: Request) => {
  const id = getSongId(request)
  try {
    return id === null ? null : await fetchPublicSong(id)
  } catch (e) {
    // The page itself still works, or says what is wrong
    console.error(e)
    return null
  }
}

/** The page of a song, with what other sites show when someone posts it */
export async function GET(request: Request) {
  const [html, song] = await Promise.all([
    // vercel.json adds this file of the build to the function
    readFile("dist/index.html", "utf8"),
    fetchSongToShare(request),
  ])
  return new Response(song === null ? html : addShareTags(html, song), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      // Short, so that songs that become private disappear soon
      ...(song !== null && { "Vercel-CDN-Cache-Control": "max-age=300" }),
    },
  })
}
