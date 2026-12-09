/**
 * Kumpulan skema validasi Zod untuk pengeluaran yang aman dikonsumsi browser maupun server.
 * Kontrak tipe dan DTO turunannya berada di `expense.types.ts` dan diekspor ulang bersama skema
 * melalui `@expense-tracker/server/models` bagi konsumen backend maupun frontend.
 */

import { z as zod } from "zod"

/**
 * Skema validasi Zod yang merepresentasikan satu catatan pengeluaran tersimpan.
 * Digunakan untuk memvalidasi entitas pengeluaran lengkap dengan ID bilangan bulat positif, judul terbatas, dan jumlah positif.
 */
export const expenseSchema = zod.object({
   id: zod.number().int().positive().min(1),
   title: zod.string().min(3).max(100),
   amount: zod.number().int().positive(),
})

/**
 * Skema validasi Zod untuk membuat pengeluaran baru tanpa pengenal yang dikirim oleh klien.
 * Digunakan oleh middleware validasi permintaan HTTP dan validasi formulir klien saat pembuatan pengeluaran.
 */
export const createExpenseSchema = expenseSchema.omit({ id: true })

/**
 * Skema validasi Zod untuk mengurai dan memvalidasi parameter rute pengenal pengeluaran.
 * Digunakan saat mengonversi dan memvalidasi pengenal pengeluaran bilangan bulat positif dari parameter URL.
 */
export const expenseIdentifierSchema = zod.object({
   id: zod.coerce.number().int().positive().min(1),
})
