/**
 * Opens the song in the editor. For everyone but its owner, it opens there as a
 * new song, and the original stays as it is.
 */
export const getEditUrl = ({ id }: { id: string }) =>
  `/edit?song=${encodeURIComponent(id)}`
