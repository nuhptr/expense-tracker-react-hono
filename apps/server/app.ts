/**
 * Titik komposisi utama yang merangkai aplikasi HTTP Hono, CORS, Better Auth, Drizzle, dan graf dependensi MVC.
 */

import { Hono } from "hono"
import { cors } from "hono/cors"
import { logger } from "hono/logger"

import { createAuthInstance } from "./auth/better-auth"
import {
   isConfiguredDatabaseUrl,
   loadServerEnvironment,
   type ServerEnvironment,
} from "./config/environment"
import { ExpenseController } from "./controllers/expense.controller"
import { createDatabaseClient } from "./database/client"
import {
   createAuthSessionResolver,
   createRequireAuthMiddleware,
   type SessionResolver,
} from "./middleware/auth.middleware"
import type { ExpenseRepository, ExpenseService, HealthCheckResponse } from "./models/expense.model"
import { DrizzleExpenseRepository } from "./repositories/drizzle-expense.repository"
import { InMemoryExpenseRepository } from "./repositories/in-memory-expense.repository"
import { createExpenseRoutes } from "./routes/expense.routes"
import { DefaultExpenseService } from "./services/expense.service"

/** Opsi penggantian dependensi saat membangun aplikasi untuk pengujian atau adaptor khusus. */
export interface ApplicationDependencies {
   readonly environment?: ServerEnvironment
   readonly expenseRepository?: ExpenseRepository
   readonly expenseService?: ExpenseService
   readonly expenseController?: ExpenseController
   readonly sessionResolver?: SessionResolver
   readonly authHandler?: (httpRequest: Request) => Promise<Response> | Response
}

/** Mengembalikan respons HTTP 503 ketika endpoint Better Auth dipanggil tanpa DATABASE_URL valid. */
function createUnconfiguredAuthHandler(): Promise<Response> {
   return Promise.resolve(
      Response.json(
         { message: "DATABASE_URL must be configured in apps/server/.env." },
         { status: 503 }
      )
   )
}

/** Membuat instans aplikasi Hono terkonfigurasi dengan rute berantai untuk inferensi tipe RPC ujung-ke-ujung. */
export function createApplication(dependencies: ApplicationDependencies = {}) {
   const environment = dependencies.environment ?? loadServerEnvironment()
   const configuredDatabaseUrl = isConfiguredDatabaseUrl(environment.databaseUrl)
      ? environment.databaseUrl
      : undefined
   const needsDatabase =
      !dependencies.expenseRepository || !dependencies.sessionResolver || !dependencies.authHandler
   const databaseClient =
      configuredDatabaseUrl && needsDatabase
         ? createDatabaseClient(configuredDatabaseUrl)
         : undefined
   const authInstance =
      databaseClient && (!dependencies.sessionResolver || !dependencies.authHandler)
         ? createAuthInstance(databaseClient, environment)
         : undefined
   const sessionResolver: SessionResolver =
      dependencies.sessionResolver ??
      (authInstance ? createAuthSessionResolver(authInstance) : async () => null)
   const authHandler =
      dependencies.authHandler ??
      (authInstance
         ? (httpRequest: Request) => authInstance.handler(httpRequest)
         : createUnconfiguredAuthHandler)
   const expenseRepository =
      dependencies.expenseRepository ??
      (databaseClient
         ? new DrizzleExpenseRepository(databaseClient)
         : new InMemoryExpenseRepository())
   const expenseService =
      dependencies.expenseService ?? new DefaultExpenseService(expenseRepository)
   const expenseController = dependencies.expenseController ?? new ExpenseController(expenseService)
   const expenseRoutes = createExpenseRoutes(
      expenseController,
      createRequireAuthMiddleware(sessionResolver)
   )

   return new Hono()
      .use("*", logger())
      .use(
         "/api/*",
         cors({
            origin: [...environment.betterAuthTrustedOrigins],
            credentials: true,
            allowHeaders: ["Content-Type", "Authorization"],
            allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
         })
      )
      .get("/test", (context) => {
         const responsePayload: HealthCheckResponse = { message: "Hello, world!" }
         return context.json(responsePayload)
      })
      .on(["GET", "POST"], "/api/auth/*", (context) => authHandler(context.req.raw))
      .route("/api/expenses", expenseRoutes)
}

const application = createApplication()

/** Tipe rute aplikasi Hono hasil inferensi yang diekspor untuk klien RPC yang aman secara tipe. */
export type ApiRoutes = ReturnType<typeof createApplication>

export default application
