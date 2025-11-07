import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  // Normalize controlled values to avoid undefined ➝ uncontrolled transitions
  const normalizedProps = React.useMemo(() => {
    const rest = { ...props } as Record<string, unknown>
    if (Object.prototype.hasOwnProperty.call(rest, "value")) {
      // For controlled inputs, ensure value is never undefined/null
      // Keep empty string for number/text so the field can be cleared
      // Numbers can still pass as numbers
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const v = (rest as any).value
      ;(rest as any).value = v ?? ""
    }
    if (Object.prototype.hasOwnProperty.call(rest, "defaultValue")) {
      // Ensure defaultValue is not undefined
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const dv = (rest as any).defaultValue
      ;(rest as any).defaultValue = dv ?? ""
    }
    return rest
  }, [props])

  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      {...(normalizedProps as React.ComponentProps<"input">)}
    />
  )
}

export { Input }
