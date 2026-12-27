import { ImageResponse } from "@vercel/og"
import { LOGO_LETTERS } from "../src/components/logoLetters.js"
import type { Song } from "../src/lib/queries"
import { layoutNotes } from "../src/player/layoutNotes.js"
import { readNotes, type SongNotes } from "../src/player/readNotes.js"
import {
  fetchPublicMidi,
  fetchPublicSong,
  getSongId,
} from "../src/share/publicSong.js"
import { CARD_SIZE, getSongTitle } from "../src/share/shareTags.js"

const PADDING = 64
const NOTES_SIZE = { width: CARD_SIZE.width - PADDING * 2, height: 260 }
const MUTED = "hsl(223, 14%, 68%)"

/** As one image, because thousands of elements take long to lay out */
const getNotesImage = (notes: SongNotes) => {
  const { width, height } = NOTES_SIZE
  const paths = layoutNotes(notes, NOTES_SIZE).map(
    ({ color, notes }) =>
      `<path fill="${color}" d="${notes
        .map(({ x, y, width, height }) =>
          [
            `M${x.toFixed(1)} ${y.toFixed(1)}`,
            `h${width.toFixed(1)}v${height.toFixed(1)}h${(-width).toFixed(1)}z`,
          ].join(""),
        )
        .join("")}"/>`,
  )
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${paths.join("")}</svg>`
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`
}

/** Drawn by @vercel/og, which knows flexbox but no style sheets */
function SongCard({ song, notes }: { song: Song; notes: SongNotes | null }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: PADDING,
        background: "hsl(228, 10%, 13%)",
        color: "#ffffff",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "block",
            lineClamp: 2,
            fontSize: 68,
            lineHeight: 1.2,
          }}
        >
          {getSongTitle(song)}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 12,
            fontSize: 36,
            color: MUTED,
          }}
        >
          <div style={{ display: "block", lineClamp: 1, maxWidth: 800 }}>
            {song.author.name ?? ""}
          </div>
          <svg
            role="img"
            aria-label="signal"
            viewBox="16 0 449 120"
            width="180"
            height="48"
            fill="none"
          >
            <path d={LOGO_LETTERS} fill={MUTED} />
            <circle
              cx="68.5"
              cy="60.5"
              r="44.5"
              stroke={MUTED}
              strokeWidth="10"
            />
            <circle cx="47.3" cy="73" r="7.3" fill={MUTED} />
            <circle cx="68.4" cy="81.8" r="7.3" fill={MUTED} />
            <circle cx="90" cy="73" r="7.6" fill={MUTED} />
          </svg>
        </div>
      </div>
      {notes !== null && (
        // biome-ignore lint/a11y/useAltText: It is a part of a picture itself
        <img src={getNotesImage(notes)} {...NOTES_SIZE} />
      )}
    </div>
  )
}

const fetchNotes = async (id: string): Promise<SongNotes | null> => {
  try {
    const midi = await fetchPublicMidi(id)
    return midi === null ? null : await readNotes(midi)
  } catch (e) {
    // The name and the author are still worth a picture
    console.error(e)
    return null
  }
}

/** The picture that other sites show when someone posts a song */
export async function GET(request: Request) {
  const id = getSongId(request)
  const song = id === null ? null : await fetchPublicSong(id)
  if (id === null || song === null) {
    return new Response("Not found", { status: 404 })
  }
  const notes = await fetchNotes(id)

  const image = new ImageResponse(
    <SongCard song={song} notes={notes} />,
    CARD_SIZE,
  )
  // Drawn before the answer starts, so that a failure is not half a picture
  return new Response(await image.arrayBuffer(), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=300",
      "Vercel-CDN-Cache-Control": "max-age=300",
    },
  })
}
