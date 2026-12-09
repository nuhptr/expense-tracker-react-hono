/**
 * @fileoverview Pengelolaan state presentasi pengeluaran berbasis Nanostores dan factory ViewModel.
 */

import { computed, map, type MapStore, type ReadableAtom } from "nanostores"

import { calculateTotalSpent, formatCurrencyAmount } from "@lib/expense-formatters"
import type { ExpenseGateway, ExpenseViewState } from "@models/expense.model"

/** State inti pengeluaran sebelum nilai ringkasan total dihitung secara reaktif oleh Nanostores. */
type ExpenseCoreState = Omit<ExpenseViewState, "totalSpent" | "formattedTotalSpent">

const INITIAL_EXPENSE_CORE_STATE: ExpenseCoreState = {
   expenses: [],
   isLoading: false,
   deletingExpenseIdentifier: null,
   errorMessage: null,
}

/** Mengoordinasikan pemuatan, penghapusan, dan ringkasan pengeluaran menggunakan store Nanostores reaktif. */
export class ExpenseViewModel {
   private readonly expenseGateway: ExpenseGateway
   private latestLoadSequence = 0
   private readonly coreStore: MapStore<ExpenseCoreState> = map<ExpenseCoreState>(
      INITIAL_EXPENSE_CORE_STATE
   )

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

   /** Mengembalikan cuplikan state presentasi pengeluaran terbaru dari store turunan. */
   public getState = (): ExpenseViewState => this.stateStore.get()

   /** Mengambil data pengeluaran dari gateway dan memperbarui store sambil mencegah respons usang. */
   public loadExpenses = async (shouldCommitState: () => boolean = () => true): Promise<void> => {
      const currentLoadSequence = ++this.latestLoadSequence
      this.transitionCoreState({ isLoading: true, errorMessage: null })
      try {
         const loadedExpenses = await this.expenseGateway.fetchExpenses()
         if (!shouldCommitState() || currentLoadSequence !== this.latestLoadSequence) return
         this.transitionCoreState({
            expenses: loadedExpenses,
            isLoading: false,
            errorMessage: null,
         })
      } catch (caughtError: unknown) {
         if (!shouldCommitState() || currentLoadSequence !== this.latestLoadSequence) return
         this.transitionCoreState({
            isLoading: false,
            errorMessage: this.resolveErrorMessage(
               caughtError,
               "Unable to load expenses at this time."
            ),
         })
      }
   }

   /** Menghapus pengeluaran tertentu berdasarkan pengenal lalu memperbarui daftar di store. */
   public removeExpense = async (expenseIdentifier: number): Promise<void> => {
      this.transitionCoreState({ deletingExpenseIdentifier: expenseIdentifier, errorMessage: null })
      try {
         await this.expenseGateway.deleteExpense(expenseIdentifier)
         const remainingExpenses = this.coreStore
            .get()
            .expenses.filter((expense) => expense.id !== expenseIdentifier)
         this.transitionCoreState({
            expenses: remainingExpenses,
            deletingExpenseIdentifier: null,
            errorMessage: null,
         })
      } catch (caughtError: unknown) {
         this.transitionCoreState({
            deletingExpenseIdentifier: null,
            errorMessage: this.resolveErrorMessage(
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

   /** Mengubah instance Error atau nilai kegagalan tak dikenal menjadi string pesan yang dapat ditampilkan. */
   private resolveErrorMessage(caughtError: unknown, fallbackMessage: string): string {
      return caughtError instanceof Error ? caughtError.message : fallbackMessage
   }

   /** Menggabungkan pembaruan state inti parsial ke dalam store Nanostores secara imutabel. */
   private transitionCoreState(partialState: Partial<ExpenseCoreState>): void {
      this.coreStore.set({ ...this.coreStore.get(), ...partialState })
   }
}

/** Fungsi factory yang membuat instance {@link ExpenseViewModel} terkonfigurasi untuk akar komposisi. */
export function createExpenseViewModel(expenseGateway: ExpenseGateway): ExpenseViewModel {
   return new ExpenseViewModel(expenseGateway)
}
