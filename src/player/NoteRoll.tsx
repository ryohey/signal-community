import { useQuery } from "@tanstack/react-query"
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
} from "react"
import { formatDuration } from "@/lib/format"
import type { Song } from "@/lib/queries"
import { cn } from "@/lib/utils"
import { useLocalization } from "@/localize/useLocalization"
import { notesQuery, type SongNotes } from "./notes"
import {
  getCurrentTime,
  onSeeked,
  playSong,
  seek,
  usePlayback,
} from "./playback"

// One per part, in the order of the channels. Readable on both themes.
const PART_COLORS = [
  "hsl(230 80% 66%)",
  "hsl(172 60% 42%)",
  "hsl(40 85% 52%)",
  "hsl(346 72% 62%)",
  "hsl(270 65% 67%)",
  "hsl(200 75% 52%)",
  "hsl(18 82% 60%)",
  "hsl(120 38% 50%)",
]

/** Narrow songs still look like melodies and not like stripes */
const MIN_PITCHES = 24

const drawNotes = (
  canvas: HTMLCanvasElement,
  { parts, duration }: SongNotes,
  { width, height }: { width: number; height: number },
) => {
  const ratio = window.devicePixelRatio
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  const context = canvas.getContext("2d")
  if (context === null || duration === 0) {
    return
  }
  context.scale(ratio, ratio)

  let low = 127
  let high = 0
  for (const { pitch } of parts.flat()) {
    low = Math.min(low, pitch)
    high = Math.max(high, pitch)
  }
  const pitches = Math.max(MIN_PITCHES, high - low + 1)
  const top = (low + high) / 2 + pitches / 2
  const row = height / pitches
  const noteHeight = Math.max(row, 1.5)

  for (const [i, notes] of parts.entries()) {
    context.fillStyle = PART_COLORS[i % PART_COLORS.length] ?? ""
    context.beginPath()
    for (const { pitch, start, length } of notes) {
      const noteWidth = (length / duration) * width
      context.roundRect(
        (start / duration) * width,
        (top - pitch - 0.5) * row,
        // A gap keeps repeated notes apart
        Math.max(noteWidth - Math.min(1, noteWidth / 4), 1.5),
        noteHeight,
        Math.min(noteHeight / 2, 2),
      )
    }
    context.fill()
  }
}

const KEY_STEP = 5

/** The notes of a song, which light up as it plays. Choose a place to play. */
export function NoteRoll({
  song,
  queue,
  className,
}: {
  song: Song
  queue?: readonly Song[]
  className?: string
}) {
  const localized = useLocalization()
  const { data: notes } = useQuery(notesQuery(song))
  const isCurrent = usePlayback((state) => state.song?.id === song.id)
  const isPlaying = usePlayback(({ status }) => status === "playing")
  const root = useRef<HTMLDivElement>(null)
  const base = useRef<HTMLCanvasElement>(null)
  const played = useRef<HTMLCanvasElement>(null)
  const playhead = useRef<HTMLDivElement>(null)
  const duration = notes?.duration ?? 0

  useEffect(() => {
    if (root.current === null || notes === undefined) {
      return
    }
    const observer = new ResizeObserver(([entry]) => {
      for (const canvas of [base.current, played.current]) {
        if (canvas !== null && entry !== undefined) {
          drawNotes(canvas, notes, entry.contentRect)
        }
      }
    })
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [notes])

  // Written to the elements, so that nothing renders again while it plays
  const showPosition = useCallback(() => {
    const time = isCurrent ? getCurrentTime() : 0
    const progress = duration === 0 ? 0 : Math.min(time / duration, 1)
    played.current?.style.setProperty(
      "clip-path",
      `inset(0 ${(1 - progress) * 100}% 0 0)`,
    )
    playhead.current?.style.setProperty("left", `${progress * 100}%`)
    root.current?.setAttribute("aria-valuenow", String(Math.floor(time)))
    root.current?.setAttribute("aria-valuetext", formatDuration(time))
  }, [isCurrent, duration])

  useEffect(() => {
    showPosition()
    if (!isCurrent || !isPlaying) {
      return
    }
    let frame = requestAnimationFrame(function update() {
      showPosition()
      frame = requestAnimationFrame(update)
    })
    return () => cancelAnimationFrame(frame)
  }, [isCurrent, isPlaying, showPosition])

  useEffect(
    () => (isCurrent ? onSeeked(showPosition) : undefined),
    [isCurrent, showPosition],
  )

  const playFrom = (seconds: number) => {
    const from = Math.min(Math.max(seconds, 0), duration)
    if (isCurrent) {
      seek(from)
    } else {
      void playSong(song, queue === undefined ? { from } : { queue, from })
    }
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (duration > 0 && e.button === 0) {
      const { left, width } = e.currentTarget.getBoundingClientRect()
      playFrom(((e.clientX - left) / width) * duration)
    }
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -KEY_STEP, ArrowRight: KEY_STEP }[e.key]
    if (step !== undefined && duration > 0) {
      e.preventDefault()
      playFrom((isCurrent ? getCurrentTime() : 0) + step)
    }
  }

  return (
    <div
      ref={root}
      role="slider"
      tabIndex={0}
      aria-label={localized.position}
      aria-valuemin={0}
      aria-valuemax={Math.floor(duration)}
      aria-valuenow={0}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      className={cn(
        "relative cursor-pointer overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <canvas
        ref={base}
        className={cn(
          "absolute inset-0 size-full transition-opacity duration-300",
          isCurrent ? "opacity-35" : "opacity-80",
        )}
      />
      <canvas
        ref={played}
        className={cn("absolute inset-0 size-full", !isCurrent && "hidden")}
      />
      <div
        ref={playhead}
        className={cn(
          "absolute inset-y-0 w-px bg-foreground",
          !isCurrent && "hidden",
        )}
      />
    </div>
  )
}
