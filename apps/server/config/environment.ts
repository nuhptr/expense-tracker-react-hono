/**
 * Pengurai dan validator variabel lingkungan server menggunakan Zod agar konfigurasi runtime terjamin aman.
 */

import { z as zod } from "zod"

const DEFAULT_DEVELOPMENT_AUTH_SECRET = "local-development-better-auth-secret-change-me"

const optionalTrimmedStringSchema = zod
   .string()
   .optional()
   .transform((rawValue) => (rawValue?.trim() ? rawValue.trim() : undefined))

/** Memecah daftar nilai yang dipisahkan koma menjadi senarai nilai trim yang tidak kosong. */
function parseCommaSeparatedValues(rawValue: string): readonly string[] {
   return rawValue
      .split(",")
      .map((value) => value.trim())
      .filter((value) => value.length > 0)
}

const serverEnvironmentSchema = zod.object({
   PORT: zod.coerce.number().int().positive().default(3000),
   NODE_ENV: zod.enum(["development", "test", "production"]).default("development"),
   DATABASE_URL: optionalTrimmedStringSchema,
   DATABASE_URL_UNPOOLED: optionalTrimmedStringSchema,
   BETTER_AUTH_SECRET: optionalTrimmedStringSchema,
   BETTER_AUTH_URL: zod.string().url().default("http://localhost:3000"),
   BETTER_AUTH_TRUSTED_ORIGINS: optionalTrimmedStringSchema,
   BETTER_AUTH_ALLOWED_HOSTS: optionalTrimmedStringSchema,
   GITHUB_CLIENT_ID: optionalTrimmedStringSchema,
   GITHUB_CLIENT_SECRET: optionalTrimmedStringSchema,
   GOOGLE_CLIENT_ID: optionalTrimmedStringSchema,
   GOOGLE_CLIENT_SECRET: optionalTrimmedStringSchema,
   RESEND_API_KEY: optionalTrimmedStringSchema,
   BETTER_AUTH_EMAIL_FROM: optionalTrimmedStringSchema,
   BETTER_AUTH_REQUIRE_EMAIL_VERIFICATION: optionalTrimmedStringSchema,
})

/** Kontrak konfigurasi server tervalidasi untuk lapisan basis data, autentikasi, dan HTTP. */
export interface ServerEnvironment {
   readonly port: number
   readonly nodeEnv: "development" | "test" | "production"
   readonly databaseUrl?: string
   readonly databaseUrlUnpooled?: string
   readonly betterAuthSecret: string
   readonly betterAuthUrl: string
   readonly betterAuthTrustedOrigins: readonly string[]
   readonly betterAuthAllowedHosts?: readonly string[]
   readonly githubClientId?: string
   readonly githubClientSecret?: string
   readonly googleClientId?: string
   readonly googleClientSecret?: string
   readonly resendApiKey?: string
   readonly betterAuthEmailFrom?: string
   readonly betterAuthRequireEmailVerification: boolean
}

/** Memeriksa apakah URL PostgreSQL terkonfigurasi secara nyata dan bukan placeholder contoh. */
export function isConfiguredDatabaseUrl(databaseUrl?: string): databaseUrl is string {
   if (!databaseUrl) return false
   const normalizedUrl = databaseUrl.trim()
   return normalizedUrl.startsWith("postgres") && !normalizedUrl.includes("EP-EXAMPLE")
}

/**
 * Menentukan origin tepercaya bawaan ketika `BETTER_AUTH_TRUSTED_ORIGINS` tidak diisi.
 * Saat pengembangan, origin mengikuti Vite dev server (5173) yang mem-proxy `/api` ke server.
 * Saat produksi, origin diturunkan dari `BETTER_AUTH_URL` agar domain publik tidak tertolak.
 */
function resolveDefaultTrustedOrigins(
   nodeEnvironment: "development" | "test" | "production",
   betterAuthUrl: string
): readonly string[] {
   return nodeEnvironment === "production"
      ? [new URL(betterAuthUrl).origin]
      : ["http://localhost:5173"]
}

/** Memuat dan memvalidasi variabel lingkungan server dengan aturan keamanan produksi. */
export function loadServerEnvironment(
   rawEnvironment: Record<string, string | undefined> = process.env
): ServerEnvironment {
   const parsedEnvironment = serverEnvironmentSchema.parse(rawEnvironment)
   const configuredSecret = parsedEnvironment.BETTER_AUTH_SECRET

   if (
      parsedEnvironment.NODE_ENV === "production" &&
      (!configuredSecret || configuredSecret.length < 32)
   ) {
      throw new Error("BETTER_AUTH_SECRET must be at least 32 characters long in production.")
   }

   const trustedOrigins = parsedEnvironment.BETTER_AUTH_TRUSTED_ORIGINS
      ? parseCommaSeparatedValues(parsedEnvironment.BETTER_AUTH_TRUSTED_ORIGINS)
      : resolveDefaultTrustedOrigins(parsedEnvironment.NODE_ENV, parsedEnvironment.BETTER_AUTH_URL)

   return {
      port: parsedEnvironment.PORT,
      nodeEnv: parsedEnvironment.NODE_ENV,
      databaseUrl: parsedEnvironment.DATABASE_URL,
      databaseUrlUnpooled: parsedEnvironment.DATABASE_URL_UNPOOLED,
      betterAuthSecret: configuredSecret ?? DEFAULT_DEVELOPMENT_AUTH_SECRET,
      betterAuthUrl: parsedEnvironment.BETTER_AUTH_URL,
      betterAuthTrustedOrigins: trustedOrigins,
      betterAuthAllowedHosts: parseCommaSeparatedValues(
         parsedEnvironment.BETTER_AUTH_ALLOWED_HOSTS ?? ""
      ),
      githubClientId: parsedEnvironment.GITHUB_CLIENT_ID,
      githubClientSecret: parsedEnvironment.GITHUB_CLIENT_SECRET,
      googleClientId: parsedEnvironment.GOOGLE_CLIENT_ID,
      googleClientSecret: parsedEnvironment.GOOGLE_CLIENT_SECRET,
      resendApiKey: parsedEnvironment.RESEND_API_KEY,
      betterAuthEmailFrom: parsedEnvironment.BETTER_AUTH_EMAIL_FROM,
      betterAuthRequireEmailVerification:
         parsedEnvironment.BETTER_AUTH_REQUIRE_EMAIL_VERIFICATION === "true",
   }
}
