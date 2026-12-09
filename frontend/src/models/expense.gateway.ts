/**
 * @fileoverview Gateway pengeluaran berbasis klien Hono RPC bertipe yang berkomunikasi dengan backend.
 */

import {
   createExpenseRpcClient,
   ensureSuccessfulRpcResponse,
   type ExpenseRpcClient,
} from "@lib/hono-rpc-client"
import {
   createExpenseSchema,
   type CreateExpenseInput,
   type Expense,
   type ExpenseCollectionResponse,
   type ExpenseGateway,
   type ExpenseMutationResponse,
} from "@models/expense.model"

/**
 * Implementasi {@link ExpenseGateway} di atas klien Hono RPC (`hc<ApiRoutes>`), sehingga jalur,
 * parameter, dan payload tervalidasi oleh tipe kontrak rute backend tanpa URL hardcoded.
 */
export class HonoRpcExpenseGateway implements ExpenseGateway {
   private readonly rpcClient: ExpenseRpcClient

   /** Membuat gateway dengan klien RPC yang dapat diganti untuk pengujian sesuai Prinsip Inversi Dependensi. */
   public constructor(rpcClient: ExpenseRpcClient = createExpenseRpcClient()) {
      this.rpcClient = rpcClient
   }

   /** Mengambil daftar pengeluaran milik pengguna melalui endpoint RPC bertipe. */
   public async fetchExpenses(): Promise<readonly Expense[]> {
      const httpResponse = await this.rpcClient.api.expenses.$get()
      const parsedPayload = await this.readResponsePayload<ExpenseCollectionResponse>(httpResponse)

      return parsedPayload.expenses
   }

   /** Memvalidasi payload keluar terhadap skema bersama lalu membuat catatan pengeluaran baru. */
   public async createExpense(payload: CreateExpenseInput): Promise<Expense> {
      const validatedPayload = createExpenseSchema.parse(payload)
      const httpResponse = await this.rpcClient.api.expenses.$post({ json: validatedPayload })
      const parsedPayload = await this.readResponsePayload<ExpenseMutationResponse>(httpResponse)

      return parsedPayload.expense
   }

   /** Menghapus catatan pengeluaran berdasarkan pengenal melalui endpoint RPC bertipe. */
   public async deleteExpense(expenseIdentifier: number): Promise<Expense> {
      const httpResponse = await this.rpcClient.api.expenses[":id{[0-9]+}"].$delete({
         param: { id: String(expenseIdentifier) },
      })
      const parsedPayload = await this.readResponsePayload<ExpenseMutationResponse>(httpResponse)

      return parsedPayload.expense
   }

   /** Memastikan respons RPC sukses lalu mengurai JSON sesuai kontrak DTO yang diminta. */
   private async readResponsePayload<PayloadType>(httpResponse: Response): Promise<PayloadType> {
      await ensureSuccessfulRpcResponse(httpResponse)
      return (await httpResponse.json()) as PayloadType
   }
}
