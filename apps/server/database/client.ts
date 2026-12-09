/**
 * Pabrik klien basis data Neon HTTP dan Drizzle ORM yang terhubung ke skema aplikasi.
 */

import { neon } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-http"

import * as schema from "./schema"

/**
 * Membuat instans klien Drizzle ORM berbasis Neon HTTP dari URL koneksi PostgreSQL.
 */
export function createDatabaseClient(databaseUrl: string) {
   const sqlClient = neon(databaseUrl)

   return drizzle(sqlClient, { schema })
}

/**
 * Tipe instans klien Drizzle ORM terkonfigurasi untuk diinjeksikan ke repositori dan Better Auth.
 */
export type DatabaseClient = ReturnType<typeof createDatabaseClient>
