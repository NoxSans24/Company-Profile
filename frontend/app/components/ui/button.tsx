import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "~/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
  asChild?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-crimson text-white shadow-xs hover:bg-crimson-hover active:bg-[#9E1211] disabled:opacity-50",
  secondary:
    "bg-ask-ink text-white shadow-xs hover:bg-petrol-dark active:bg-petrol disabled:opacity-50",
  outline:
    "border border-[#DDD4CF] bg-surface text-ask-ink hover:border-petrol hover:bg-seafoam-soft/60 disabled:opacity-50",
  ghost:
    "text-ask-ink hover:bg-seafoam-soft/70 active:bg-seafoam-light disabled:opacity-50",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  default: "min-h-11 px-5 py-2.5 text-xs uppercase tracking-wider",
  sm: "min-h-10 px-4 py-2 text-xs",
  lg: "min-h-12 px-6 py-3 text-xs uppercase tracking-wider",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "primary", size = "default", asChild = false, ...props },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full font-display font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-petrol ask-press",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
