import type { Song } from "./queries"

export const EMBED_HEIGHT = 200

const escapeAttribute = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")

export const getEmbedUrl = ({ id }: Pick<Song, "id">, origin: string) =>
  `${origin}/embed/${encodeURIComponent(id)}`

/** The HTML that people paste into their own site */
export const getEmbedCode = (
  song: Pick<Song, "id" | "name">,
  origin: string,
) => {
  const attributes = {
    src: getEmbedUrl(song, origin),
    title: song.name || "signal",
    width: "100%",
    height: String(EMBED_HEIGHT),
    style: "border:0;border-radius:12px",
    loading: "lazy",
  }
  return `<iframe ${Object.entries(attributes)
    .map(([name, value]) => `${name}="${escapeAttribute(value)}"`)
    .join(" ")}></iframe>`
}
