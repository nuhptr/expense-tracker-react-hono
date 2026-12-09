/**
 * @fileoverview Tata letak kerangka halaman tingkat atas semantik untuk aplikasi pelacak pengeluaran.
 */

import type { ReactNode } from "react"

/**
 * Kontrak properti untuk {@link ApplicationLayout} yang mengekspos metadata header dan slot isi yang dapat diperluas.
 */
export interface ApplicationLayoutProperties {
   readonly title: string
   readonly subtitle?: string
   readonly children: ReactNode
}

/**
 * Menyediakan kerangka halaman semantik yang konsisten dengan branding header dan area konten utama terpusat.
 */
export function ApplicationLayout({ title, subtitle, children }: ApplicationLayoutProperties) {
   return (
      <div className="min-h-screen bg-background text-foreground">
         <header className="border-b border-border">
            <div className="mx-auto flex max-w-3xl flex-col gap-1 px-6 py-6">
               <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
               {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
            </div>
         </header>
         <main className="mx-auto max-w-3xl px-6 py-8">{children}</main>
      </div>
   )
}
