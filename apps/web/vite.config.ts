/**
 * @fileoverview Konfigurasi bundler Vite dan server pengembangan untuk frontend pelacak pengeluaran.
 */

import path from "path"
import babel from "@rolldown/plugin-babel"
import tailwindcss from "@tailwindcss/vite"
import react, { reactCompilerPreset } from "@vitejs/plugin-react"
import { defineConfig } from "vite"

/**
 * Menyelesaikan jalur relatif terhadap direktori akar proyek frontend untuk alias bundler.
 */
function resolveFrontendPath(relativePath: string): string {
   return path.resolve(import.meta.dirname, relativePath)
}

/**
 * Konfigurasi Vite 8 (Rolldown + Oxc) yang mengaktifkan React Compiler, Tailwind CSS v4, alias MVVM, dan proxy API Hono.
 */
export default defineConfig({
   plugins: [react(), babel({ presets: [reactCompilerPreset()] }), tailwindcss()],
   resolve: {
      alias: {
         "@": resolveFrontendPath("./src"),
         "@models": resolveFrontendPath("./src/models"),
         "@viewmodels": resolveFrontendPath("./src/viewmodels"),
         "@views": resolveFrontendPath("./src/views"),
         "@styles": resolveFrontendPath("./src/styles"),
         "@lib": resolveFrontendPath("./src/lib"),
      },
   },
   server: {
      proxy: {
         "/api": {
            target: "http://127.0.0.1:3000",
            changeOrigin: true,
         },
      },
   },
})
