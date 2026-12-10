import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-[#111111] text-sm font-semibold cursor-pointer transition-transform duration-150 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7A4B] focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#111111] text-white hover:bg-[#0B7A4B] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#111111]",
        destructive:
          "bg-[#D9391E] text-white hover:opacity-90 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#111111]",
        outline:
          "bg-[#FFFFFF] text-[#111111] hover:bg-[#FFF08A] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#111111]",
        secondary:
          "bg-[#FBF6E6] text-[#111111] hover:bg-[#8FE3B8] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#111111]",
        ghost:
          "border-transparent hover:border-[#111111] hover:bg-[#FBF6E6] text-[#111111]",
        link:
          "border-transparent text-[#0B7A4B] underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-[42px] px-5 py-2",
        sm: "min-h-[38px] px-4 py-1.5 text-xs",
        lg: "min-h-[48px] px-7 py-3",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
