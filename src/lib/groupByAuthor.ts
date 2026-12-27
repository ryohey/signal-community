import type { Song } from "./queries"

/** Hiding a single song would take as much space as showing it */
const MIN_GROUP = 3

/**
 * Splits a list where one author published several songs in a row, so that they
 * can be shown as one. All other songs are alone in their group.
 */
export const groupByAuthor = <T extends Pick<Song, "author">>(
  songs: readonly T[],
): T[][] => {
  const runs: T[][] = []
  for (const song of songs) {
    const run = runs.at(-1)
    if (run !== undefined && run[0]?.author.id === song.author.id) {
      run.push(song)
    } else {
      runs.push([song])
    }
  }
  return runs.flatMap((run) =>
    run.length < MIN_GROUP ? run.map((song) => [song]) : [run],
  )
}
