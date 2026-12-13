import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors focus:outline-2 focus:outline-offset-2 focus:outline-[#082738]",
  {
    variants: {
      variant: {
        default: "bg-[#C7E3DE] text-[#082738]",
        secondary: "bg-[#F4E5C3] text-[#082738]",
        destructive: "bg-[#082738] text-[#FDF8EC]",
        outline: "border border-[#DEDBD1] bg-transparent text-[#082738]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
