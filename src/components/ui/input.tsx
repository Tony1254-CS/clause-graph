import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex min-h-[44px] w-full rounded-[14px] border-2 border-[#111111] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#111111] transition-colors file:border-0 file:bg-transparent file:text-sm file:font-semibold placeholder:text-[#4A4A4A]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7A4B] disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
