/**
 * @fileoverview Pengelolaan state sesi autentikasi berbasis Nanostores dan factory ViewModel untuk alur masuk, daftar, dan keluar.
 */

import { map, type MapStore, type ReadableAtom } from "nanostores"

import type {
   AuthGateway,
   AuthUser,
   AuthViewState,
   SignInCredentials,
   SignUpCredentials,
} from "@models/auth.model"

const INITIAL_AUTH_STATE: AuthViewState = {
   user: null,
   isLoading: true,
   isSubmitting: false,
   errorMessage: null,
}

/** Mengoordinasikan pemuatan sesi, autentikasi email, pendaftaran akun, dan keluar sesi menggunakan Nanostores. */
export class AuthViewModel {
   private readonly authGateway: AuthGateway
   private latestSessionSequence = 0
   private readonly authStore: MapStore<AuthViewState> = map<AuthViewState>(INITIAL_AUTH_STATE)

   /** Store hanya-baca yang mengekspos cuplikan {@link AuthViewState} reaktif tanpa akses mutasi eksternal. */
   public readonly stateStore: ReadableAtom<AuthViewState> = this.authStore

   /** Menginisialisasi ViewModel autentikasi dengan dependensi {@link AuthGateway} yang diinjeksikan. */
   public constructor(authGateway: AuthGateway) {
      this.authGateway = authGateway
   }

   /** Mengembalikan cuplikan state autentikasi saat ini langsung dari store Nanostores. */
   public getState = (): AuthViewState => this.authStore.get()

   /** Memuat sesi aktif saat ini dari gateway sambil menjaga agar respons usang tidak menimpa state baru. */
   public loadSession = async (shouldCommitState: () => boolean = () => true): Promise<void> => {
      const currentSequence = ++this.latestSessionSequence
      const isStaleSession = (): boolean =>
         !shouldCommitState() || currentSequence !== this.latestSessionSequence

      this.transitionState({ isLoading: true, errorMessage: null })

      try {
         const activeUser = await this.authGateway.getSession()
         if (isStaleSession()) return

         this.transitionState({ user: activeUser, isLoading: false, errorMessage: null })
      } catch (caughtError: unknown) {
         if (isStaleSession()) return
         const errorMessage = this.resolveErrorMessage(
            caughtError,
            "Unable to verify your session."
         )

         this.transitionState({ user: null, isLoading: false, errorMessage })
      }
   }

   /** Mengautentikasi pengguna dengan email dan kata sandi lalu memperbarui state pengguna aktif. */
   public signIn = (credentials: SignInCredentials): Promise<void> =>
      this.runSubmission(
         () => this.authGateway.signInWithEmail(credentials),
         "Unable to sign in with the provided credentials."
      )

   /** Mendaftarkan pengguna baru dengan nama, email, dan kata sandi lalu masuk ke sesi aktif. */
   public signUp = (credentials: SignUpCredentials): Promise<void> =>
      this.runSubmission(
         () => this.authGateway.signUpWithEmail(credentials),
         "Unable to create your account at this time."
      )

   /** Mengakhiri sesi pengguna saat ini dan menghapus data pengguna dari state. */
   public signOut = (): Promise<void> =>
      this.runSubmission(async () => {
         await this.authGateway.signOut()
         return null
      }, "Unable to sign out right now.")

   /** Menjalankan aksi mutasi sesi secara seragam dengan pengelolaan status pengiriman dan pesan kesalahan. */
   private async runSubmission(
      action: () => Promise<AuthUser | null>,
      fallbackMessage: string
   ): Promise<void> {
      this.transitionState({ isSubmitting: true, errorMessage: null })
      try {
         const authenticatedUser = await action()
         this.transitionState({ user: authenticatedUser, isSubmitting: false, errorMessage: null })
      } catch (caughtError: unknown) {
         this.transitionState({
            isSubmitting: false,
            errorMessage: this.resolveErrorMessage(caughtError, fallbackMessage),
         })
      }
   }

   /** Mengubah instance Error atau nilai kegagalan tak dikenal menjadi string pesan yang dapat ditampilkan. */
   private resolveErrorMessage(caughtError: unknown, fallbackMessage: string): string {
      return caughtError instanceof Error ? caughtError.message : fallbackMessage
   }

   /** Menggabungkan pembaruan state parsial ke dalam store Nanostores secara imutabel. */
   private transitionState(partialState: Partial<AuthViewState>): void {
      this.authStore.set({ ...this.authStore.get(), ...partialState })
   }
}

/** Fungsi factory yang membuat instance {@link AuthViewModel} terkonfigurasi untuk akar komposisi. */
export function createAuthViewModel(authGateway: AuthGateway): AuthViewModel {
   return new AuthViewModel(authGateway)
}
