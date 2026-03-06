import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bay-blue focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ring-offset-bay-bg",
  {
    variants: {
      variant: {
        default: "bg-bay-navy text-white hover:bg-[#0b1738]",
        outline: "border border-bay-line bg-white text-bay-text hover:bg-[#fbfcfd]",
        ghost: "text-bay-body hover:bg-bay-lineSoft",
        subtle: "bg-bay-blue text-white hover:bg-[#0f86cb]"
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-8"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return <button className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
