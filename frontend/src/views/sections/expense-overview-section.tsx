/**
 * @fileoverview Bagian domain ringkasan pengeluaran yang menyusun metrik ringkasan dan baris pengeluaran interaktif.
 */

import type { CreateExpenseInput, Expense } from "@models/expense.model"
import { ExpenseCreateForm } from "@views/components/expense-create-form"
import { ExpenseListItem } from "@views/components/expense-list-item"
import { ExpenseSummaryCard } from "@views/components/expense-summary-card"
import {
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@views/components/ui/card"

/** Kontrak properti sempit yang diteruskan ke {@link ExpenseOverviewSection} dari akar komposisi. */
export interface ExpenseOverviewSectionProperties {
   readonly expenses: readonly Expense[]
   readonly formattedTotalSpent: string
   readonly isLoading: boolean
   readonly isCreatingExpense: boolean
   readonly deletingExpenseIdentifier: number | null
   readonly errorMessage: string | null
   readonly onRefresh: () => void
   readonly onAddExpense: (expenseInput: CreateExpenseInput) => Promise<boolean>
   readonly onDeleteExpense: (expenseIdentifier: number) => void
}

/** Merender kartu ringkasan pengeluaran beserta daftar pengeluaran tercatat yang aksesibel dengan aksi hapus. */
export function ExpenseOverviewSection({
   expenses,
   formattedTotalSpent,
   isLoading,
   isCreatingExpense,
   deletingExpenseIdentifier,
   errorMessage,
   onRefresh,
   onAddExpense,
   onDeleteExpense,
}: ExpenseOverviewSectionProperties) {
   return (
      <section className="flex flex-col gap-3" aria-label="Expense overview">
         <ExpenseSummaryCard
            formattedTotalSpent={formattedTotalSpent}
            expenseCount={expenses.length}
            isLoading={isLoading}
            onRefresh={onRefresh}
         />

         <ExpenseCreateForm isSubmitting={isCreatingExpense} onSubmitExpense={onAddExpense} />

         <Card>
            <CardHeader>
               <CardTitle>Recent Expenses</CardTitle>
               <CardDescription>
                  Review recorded transactions or remove entries from your ledger.
               </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
               <div aria-live="polite" className="flex flex-col gap-3">
                  {errorMessage ? (
                     <p
                        role="alert"
                        className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                     >
                        {errorMessage}
                     </p>
                  ) : null}

                  {isLoading && expenses.length === 0 ? (
                     <p className="py-4 text-sm text-muted-foreground">Loading expenses...</p>
                  ) : null}

                  {!isLoading && expenses.length === 0 && !errorMessage ? (
                     <p className="py-4 text-sm text-muted-foreground">No expenses recorded yet.</p>
                  ) : null}
               </div>

               {expenses.length > 0 ? (
                  <ul className="divide-y divide-border rounded-lg border border-border">
                     {expenses.map((expense) => (
                        <ExpenseListItem
                           key={expense.id}
                           expense={expense}
                           isDeleting={deletingExpenseIdentifier === expense.id}
                           onDelete={onDeleteExpense}
                        />
                     ))}
                  </ul>
               ) : null}
            </CardContent>
         </Card>
      </section>
   )
}
