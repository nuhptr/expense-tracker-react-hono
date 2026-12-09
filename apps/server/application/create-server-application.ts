/**
 * Composition root yang merangkai konfigurasi lingkungan, persistensi, autentikasi, dan modul pengeluaran.
 */

import { createAuthInstance } from "@/auth/better-auth"
import { createAuthSessionResolver, type SessionResolver } from "@/middleware/auth.middleware"

import {
   isConfiguredDatabaseUrl,
   loadServerEnvironment,
   type ServerEnvironment,
} from "@/config/environment"
import { ExpenseController } from "@/controllers/expense.controller"

import { createDatabaseClient, type DatabaseClient } from "@/database/client"
import { createHttpApplication, type AuthRequestHandler } from "./create-http-application"

import { DrizzleExpenseRepository } from "@/repositories/drizzle-expense.repository"
import { InMemoryExpenseRepository } from "@/repositories/in-memory-expense.repository"
import type { ExpenseRepository } from "@/models/expense.contracts"
import { DefaultExpenseService } from "@/services/expense.service"

/** Hasil resolusi lapisan persistensi: repositori pengeluaran dan klien basis data opsional. */
interface PersistenceLayer {
   readonly expenseRepository: ExpenseRepository
   readonly databaseClient?: DatabaseClient
}

/** Hasil resolusi lapisan autentikasi: resolver sesi dan handler Better Auth. */
interface AuthenticationLayer {
   readonly sessionResolver: SessionResolver
   readonly authHandler: AuthRequestHandler
}

/** Memilih repositori Drizzle saat DATABASE_URL valid, atau fallback in-memory saat belum dikonfigurasi. */
function createPersistenceLayer(environment: ServerEnvironment): PersistenceLayer {
   const configuredDatabaseUrl = isConfiguredDatabaseUrl(environment.databaseUrl)
      ? environment.databaseUrl
      : undefined

   if (!configuredDatabaseUrl) {
      return { expenseRepository: new InMemoryExpenseRepository() }
   }

   const databaseClient = createDatabaseClient(configuredDatabaseUrl)
   return {
      databaseClient,
      expenseRepository: new DrizzleExpenseRepository(databaseClient),
   }
}

/** Membangun autentikasi Better Auth, atau handler HTTP 503 saat basis data belum dikonfigurasi. */
function createAuthenticationLayer(
   environment: ServerEnvironment,
   databaseClient?: DatabaseClient
): AuthenticationLayer {
   if (!databaseClient) {
      return {
         sessionResolver: async () => null,
         authHandler: async () =>
            Response.json(
               { message: "Authentication service is not configured." },
               { status: 503 }
            ),
      }
   }

   const authInstance = createAuthInstance(databaseClient, environment)
   return {
      sessionResolver: createAuthSessionResolver(authInstance),
      authHandler: (httpRequest) => authInstance.handler(httpRequest),
   }
}

/** Merangkai controller pengeluaran dari repositori melalui service agar dependensi tetap terbalik. */
function createExpenseController(expenseRepository: ExpenseRepository): ExpenseController {
   return new ExpenseController(new DefaultExpenseService(expenseRepository))
}

/** Membuat aplikasi HTTP lengkap dari konfigurasi lingkungan untuk entrypoint Vercel maupun server lokal. */
export function createServerApplication(environment: ServerEnvironment = loadServerEnvironment()) {
   const persistence = createPersistenceLayer(environment)
   const authentication = createAuthenticationLayer(environment, persistence.databaseClient)

   return createHttpApplication({
      allowedOrigins: environment.betterAuthTrustedOrigins,
      expenseController: createExpenseController(persistence.expenseRepository),
      sessionResolver: authentication.sessionResolver,
      authHandler: authentication.authHandler,
   })
}

/** Tipe rute aplikasi Hono hasil inferensi untuk klien RPC yang aman secara tipe. */
export type ApiRoutes = ReturnType<typeof createServerApplication>
