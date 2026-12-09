/**
 * Definisi tabel PostgreSQL Drizzle ORM untuk menyimpan catatan pengeluaran per pengguna.
 */

import { index, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core"

import { user } from "./auth.schema"

/**
 * Tabel pengeluaran yang terikat pada pemilik pengguna dengan penghapusan berjenjang dan indeks kueri pengguna.
 */
export const expenses = pgTable(
   "expenses",
   {
      id: serial("id").primaryKey(),
      userId: text("user_id")
         .notNull()
         .references(() => user.id, { onDelete: "cascade" }),
      title: text("title").notNull(),
      amount: integer("amount").notNull(),
      createdAt: timestamp("created_at").defaultNow().notNull(),
   },
   (table) => [index("expenses_user_id_idx").on(table.userId)]
)
