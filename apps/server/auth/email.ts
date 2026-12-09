/**
 * Pengirim email verifikasi Better Auth melalui Resend HTTP API tanpa dependensi SDK tambahan.
 */

/** Payload yang dibutuhkan untuk mengirim satu email verifikasi akun. */
interface VerificationEmailPayload {
   readonly apiKey: string
   readonly emailFrom: string
   readonly recipientEmail: string
   readonly verificationUrl: string
}

/**
 * Mengirim tautan verifikasi akun ke email pengguna melalui Resend.
 * Dipakai Better Auth saat pendaftaran ketika `RESEND_API_KEY` dan `BETTER_AUTH_EMAIL_FROM` dikonfigurasi.
 */
export async function sendVerificationEmail({
   apiKey,
   emailFrom,
   recipientEmail,
   verificationUrl,
}: VerificationEmailPayload): Promise<void> {
   const htmlContent = [
      "<p>Confirm your email address to activate your account.</p>",
      `<p><a href="${verificationUrl}">Verify email</a></p>`,
   ].join("")

   const emailBody = {
      from: emailFrom,
      to: recipientEmail,
      subject: "Verify your expense tracker email",
      html: htmlContent,
   }

   const emailConfig = {
      method: "POST",
      headers: {
         Authorization: `Bearer ${apiKey}`,
         "Content-Type": "application/json",
      },
      body: JSON.stringify({ emailBody }),
   }

   const emailResponse = await fetch("https://api.resend.com/emails", emailConfig)

   if (!emailResponse.ok) {
      throw new Error(`Resend email delivery failed with status ${emailResponse.status}.`)
   }
}
