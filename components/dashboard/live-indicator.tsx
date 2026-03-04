"use client"

import { cn } from "@/lib/utils"

export function LiveIndicator({ className }: { className?: string }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-2 rounded-full bg-success/8 px-3 py-1 border border-success/15",
      className
    )}>
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
        <span className="relative inline-flex size-2 rounded-full bg-success shadow-lg shadow-success/30" />
      </span>
      <span className="text-[11px] font-semibold text-success tracking-wide uppercase">Live</span>
    </span>
  )
}
