/**
 * @fileoverview Implementasi gateway HTTP yang berkomunikasi dengan endpoint API pengeluaran Hono.
 */

import { requestJson, type FetchImplementation } from "@lib/http-client"
import {
   createExpenseSchema,
   type CreateExpenseInput,
   type Expense,
   type ExpenseCollectionResponse,
   type ExpenseGateway,
   type ExpenseMutationResponse,
} from "@models/expense.model"

export type { FetchImplementation }

/**
 * Implementasi HTTP dari {@link ExpenseGateway} yang menargetkan endpoint REST `/api/expenses`.
 *
 * Dirancang agar dapat langsung disubstitusi dengan klien RPC Hono bertipe (`hc<ApiRoutes>`) sesuai
 * `docs/architecture.png` tanpa mengubah ViewModel maupun View.
 */
export class HttpExpenseGateway implements ExpenseGateway {
   private readonly apiBasePath: string
   private readonly fetchImplementation: FetchImplementation

   /** Membuat gateway pengeluaran HTTP dengan jalur dasar dan transport fetch yang dapat dikonfigurasi untuk kepatuhan DIP. */
   public constructor(
      apiBasePath = "/api/expenses",
      fetchImplementation: FetchImplementation = (requestInput, requestInit) =>
         globalThis.fetch(requestInput, requestInit)
   ) {
      this.apiBasePath = apiBasePath.replace(/\/+$/, "")
      this.fetchImplementation = fetchImplementation
   }

   /** Mengambil daftar lengkap pengeluaran dari API backend Hono. */
   public async fetchExpenses(): Promise<readonly Expense[]> {
      const parsedPayload = await requestJson<ExpenseCollectionResponse>(
         this.fetchImplementation,
         this.apiBasePath
      )

      return parsedPayload.expenses
   }

   /** Memvalidasi payload keluar terhadap skema bersama dan membuat catatan pengeluaran baru. */
   public async createExpense(payload: CreateExpenseInput): Promise<Expense> {
      const validatedPayload = createExpenseSchema.parse(payload)
      const parsedPayload = await requestJson<ExpenseMutationResponse>(
         this.fetchImplementation,
         this.apiBasePath,
         {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(validatedPayload),
         }
      )

      return parsedPayload.expense
   }

   /** Menghapus catatan pengeluaran yang sesuai dengan pengenal yang diberikan melalui API backend Hono. */
   public async deleteExpense(expenseIdentifier: number): Promise<Expense> {
      const parsedPayload = await requestJson<ExpenseMutationResponse>(
         this.fetchImplementation,
         `${this.apiBasePath}/${expenseIdentifier}`,
         { method: "DELETE" }
      )

      return parsedPayload.expense
   }
}
