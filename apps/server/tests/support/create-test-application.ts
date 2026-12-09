/**
 * Pembuat aplikasi uji yang menyuntikkan repositori dan resolver sesi palsu tanpa menyentuh basis data.
 */

import { loadServerEnvironment } from "../../config/environment"
import { ExpenseController } from "../../controllers/expense.controller"
import { createHttpApplication } from "../../http/application"
import type { SessionResolver } from "../../middleware/auth.middleware"
import type { ExpenseRepository } from "../../models/expense.model"
import { InMemoryExpenseRepository } from "../../repositories/in-memory-expense.repository"
import { DefaultExpenseService } from "../../services/expense.service"

/** Opsi penyuntikan fokus untuk aplikasi uji tanpa basis data. */
export interface TestApplicationOptions {
   readonly expenseRepository?: ExpenseRepository
   readonly sessionResolver?: SessionResolver
}

/** Handler autentikasi pengganti yang tidak dipakai saat menguji rute pengeluaran. */
const unusedAuthHandler = async (): Promise<Response> =>
   Response.json({ message: "Authentication is not used in this test." }, { status: 503 })

/** Membuat aplikasi Hono uji dengan repositori pengeluaran dan resolver sesi yang dapat diganti. */
export function createTestApplication(options: TestApplicationOptions = {}) {
   const environment = loadServerEnvironment({ NODE_ENV: "test" })
   const expenseRepository = options.expenseRepository ?? new InMemoryExpenseRepository()

   return createHttpApplication({
      allowedOrigins: environment.betterAuthTrustedOrigins,
      expenseController: new ExpenseController(new DefaultExpenseService(expenseRepository)),
      sessionResolver: options.sessionResolver ?? (async () => null),
      authHandler: unusedAuthHandler,
   })
}
