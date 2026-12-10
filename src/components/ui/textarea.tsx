import * as React from "react";

import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-[16px] border-2 border-[#111111] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#4A4A4A]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7A4B] disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
