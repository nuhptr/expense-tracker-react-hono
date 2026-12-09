/**
 * @fileoverview Fungsi utilitas untuk menggabungkan dan melakukan deduplikasi nama kelas Tailwind CSS.
 */

import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Menggabungkan nilai kelas kondisional dan menyelesaikan konflik utilitas Tailwind CSS secara bersih.
 */
export function mergeClassNames(...classInputs: ClassValue[]): string {
   return twMerge(clsx(classInputs))
}
