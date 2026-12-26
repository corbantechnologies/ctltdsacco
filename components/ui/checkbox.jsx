"use client"

// Shown as an on/off switch everywhere (user rule 2026-12-26). Same API as
// before (checked, onCheckedChange, disabled), so existing callers keep working.
import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"

import { cn } from "@/lib/utils"

function Checkbox({
  className,
  ...props
}) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer group relative inline-flex !h-5 !w-9 shrink-0 cursor-pointer items-center rounded-full bg-stone-300 transition-colors outline-none data-[state=checked]:bg-primary data-[state=indeterminate]:bg-primary/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:ring-2 aria-invalid:ring-destructive/40 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform group-data-[state=checked]:translate-x-4 group-data-[state=indeterminate]:translate-x-2" />
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox }
