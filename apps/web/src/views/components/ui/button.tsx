/**
 * @fileoverview Primitif tombol pakai-ulang yang dibangun dengan class-variance-authority dan komposisi Radix Slot.
 */

import type { ComponentProps } from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva as createVariantClasses, type VariantProps } from "class-variance-authority"

import { mergeClassNames } from "@lib/class-names"

/**
 * Generator varian kelas yang mendefinisikan gaya visual dan ukuran untuk {@link Button}.
 */
const buttonVariants = createVariantClasses(
   "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
   {
      variants: {
         variant: {
            default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
            destructive:
               "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
            outline:
               "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
            secondary: "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
            ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
            link: "text-primary underline-offset-4 hover:underline",
         },
         size: {
            default: "h-9 px-4 py-2 has-[>svg]:px-3",
            sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
            lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
            icon: "size-9",
         },
      },
      defaultVariants: {
         variant: "default",
         size: "default",
      },
   }
)

/**
 * Properti komponen yang diterima oleh {@link Button}, mendukung rendering polimorfik melalui slot.
 */
export type ButtonProperties = ComponentProps<"button"> &
   VariantProps<typeof buttonVariants> & {
      readonly asChild?: boolean
   }

/**
 * Primitif tombol interaktif yang mendukung variasi gaya dan polimorfisme Radix Slot.
 */
function Button({
   className,
   variant,
   size,
   asChild = false,
   ...buttonProperties
}: ButtonProperties) {
   const ElementComponent = asChild ? Slot : "button"

   return (
      <ElementComponent
         data-slot="button"
         className={mergeClassNames(buttonVariants({ variant, size, className }))}
         {...buttonProperties}
      />
   )
}

export { Button, buttonVariants }
