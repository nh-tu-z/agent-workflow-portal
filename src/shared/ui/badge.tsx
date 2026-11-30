import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded border px-2 py-0.5 font-mono text-xs font-medium leading-4",
  {
    variants: {
      variant: {
        default: "border-term-control bg-term-elevated/90 text-term-silver",
        success: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
        warning: "border-yellow-400/35 bg-yellow-400/10 text-yellow-300",
        danger: "border-red-500/35 bg-red-500/10 text-red-300",
        info: "border-teal-400/35 bg-teal-400/10 text-teal-300",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
