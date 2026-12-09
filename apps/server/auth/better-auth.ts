/**
 * Konfigurasi instans Better Auth dengan base URL dinamis, Drizzle ORM PostgreSQL, dan provider OAuth opsional.
 */

import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"

import type { ServerEnvironment } from "@/config/environment"
import type { DatabaseClient } from "@/database/client"
import * as schema from "@/database/schema"
import { sendVerificationEmail } from "@/auth/email"

interface OAuthProviderCredentials {
   readonly clientId: string
   readonly clientSecret: string
}

interface ConfiguredSocialProviders {
   github?: OAuthProviderCredentials
   google?: OAuthProviderCredentials
}

/**
 * Membuat instans Better Auth yang menyelesaikan base URL per permintaan agar mendukung banyak domain deploy.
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

   const allowedHosts = environment.betterAuthAllowedHosts?.length
      ? [...environment.betterAuthAllowedHosts]
      : [new URL(environment.betterAuthUrl).host]

   const resendApiKey = environment.resendApiKey
   const emailFrom = environment.betterAuthEmailFrom

   return betterAuth({
      database: drizzleAdapter(databaseClient, {
         provider: "pg",
         schema,
      }),
      secret: environment.betterAuthSecret,
      baseURL: {
         allowedHosts,
         fallback: environment.betterAuthUrl,
      },
      advanced: {
         trustedProxyHeaders: true,
      },
      trustedOrigins: [...environment.betterAuthTrustedOrigins],
      rateLimit: {
         enabled: environment.nodeEnv === "production",
         storage: "memory",
      },
      emailAndPassword: {
         enabled: true,
         requireEmailVerification: Boolean(
            resendApiKey && emailFrom && environment.betterAuthRequireEmailVerification
         ),
      },
      emailVerification:
         resendApiKey && emailFrom
            ? {
                 sendOnSignUp: true,
                 autoSignInAfterVerification: true,
                 sendVerificationEmail: async ({ user, url }) => {
                    await sendVerificationEmail({
                       apiKey: resendApiKey,
                       emailFrom,
                       recipientEmail: user.email,
                       verificationUrl: url,
                    })
                 },
              }
            : undefined,
      socialProviders,
   })
}

/**
 * Tipe instans Better Auth terkonfigurasi yang digunakan oleh resolver sesi dan handler rute autentikasi.
 */
export type BetterAuthInstance = ReturnType<typeof createAuthInstance>
