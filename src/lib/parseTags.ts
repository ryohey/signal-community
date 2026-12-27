/** The API brings them into one spelling and leaves out repeated ones */
export const parseTags = (text: string) =>
  text
    .split(/[,、，]/)
    .map((tag) => tag.trim())
    .filter((tag) => tag !== "")
