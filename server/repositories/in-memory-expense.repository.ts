/**
 * Implementasi asinkron dalam memori dari kontrak ExpenseRepository dengan isolasi per pengguna untuk pengujian.
 */

import type { ExpenseRepository } from "@/models/expense.contracts"
import type { CreateExpenseInput, Expense } from "@/models/expense.model"

/** Data awal bawaan pengeluaran yang dimuat saat menginisialisasi repositori dalam memori. */
export const DEFAULT_SEED_EXPENSES: readonly Expense[] = [
   { id: 1, title: "Groceries", amount: 50 },
   { id: 2, title: "Rent", amount: 1200 },
   { id: 3, title: "Utilities", amount: 200 },
   { id: 4, title: "Internet", amount: 60 },
   { id: 5, title: "Transportation", amount: 100 },
]

interface StoredExpenseRecord extends Expense {
   readonly userId: string
}

/** Mengonversi catatan internal kepemilikan pengguna menjadi kontrak domain Expense publik. */
function toPublicExpense(storedRecord: StoredExpenseRecord): Expense {
   return { id: storedRecord.id, title: storedRecord.title, amount: storedRecord.amount }
}

/**
 * Adaptor persistensi dalam memori yang mengimplementasikan ExpenseRepository per pengguna.
 * Dapat digantikan oleh DrizzleExpenseRepository tanpa mengubah layanan atau kontroler (LSP/DIP).
 */
export class InMemoryExpenseRepository implements ExpenseRepository {
   private readonly expenses: StoredExpenseRecord[]
   private nextIdentifier: number

   /** Menginisialisasi repositori dengan data awal pengguna bawaan dan penghitung pengenal monotonik. */
   constructor(
      initialExpenses: readonly Expense[] = DEFAULT_SEED_EXPENSES,
      defaultUserIdentifier = "demo-user"
   ) {
      this.expenses = initialExpenses.map((expense) => ({
         ...expense,
         userId: defaultUserIdentifier,
      }))
      const highestExistingIdentifier = initialExpenses.reduce(
         (maximumIdentifier, expense) =>
            expense.id > maximumIdentifier ? expense.id : maximumIdentifier,
         0
      )
      this.nextIdentifier = highestExistingIdentifier + 1
   }

   /** Mengembalikan salinan seluruh pengeluaran milik pengguna agar state internal terlindungi. */
   public async findAllByUser(userIdentifier: string): Promise<readonly Expense[]> {
      return this.expenses
         .filter((expense) => expense.userId === userIdentifier)
         .map(toPublicExpense)
   }

   /** Mencari pengeluaran milik pengguna berdasarkan pengenal dan mengembalikan salinannya. */
   public async findByIdentifier(
      expenseIdentifier: number,
      userIdentifier: string
   ): Promise<Expense | undefined> {
      const matchedExpense = this.expenses.find(
         (expense) => expense.id === expenseIdentifier && expense.userId === userIdentifier
      )
      return matchedExpense ? toPublicExpense(matchedExpense) : undefined
   }

   /** Menyimpan pengeluaran baru milik pengguna dengan pengenal monotonik. */
   public async create(
      createExpenseInput: CreateExpenseInput,
      userIdentifier: string
   ): Promise<Expense> {
      const createdRecord: StoredExpenseRecord = {
         id: this.nextIdentifier,
         userId: userIdentifier,
         title: createExpenseInput.title,
         amount: createExpenseInput.amount,
      }
      this.nextIdentifier += 1
      this.expenses.push(createdRecord)
      return toPublicExpense(createdRecord)
   }

   /** Menghapus pengeluaran milik pengguna berdasarkan pengenal dan mengembalikan salinan publiknya. */
   public async deleteByIdentifier(
      expenseIdentifier: number,
      userIdentifier: string
   ): Promise<Expense | undefined> {
      const expenseIndex = this.expenses.findIndex(
         (expense) => expense.id === expenseIdentifier && expense.userId === userIdentifier
      )
      if (expenseIndex === -1) {
         return undefined
      }
      const deletedRecord = this.expenses.splice(expenseIndex, 1)[0]
      return deletedRecord ? toPublicExpense(deletedRecord) : undefined
   }
}
