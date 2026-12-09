/**
 * Titik masuk model domain server yang menggabungkan skema validasi, kontrak tipe/DTO, dan kontrak repositori/layanan SOLID asinkron.
 */

import type { CreateExpenseInput, Expense } from "./expense.types"

export { createExpenseSchema, expenseIdentifierSchema, expenseSchema } from "./expense.schema"
export type {
   CreateExpenseInput,
   Expense,
   ExpenseCollectionResponse,
   ExpenseMutationResponse,
   ExpenseSingleResponse,
   HealthCheckResponse,
} from "./expense.types"

/**
 * Kontrak persistensi hanya-baca terpisah untuk kueri catatan pengeluaran milik pengguna tertentu (ISP).
 */
export interface ExpenseReader {
   /** Mengambil seluruh catatan pengeluaran milik pengguna tertentu. */
   findAllByUser(userIdentifier: string): Promise<readonly Expense[]>

   /** Mengambil satu catatan pengeluaran milik pengguna berdasarkan pengenal, atau undefined jika tidak ada. */
   findByIdentifier(expenseIdentifier: number, userIdentifier: string): Promise<Expense | undefined>
}

/**
 * Kontrak persistensi hanya-tulis terpisah untuk memodifikasi catatan pengeluaran milik pengguna tertentu (ISP).
 */
export interface ExpenseWriter {
   /** Menyimpan catatan pengeluaran baru milik pengguna dan mengembalikan entitas tersimpan. */
   create(createExpenseInput: CreateExpenseInput, userIdentifier: string): Promise<Expense>

   /** Menghapus catatan pengeluaran milik pengguna berdasarkan pengenal dan mengembalikannya, atau undefined jika tidak ada. */
   deleteByIdentifier(
      expenseIdentifier: number,
      userIdentifier: string
   ): Promise<Expense | undefined>
}

/**
 * Abstraksi persistensi terpadu yang menggabungkan kemampuan baca dan tulis pengeluaran (DIP/LSP).
 */
export interface ExpenseRepository extends ExpenseReader, ExpenseWriter {}

/**
 * Kontrak layanan bisnis asinkron yang mengenkapsulasi kasus penggunaan aplikasi pengeluaran per pengguna (DIP).
 */
export interface ExpenseService {
   /** Mengembalikan seluruh pengeluaran milik pengguna yang tercatat di dalam sistem. */
   listExpenses(userIdentifier: string): Promise<readonly Expense[]>

   /** Mengambil satu pengeluaran milik pengguna berdasarkan pengenal numerik, atau undefined jika tidak ditemukan. */
   getExpenseByIdentifier(
      expenseIdentifier: number,
      userIdentifier: string
   ): Promise<Expense | undefined>

   /** Memvalidasi, menormalisasi, dan menyimpan catatan pengeluaran baru milik pengguna. */
   createExpense(createExpenseInput: CreateExpenseInput, userIdentifier: string): Promise<Expense>

   /** Menghapus pengeluaran milik pengguna berdasarkan pengenal numerik dan mengembalikannya, atau undefined jika tidak ditemukan. */
   deleteExpenseByIdentifier(
      expenseIdentifier: number,
      userIdentifier: string
   ): Promise<Expense | undefined>
}
