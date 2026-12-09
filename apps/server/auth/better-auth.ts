/**
 * Konfigurasi instans Better Auth yang terhubung ke Drizzle ORM PostgreSQL dan provider OAuth opsional.
 */

import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"

import type { ServerEnvironment } from "../config/environment"
import type { DatabaseClient } from "../database/client"
import * as schema from "../database/schema"

interface OAuthProviderCredentials {
   readonly clientId: string
   readonly clientSecret: string
}

interface ConfiguredSocialProviders {
   github?: OAuthProviderCredentials
   google?: OAuthProviderCredentials
}

/**
 * Membuat instans Better Auth terkonfigurasi menggunakan adaptor Drizzle PostgreSQL dan daftar origin tepercaya.
 */
export function createAuthInstance(databaseClient: DatabaseClient, environment: ServerEnvironment) {
   const socialProviders: ConfiguredSocialProviders = {}

   if (environment.githubClientId && environment.githubClientSecret) {
      socialProviders.github = {
         clientId: environment.githubClientId,
         clientSecret: environment.githubClientSecret,
      }
   }

   if (environment.googleClientId && environment.googleClientSecret) {
      socialProviders.google = {
         clientId: environment.googleClientId,
         clientSecret: environment.googleClientSecret,
      }
   }

   return betterAuth({
      database: drizzleAdapter(databaseClient, {
         provider: "pg",
         schema,
      }),
      secret: environment.betterAuthSecret,
      baseURL: environment.betterAuthUrl,
      trustedOrigins: [...environment.betterAuthTrustedOrigins],
      emailAndPassword: {
         enabled: true,
      },
      socialProviders,
   })
}

/**
 * Tipe instans Better Auth terkonfigurasi yang digunakan oleh resolver sesi dan handler rute autentikasi.
 */
export type BetterAuthInstance = ReturnType<typeof createAuthInstance>
