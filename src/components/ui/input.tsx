import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex min-h-[48px] w-full rounded-[16px] border border-transparent bg-[#EEEBE5] px-4 py-2.5 text-base text-[#082738] transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#082738]/55 focus-visible:border-[#082738] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082738] disabled:cursor-not-allowed disabled:opacity-50",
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
