import { LOGO_LETTERS } from "./logoLetters"

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      role="img"
      aria-label="signal"
      viewBox="16 0 449 120"
      fill="none"
      className={className}
    >
      <path d={LOGO_LETTERS} fill="currentColor" />
      <circle
        cx="68.5"
        cy="60.5"
        r="44.5"
        stroke="currentColor"
        strokeWidth="10"
      />
      <circle cx="47.3228" cy="73.019" r="7.32278" fill="currentColor" />
      <circle cx="68.4241" cy="81.7785" r="7.32278" fill="currentColor" />
      <ellipse
        cx="89.9874"
        cy="73.019"
        rx="7.88608"
        ry="7.32278"
        fill="currentColor"
      />
    </svg>
  )
}
