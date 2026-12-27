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
import { layoutNotes } from "./layoutNotes"
import { notesQuery } from "./notes"
import {
  getCurrentTime,
  onSeeked,
  playSong,
  seek,
  usePlayback,
} from "./playback"
import type { SongNotes } from "./readNotes"

const drawNotes = (
  canvas: HTMLCanvasElement,
  notes: SongNotes,
  { width, height }: { width: number; height: number },
) => {
  const ratio = window.devicePixelRatio
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  const context = canvas.getContext("2d")
  if (context === null) {
    return
  }
  context.scale(ratio, ratio)

  for (const { color, notes: rects } of layoutNotes(notes, { width, height })) {
    context.fillStyle = color
    context.beginPath()
    for (const { x, y, width, height, radius } of rects) {
      context.roundRect(x, y, width, height, radius)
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
