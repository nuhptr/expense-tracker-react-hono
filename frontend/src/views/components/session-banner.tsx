/**
 * @fileoverview Spanduk sesi ringkas yang menampilkan profil pengguna aktif dan tombol keluar.
 */

import { LogOut } from "lucide-react"

import type { AuthUser } from "@models/auth.model"
import { Button } from "@views/components/ui/button"

/** Kontrak properti sempit untuk {@link SessionBanner} sesuai Prinsip Segregasi Antarmuka (ISP). */
export interface SessionBannerProperties {
   readonly user: AuthUser
   readonly isSubmitting: boolean
   readonly onSignOut: () => void
}

/**
 * Menampilkan identitas pengguna yang sedang masuk beserta kontrol tombol untuk mengakhiri sesi.
 */
export function SessionBanner({ user, isSubmitting, onSignOut }: SessionBannerProperties) {
   return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4 text-card-foreground shadow-sm">
         <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold">{user.name}</span>
            <span className="truncate text-xs text-muted-foreground">{user.email}</span>
         </div>
         <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSubmitting}
            onClick={onSignOut}
         >
            <LogOut />
            {isSubmitting ? "Signing out..." : "Sign Out"}
         </Button>
      </div>
   )
}
