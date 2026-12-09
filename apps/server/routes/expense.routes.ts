/**
 * Pabrik rute Hono yang melindungi dan menghubungkan endpoint HTTP pengeluaran ke handler ExpenseController.
 */

import { zValidator as validateRequest } from "@hono/zod-validator"
import type { MiddlewareHandler } from "hono"
import { Hono } from "hono"

import type { ExpenseController } from "../controllers/expense.controller"
import type { AuthenticatedVariables } from "../middleware/auth.middleware"
import { createExpenseSchema } from "../models/expense.model"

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
         validateRequest("json", createExpenseSchema, (validationResult, context) => {
            if (!validationResult.success) {
               const firstIssue = validationResult.error.issues[0]
               return context.json(
                  { message: firstIssue?.message ?? "Invalid expense payload." },
                  400
               )
            }
            return undefined
         }),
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
