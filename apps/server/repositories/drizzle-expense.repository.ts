/**
 * Implementasi Drizzle ORM + Neon PostgreSQL dari kontrak ExpenseRepository dengan isolasi data per pengguna.
 */

import { and, desc, eq as equals } from "drizzle-orm"

import type { DatabaseClient } from "@/database/client"
import { expenses } from "@/database/schema"
import type { ExpenseRepository } from "@/models/expense.contracts"
import type { CreateExpenseInput, Expense } from "@/models/expense.model"

const EXPENSE_PUBLIC_COLUMNS = {
   id: expenses.id,
   title: expenses.title,
   amount: expenses.amount,
}

/**
 * Repositori PostgreSQL berbasis Drizzle ORM untuk operasi CRUD pengeluaran terikat pengguna.
 * Memenuhi ExpenseRepository agar dapat menggantikan InMemoryExpenseRepository secara mulus (LSP/DIP).
 */
export class DrizzleExpenseRepository implements ExpenseRepository {
   /** Membuat instans repositori Drizzle yang terikat pada klien basis data Neon PostgreSQL. */
   constructor(private readonly databaseClient: DatabaseClient) {}

   /** Mengambil seluruh catatan pengeluaran milik pengguna tertentu diurutkan dari yang terbaru. */
   public async findAllByUser(userIdentifier: string): Promise<readonly Expense[]> {
      return this.databaseClient
         .select(EXPENSE_PUBLIC_COLUMNS)
         .from(expenses)
         .where(equals(expenses.userId, userIdentifier))
         .orderBy(desc(expenses.createdAt), desc(expenses.id))
   }

   /** Mencari satu pengeluaran milik pengguna tertentu berdasarkan pengenal numeriknya. */
   public async findByIdentifier(
      expenseIdentifier: number,
      userIdentifier: string
   ): Promise<Expense | undefined> {
      const matchedRows = await this.databaseClient
         .select(EXPENSE_PUBLIC_COLUMNS)
         .from(expenses)
         .where(
            and(equals(expenses.id, expenseIdentifier), equals(expenses.userId, userIdentifier))
         )
         .limit(1)

      return matchedRows[0]
   }

   /** Menyisipkan catatan pengeluaran baru milik pengguna dan mengembalikan baris yang dibuat. */
   public async create(
      createExpenseInput: CreateExpenseInput,
      userIdentifier: string
   ): Promise<Expense> {
      const insertedRows = await this.databaseClient
         .insert(expenses)
         .values({
            userId: userIdentifier,
            title: createExpenseInput.title,
            amount: createExpenseInput.amount,
         })
         .returning(EXPENSE_PUBLIC_COLUMNS)

      const createdExpense = insertedRows[0]
      if (!createdExpense) {
         throw new Error("Failed to persist expense record in PostgreSQL.")
      }
      return createdExpense
   }

   /** Menghapus catatan pengeluaran milik pengguna berdasarkan pengenal dan mengembalikan datanya. */
   public async deleteByIdentifier(
      expenseIdentifier: number,
      userIdentifier: string
   ): Promise<Expense | undefined> {
      const deletedRows = await this.databaseClient
         .delete(expenses)
         .where(
            and(equals(expenses.id, expenseIdentifier), equals(expenses.userId, userIdentifier))
         )
         .returning(EXPENSE_PUBLIC_COLUMNS)

      return deletedRows[0]
   }
}
