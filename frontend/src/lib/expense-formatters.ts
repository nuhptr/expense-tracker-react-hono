/**
 * @fileoverview Pembantu perhitungan murni dan pemformatan mata uang untuk presentasi pengeluaran.
 */

import type { Expense } from "@models/expense.model"

const CURRENCY_FORMATTER = new Intl.NumberFormat("id-ID", {
   style: "currency",
   currency: "IDR",
   maximumFractionDigits: 0,
})

/**
 * Menghitung jumlah kumulatif nominal dari koleksi pengeluaran yang bersifat hanya-baca.
 */
export function calculateTotalSpent(expenses: readonly Expense[]): number {
   return expenses.reduce((runningTotal, currentExpense) => runningTotal + currentExpense.amount, 0)
}

/**
 * Memformat angka nominal pengeluaran menjadi string mata uang IDR bulat untuk ditampilkan.
 */
export function formatCurrencyAmount(amount: number): string {
   return CURRENCY_FORMATTER.format(amount)
}
