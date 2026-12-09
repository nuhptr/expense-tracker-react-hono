/**
 * Pengujian middleware autentikasi, isolasi data antar pengguna, validasi lingkungan, dan fallback Better Auth.
 */

import { describe, expect, test } from "bun:test"

import { createApplication } from "../app"
import { isConfiguredDatabaseUrl, loadServerEnvironment } from "../config/environment"
import { InMemoryExpenseRepository } from "../repositories/in-memory-expense.repository"

describe("Auth middleware, user isolation, and environment config", () => {
   test("GET /api/expenses returns 401 when unauthenticated", async () => {
      const application = createApplication({
         environment: loadServerEnvironment({ NODE_ENV: "test" }),
         expenseRepository: new InMemoryExpenseRepository(),
         sessionResolver: async () => null,
      })

      const response = await application.request("/api/expenses")
      expect(response.status).toBe(401)
      expect(await response.json()).toEqual({ message: "Unauthorized" })
   })

   test("isolates expenses per authenticated user across read and delete operations", async () => {
      const sharedRepository = new InMemoryExpenseRepository([], "user-one")
      const firstUserApp = createApplication({
         environment: loadServerEnvironment({ NODE_ENV: "test" }),
         expenseRepository: sharedRepository,
         sessionResolver: async () => ({ id: "user-one", email: "one@example.com", name: "One" }),
      })
      const secondUserApp = createApplication({
         environment: loadServerEnvironment({ NODE_ENV: "test" }),
         expenseRepository: sharedRepository,
         sessionResolver: async () => ({ id: "user-two", email: "two@example.com", name: "Two" }),
      })

      const createResponse = await firstUserApp.request("/api/expenses", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ title: "Private Lunch", amount: 45 }),
      })
      expect(createResponse.status).toBe(201)

      const secondUserGetResponse = await secondUserApp.request("/api/expenses/1")
      expect(secondUserGetResponse.status).toBe(404)

      const secondUserDeleteResponse = await secondUserApp.request("/api/expenses/1", {
         method: "DELETE",
      })
      expect(secondUserDeleteResponse.status).toBe(404)

      const secondUserListResponse = await secondUserApp.request("/api/expenses")
      expect(await secondUserListResponse.json()).toEqual({ expenses: [] })
   })

   test("GET /api/auth/get-session returns 503 when DATABASE_URL is a placeholder", async () => {
      const application = createApplication({
         environment: loadServerEnvironment({
            NODE_ENV: "test",
            DATABASE_URL:
               "postgresql://USER:PASSWORD@EP-EXAMPLE-POOLER.REGION.aws.neon.tech/DATABASE?sslmode=require",
         }),
      })

      const response = await application.request("/api/auth/get-session")
      expect(response.status).toBe(503)
   })

   test("loadServerEnvironment parses origins and enforces production secret length", () => {
      const parsedEnvironment = loadServerEnvironment({
         PORT: "4000",
         BETTER_AUTH_TRUSTED_ORIGINS: "http://localhost:5173, https://app.example.com ",
      })
      expect(parsedEnvironment.port).toBe(4000)
      expect(parsedEnvironment.betterAuthTrustedOrigins).toEqual([
         "http://localhost:5173",
         "https://app.example.com",
      ])

      expect(() =>
         loadServerEnvironment({ NODE_ENV: "production", BETTER_AUTH_SECRET: "too-short" })
      ).toThrow()

      expect(isConfiguredDatabaseUrl(undefined)).toBe(false)
      expect(isConfiguredDatabaseUrl("postgresql://user:pass@EP-EXAMPLE.aws.neon.tech/db")).toBe(
         false
      )
      expect(isConfiguredDatabaseUrl("postgresql://user:pass@ep-real-123.aws.neon.tech/db")).toBe(
         true
      )
   })

   test("derives production trusted origins from BETTER_AUTH_URL when unset", () => {
      const productionEnvironment = loadServerEnvironment({
         NODE_ENV: "production",
         BETTER_AUTH_SECRET: "a".repeat(32),
         BETTER_AUTH_URL: "https://expense-tracker.example.com",
      })
      expect(productionEnvironment.betterAuthTrustedOrigins).toEqual([
         "https://expense-tracker.example.com",
      ])

      const developmentEnvironment = loadServerEnvironment({ NODE_ENV: "development" })
      expect(developmentEnvironment.betterAuthTrustedOrigins).toEqual(["http://localhost:5173"])
   })

   test("parses optional email verification configuration", () => {
      const emailEnvironment = loadServerEnvironment({
         RESEND_API_KEY: "re_test_key",
         BETTER_AUTH_EMAIL_FROM: "no-reply@example.com",
         BETTER_AUTH_REQUIRE_EMAIL_VERIFICATION: "true",
      })
      expect(emailEnvironment.resendApiKey).toBe("re_test_key")
      expect(emailEnvironment.betterAuthEmailFrom).toBe("no-reply@example.com")
      expect(emailEnvironment.betterAuthRequireEmailVerification).toBe(true)
      expect(loadServerEnvironment({}).betterAuthRequireEmailVerification).toBe(false)
   })
})
