/**
 * @fileoverview Komponen bidang input formulir berlabel yang aksesibel dengan kelas kanonis Tailwind CSS v4.
 */

/** Kontrak properti sempit untuk {@link FormField} sesuai Prinsip Segregasi Antarmuka (ISP). */
export interface FormFieldProperties {
   readonly identifier: string
   readonly label: string
   readonly type: "text" | "email" | "password" | "number"
   readonly value: string
   readonly placeholder?: string
   readonly autoComplete?: string
   readonly required?: boolean
   readonly minLength?: number
   readonly min?: number
   readonly step?: number
   readonly onChange: (nextValue: string) => void
}

/** Merender label semantik yang terhubung dengan elemen input bergaya kanonis dan cincin fokus aksesibel. */
export function FormField({
   identifier,
   label,
   type,
   value,
   placeholder,
   autoComplete,
   required,
   minLength,
   min,
   step,
   onChange,
}: FormFieldProperties) {
   return (
      <div className="flex flex-col gap-1.5">
         <label htmlFor={identifier} className="text-sm font-medium leading-none">
            {label}
         </label>
         <input
            id={identifier}
            type={type}
            value={value}
            placeholder={placeholder}
            autoComplete={autoComplete}
            required={required}
            minLength={minLength}
            min={min}
            step={step}
            onChange={(event) => onChange(event.target.value)}
            className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
         />
      </div>
   )
}
