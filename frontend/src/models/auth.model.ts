/**
 * @fileoverview Kontrak domain autentikasi, model state presentasi sesi, dan antarmuka gateway DIP.
 */

/**
 * Merepresentasikan entitas pengguna terautentikasi yang dikembalikan oleh sesi Better Auth.
 */
export interface AuthUser {
   readonly id: string
   readonly email: string
   readonly name: string
}

/**
 * Kredensial yang diperlukan untuk masuk menggunakan email dan kata sandi.
 */
export interface SignInCredentials {
   readonly email: string
   readonly password: string
}

/**
 * Data pendaftaran akun baru menggunakan nama, email, dan kata sandi.
 */
export interface SignUpCredentials {
   readonly name: string
   readonly email: string
   readonly password: string
}

/**
 * State presentasi imutabel yang diekspos oleh ViewModel autentikasi ke tampilan React.
 */
export interface AuthViewState {
   readonly user: AuthUser | null
   readonly isLoading: boolean
   readonly isSubmitting: boolean
   readonly errorMessage: string | null
}

/**
 * Kontrak gateway autentikasi abstrak untuk inversi dependensi antara ViewModel dan penyedia sesi.
 */
export interface AuthGateway {
   /** Mengambil pengguna pada sesi aktif saat ini atau null apabila belum masuk. */
   getSession(): Promise<AuthUser | null>

   /** Mengautentikasi pengguna dengan email dan kata sandi lalu mengembalikan profilnya. */
   signInWithEmail(credentials: SignInCredentials): Promise<AuthUser>

   /** Mendaftarkan akun pengguna baru dengan email dan kata sandi lalu mengembalikan profilnya. */
   signUpWithEmail(credentials: SignUpCredentials): Promise<AuthUser>

   /** Mengakhiri sesi autentikasi pengguna saat ini. */
   signOut(): Promise<void>
}
