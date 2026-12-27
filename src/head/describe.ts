import type { Song, User } from "../lib/queries"

// People see the pages on the domain of the editor, whose server forwards them
export const ORIGIN = "https://signalmidi.app"

export const CARD_SIZE = { width: 1200, height: 630 }

export const getSongTitle = ({ name }: Pick<Song, "name">) =>
  name || "Untitled song"

/** Other sites only show the beginning */
const MAX_DESCRIPTION_LENGTH = 200

const shorten = (text: string) => {
  // By characters, so that no emoji is cut in half
  const characters = [...text.replace(/\s+/g, " ").trim()]
  return characters.length > MAX_DESCRIPTION_LENGTH
    ? `${characters.slice(0, MAX_DESCRIPTION_LENGTH - 1).join("")}…`
    : characters.join("")
}

export const describeSong = ({
  author,
  description,
}: Pick<Song, "author" | "description">) =>
  shorten(description) ||
  `${author.name ? `A MIDI song by ${author.name}` : "A MIDI song"} on signal. Listen to it, download it or open it in the free online editor.`

export const describeUser = ({ name, bio }: Pick<User, "name" | "bio">) =>
  shorten(bio) ||
  `MIDI songs by ${name} on signal, the free online MIDI editor.`

export const SITE_DESCRIPTION =
  "Listen to MIDI songs that people made with signal, download them or open them in the free online editor."
