import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-extrabold tracking-tight transition-all active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black disabled:pointer-events-none disabled:opacity-50 border-2 border-black",
  {
    variants: {
      variant: {
        default:
          "bg-[#facc15] text-black shadow-[4px_4px_0px_0px_#000] hover:bg-[#e6b800] dark:shadow-[4px_4px_0px_0px_#fff]",
        destructive:
          "bg-[#ef4444] text-white shadow-[4px_4px_0px_0px_#000] hover:bg-[#dc2626] dark:shadow-[4px_4px_0px_0px_#fff]",
        outline:
          "bg-white text-black shadow-[4px_4px_0px_0px_#000] hover:bg-[#f5f0eb] dark:bg-[#2a2a2a] dark:text-white dark:shadow-[4px_4px_0px_0px_#fff] dark:hover:bg-[#333]",
        secondary:
          "bg-[#8b5cf6] text-white shadow-[4px_4px_0px_0px_#000] hover:bg-[#7c3aed] dark:shadow-[4px_4px_0px_0px_#fff]",
        ghost:
          "border-transparent bg-transparent shadow-none hover:bg-black/5 dark:hover:bg-white/10",
        link:
          "border-transparent bg-transparent shadow-none underline-offset-4 hover:underline text-black dark:text-white",
      },
      size: {
        default: "h-11 px-5 py-2",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-7 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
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
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

