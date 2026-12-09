/**
 * Skema validasi Zod yang aman untuk browser serta kontrak DTO API/domain yang bersifat immutable untuk pengeluaran.
 * Diekspor melalui `@expense-tracker/server/models` bagi konsumen backend maupun frontend.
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

/**
 * Representasi domain immutable dari item pengeluaran yang telah tersimpan.
 */
export type Expense = Readonly<zod.infer<typeof expenseSchema>>

/**
 * Payload masukan immutable yang dibutuhkan untuk membuat item pengeluaran baru.
 */
export type CreateExpenseInput = Readonly<zod.infer<typeof createExpenseSchema>>

/**
 * Kontrak respons yang dikembalikan saat menampilkan seluruh daftar pengeluaran yang dicatat.
 */
export interface ExpenseCollectionResponse {
   readonly expenses: readonly Expense[]
}

/**
 * Kontrak respons yang dikembalikan saat mengambil satu pengeluaran berdasarkan pengenal.
 */
export interface ExpenseSingleResponse {
   readonly expense: Expense
}

/**
 * Kontrak respons yang dikembalikan setelah membuat atau menghapus catatan pengeluaran.
 */
export interface ExpenseMutationResponse {
   readonly message: string
   readonly expense: Expense
}

/**
 * Kontrak respons yang dikembalikan oleh endpoint pemeriksaan kesehatan aplikasi.
 */
export interface HealthCheckResponse {
   readonly message: string
}
