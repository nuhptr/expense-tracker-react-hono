/**
 * Titik masuk server HTTP Bun yang memuat konfigurasi lingkungan dan menjalankan aplikasi Hono.
 */

import application from "./app"
import { isConfiguredDatabaseUrl, loadServerEnvironment } from "./config/environment"

const environment = loadServerEnvironment()
const persistenceMode = isConfiguredDatabaseUrl(environment.databaseUrl)
   ? "Neon PostgreSQL (Drizzle ORM)"
   : "In-Memory Fallback (DATABASE_URL belum dikonfigurasi)"

const server = Bun.serve({
   port: environment.port,
   fetch: application.fetch,
})

console.log(`Server berjalan di http://localhost:${server.port} [${persistenceMode}]`)
