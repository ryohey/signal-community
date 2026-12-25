import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

export const fieldClassName =
  "w-full min-w-0 rounded-md border bg-transparent px-3 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50 md:text-sm"

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      className={cn(fieldClassName, "h-9", className)}
      {...props}
    />
  )
}
