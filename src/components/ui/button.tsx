import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "danger" | "success";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, children, disabled, ...props }, ref) => {
    const variants = {
      primary: "bg-primary text-primary-foreground shadow-glow hover:brightness-110",
      secondary: "bg-secondary text-foreground hover:bg-secondary/80 border border-border",
      ghost: "text-muted-foreground hover:text-foreground hover:bg-white/5",
      outline: "border border-border bg-transparent text-foreground hover:border-primary/60 hover:bg-primary/5",
      danger: "bg-danger text-white hover:brightness-110",
      success: "bg-success text-slate-950 hover:brightness-110"
    };
    const sizes = {
      sm: "h-9 px-3 text-xs rounded-md",
      md: "h-11 px-5 text-sm rounded-lg",
      lg: "h-13 px-7 text-base rounded-lg min-h-12",
      icon: "h-10 w-10 rounded-lg"
    };
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70",
          variants[variant],
          sizes[size],
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
