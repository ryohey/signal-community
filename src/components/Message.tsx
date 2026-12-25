import type { ReactNode } from "react"

/** Takes the place of a page that has nothing to show */
export function Message({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col items-start gap-4 py-16">
      <h1 className="max-w-xl text-balance font-semibold text-2xl">{title}</h1>
      {description !== undefined && (
        <p className="text-muted-foreground">{description}</p>
      )}
      {children}
    </div>
  )
}
