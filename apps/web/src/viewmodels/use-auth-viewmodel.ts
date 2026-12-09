/**
 * @fileoverview Hook React yang mengikat instance AuthViewModel melalui store Nanostores.
 */

import { useStore } from "@nanostores/react"
import { useCallback, useEffect } from "react"

import type { AuthViewState, SignInCredentials, SignUpCredentials } from "@models/auth.model"
import type { AuthViewModel } from "@viewmodels/auth.viewmodel"

/** Kontrak nilai kembali yang diekspos oleh {@link useAuthViewModel} berisi state sesi dan aksi autentikasi. */
export interface UseAuthViewModelResult extends AuthViewState {
   readonly signIn: (credentials: SignInCredentials) => Promise<void>
   readonly signUp: (credentials: SignUpCredentials) => Promise<void>
   readonly signOut: () => Promise<void>
}

/** Menghubungkan pohon komponen React ke {@link AuthViewModel} melalui Nanostores dan memuat sesi awal secara aman. */
export function useAuthViewModel(authViewModel: AuthViewModel): UseAuthViewModelResult {
   const authState = useStore(authViewModel.stateStore)

   useEffect(() => {
      let isMounted = true
      const initializeSession = async () => {
         if (!isMounted) return
         await authViewModel.loadSession(() => isMounted)
      }
      void initializeSession()
      return () => {
         isMounted = false
      }
   }, [authViewModel])

   const signIn = useCallback(
      (credentials: SignInCredentials) => authViewModel.signIn(credentials),
      [authViewModel]
   )

   const signUp = useCallback(
      (credentials: SignUpCredentials) => authViewModel.signUp(credentials),
      [authViewModel]
   )

   const signOut = useCallback(() => authViewModel.signOut(), [authViewModel])

   return { ...authState, signIn, signUp, signOut }
}
