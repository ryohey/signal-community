/** Minutes and seconds, as in 3:05 */
export const formatDuration = (seconds: number) => {
  const total = Math.max(0, Math.floor(seconds))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`
}

const DIVISIONS = [
  [60, "seconds"],
  [60, "minutes"],
  [24, "hours"],
  [7, "days"],
  [4.34524, "weeks"],
  [12, "months"],
  [Number.POSITIVE_INFINITY, "years"],
] as const

/** As in "3 days ago" */
export const formatTimeAgo = (
  date: string,
  now = Date.now(),
  locale?: string,
) => {
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  let amount = (Date.parse(date) - now) / 1000
  for (const [size, unit] of DIVISIONS) {
    if (Math.abs(amount) < size) {
      return formatter.format(Math.round(amount), unit)
    }
    amount /= size
  }
  return date
}

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString(undefined, { dateStyle: "long" })

/** A name that every system accepts for a file */
export const toFileName = (songName: string) =>
  `${songName.replace(/[\\/:"*?<>|]/g, "_") || "song"}.mid`
