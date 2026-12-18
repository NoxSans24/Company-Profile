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
    "bg-crimson text-white hover:bg-crimson-hover active:bg-[#9E1211] disabled:opacity-50",
  secondary:
    "bg-petrol text-white hover:bg-petrol-dark active:bg-[#173B47] disabled:opacity-50",
  outline:
    "border border-petrol text-petrol bg-surface hover:bg-seafoam-soft active:bg-seafoam-light disabled:opacity-50",
  ghost:
    "text-petrol hover:bg-seafoam-soft active:bg-seafoam-light disabled:opacity-50",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  default: "min-h-11 px-5 py-2.5 text-sm",
  sm: "min-h-11 px-4 py-2 text-xs",
  lg: "min-h-12 px-6 py-3 text-sm",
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
          "inline-flex items-center justify-center gap-2 rounded font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson",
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
