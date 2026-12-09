/**
 * @fileoverview Pembantu permintaan HTTP JSON bersama dan utilitas ekstraksi kesalahan untuk gateway frontend.
 */

/**
 * Tanda tangan fungsi yang cocok dengan Fetch API standar untuk injeksi dan pengujian transport HTTP.
 */
export type FetchImplementation = (
   requestInput: RequestInfo | URL,
   requestInit?: RequestInit
) => Promise<Response>

/**
 * Merepresentasikan payload kesalahan opsional yang dikembalikan oleh endpoint JSON backend.
 */
interface ErrorResponsePayload {
   readonly message?: string
   readonly error?: string
}

/**
 * Mengekstrak pesan kesalahan yang mudah dibaca dari respons HTTP yang gagal.
 */
export async function extractErrorMessage(httpResponse: Response): Promise<string> {
   const fallbackMessage = `Request failed with status ${httpResponse.status}`

   try {
      const errorPayload = (await httpResponse.json()) as ErrorResponsePayload
      return (
         errorPayload.message || errorPayload.error || httpResponse.statusText || fallbackMessage
      )
   } catch {
      return httpResponse.statusText || fallbackMessage
   }
}

/**
 * Menjalankan permintaan HTTP dengan kredensial cookie bawaan, memvalidasi status, lalu mengurai JSON.
 */
export async function requestJson<PayloadType>(
   fetchImplementation: FetchImplementation,
   requestPath: string,
   requestInit?: RequestInit
): Promise<PayloadType> {
   const mergedRequestInit: RequestInit = {
      credentials: "include",
      ...requestInit,
   }
   const httpResponse = await fetchImplementation(requestPath, mergedRequestInit)

   if (!httpResponse.ok) {
      const errorMessage = await extractErrorMessage(httpResponse)
      throw new Error(errorMessage)
   }

   return (await httpResponse.json()) as PayloadType
}
