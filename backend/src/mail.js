import nodemailer from 'nodemailer'

export async function sendOtp(email, code) {
  const { BREVO_API_KEY, BREVO_SENDER_EMAIL, SMTP_USER, SMTP_PASS, NODE_ENV } = process.env
  const subject = 'Kode verifikasi FitAtHome'
  const text = `Kode verifikasi Anda: ${code}\nBerlaku 10 menit. Jangan bagikan kode ini kepada siapa pun.`

  // 1. Jalur utama untuk server online (Railway) via HTTPS API Brevo
  if (BREVO_API_KEY && BREVO_SENDER_EMAIL) {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'FitAtHome', email: BREVO_SENDER_EMAIL },
        to: [{ email }],
        subject,
        textContent: text,
      }),
    })
    if (!res.ok) {
      const err = await res.text()
      throw new Error(`Gagal mengirim email OTP via Brevo: ${err}`)
    }
    return
  }

  // 2. Jalur cadangan jika dijalankan di laptop (localhost)
  if (!SMTP_USER || !SMTP_PASS) {
    if (NODE_ENV === 'production') throw new Error('Konfigurasi email OTP belum diisi')
    console.log(`\n[DEV] Kode OTP untuk ${email}: ${code}\n`)
    return
  }

  const transport = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  })
  await transport.sendMail({
    from: `FitAtHome <${SMTP_USER}>`,
    to: email,
    subject,
    text,
  })
}
