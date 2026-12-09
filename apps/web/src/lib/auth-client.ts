/**
 * @fileoverview Inisialisasi klien Better Auth React untuk komunikasi autentikasi satu-origin melalui proxy Vite.
 */

import { createAuthClient } from "better-auth/react"

/** Klien Better Auth yang diarahkan ke endpoint `/api/auth` pada origin aplikasi saat ini. */
export const authClient = createAuthClient({
   baseURL: typeof window !== "undefined" ? window.location.origin : "http://localhost:5173",
   basePath: "/api/auth",
})
