import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#173B70] text-white",
        secondary: "border-transparent bg-[#eaf0f8] text-[#173B70]",
        info: "border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]",
        success: "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]",
        warning: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]",
        destructive: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]",
        outline: "border-[#d7e1ef] text-slate-700 bg-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
