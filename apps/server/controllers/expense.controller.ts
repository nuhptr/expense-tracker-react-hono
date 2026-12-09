/**
 * Kontroler MVC HTTP asinkron yang menerjemahkan konteks permintaan terautentikasi menjadi operasi ExpenseService.
 */

import type { Context } from "hono"

import type { AuthenticatedVariables } from "../middleware/auth.middleware"
import type {
   CreateExpenseInput,
   ExpenseCollectionResponse,
   ExpenseMutationResponse,
   ExpenseService,
   ExpenseSingleResponse,
} from "../models/expense.model"

type AuthenticatedContext = Context<{ Variables: AuthenticatedVariables }>

/**
 * Kontroler MVC yang menangani permintaan HTTP untuk sumber daya pengeluaran milik pengguna terautentikasi.
 * Mendelegasikan seluruh logika bisnis ke abstraksi ExpenseService yang disuntikkan (SRP/DIP).
 */
export class ExpenseController {
   /** Membuat instans kontroler yang terikat pada layanan pengeluaran yang diberikan. */
   constructor(private readonly expenseService: ExpenseService) {}

   /** Menangani permintaan GET untuk mengambil seluruh koleksi pengeluaran milik pengguna aktif. */
   public async listExpenses(context: AuthenticatedContext) {
      const authenticatedUser = context.get("authenticatedUser")
      const expenses = await this.expenseService.listExpenses(authenticatedUser.id)
      const responsePayload: ExpenseCollectionResponse = { expenses }
      return context.json(responsePayload)
   }

   /** Menangani permintaan GET untuk satu pengeluaran milik pengguna aktif berdasarkan id numerik. */
   public async getExpenseByIdentifier(context: AuthenticatedContext) {
      const authenticatedUser = context.get("authenticatedUser")
      const expenseIdentifier = Number.parseInt(context.req.param("id"), 10)
      const expense = await this.expenseService.getExpenseByIdentifier(
         expenseIdentifier,
         authenticatedUser.id
      )
      if (!expense) {
         return context.notFound()
      }
      const responsePayload: ExpenseSingleResponse = { expense }
      return context.json(responsePayload)
   }

   /** Menangani permintaan POST untuk membuat pengeluaran tervalidasi milik pengguna dan mengembalikan HTTP 201. */
   public async createExpense(
      context: AuthenticatedContext,
      createExpenseInput: CreateExpenseInput
   ) {
      const authenticatedUser = context.get("authenticatedUser")
      const createdExpense = await this.expenseService.createExpense(
         createExpenseInput,
         authenticatedUser.id
      )
      const responsePayload: ExpenseMutationResponse = {
         message: "Expense created successfully",
         expense: createdExpense,
      }
      return context.json(responsePayload, 201)
   }

   /** Menangani permintaan DELETE untuk menghapus pengeluaran milik pengguna berdasarkan id numerik. */
   public async deleteExpenseByIdentifier(context: AuthenticatedContext) {
      const authenticatedUser = context.get("authenticatedUser")
      const expenseIdentifier = Number.parseInt(context.req.param("id"), 10)
      const deletedExpense = await this.expenseService.deleteExpenseByIdentifier(
         expenseIdentifier,
         authenticatedUser.id
      )
      if (!deletedExpense) {
         return context.notFound()
      }
      const responsePayload: ExpenseMutationResponse = {
         message: "Expense deleted successfully",
         expense: deletedExpense,
      }
      return context.json(responsePayload)
   }
}
