import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium uppercase tracking-[0.12em]",
  {
    variants: {
      variant: {
        default: "border-amber-200/30 bg-amber-200/10 text-amber-100",
        success: "border-emerald-300/30 bg-emerald-300/10 text-emerald-100",
        warning: "border-orange-300/30 bg-orange-300/10 text-orange-100",
        danger: "border-red-300/30 bg-red-300/10 text-red-100",
        muted: "border-white/10 bg-white/5 text-stone-300"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
