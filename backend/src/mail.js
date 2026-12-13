import nodemailer from 'nodemailer'

export async function sendOtp(email, code) {
  const { SMTP_USER, SMTP_PASS, NODE_ENV } = process.env
  if (!SMTP_USER || !SMTP_PASS) {
    if (NODE_ENV === 'production') throw new Error('SMTP_USER/SMTP_PASS belum diisi')
    console.log(`\n[DEV] Kode OTP untuk ${email}: ${code}\n`)
    return
  }
  const transport = nodemailer.createTransport({ service: 'gmail', auth: { user: SMTP_USER, pass: SMTP_PASS } })
  await transport.sendMail({
    from: `FitAtHome <${SMTP_USER}>`,
    to: email,
    subject: 'Kode verifikasi FitAtHome',
    text: `Kode verifikasi Anda: ${code}\nBerlaku 10 menit. Jangan bagikan kode ini kepada siapa pun.`,
  })
}
