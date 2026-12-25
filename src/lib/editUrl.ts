/** Opens the song in the editor, which only works for its owner */
export const getEditUrl = ({ id }: { id: string }) =>
  `/edit?song=${encodeURIComponent(id)}`
