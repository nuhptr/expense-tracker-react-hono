/**
 * Model data pengeluaran: tipe domain dan DTO respons yang diturunkan dari skema validasi Zod.
 * Digunakan oleh backend dan frontend melalui `@expense-tracker/server/models` sehingga konsumen
 * dapat bergantung pada bentuk data tanpa mengimpor implementasi validasi.
 */

import { z as zod } from "zod"

import type { createExpenseSchema, expenseSchema } from "./expense.schema"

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
