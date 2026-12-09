/**
 * @fileoverview Komponen kartu autentikasi presentasional untuk masuk dan mendaftar akun melalui Better Auth.
 */

import { useState, type SubmitEvent } from "react"

import type { SignInCredentials, SignUpCredentials } from "@models/auth.model"
import { AuthFormFields } from "@views/components/auth-form-fields"
import { Button } from "@views/components/ui/button"
import {
   Card,
   CardContent,
   CardDescription,
   CardFooter,
   CardHeader,
   CardTitle,
} from "@views/components/ui/card"

/** Mode formulir yang didukung oleh {@link AuthCard}. */
type AuthMode = "sign-in" | "sign-up"

/** Kontrak properti sempit untuk {@link AuthCard} sesuai Prinsip Segregasi Antarmuka (ISP). */
export interface AuthCardProperties {
   readonly isSubmitting: boolean
   readonly errorMessage: string | null
   readonly onSignIn: (credentials: SignInCredentials) => Promise<void>
   readonly onSignUp: (credentials: SignUpCredentials) => Promise<void>
}

/** Menentukan label tombol kirim sesuai mode formulir dan status pengiriman aktif. */
function resolveSubmitLabel(isSubmitting: boolean, isSignUpMode: boolean): string {
   if (isSubmitting) return isSignUpMode ? "Creating account..." : "Signing in..."
   return isSignUpMode ? "Create Account" : "Sign In"
}

/** Menampilkan formulir autentikasi dengan pergantian mode masuk dan pendaftaran serta umpan balik kesalahan aksesibel. */
export function AuthCard({ isSubmitting, errorMessage, onSignIn, onSignUp }: AuthCardProperties) {
   const [mode, setMode] = useState<AuthMode>("sign-in")
   const [name, setName] = useState("")
   const [email, setEmail] = useState("")
   const [password, setPassword] = useState("")
   const isSignUpMode = mode === "sign-up"

   const handleSubmit = async (formEvent: SubmitEvent<HTMLFormElement>) => {
      formEvent.preventDefault()
      await (isSignUpMode ? onSignUp({ name, email, password }) : onSignIn({ email, password }))
   }

   return (
      <Card className="mx-auto w-full max-w-md">
         <CardHeader>
            <CardTitle>{isSignUpMode ? "Create an account" : "Sign in"}</CardTitle>
            <CardDescription>
               {isSignUpMode
                  ? "Register a new account to start tracking your expenses."
                  : "Sign in with your email and password to manage your expenses."}
            </CardDescription>
         </CardHeader>
         <form onSubmit={(formEvent) => void handleSubmit(formEvent)}>
            <CardContent className="flex flex-col gap-4">
               {errorMessage ? (
                  <p
                     role="alert"
                     className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                  >
                     {errorMessage}
                  </p>
               ) : null}
               <AuthFormFields
                  isSignUpMode={isSignUpMode}
                  name={name}
                  email={email}
                  password={password}
                  onNameChange={setName}
                  onEmailChange={setEmail}
                  onPasswordChange={setPassword}
               />
            </CardContent>
            <CardFooter className="mt-6 flex flex-col gap-3">
               <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {resolveSubmitLabel(isSubmitting, isSignUpMode)}
               </Button>
               <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  disabled={isSubmitting}
                  onClick={() => setMode(isSignUpMode ? "sign-in" : "sign-up")}
               >
                  {isSignUpMode
                     ? "Already have an account? Sign in"
                     : "Need an account? Create one"}
               </Button>
            </CardFooter>
         </form>
      </Card>
   )
}
