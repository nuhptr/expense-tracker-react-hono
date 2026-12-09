/**
 * @fileoverview Komponen item daftar presentasional yang merender satu baris transaksi pengeluaran.
 */

import { Trash2 } from "lucide-react"

import { formatCurrencyAmount } from "@lib/expense-formatters"
import type { Expense } from "@models/expense.model"
import { Button } from "@views/components/ui/button"

/**
 * Kontrak properti sempit untuk {@link ExpenseListItem} sesuai Prinsip Segregasi Antarmuka (ISP).
 */
export interface ExpenseListItemProperties {
   readonly expense: Expense
   readonly isDeleting: boolean
   readonly onDelete: (expenseIdentifier: number) => void
}

/**
 * Merender satu entri pengeluaran beserta judul, nominal terformat, dan tombol hapus.
 */
export function ExpenseListItem({ expense, isDeleting, onDelete }: ExpenseListItemProperties) {
   return (
      <li className="flex items-center justify-between gap-4 px-4 py-3">
         <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-medium">{expense.title}</span>
            <span className="text-xs text-muted-foreground">Entry #{expense.id}</span>
         </div>

         <div className="flex items-center gap-3">
            <span className="text-sm font-semibold tabular-nums">
               {formatCurrencyAmount(expense.amount)}
            </span>
            <Button
               type="button"
               variant="destructive"
               size="sm"
               disabled={isDeleting}
               aria-label={`Delete ${expense.title}`}
               onClick={() => onDelete(expense.id)}
            >
               <Trash2 />
               {isDeleting ? "Deleting..." : "Delete"}
            </Button>
         </div>
      </li>
   )
}
