import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/shared/lib/utils";

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
}) {
  const variants = {
    primary:
      "bg-phosphor text-term-ink font-semibold shadow-sm shadow-emerald-950/60 hover:bg-phosphor-bright active:bg-phosphor-deep focus-visible:ring-phosphor",
    secondary:
      "border border-term-border bg-term-elevated text-term-text hover:border-term-control hover:bg-term-control/60 hover:text-term-bright active:bg-term-control focus-visible:ring-phosphor",
    outline:
      "border border-term-control bg-transparent text-term-text hover:border-phosphor/60 hover:bg-term-elevated/80 hover:text-term-bright active:bg-term-elevated focus-visible:ring-phosphor",
    danger:
      "bg-red-600/90 text-white hover:bg-red-500 active:bg-red-700 focus-visible:ring-red-500",
    ghost:
      "bg-transparent text-term-silver hover:bg-term-elevated/80 hover:text-term-bright active:bg-term-elevated focus-visible:ring-phosphor",
  };

  const sizes = {
    sm: "px-2.5 py-1.5 text-xs",
    md: "px-3.5 py-2 text-sm",
    lg: "px-5 py-2.5 text-sm",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-mono font-medium tracking-tight transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-term-bg disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-lg border border-term-border bg-term-surface p-5 text-term-text",
        className
      )}
      {...props}
    />
  );
}

export function Badge({
  className,
  variant = "default",
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "success" | "warning" | "danger" | "info";
}) {
  const variants = {
    default: "border-term-control bg-term-elevated/90 text-term-silver",
    success: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
    warning: "border-yellow-400/35 bg-yellow-400/10 text-yellow-300",
    danger: "border-red-500/35 bg-red-500/10 text-red-300",
    info: "border-teal-400/35 bg-teal-400/10 text-teal-300",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded border px-2 py-0.5 font-mono text-xs font-medium leading-4",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-md border border-term-control bg-term-void px-3 py-2 text-sm text-term-bright placeholder:text-term-muted transition-colors duration-150 hover:border-phosphor/40 focus:border-phosphor focus:outline-none focus:ring-1 focus:ring-phosphor disabled:cursor-not-allowed disabled:border-term-border disabled:bg-term-surface disabled:text-term-muted",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-md border border-term-control bg-term-void px-3 py-2 text-sm text-term-bright placeholder:text-term-muted transition-colors duration-150 hover:border-phosphor/40 focus:border-phosphor focus:outline-none focus:ring-1 focus:ring-phosphor disabled:cursor-not-allowed disabled:border-term-border disabled:bg-term-surface disabled:text-term-muted",
        className
      )}
      {...props}
    />
  );
}
