"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type SheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}

export function Sheet({ open, onOpenChange, children }: SheetProps) {
  return (
    <div data-slot="sheet-root" aria-hidden={!open} className={cn(open ? "block" : "hidden")}> 
      {/* Overlay */}
      <div
        className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[1px]"
        onClick={() => onOpenChange(false)}
      />
      {children}
    </div>
  )
}

type SheetContentProps = React.ComponentProps<"div"> & {
  side?: "right" | "left" | "bottom"
}

export function SheetContent({ side = "right", className, children, ...props }: SheetContentProps) {
  const sideClasses =
    side === "right"
      ? "right-0 top-0 h-dvh w-full max-w-[520px]"
      : side === "left"
      ? "left-0 top-0 h-dvh w-full max-w-[520px]"
      : "inset-x-0 bottom-0 w-full max-h-[85dvh]"

  return (
    <div
      role="dialog"
      aria-modal
      className={cn(
        "fixed z-[61] bg-white shadow-xl border border-gray-200",
        "rounded-none md:rounded-l-2xl",
        "animate-in slide-in-from-right md:duration-300",
        sideClasses,
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("px-5 py-4 border-b border-gray-200", className)} {...props} />
}

export function SheetTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 className={cn("text-lg font-semibold text-gray-900", className)} {...props} />
}

export function SheetDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("text-sm text-gray-600", className)} {...props} />
}

export function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("p-5 overflow-y-auto h-[calc(100dvh-64px)]", className)} {...props} />
}

export function SheetClose({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-md border border-gray-300 bg-white px-3 text-sm",
        "hover:bg-gray-50",
        className
      )}
      onClick={onClick}
    >
      Close
    </button>
  )
}

export default Sheet


