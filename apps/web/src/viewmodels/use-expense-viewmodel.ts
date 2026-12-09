/**
 * @fileoverview Hook React yang mengikat instance ExpenseViewModel melalui store Nanostores.
 */

import { useStore } from "@nanostores/react"
import { useCallback, useEffect } from "react"

import type { CreateExpenseInput, ExpenseViewState } from "@models/expense.model"
import type { ExpenseViewModel } from "@viewmodels/expense.viewmodel"

/** Kontrak nilai kembali yang diekspos oleh {@link useExpenseViewModel} berisi state reaktif dan perintah terikat. */
export interface UseExpenseViewModelResult extends ExpenseViewState {
   readonly reloadExpenses: () => Promise<void>
   readonly createExpense: (expenseInput: CreateExpenseInput) => Promise<void>
   readonly removeExpense: (expenseIdentifier: number) => Promise<void>
}

/**
 * Menghubungkan pohon komponen React ke {@link ExpenseViewModel} via Nanostores serta mereset data saat nonaktif.
 */
export function useExpenseViewModel(
   expenseViewModel: ExpenseViewModel,
   isEnabled = true
): UseExpenseViewModelResult {
   const viewState = useStore(expenseViewModel.stateStore)

   useEffect(() => {
      if (!isEnabled) {
         expenseViewModel.resetExpenses()
         return
      }

      let isMounted = true

      const initializeExpenses = async () => {
         if (!isMounted) return
         await expenseViewModel.loadExpenses(() => isMounted)
      }

      void initializeExpenses()

      return () => {
         isMounted = false
      }
   }, [expenseViewModel, isEnabled])

   const reloadExpenses = useCallback(async () => {
      await expenseViewModel.loadExpenses()
   }, [expenseViewModel])

   const createExpense = useCallback(
      async (expenseInput: CreateExpenseInput) => {
         await expenseViewModel.createExpense(expenseInput)
      },
      [expenseViewModel]
   )

   const removeExpense = useCallback(
      async (expenseIdentifier: number) => {
         await expenseViewModel.removeExpense(expenseIdentifier)
      },
      [expenseViewModel]
   )

   return { ...viewState, reloadExpenses, createExpense, removeExpense }
}
