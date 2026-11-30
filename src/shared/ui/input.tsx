import * as React from "react";
import { cn } from "@/shared/lib/utils";

const fieldClass =
  "w-full rounded-md border border-input bg-term-void px-3 py-2 text-sm text-term-bright placeholder:text-muted-foreground transition-colors duration-150 hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:border-border disabled:bg-card disabled:text-muted-foreground";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input type={type} ref={ref} className={cn(fieldClass, className)} {...props} />
  )
);
Input.displayName = "Input";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn(fieldClass, className)} {...props} />
  )
);
Textarea.displayName = "Textarea";

export { Input, Textarea, fieldClass };
