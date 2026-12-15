import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082738] disabled:pointer-events-none disabled:opacity-45 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#082738] text-[#FDF8EC] hover:opacity-90",
        destructive:
          "bg-[#082738] text-[#FDF8EC] hover:opacity-90",
        outline:
          "border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738] hover:bg-[#EEEBE5] hover:border-[#082738]",
        secondary:
          "bg-[#C7E3DE] text-[#082738] hover:bg-[#BDE1F5]",
        ghost:
          "bg-transparent text-[#082738] hover:bg-[#EEEBE5]",
        link:
          "text-[#082738] underline underline-offset-4 hover:opacity-75",
      },
      size: {
        default: "min-h-[44px] px-6 py-2",
        sm: "min-h-[40px] px-4 py-1.5 text-sm",
        lg: "min-h-[48px] px-7 py-3 text-base",
        icon: "h-12 w-12",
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
