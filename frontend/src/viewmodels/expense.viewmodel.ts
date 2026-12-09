/**
 * @fileoverview Pengelolaan state presentasi pengeluaran berbasis Nanostores dan factory ViewModel.
 */

import { computed, type ReadableAtom } from "nanostores"

import { calculateTotalSpent, formatCurrencyAmount } from "@lib/expense-formatters"
import type { CreateExpenseInput, ExpenseGateway, ExpenseViewState } from "@models/expense.model"
import {
   INITIAL_EXPENSE_CORE_STATE,
   createExpenseCoreStore,
   resolveExpenseErrorMessage,
   transitionExpenseCoreState,
} from "./expense-state"

/** Mengoordinasikan pemuatan, pembuatan, penghapusan, dan ringkasan pengeluaran secara reaktif. */
export class ExpenseViewModel {
   private readonly expenseGateway: ExpenseGateway
   private latestLoadSequence = 0
   private readonly coreStore = createExpenseCoreStore()

   /** Store hanya-baca turunan yang menghitung total pengeluaran terformat secara otomatis. */
   public readonly stateStore: ReadableAtom<ExpenseViewState> = computed(
      this.coreStore,
      (coreState): ExpenseViewState => {
         const totalSpent = calculateTotalSpent(coreState.expenses)
         return { ...coreState, totalSpent, formattedTotalSpent: formatCurrencyAmount(totalSpent) }
      }
   )

   /** Menginisialisasi ViewModel dengan dependensi {@link ExpenseGateway} yang diinjeksikan. */
   public constructor(expenseGateway: ExpenseGateway) {
      this.expenseGateway = expenseGateway
   }

   /** Mengambil data pengeluaran dari gateway dan memperbarui store sambil mencegah respons usang. */
   public loadExpenses = async (shouldCommitState: () => boolean = () => true): Promise<void> => {
      const currentLoadSequence = ++this.latestLoadSequence
      const isStaleResponse = (): boolean =>
         !shouldCommitState() || currentLoadSequence !== this.latestLoadSequence
      transitionExpenseCoreState(this.coreStore, { isLoading: true, errorMessage: null })

      try {
         const loadedExpenses = await this.expenseGateway.fetchExpenses()
         if (isStaleResponse()) return

         transitionExpenseCoreState(this.coreStore, {
            expenses: loadedExpenses,
            isLoading: false,
            errorMessage: null,
         })
      } catch (caughtError: unknown) {
         if (isStaleResponse()) return

         transitionExpenseCoreState(this.coreStore, {
            isLoading: false,
            errorMessage: resolveExpenseErrorMessage(
               caughtError,
               "Unable to load expenses at this time."
            ),
         })
      }
   }

   /** Menyimpan pengeluaran baru melalui gateway lalu menambahkannya ke daftar di store, mengembalikan status sukses. */
   public createExpense = async (expenseInput: CreateExpenseInput): Promise<boolean> => {
      transitionExpenseCoreState(this.coreStore, { isCreatingExpense: true, errorMessage: null })
      try {
         const createdExpense = await this.expenseGateway.createExpense(expenseInput)
         transitionExpenseCoreState(this.coreStore, {
            expenses: [...this.coreStore.get().expenses, createdExpense],
            isCreatingExpense: false,
            errorMessage: null,
         })

         return true
      } catch (caughtError: unknown) {
         transitionExpenseCoreState(this.coreStore, {
            isCreatingExpense: false,
            errorMessage: resolveExpenseErrorMessage(caughtError, "Unable to add the expense."),
         })

         return false
      }
   }

   /** Menghapus pengeluaran tertentu berdasarkan pengenal lalu memperbarui daftar di store. */
   public removeExpense = async (expenseIdentifier: number): Promise<void> => {
      transitionExpenseCoreState(this.coreStore, {
         deletingExpenseIdentifier: expenseIdentifier,
         errorMessage: null,
      })
      try {
         await this.expenseGateway.deleteExpense(expenseIdentifier)
         const remainingExpenses = this.coreStore
            .get()
            .expenses.filter((expense) => expense.id !== expenseIdentifier)
         transitionExpenseCoreState(this.coreStore, {
            expenses: remainingExpenses,
            deletingExpenseIdentifier: null,
            errorMessage: null,
         })
      } catch (caughtError: unknown) {
         transitionExpenseCoreState(this.coreStore, {
            deletingExpenseIdentifier: null,
            errorMessage: resolveExpenseErrorMessage(
               caughtError,
               "Unable to delete the selected expense."
            ),
         })
      }
   }

   /** Mengembalikan state pengeluaran ke kondisi awal dan membatalkan permintaan muat yang tertunda. */
   public resetExpenses = (): void => {
      this.latestLoadSequence += 1
      this.coreStore.set(INITIAL_EXPENSE_CORE_STATE)
   }
}

/** Fungsi factory yang membuat instance {@link ExpenseViewModel} terkonfigurasi untuk akar komposisi. */
export function createExpenseViewModel(expenseGateway: ExpenseGateway): ExpenseViewModel {
   return new ExpenseViewModel(expenseGateway)
}
