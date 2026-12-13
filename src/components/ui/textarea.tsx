import * as React from "react";

import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[96px] w-full rounded-[16px] border border-transparent bg-[#EEEBE5] px-4 py-3 text-base text-[#082738] transition-colors placeholder:text-[#082738]/55 focus-visible:border-[#082738] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082738] disabled:cursor-not-allowed disabled:opacity-50",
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
