/**
 * @fileoverview Primitif kontainer kartu yang dapat dikomposisikan sesuai Prinsip Terbuka/Tertutup (OCP).
 */

import type { ComponentProps } from "react"

import { mergeClassNames } from "@lib/class-names"

/**
 * Kontainer permukaan kartu utama yang menyediakan batas tepi, elevasi, dan jarak vertikal.
 */
function Card({ className, ...containerProperties }: ComponentProps<"div">) {
   return (
      <div
         data-slot="card"
         className={mergeClassNames(
            "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm",
            className
         )}
         {...containerProperties}
      />
   )
}

/**
 * Wilayah tata letak kepala di dalam {@link Card} yang mendukung slot judul, deskripsi, dan aksi opsional.
 */
function CardHeader({ className, ...containerProperties }: ComponentProps<"div">) {
   return (
      <div
         data-slot="card-header"
         className={mergeClassNames(
            "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
            className
         )}
         {...containerProperties}
      />
   )
}

/**
 * Slot teks judul utama yang ditampilkan di dalam {@link CardHeader}.
 */
function CardTitle({ className, ...containerProperties }: ComponentProps<"div">) {
   return (
      <div
         data-slot="card-title"
         className={mergeClassNames("leading-none font-semibold", className)}
         {...containerProperties}
      />
   )
}

/**
 * Slot teks sekunder pendukung yang ditampilkan di bawah {@link CardTitle}.
 */
function CardDescription({ className, ...containerProperties }: ComponentProps<"div">) {
   return (
      <div
         data-slot="card-description"
         className={mergeClassNames("text-muted-foreground text-sm", className)}
         {...containerProperties}
      />
   )
}

/**
 * Slot aksi rata kanan yang diposisikan di dalam {@link CardHeader}.
 */
function CardAction({ className, ...containerProperties }: ComponentProps<"div">) {
   return (
      <div
         data-slot="card-action"
         className={mergeClassNames(
            "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
            className
         )}
         {...containerProperties}
      />
   )
}

/**
 * Pembungkus konten isi utama dengan padding yang konsisten di dalam {@link Card}.
 */
function CardContent({ className, ...containerProperties }: ComponentProps<"div">) {
   return (
      <div
         data-slot="card-content"
         className={mergeClassNames("px-6", className)}
         {...containerProperties}
      />
   )
}

/**
 * Baris footer bawah di dalam {@link Card} untuk aksi ringkasan atau metadata.
 */
function CardFooter({ className, ...containerProperties }: ComponentProps<"div">) {
   return (
      <div
         data-slot="card-footer"
         className={mergeClassNames("flex items-center px-6 [.border-t]:pt-6", className)}
         {...containerProperties}
      />
   )
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent }
