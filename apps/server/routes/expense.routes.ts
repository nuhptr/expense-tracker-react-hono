/**
 * Pabrik rute Hono yang melindungi dan menghubungkan endpoint HTTP pengeluaran ke handler ExpenseController.
 */

import { zValidator as validateRequest, type Hook } from "@hono/zod-validator"
import type { MiddlewareHandler } from "hono"
import { Hono } from "hono"

import type { ExpenseController } from "@/controllers/expense.controller"
import type { AuthenticatedVariables } from "@/middleware/auth.middleware"
import { createExpenseSchema } from "@/models/expense.schema"
import type { CreateExpenseInput } from "@/models/expense.model"

/** Pesan bawaan saat payload pengeluaran tidak lolos validasi skema. */
const INVALID_EXPENSE_PAYLOAD_MESSAGE = "Invalid expense payload."

/**
 * Mengubah kegagalan validasi Zod menjadi respons HTTP 400 berisi pesan isu pertama,
 * atau `undefined` agar handler pembuatan pengeluaran tetap dijalankan.
 */
const handleCreateExpenseValidation: Hook<
   CreateExpenseInput,
   { Variables: AuthenticatedVariables },
   string,
   "json"
> = (validationResult, context) => {
   if (validationResult.success) {
      return undefined
   }

   const firstValidationIssue = validationResult.error.issues[0]
   return context.json(
      {
         message: firstValidationIssue?.message ?? INVALID_EXPENSE_PAYLOAD_MESSAGE,
      },
      400
   )
}

/**
 * Membangun router Hono berantai berautentikasi untuk endpoint CRUD pengeluaran sambil menjaga inferensi tipe RPC.
 */
export function createExpenseRoutes(
   expenseController: ExpenseController,
   requireAuthMiddleware: MiddlewareHandler<{ Variables: AuthenticatedVariables }>
) {
   return new Hono<{ Variables: AuthenticatedVariables }>()
      .use("*", requireAuthMiddleware)
      .get("/", (context) => {
         return expenseController.listExpenses(context)
      })
      .post(
         "/",
         validateRequest("json", createExpenseSchema, handleCreateExpenseValidation),
         (context) => {
            return expenseController.createExpense(context, context.req.valid("json"))
         }
      )
      .get("/:id{[0-9]+}", (context) => {
         return expenseController.getExpenseByIdentifier(context)
      })
      .delete("/:id{[0-9]+}", (context) => {
         return expenseController.deleteExpenseByIdentifier(context)
      })
}
