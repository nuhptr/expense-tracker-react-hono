/**
 * @fileoverview Store inti dan utilitas transisi state pengeluaran untuk ViewModel berbasis Nanostores.
 */

import { map, type MapStore } from "nanostores"

import type { ExpenseViewState } from "@models/expense.model"

/** State inti pengeluaran sebelum nilai ringkasan total dihitung secara reaktif. */
export type ExpenseCoreState = Omit<ExpenseViewState, "totalSpent" | "formattedTotalSpent">

/** Keadaan awal state inti pengeluaran saat aplikasi dimuat atau sesi direset. */
export const INITIAL_EXPENSE_CORE_STATE: ExpenseCoreState = {
   expenses: [],
   isLoading: false,
   isCreatingExpense: false,
   deletingExpenseIdentifier: null,
   errorMessage: null,
}

/** Membuat store inti pengeluaran yang dapat diamati oleh komponen melalui Nanostores. */
export function createExpenseCoreStore(): MapStore<ExpenseCoreState> {
   return map<ExpenseCoreState>(INITIAL_EXPENSE_CORE_STATE)
}

/** Menggabungkan pembaruan parsial ke dalam store inti secara imutabel. */
export function transitionExpenseCoreState(
   expenseCoreStore: MapStore<ExpenseCoreState>,
   partialState: Partial<ExpenseCoreState>
): void {
   expenseCoreStore.set({ ...expenseCoreStore.get(), ...partialState })
}

/** Mengubah instance Error atau nilai tak dikenal menjadi pesan yang dapat ditampilkan. */
export function resolveExpenseErrorMessage(caughtError: unknown, fallbackMessage: string): string {
   return caughtError instanceof Error ? caughtError.message : fallbackMessage
}
