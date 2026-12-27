import { escapeHtml } from "../lib/escapeHtml.js"
import type { Song } from "../lib/queries"

// People see the pages on the domain of the editor, whose server forwards them
const ORIGIN = "https://signalmidi.app"

export const CARD_SIZE = { width: 1200, height: 630 }

export const getSongTitle = ({ name }: Pick<Song, "name">) =>
  name || "Untitled song"

/** Other sites only show the beginning */
const MAX_DESCRIPTION_LENGTH = 200

const getDescription = ({
  author,
  description,
}: Pick<Song, "author" | "description">) => {
  const text = description.replace(/\s+/g, " ")
  if (text !== "") {
    // By characters, so that no emoji is cut in half
    const characters = [...text]
    return characters.length > MAX_DESCRIPTION_LENGTH
      ? `${characters.slice(0, MAX_DESCRIPTION_LENGTH - 1).join("")}…`
      : text
  }
  return author.name === null
    ? "Listen to this song on signal"
    : `A song by ${author.name} on signal`
}

/** What other sites show when someone posts the address of the song */
export const getShareTags = (
  song: Pick<Song, "id" | "name" | "updatedAt" | "author" | "description">,
) => {
  const title = getSongTitle(song)
  const url = `${ORIGIN}/songs/${song.id}`
  const description = getDescription(song)
  const tags = {
    "og:type": "music.song",
    "og:site_name": "signal",
    "og:title": title,
    "og:description": description,
    "og:url": url,
    // Sites keep the picture, so an edited song needs another address
    "og:image": `${url}/card.png?v=${Date.parse(song.updatedAt)}`,
    "og:image:width": String(CARD_SIZE.width),
    "og:image:height": String(CARD_SIZE.height),
    "og:image:alt": `The notes of ${title}`,
  }
  return [
    `<meta name="description" content="${escapeHtml(description)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    ...Object.entries(tags).map(
      ([property, content]) =>
        `<meta property="${property}" content="${escapeHtml(content)}" />`,
    ),
  ].join("\n    ")
}

export const addShareTags = (
  html: string,
  song: Parameters<typeof getShareTags>[0],
) =>
  // A function, because "$&" in the name of a song would mean something else
  html.replace("</head>", () => `  ${getShareTags(song)}\n  </head>`)
