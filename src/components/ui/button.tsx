import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-field)] font-bold transition-[background-color,border-color,color,box-shadow,translate,scale] duration-200 active:scale-[0.98] motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary-ink text-white shadow-[0_1px_2px_rgb(19_38_28/0.12),0_6px_16px_rgb(23_138_67/0.22)] hover:-translate-y-px hover:bg-primary-hover",
        ghost: "border border-line-2 bg-white text-ink hover:border-primary hover:text-primary-ink",
        accent: "bg-accent text-ink hover:bg-accent-hover",
        white: "bg-white text-primary-deep hover:bg-mint",
        outlineWhite: "border border-white/55 bg-transparent text-white hover:bg-white/10",
        link: "min-h-11 px-0 text-primary-ink hover:text-primary-hover",
      },
      size: {
        sm: "min-h-11 px-4 text-[15px]",
        md: "min-h-12 px-[22px] text-base",
        lg: "min-h-14 px-7 text-base",
        icon: "size-11 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
