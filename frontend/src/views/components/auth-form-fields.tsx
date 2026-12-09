/**
 * @fileoverview Kumpulan field input autentikasi untuk formulir masuk dan pendaftaran pengguna.
 */

import { FormField } from "@views/components/form-field"

/** Kontrak properti sempit untuk {@link AuthFormFields} sesuai Prinsip Segregasi Antarmuka (ISP). */
export interface AuthFormFieldsProperties {
   readonly isSignUpMode: boolean
   readonly name: string
   readonly email: string
   readonly password: string
   readonly onNameChange: (nextName: string) => void
   readonly onEmailChange: (nextEmail: string) => void
   readonly onPasswordChange: (nextPassword: string) => void
}

/** Merender kolom masukan nama (khusus pendaftaran), email, dan kata sandi dengan atribut aksesibilitas. */
export function AuthFormFields({
   isSignUpMode,
   name,
   email,
   password,
   onNameChange,
   onEmailChange,
   onPasswordChange,
}: AuthFormFieldsProperties) {
   return (
      <>
         {isSignUpMode ? (
            <FormField
               identifier="auth-name"
               label="Full Name"
               type="text"
               value={name}
               placeholder="Alex Morgan"
               autoComplete="name"
               required
               minLength={2}
               onChange={onNameChange}
            />
         ) : null}
         <FormField
            identifier="auth-email"
            label="Email"
            type="email"
            value={email}
            placeholder="you@example.com"
            autoComplete="email"
            required
            onChange={onEmailChange}
         />
         <FormField
            identifier="auth-password"
            label="Password"
            type="password"
            value={password}
            placeholder="At least 8 characters"
            autoComplete={isSignUpMode ? "new-password" : "current-password"}
            required
            minLength={8}
            onChange={onPasswordChange}
         />
      </>
   )
}
