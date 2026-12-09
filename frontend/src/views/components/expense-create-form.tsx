/**
 * @fileoverview Formulir presentasional untuk mencatat pengeluaran baru ke dalam buku kas.
 */

import { useState, type SubmitEvent } from "react"

import type { CreateExpenseInput } from "@models/expense.model"
import { FormField } from "@views/components/form-field"
import { Button } from "@views/components/ui/button"
import {
   Card,
   CardContent,
   CardDescription,
   CardFooter,
   CardHeader,
   CardTitle,
} from "@views/components/ui/card"

/** Kontrak properti sempit untuk {@link ExpenseCreateForm} sesuai Prinsip Segregasi Antarmuka. */
export interface ExpenseCreateFormProperties {
   readonly isSubmitting: boolean
   readonly onSubmitExpense: (expenseInput: CreateExpenseInput) => Promise<boolean>
}

/** Merender formulir judul dan jumlah pengeluaran dengan validasi bawaan browser sebelum dikirim. */
export function ExpenseCreateForm({ isSubmitting, onSubmitExpense }: ExpenseCreateFormProperties) {
   const [title, setTitle] = useState("")
   const [amount, setAmount] = useState("")

   const handleSubmit = async (formEvent: SubmitEvent<HTMLFormElement>) => {
      formEvent.preventDefault()
      const wasCreated = await onSubmitExpense({ title: title.trim(), amount: Number(amount) })
      if (!wasCreated) return
      setTitle("")
      setAmount("")
   }

   return (
      <Card>
         <CardHeader>
            <CardTitle>Add Expense</CardTitle>
            <CardDescription>Record a new transaction in your ledger.</CardDescription>
         </CardHeader>
         <form onSubmit={(formEvent) => void handleSubmit(formEvent)}>
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-end">
               <div className="flex-1">
                  <FormField
                     identifier="expense-title"
                     label="Title"
                     type="text"
                     value={title}
                     placeholder="e.g. Groceries"
                     required
                     minLength={3}
                     onChange={setTitle}
                  />
               </div>
               <div className="sm:w-40">
                  <FormField
                     identifier="expense-amount"
                     label="Amount"
                     type="number"
                     value={amount}
                     placeholder="0"
                     required
                     min={1}
                     step={1}
                     onChange={setAmount}
                  />
               </div>
            </CardContent>
            <CardFooter className="mt-4">
               <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Adding..." : "Add Expense"}
               </Button>
            </CardFooter>
         </form>
      </Card>
   )
}
