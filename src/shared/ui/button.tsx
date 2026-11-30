import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-mono font-medium tracking-tight transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground font-semibold shadow-sm shadow-emerald-950/60 hover:bg-phosphor-bright active:bg-phosphor-deep",
        secondary:
          "border border-term-border bg-secondary text-secondary-foreground hover:border-term-control hover:bg-term-control/60 hover:text-term-bright active:bg-term-control",
        outline:
          "border border-input bg-transparent text-term-text hover:border-primary/60 hover:bg-accent/80 hover:text-accent-foreground active:bg-accent",
        destructive:
          "bg-red-600/90 text-destructive-foreground hover:bg-red-500 active:bg-red-700 focus-visible:ring-red-500",
        ghost:
          "bg-transparent text-term-silver hover:bg-accent/80 hover:text-accent-foreground active:bg-accent",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "px-3.5 py-2 text-sm",
        sm: "px-2.5 py-1.5 text-xs",
        lg: "px-5 py-2.5 text-sm",
        icon: "h-9 w-9 text-sm",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), className)}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
