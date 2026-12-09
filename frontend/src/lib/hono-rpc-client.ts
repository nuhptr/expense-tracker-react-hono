/**
 * @fileoverview Klien Hono RPC bertipe untuk endpoint pengeluaran beserta utilitas validasi respons HTTP.
 */

import { hc } from "hono/client"

import type { ApiRoutes } from "@expense-tracker/server/app"

/** Payload kesalahan opsional yang dikembalikan oleh endpoint JSON backend. */
interface ErrorResponsePayload {
   readonly message?: string
   readonly error?: string
}

/**
 * Membuat klien Hono RPC yang menargetkan origin aplikasi dengan cookie sesi ikut terkirim.
 * Dipakai agar ViewModel dan gateway memakai kontrak rute `ApiRoutes` tanpa menduplikasi URL.
 * Basis berupa origin (`/`) karena segmen `/api` sudah menjadi bagian dari tipe `ApiRoutes`.
 */
export function createExpenseRpcClient(apiBaseUrl = "/") {
   return hc<ApiRoutes>(apiBaseUrl, { init: { credentials: "include" } })
}

/** Tipe klien RPC Hono hasil inferensi dari kontrak rute `ApiRoutes`. */
export type ExpenseRpcClient = ReturnType<typeof createExpenseRpcClient>

/**
 * Memastikan respons RPC berstatus sukses, atau melempar pesan kesalahan yang mudah ditampilkan.
 * Menjaga pengalaman pengguna tetap konsisten saat backend menolak permintaan.
 */
export async function ensureSuccessfulRpcResponse(httpResponse: Response): Promise<void> {
   if (httpResponse.ok) {
      return
   }

   const fallbackMessage = `Request failed with status ${httpResponse.status}`
   let errorMessage = httpResponse.statusText || fallbackMessage

   try {
      const errorPayload = (await httpResponse.json()) as ErrorResponsePayload
      errorMessage = errorPayload.message || errorPayload.error || errorMessage
   } catch {
      // Pertahankan pesan bawaan saat tubuh respons bukan JSON.
   }

   throw new Error(errorMessage)
}
