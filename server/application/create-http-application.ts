/**
 * Perakitan HTTP Hono murni: CORS, rute kesehatan, autentikasi, dan pengeluaran tanpa menyentuh konfigurasi atau basis data.
 */

import { Hono, type Context } from "hono"
import { cors } from "hono/cors"
import { logger } from "hono/logger"

import type { ExpenseController } from "@/controllers/expense.controller"
import { createRequireAuthMiddleware, type SessionResolver } from "@/middleware/auth.middleware"
import type { HealthCheckResponse } from "@/models/expense.model"
import { createExpenseRoutes } from "@/routes/expense.routes"

/**
 * Handler permintaan Better Auth yang dipanggil rute `/api/auth/*`.
 * Didefinisikan sebagai port HTTP agar lapisan perakitan tidak bergantung pada implementasi auth.
 */
export type AuthRequestHandler = (httpRequest: Request) => Promise<Response> | Response

/**
 * Dependensi wajib yang dibutuhkan lapisan HTTP.
 * Semua nilai sudah tersusun oleh composition root sehingga perakitan tidak memerlukan fallback bercabang.
 */
export interface HttpApplicationDependencies {
   readonly allowedOrigins: readonly string[]
   readonly expenseController: ExpenseController
   readonly sessionResolver: SessionResolver
   readonly authHandler: AuthRequestHandler
}

/**
 * Membuat instans aplikasi Hono dari port HTTP yang sudah tersusun.
 * Tidak memuat environment, membuat klien basis data, atau merakit service; tanggung jawab itu milik composition root.
 */
export function createHttpApplication(dependencies: HttpApplicationDependencies) {
   const requireAuthMiddleware = createRequireAuthMiddleware(dependencies.sessionResolver)
   const expenseRoutes = createExpenseRoutes(dependencies.expenseController, requireAuthMiddleware)

   const corsConfig = cors({
      origin: [...dependencies.allowedOrigins],
      credentials: true,
      allowHeaders: ["Content-Type", "Authorization"],
      allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
   })

   const healthResponse = (context: Context) => {
      const response: HealthCheckResponse = {
         message: "Hello, world!",
      }

      return context.json(response)
   }

   return new Hono()
      .use("*", logger())
      .use("/api/*", corsConfig)
      .get("/test", (context) => healthResponse(context))
      .on(["GET", "POST"], "/api/auth/*", (context) => dependencies.authHandler(context.req.raw))
      .route("/api/expenses", expenseRoutes)
}
