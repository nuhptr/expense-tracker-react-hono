/**
 * Pengujian integrasi untuk memverifikasi endpoint HTTP pemeriksaan kesehatan dan CRUD pengeluaran secara terisolasi.
 */

import { describe, expect, test } from "bun:test"

import { createApplication } from "../app"
import { loadServerEnvironment } from "../config/environment"
import type {
   ExpenseCollectionResponse,
   ExpenseMutationResponse,
   ExpenseSingleResponse,
   HealthCheckResponse,
} from "../models/expense.model"
import { InMemoryExpenseRepository } from "../repositories/in-memory-expense.repository"

/** Membuat instans aplikasi terisolasi dengan pengguna demo terautentikasi dan penyimpanan dalam memori. */
function createAuthenticatedTestApplication() {
   return createApplication({
      environment: loadServerEnvironment({ NODE_ENV: "test" }),
      expenseRepository: new InMemoryExpenseRepository(),
      sessionResolver: async () => ({
         id: "demo-user",
         email: "demo@example.com",
         name: "Demo User",
      }),
   })
}

describe("Expense API routes", () => {
   test("GET /test returns the health check greeting", async () => {
      const application = createAuthenticatedTestApplication()
      const response = await application.request("/test")
      expect(response.status).toBe(200)
      const payload = (await response.json()) as HealthCheckResponse
      expect(payload).toEqual({ message: "Hello, world!" })
   })

   test("GET /api/expenses returns the 5 seeded expenses", async () => {
      const application = createAuthenticatedTestApplication()
      const response = await application.request("/api/expenses")
      expect(response.status).toBe(200)
      const payload = (await response.json()) as ExpenseCollectionResponse
      expect(payload.expenses).toHaveLength(5)
      expect(payload.expenses[0]).toEqual({ id: 1, title: "Groceries", amount: 50 })
   })

   test("POST /api/expenses creates a new expense with trimmed title and generated id", async () => {
      const application = createAuthenticatedTestApplication()
      const response = await application.request("/api/expenses", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ title: "  Coffee Beans  ", amount: 24 }),
      })
      expect(response.status).toBe(201)
      const payload = (await response.json()) as ExpenseMutationResponse
      expect(payload).toEqual({
         message: "Expense created successfully",
         expense: { id: 6, title: "Coffee Beans", amount: 24 },
      })
   })

   test("POST /api/expenses rejects invalid payloads with HTTP 400", async () => {
      const application = createAuthenticatedTestApplication()
      const response = await application.request("/api/expenses", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ title: "ab", amount: -10 }),
      })
      expect(response.status).toBe(400)
      const errorPayload = (await response.json()) as { message: string }
      expect(errorPayload.message.length).toBeGreaterThan(0)
   })

   test("GET /api/expenses/:id returns 200 for existing id and 404 for nonexistent id", async () => {
      const application = createAuthenticatedTestApplication()
      const existingResponse = await application.request("/api/expenses/2")
      expect(existingResponse.status).toBe(200)
      const existingPayload = (await existingResponse.json()) as ExpenseSingleResponse
      expect(existingPayload).toEqual({ expense: { id: 2, title: "Rent", amount: 1200 } })

      const missingResponse = await application.request("/api/expenses/999")
      expect(missingResponse.status).toBe(404)
   })

   test("DELETE /api/expenses/:id removes existing expense, returns 404 when absent, and prevents id collisions", async () => {
      const application = createAuthenticatedTestApplication()
      const deleteResponse = await application.request("/api/expenses/2", { method: "DELETE" })
      expect(deleteResponse.status).toBe(200)
      const deletePayload = (await deleteResponse.json()) as ExpenseMutationResponse
      expect(deletePayload).toEqual({
         message: "Expense deleted successfully",
         expense: { id: 2, title: "Rent", amount: 1200 },
      })

      const missingDeleteResponse = await application.request("/api/expenses/2", {
         method: "DELETE",
      })
      expect(missingDeleteResponse.status).toBe(404)

      const createResponse = await application.request("/api/expenses", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ title: "Subscription", amount: 15 }),
      })
      expect(createResponse.status).toBe(201)
      const createPayload = (await createResponse.json()) as ExpenseMutationResponse
      expect(createPayload.expense.id).toBe(6)

      const listResponse = await application.request("/api/expenses")
      const listPayload = (await listResponse.json()) as ExpenseCollectionResponse
      const identifiers = listPayload.expenses.map((expense) => expense.id)
      expect(new Set(identifiers).size).toBe(identifiers.length)
      expect(identifiers).toEqual([1, 3, 4, 5, 6])
   })
})
