/**
 * @fileoverview Konfigurasi flat ESLint untuk modul TypeScript dan React pada frontend.
 */

import javascriptConfig from "@eslint/js"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import globals from "globals"
import typescriptEslint from "typescript-eslint"

/**
 * Mengekspor konfigurasi aturan flat ESLint yang diterapkan ke seluruh kode sumber TypeScript frontend.
 */
export default typescriptEslint.config(
   { ignores: ["dist"] },
   {
      extends: [javascriptConfig.configs.recommended, ...typescriptEslint.configs.recommended],
      files: ["**/*.{ts,tsx}"],
      languageOptions: {
         ecmaVersion: 2020,
         globals: globals.browser,
      },
      plugins: {
         "react-hooks": reactHooks,
         "react-refresh": reactRefresh,
      },
      rules: {
         ...reactHooks.configs.recommended.rules,
         "react-refresh/only-export-components": "off",
      },
   }
)
