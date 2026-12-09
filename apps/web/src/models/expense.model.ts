/**
 * @fileoverview Kontrak domain pengeluaran bersama, model state presentasi frontend, dan antarmuka gateway tersegregasi.
 */

import {
   createExpenseSchema,
   expenseSchema,
   type CreateExpenseInput,
   type Expense,
   type ExpenseCollectionResponse,
   type ExpenseMutationResponse,
} from "@expense-tracker/server/models"

export {
   createExpenseSchema,
   expenseSchema,
   type CreateExpenseInput,
   type Expense,
   type ExpenseCollectionResponse,
   type ExpenseMutationResponse,
}

/**
 * Merepresentasikan state presentasi imutabel yang diekspos oleh ViewModel pengeluaran ke tampilan React.
 */
export interface ExpenseViewState {
   readonly expenses: readonly Expense[]
   readonly totalSpent: number
   readonly formattedTotalSpent: string
   readonly isLoading: boolean
   readonly isCreatingExpense: boolean
   readonly deletingExpenseIdentifier: number | null
   readonly errorMessage: string | null
}

/**
 * Kontrak gateway hanya-baca tersegregasi untuk mengambil data pengeluaran dari sumber data.
 */
export interface ExpenseReadGateway {
   /**
    * Mengambil seluruh catatan pengeluaran yang tersedia dari sumber data backend.
    */
   fetchExpenses(): Promise<readonly Expense[]>
}

/**
 * Kontrak gateway tulis tersegregasi untuk membuat dan menghapus catatan pengeluaran.
 */
export interface ExpenseWriteGateway {
   /**
    * Menyimpan catatan pengeluaran baru dan mengembalikan entitas yang dibuat.
    */
   createExpense(payload: CreateExpenseInput): Promise<Expense>

   /**
    * Menghapus catatan pengeluaran berdasarkan pengenal uniknya dan mengembalikan entitas yang dihapus.
    */
   deleteExpense(expenseIdentifier: number): Promise<Expense>
}

/**
 * Kontrak gateway pengeluaran gabungan yang tersusun dari antarmuka baca dan tulis untuk inversi dependensi ViewModel.
 */
export interface ExpenseGateway extends ExpenseReadGateway, ExpenseWriteGateway {}
