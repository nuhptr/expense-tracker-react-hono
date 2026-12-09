/**
 * @fileoverview Implementasi gateway Better Auth yang menghubungkan klien autentikasi ke backend Hono.
 */

import { authClient } from "@lib/auth-client"
import type {
   AuthGateway,
   AuthUser,
   SignInCredentials,
   SignUpCredentials,
} from "@models/auth.model"

/**
 * Memetakan objek pengguna mentah dari Better Auth ke kontrak {@link AuthUser} yang imutabel.
 */
function toAuthUser(rawUser: { id: string; email: string; name: string }): AuthUser {
   return {
      id: rawUser.id,
      email: rawUser.email,
      name: rawUser.name,
   }
}

/**
 * Implementasi {@link AuthGateway} menggunakan klien Better Auth React pada endpoint `/api/auth`.
 */
export class BetterAuthGateway implements AuthGateway {
   /** Mengambil sesi pengguna aktif saat ini dari server Better Auth. */
   public async getSession(): Promise<AuthUser | null> {
      const sessionResponse = await authClient.getSession()

      if (sessionResponse.error) {
         throw new Error(sessionResponse.error.message || "Unable to verify session.")
      }

      const sessionUser = sessionResponse.data?.user
      return sessionUser ? toAuthUser(sessionUser) : null
   }

   /** Mengautentikasi pengguna menggunakan email dan kata sandi melalui Better Auth. */
   public async signInWithEmail(credentials: SignInCredentials): Promise<AuthUser> {
      const signInResponse = await authClient.signIn.email({
         email: credentials.email,
         password: credentials.password,
      })

      if (signInResponse.error || !signInResponse.data?.user) {
         throw new Error(signInResponse.error?.message || "Invalid email or password.")
      }

      return toAuthUser(signInResponse.data.user)
   }

   /** Mendaftarkan akun baru menggunakan nama, email, dan kata sandi melalui Better Auth. */
   public async signUpWithEmail(credentials: SignUpCredentials): Promise<AuthUser> {
      const signUpResponse = await authClient.signUp.email({
         name: credentials.name,
         email: credentials.email,
         password: credentials.password,
      })

      if (signUpResponse.error || !signUpResponse.data?.user) {
         throw new Error(signUpResponse.error?.message || "Unable to create account.")
      }

      return toAuthUser(signUpResponse.data.user)
   }

   /** Mengakhiri sesi Better Auth pengguna yang sedang aktif. */
   public async signOut(): Promise<void> {
      const signOutResponse = await authClient.signOut()

      if (signOutResponse.error) {
         throw new Error(signOutResponse.error.message || "Unable to sign out.")
      }
   }
}
