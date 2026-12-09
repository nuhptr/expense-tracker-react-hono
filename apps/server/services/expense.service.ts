/**
 * Lapisan layanan aplikasi asinkron yang mengimplementasikan aturan bisnis inti pengeluaran dan orkestrasi repositori.
 */

import type { ExpenseRepository, ExpenseService } from "@/models/expense.contracts"
import type { CreateExpenseInput, Expense } from "@/models/expense.model"

/**
 * Implementasi bawaan ExpenseService yang mendelegasikan persistensi ke ExpenseRepository terinjeksi.
 * Memusatkan normalisasi domain seperti memangkas spasi judul pengeluaran sebelum penyimpanan (SRP/DIP).
 */
export class DefaultExpenseService implements ExpenseService {
   /** Membuat instans layanan yang didukung oleh abstraksi repositori pengeluaran yang diberikan. */
   constructor(private readonly expenseRepository: ExpenseRepository) {}

   /** Mengambil daftar seluruh pengeluaran milik pengguna tertentu yang tersimpan di repositori. */
   public async listExpenses(userIdentifier: string): Promise<readonly Expense[]> {
      return this.expenseRepository.findAllByUser(userIdentifier)
   }

   /** Mengambil satu pengeluaran milik pengguna yang cocok dengan pengenal yang diminta. */
   public async getExpenseByIdentifier(
      expenseIdentifier: number,
      userIdentifier: string
   ): Promise<Expense | undefined> {
      return this.expenseRepository.findByIdentifier(expenseIdentifier, userIdentifier)
   }

   /** Menormalisasi judul pengeluaran dengan memangkas spasi lalu menyimpan pengeluaran baru milik pengguna. */
   public async createExpense(
      createExpenseInput: CreateExpenseInput,
      userIdentifier: string
   ): Promise<Expense> {
      const normalizedInput: CreateExpenseInput = {
         title: createExpenseInput.title.trim(),
         amount: createExpenseInput.amount,
      }

      return this.expenseRepository.create(normalizedInput, userIdentifier)
   }

   /** Menghapus pengeluaran milik pengguna yang cocok dengan pengenal yang diminta apabila tersedia. */
   public async deleteExpenseByIdentifier(
      expenseIdentifier: number,
      userIdentifier: string
   ): Promise<Expense | undefined> {
      return this.expenseRepository.deleteByIdentifier(expenseIdentifier, userIdentifier)
   }
}
