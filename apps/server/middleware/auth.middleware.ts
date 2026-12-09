/**
 * Middleware autentikasi Hono dan resolver sesi untuk melindungi endpoint pengeluaran per pengguna.
 */

import { createMiddleware } from "hono/factory"

import type { BetterAuthInstance } from "../auth/better-auth"

/**
 * Representasi immutable pengguna terautentikasi yang diekstrak dari sesi aktif.
 */
export interface AuthenticatedUser {
   readonly id: string
   readonly email: string
   readonly name: string
}

/**
 * Peta variabel konteks Hono yang menyimpan pengguna terautentikasi pada setiap permintaan terlindungi.
 */
export interface AuthenticatedVariables {
   authenticatedUser: AuthenticatedUser
}

/**
 * Kontrak fungsi asinkron untuk mengurai sesi pengguna dari header permintaan HTTP.
 */
export type SessionResolver = (headers: Headers) => Promise<AuthenticatedUser | null>

/**
 * Membuat resolver sesi yang memanggil API internal Better Auth berdasarkan header permintaan masuk.
 */
export function createAuthSessionResolver(authInstance: BetterAuthInstance): SessionResolver {
   return async (headers: Headers): Promise<AuthenticatedUser | null> => {
      const sessionResult = await authInstance.api.getSession({ headers })

      if (!sessionResult?.user) {
         return null
      }

      return {
         id: sessionResult.user.id,
         email: sessionResult.user.email,
         name: sessionResult.user.name,
      }
   }
}

/**
 * Membuat middleware Hono yang memvalidasi sesi pengguna atau menolak akses dengan HTTP 401 Unauthorized.
 */
export function createRequireAuthMiddleware(sessionResolver: SessionResolver) {
   return createMiddleware<{ Variables: AuthenticatedVariables }>(
      async (context, nextMiddleware) => {
         const authenticatedUser = await sessionResolver(context.req.raw.headers)

         if (!authenticatedUser) {
            return context.json({ message: "Unauthorized" }, 401)
         }

         context.set("authenticatedUser", authenticatedUser)
         await nextMiddleware()
      }
   )
}
