/**
 * @fileoverview Komponen kartu ringkasan presentasional yang menampilkan total pengeluaran dan kontrol muat ulang.
 */

import { RefreshCw } from "lucide-react"

import { Button } from "@views/components/ui/button"
import {
   Card,
   CardAction,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@views/components/ui/card"

/**
 * Kontrak properti sempit untuk {@link ExpenseSummaryCard} sesuai Prinsip Segregasi Antarmuka (ISP).
 */
export interface ExpenseSummaryCardProperties {
   readonly formattedTotalSpent: string
   readonly expenseCount: number
   readonly isLoading: boolean
   readonly onRefresh: () => void
}

/**
 * Menampilkan total pengeluaran kumulatif terformat, jumlah entri tercatat, dan tombol muat ulang.
 */
export function ExpenseSummaryCard({
   formattedTotalSpent,
   expenseCount,
   isLoading,
   onRefresh,
}: ExpenseSummaryCardProperties) {
   const entryLabel = expenseCount === 1 ? "expense recorded" : "expenses recorded"

   return (
      <Card>
         <CardHeader>
            <CardTitle>Total Spent</CardTitle>
            <CardDescription>
               {expenseCount} {entryLabel}
            </CardDescription>
            <CardAction>
               <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isLoading}
                  onClick={onRefresh}
               >
                  <RefreshCw className={isLoading ? "animate-spin" : undefined} />
                  {isLoading ? "Refreshing..." : "Refresh"}
               </Button>
            </CardAction>
         </CardHeader>
         <CardContent>
            <p className="text-3xl font-bold tracking-tight">{formattedTotalSpent}</p>
         </CardContent>
      </Card>
   )
}
